import { Router } from "express";
import authRoutes from "./auth.routes.js";
import usersRoutes from "./users.routes.js";
import tripsRoutes from "./trips.routes.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ success: true, data: { status: "ok", uptime: process.uptime() } });
});

router.use("/users", usersRoutes);
router.use("/auth", authRoutes);
router.use("/trips", tripsRoutes);

export default router;
