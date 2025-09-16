import { StatusCodes, getReasonPhrase } from "http-status-codes";
export class AppError extends Error {
  statusCode: number;
  details?: unknown;
  constructor(
    message: string,
    statusCode = StatusCodes.BAD_REQUEST,
    details?: unknown
  ) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}
export const http = { StatusCodes, reason: getReasonPhrase };
