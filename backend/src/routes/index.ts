import { Router } from "express";
import authRoutes from "./auth.routes.js";
import usersRoutes from "./users.routes.js";
import tripsRoutes from "./trips.routes.js";
import transportRoutes from "./transport.routes.js";
import activitiesRoutes from "./activities.routes.js";
import tripActivitiesRoutes from "./trip-activities.routes.js";
import accommodationRoutes from "./accommodation.routes.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ success: true, data: { status: "ok", uptime: process.uptime() } });
});

router.use("/users", usersRoutes);
router.use("/auth", authRoutes);
router.use("/trips", tripsRoutes);
router.use("/trips/:id/transport", transportRoutes);
router.use("/activities", activitiesRoutes);
router.use("/trips/:id/activities", tripActivitiesRoutes);
router.use("/trips/:id/accommodation", accommodationRoutes);

export default router;
