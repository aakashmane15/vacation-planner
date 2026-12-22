import type { Request, Response } from "express";
import {
  listActivities,
  addTripActivity,
  listTripActivities,
  removeTripActivity,
} from "../services/activity.service.js";
import type { ActivityCategoryValue } from "../services/activity.service.js";

export async function catalogue(req: Request, res: Response): Promise<void> {
  const category = req.query.category as ActivityCategoryValue | undefined;
  const activities = await listActivities(category);
  res.json({ success: true, data: { activities } });
}

export async function add(req: Request, res: Response): Promise<void> {
  const tripActivity = await addTripActivity(
    req.user!.sub,
    String(req.params.id),
    req.body,
  );
  res.status(201).json({ success: true, data: { tripActivity } });
}

export async function list(req: Request, res: Response): Promise<void> {
  const result = await listTripActivities(req.user!.sub, String(req.params.id));
  res.json({ success: true, data: result });
}

export async function remove(req: Request, res: Response): Promise<void> {
  const deleted = await removeTripActivity(
    req.user!.sub,
    String(req.params.id),
    String(req.params.activityId),
  );
  res.json({ success: true, data: deleted });
}
