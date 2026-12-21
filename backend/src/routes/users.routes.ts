import { Router } from "express";
import { z } from "zod";
import { register, me } from "../controllers/auth.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().email("A valid email is required"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
});

const router = Router();

router.post("/", validate({ body: registerSchema }), register);
router.get("/me", requireAuth, me);

export default router;
