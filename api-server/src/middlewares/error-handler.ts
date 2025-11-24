import type { NextFunction, Request, Response } from "express";

export class HttpError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  const status = err instanceof HttpError ? err.status : 500;
  const message = err.message || "Internal server error";

  console.error("[API_ERROR]", err);

  res.status(status).json({
    success: false,
    error: {
      message,
      details: err instanceof HttpError ? err.details : undefined,
    },
  });
};

