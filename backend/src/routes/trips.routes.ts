import { Router } from "express";
import { z } from "zod";
import {
  create,
  list,
  detail,
  update,
  remove,
} from "../controllers/trip.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const dateString = z.coerce.date();

const createTripSchema = z
  .object({
    origin: z.string().min(2, "Origin must be at least 2 characters").max(80),
    destination: z
      .string()
      .min(2, "Destination must be at least 2 characters")
      .max(80),
    startDate: dateString,
    endDate: dateString,
    travellerCount: z.coerce
      .number()
      .int()
      .min(1, "At least 1 traveller")
      .max(50),
    budgetTotal: z.coerce
      .number()
      .positive("Budget must be greater than 0")
      .max(100000000),
  })
  .refine((d) => d.endDate.getTime() >= d.startDate.getTime(), {
    message: "endDate must be on or after startDate",
    path: ["endDate"],
  });

const updateTripSchema = z
  .object({
    origin: z.string().min(2).max(80).optional(),
    destination: z.string().min(2).max(80).optional(),
    startDate: dateString.optional(),
    endDate: dateString.optional(),
    travellerCount: z.coerce.number().int().min(1).max(50).optional(),
    budgetTotal: z.coerce.number().positive().max(100000000).optional(),
  })
  .refine((d) => Object.keys(d).length > 0, {
    message: "Provide at least one field to update",
  });

const tripIdSchema = z.object({ id: z.string().min(1) });

const router = Router();

router.use(requireAuth);

router.post("/", validate({ body: createTripSchema }), create);
router.get("/", list);
router.get("/:id", validate({ params: tripIdSchema }), detail);
router.patch(
  "/:id",
  validate({ params: tripIdSchema, body: updateTripSchema }),
  update,
);
router.delete("/:id", validate({ params: tripIdSchema }), remove);

export default router;
