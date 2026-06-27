import bcrypt from "bcryptjs";
import { prisma } from "@/config/prisma";
import { AppError } from "@/utils/AppError";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "@/utils/jwt";
import { LoginInput, CreateUserInput, UpdateUserInput, ChangePasswordInput } from "./auth.validators";

const BCRYPT_ROUNDS = 12;

function publicUser(user: { id: string; name: string; email: string; role: string; createdAt: Date; updatedAt: Date }) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

async function issueTokenPair(user: { id: string; role: "SUPER_ADMIN" | "ADMIN" | "EDITOR"; email: string }) {
  const accessToken = signAccessToken({ sub: user.id, role: user.role, email: user.email });
  const refreshToken = signRefreshToken({ sub: user.id });

  // Store a hash of the refresh token, never the raw token, so a leaked DB
  // dump alone can't be used to mint new sessions.
  const refreshTokenHash = await bcrypt.hash(refreshToken, BCRYPT_ROUNDS);
  await prisma.user.update({ where: { id: user.id }, data: { refreshToken: refreshTokenHash } });

  return { accessToken, refreshToken };
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user) throw AppError.unauthorized("Invalid email or password");

  const passwordMatches = await bcrypt.compare(input.password, user.password);
  if (!passwordMatches) throw AppError.unauthorized("Invalid email or password");

  const tokens = await issueTokenPair(user);
  return { user: publicUser(user), ...tokens };
}

export async function refresh(refreshToken: string) {
  if (!refreshToken) throw AppError.unauthorized("Missing refresh token");

  let payload: { sub: string };
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw AppError.unauthorized("Invalid or expired refresh token");
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user || !user.refreshToken) throw AppError.unauthorized("Session no longer valid");

  const matches = await bcrypt.compare(refreshToken, user.refreshToken);
  if (!matches) {
    // Refresh token reuse/mismatch — invalidate the stored session defensively.
    await prisma.user.update({ where: { id: user.id }, data: { refreshToken: null } });
    throw AppError.unauthorized("Session no longer valid. Please log in again.");
  }

  // Rotate: issue a brand new pair and invalidate the old refresh token.
  const tokens = await issueTokenPair(user);
  return { user: publicUser(user), ...tokens };
}

export async function logout(userId: string) {
  await prisma.user.update({ where: { id: userId }, data: { refreshToken: null } });
}

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw AppError.notFound("User not found");
  return publicUser(user);
}

export async function listUsers() {
  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });
  return users.map(publicUser);
}

export async function createUser(input: CreateUserInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw AppError.conflict("A user with this email already exists");

  const hashed = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  const user = await prisma.user.create({
    data: { name: input.name, email: input.email, password: hashed, role: input.role },
  });
  return publicUser(user);
}

export async function updateUser(id: string, input: UpdateUserInput) {
  const user = await prisma.user.update({ where: { id }, data: input });
  return publicUser(user);
}

export async function deleteUser(id: string, requestingUserId: string) {
  if (id === requestingUserId) {
    throw AppError.badRequest("You cannot delete your own account");
  }
  await prisma.user.delete({ where: { id } });
}

export async function changePassword(userId: string, input: ChangePasswordInput) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw AppError.notFound("User not found");

  const matches = await bcrypt.compare(input.currentPassword, user.password);
  if (!matches) throw AppError.badRequest("Current password is incorrect");

  const hashed = await bcrypt.hash(input.newPassword, BCRYPT_ROUNDS);
  await prisma.user.update({ where: { id: userId }, data: { password: hashed, refreshToken: null } });
}
