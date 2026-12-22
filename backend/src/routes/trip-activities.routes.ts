import { Router } from "express";
import { z } from "zod";
import { add, list, remove } from "../controllers/activity.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const selectActivitySchema = z.object({
  activityId: z.string().min(1, "activityId is required"),
  participants: z.coerce
    .number()
    .int()
    .min(1, "At least 1 participant")
    .max(50)
    .default(1),
  mandatory: z.boolean().optional(),
});

const tripIdSchema = z.object({ id: z.string().min(1) });
const activityIdSchema = z.object({
  id: z.string().min(1),
  activityId: z.string().min(1),
});

const router = Router({ mergeParams: true });

router.use(requireAuth);

router.get("/", validate({ params: tripIdSchema }), list);
router.post(
  "/",
  validate({ params: tripIdSchema, body: selectActivitySchema }),
  add,
);
router.delete("/:activityId", validate({ params: activityIdSchema }), remove);

export default router;
