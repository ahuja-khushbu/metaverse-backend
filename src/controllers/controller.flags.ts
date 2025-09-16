import { NextFunction, Request, Response } from "express";
import { listFlags } from "../services/service.flags.js";

export async function listFlagsCtl(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const flags = await listFlags();
    res.json({ ok: true, flags });
  } catch (e) {
    next(e);
  }
}
