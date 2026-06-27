import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "@/config/env";
import apiRouter from "@/routes";
import { apiLimiter } from "@/middleware/rateLimiters";
import { notFoundHandler, errorHandler } from "@/middleware/errorHandler";

export const app = express();

// Security headers. Cross-origin resource policy relaxed for images since
// Cloudinary/Pexels URLs are loaded cross-origin by the Next.js frontend.
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(
  cors({
    origin: env.corsOrigins,
    credentials: true, // required so the refresh-token cookie is sent/received
  })
);

app.use(cookieParser());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.use("/api", apiLimiter);

app.get("/health", (_req, res) => {
  res.json({ success: true, status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api", apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);
