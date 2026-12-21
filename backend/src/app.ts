import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import {
  errorHandler,
  notFoundHandler,
} from "./middlewares/error.middleware.js";
import router from "./routes/index.js";

export const app = express();

app.use(cors({ origin: env.CORS_ORIGIN.split(",").map((o) => o.trim()) }));
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    success: true,
    data: { name: "Vacation Planner API", version: "v1" },
  });
});

app.use("/api/v1", router);

app.use(notFoundHandler);
app.use(errorHandler);
