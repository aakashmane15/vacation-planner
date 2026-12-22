import { Router } from "express";
import { z } from "zod";
import { catalogue } from "../controllers/activity.controller.js";
import { validate } from "../middlewares/validate.middleware.js";

const category = z.enum(["FOOD", "ADVENTURE", "CULTURAL", "SIGHTSEEING"]);

const catalogueQuerySchema = z.object({
  category: category.optional(),
});

const router = Router();

router.get("/", validate({ query: catalogueQuerySchema }), catalogue);

export default router;
