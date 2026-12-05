import express, { type Express, type Request, type Response, type NextFunction } from "express";
import type { IncomingMessage, ServerResponse } from "node:http";

let appPromise: Promise<Express> | undefined;

async function createApp(): Promise<Express> {
  if (!process.env.DATABASE_URL || !process.env.SESSION_SECRET) {
    throw new Error("Missing required server environment");
  }
  const { registerRoutes } = await import("../server/routes");
  const app = express();
  app.disable("x-powered-by");
  if (process.env.VERCEL) app.set("trust proxy", 1);
  app.use(express.json({ limit: "100kb" }));
  app.use(express.urlencoded({ extended: false, limit: "100kb" }));
  app.use("/api", (_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  await registerRoutes(app);
  app.use((_req, res) => res.status(404).json({ message: "Not found" }));
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) return next(err);
    const status = (err as { status?: number })?.status;
    const code = typeof status === "number" && status >= 400 && status < 500 ? status : 500;
    res.status(code).json({ message: code === 500 ? "Internal Server Error" : "Request failed" });
  });
  return app;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    appPromise ??= createApp().catch((error) => {
      appPromise = undefined;
      throw error;
    });
    const app = await appPromise;
    app(req, res);
  } catch {
    if (!res.headersSent) {
      res.statusCode = 503;
      res.setHeader("Content-Type", "application/json");
      res.setHeader("Cache-Control", "no-store");
      res.end(JSON.stringify({ message: "Service unavailable" }));
    }
  }
}
