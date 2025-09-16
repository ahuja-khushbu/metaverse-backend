import { Request, Response, NextFunction } from "express";
import { registerUser, loginUser, getMe } from "../services/service.auth.js";

export async function register(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const out = await registerUser(req.body);
    res.status(201).json({ ok: true, ...out });
  } catch (e) {
    next(e);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const out = await loginUser(req.body);
    res.json({ ok: true, ...out });
  } catch (e) {
    next(e);
  }
}

export async function me(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await getMe(req.user!.sub);
    res.json({ ok: true, user: profile });
  } catch (e) {
    next(e);
  }
}
