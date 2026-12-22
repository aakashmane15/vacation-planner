import { Router } from "express";
import { z } from "zod";
import {
  add,
  list,
  remove,
  select,
} from "../controllers/transport.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const mode = z.enum(["FLIGHT", "TRAIN", "BUS", "CAB"]);
const journeyType = z.enum(["OUTBOUND", "RETURN", "LOCAL"]);

const createTransportSchema = z.object({
  mode,
  journeyType,
  departure: z
    .string()
    .min(2, "Departure must be at least 2 characters")
    .max(120),
  arrival: z.string().min(2, "Arrival must be at least 2 characters").max(120),
  subclass: z.string().max(80).optional(),
  departureTime: z.coerce.date().optional(),
  arrivalTime: z.coerce.date().optional(),
  durationMin: z.coerce.number().int().positive().max(10000).optional(),
  provider: z.string().max(120).optional(),
  price: z.coerce
    .number()
    .positive("Price must be greater than 0")
    .max(10000000),
});

const selectTransportSchema = z
  .object({
    outboundId: z.string().min(1).nullable().optional(),
    returnId: z.string().min(1).nullable().optional(),
  })
  .refine((d) => d.outboundId !== undefined || d.returnId !== undefined, {
    message: "Provide outboundId and/or returnId",
  });

const tripIdSchema = z.object({ id: z.string().min(1) });
const transportIdSchema = z.object({
  id: z.string().min(1),
  transportId: z.string().min(1),
});

const router = Router({ mergeParams: true });

router.use(requireAuth);

router.post(
  "/",
  validate({ params: tripIdSchema, body: createTransportSchema }),
  add,
);
router.get("/", validate({ params: tripIdSchema }), list);
router.patch(
  "/select",
  validate({ params: tripIdSchema, body: selectTransportSchema }),
  select,
);
router.delete("/:transportId", validate({ params: transportIdSchema }), remove);

export default router;
