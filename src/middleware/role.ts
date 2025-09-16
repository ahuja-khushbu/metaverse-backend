import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/error.js";
import { StatusCodes } from "http-status-codes";
import type { UserRole } from "../types/index.js";
import { roleAtLeast } from "../utils/permissions.js";

export function requireMinRole(min: UserRole) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user)
      return next(new AppError("Unauthorized", StatusCodes.UNAUTHORIZED));
    if (!roleAtLeast(req.user.role, min))
      return next(new AppError("Forbidden", StatusCodes.FORBIDDEN));
    next();
  };
}
