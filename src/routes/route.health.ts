import { Router } from "express";
import mongoose from "mongoose";
const router = Router();
router.get("/health", async (_req, res) => {
  const dbOk = mongoose.connection.readyState === 1;
  res.json({
    ok: true,
    service: "metaverse-backend",
    time: new Date().toISOString(),
    readiness: { db: dbOk },
  });
});
export default router;
