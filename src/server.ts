import { app } from "@/app";
import { env } from "@/config/env";
import { prisma } from "@/config/prisma";

async function main() {
  // Fail fast on boot if the database is unreachable, rather than letting
  // the first incoming request discover that.
  await prisma.$connect();

  app.listen(env.port, () => {
    console.log(`Paventra backend listening on http://localhost:${env.port}`);
    console.log(`Environment: ${env.nodeEnv}`);
    if (!env.cloudinary.configured) {
      console.warn("⚠  Cloudinary is not configured — media uploads are disabled until CLOUDINARY_* env vars are set.");
    }
    if (!env.pexels.configured) {
      console.warn("⚠  PEXELS_API_KEY is not set — image fallback will return null for unfilled content.");
    }
  });
}

main().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

process.on("SIGTERM", async () => {
  await prisma.$disconnect();
  process.exit(0);
});
