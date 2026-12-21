import { Router } from "express";
import { z } from "zod";
import { login } from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validate.middleware.js";

const loginSchema = z.object({
  email: z.string().email("A valid email is required"),
  password: z.string().min(1, "Password is required"),
});

const router = Router();

router.post("/login", validate({ body: loginSchema }), login);

export default router;
