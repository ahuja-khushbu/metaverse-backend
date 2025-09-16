import express from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import compression from "compression";
import cookieParser from "cookie-parser";
import { corsMiddleware } from "./middleware/cors.js";
import { apiRateLimiter } from "./middleware/rateLimit.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { requestId } from "./middleware/requestId.js";
import { withETag } from "./middleware/etag.js";
import router from "./routes/index.js";

export function createExpressApp() {
  const app = express();
  app.use(helmet());
  app.use(corsMiddleware as unknown as ReturnType<typeof cors>);
  app.use(morgan("dev"));
  app.use(requestId);
  app.use(compression());
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(apiRateLimiter);
  app.use(withETag);
  app.use("/api", router);
  app.use(errorHandler);
  return app;
}
