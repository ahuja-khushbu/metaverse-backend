import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/error.js";
import { StatusCodes } from "http-status-codes";
import { verifyJwt } from "../utils/jwt.js";
import type { UserRole } from "../types/index.js";

export function requireAuth(roles?: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const h = req.headers.authorization;
    if (!h?.startsWith("Bearer "))
      return next(new AppError("Unauthorized", StatusCodes.UNAUTHORIZED));
    try {
      const payload = verifyJwt(h.slice(7));
      if (roles && !roles.includes(payload.role))
        return next(new AppError("Forbidden", StatusCodes.FORBIDDEN));
      req.user = payload;
      next();
    } catch {
      next(new AppError("Invalid token", StatusCodes.UNAUTHORIZED));
    }
  };
}
