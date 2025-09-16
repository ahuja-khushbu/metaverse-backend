import mongoose from "mongoose";
import { env } from "./env.js";
import { logger } from "../utils/logger.js";

export async function connectDB(uri = env.mongoUri) {
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  mongoose.connection.on("connected", () => logger.info("[db] connected"));
  mongoose.connection.on("error", (e) => logger.error("[db] error", e));
  mongoose.connection.on("disconnected", () =>
    logger.warn("[db] disconnected")
  );
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
