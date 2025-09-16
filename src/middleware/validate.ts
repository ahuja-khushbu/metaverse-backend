import { NextFunction, Request, Response } from "express";
import { ObjectSchema } from "joi";
import { AppError } from "../utils/error.js";
import { StatusCodes } from "http-status-codes";

export function validateBody(schema: ObjectSchema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });
    if (error)
      return next(
        new AppError(
          "Validation error",
          StatusCodes.UNPROCESSABLE_ENTITY,
          error.details
        )
      );
    req.body = value;
    next();
  };
}
