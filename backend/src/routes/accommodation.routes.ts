import { Router } from "express";
import { z } from "zod";
import {
  add,
  list,
  remove,
  select,
} from "../controllers/accommodation.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const createAccommodationSchema = z
  .object({
    hotelName: z
      .string()
      .min(2, "Hotel name must be at least 2 characters")
      .max(160),
    location: z
      .string()
      .min(2, "Location must be at least 2 characters")
      .max(160),
    checkIn: z.coerce.date(),
    checkOut: z.coerce.date(),
    pricePerNight: z.coerce
      .number()
      .positive("pricePerNight must be greater than 0")
      .max(10000000),
    has3dModel: z.boolean().optional(),
  })
  .refine((d) => d.checkOut.getTime() > d.checkIn.getTime(), {
    message: "checkOut must be after checkIn",
    path: ["checkOut"],
  });

const selectAccommodationSchema = z.object({
  accommodationId: z.string().min(1).nullable(),
});

const tripIdSchema = z.object({ id: z.string().min(1) });
const accommodationIdSchema = z.object({
  id: z.string().min(1),
  accommodationId: z.string().min(1),
});

const router = Router({ mergeParams: true });

router.use(requireAuth);

router.post(
  "/",
  validate({ params: tripIdSchema, body: createAccommodationSchema }),
  add,
);
router.get("/", validate({ params: tripIdSchema }), list);
router.patch(
  "/select",
  validate({ params: tripIdSchema, body: selectAccommodationSchema }),
  select,
);
router.delete(
  "/:accommodationId",
  validate({ params: accommodationIdSchema }),
  remove,
);

export default router;
