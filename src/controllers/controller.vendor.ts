import { NextFunction, Request, Response } from "express";
import { createVendor, listVendors } from "../services/service.vendor.js";

export async function createVendorCtl(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const v = await createVendor(req.user!.sub, req.body.displayName);
    res.status(201).json({ ok: true, vendor: v });
  } catch (e) {
    next(e);
  }
}

export async function listVendorsCtl(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const v = await listVendors();
    res.json({ ok: true, vendors: v });
  } catch (e) {
    next(e);
  }
}
