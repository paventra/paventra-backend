import { NextFunction, Request, Response } from "express";
import { ZodSchema } from "zod";

type ValidateTarget = "body" | "query" | "params";

/**
 * Validates req[target] against a zod schema, replacing it with the parsed
 * (and therefore type-coerced/defaulted) value. Throws via next() on
 * failure, caught by the global error handler which formats ZodErrors.
 */
export function validate(schema: ZodSchema, target: ValidateTarget = "body") {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      req[target] = schema.parse(req[target]);
      next();
    } catch (err) {
      next(err);
    }
  };
}
