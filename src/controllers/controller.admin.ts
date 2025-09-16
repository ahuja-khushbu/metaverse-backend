import { NextFunction, Request, Response } from "express";
import {
  adminCreateCurrency,
  adminToggleFlag,
  adminSetUserRole,
  adminLockAccount,
} from "../services/service.admin.js";

export async function createCurrencyCtl(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const c = await adminCreateCurrency(req.body);
    res.status(201).json({ ok: true, currency: c });
  } catch (e) {
    next(e);
  }
}

export async function toggleFlagCtl(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const f = await adminToggleFlag(req.params.key);
    res.json({ ok: true, flag: f });
  } catch (e) {
    next(e);
  }
}

export async function setUserRoleCtl(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const u = await adminSetUserRole(req.body.userId, req.body.role);
    res.json({ ok: true, user: { id: u._id, email: u.email, role: u.role } });
  } catch (e) {
    next(e);
  }
}

export async function lockAccountCtl(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const a = await adminLockAccount(req.body.accountId, req.body.locked);
    res.json({ ok: true, account: a });
  } catch (e) {
    next(e);
  }
}
