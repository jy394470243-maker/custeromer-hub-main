import type { Request, Response, NextFunction } from "express";
import type { ZodSchema } from "zod";
import { HttpError } from "./error-handler";

type ValidationSchema = {
  params?: ZodSchema;
  query?: ZodSchema;
  body?: ZodSchema;
};

export const validateRequest =
  (schema: ValidationSchema) =>
  (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (schema.params) {
        req.params = schema.params.parse(req.params);
      }
      if (schema.query) {
        req.query = schema.query.parse(req.query);
      }
      if (schema.body) {
        req.body = schema.body.parse(req.body);
      }
      next();
    } catch (error) {
      next(new HttpError(400, "Validation failed", error));
    }
  };

