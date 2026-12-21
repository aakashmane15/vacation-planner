import type { NextFunction, Request, Response } from "express";
import { ZodError, type ZodType } from "zod";
import { AppError } from "../lib/app-error.js";

type ValidatedSource = "body" | "params" | "query";

export function validate(schemas: Partial<Record<ValidatedSource, ZodType>>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      for (const source of ["body", "params", "query"] as const) {
        const schema = schemas[source];
        if (!schema) continue;
        const parsed = schema.parse(req[source]);
        // query/params are read-only getters in some setups; assign defensively.
        Object.defineProperty(req, source, {
          value: parsed,
          writable: true,
          configurable: true,
        });
      }
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        next(
          new AppError(
            `Validation failed: ${err.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`,
            400,
          ),
        );
        return;
      }
      next(err);
    }
  };
}
