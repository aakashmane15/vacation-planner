import type { Request, Response } from "express";
import {
  createTrip,
  listTrips,
  getTripById,
  updateTrip,
  deleteTrip,
} from "../services/trip.service.js";

export async function create(req: Request, res: Response): Promise<void> {
  const trip = await createTrip(req.user!.sub, req.body);
  res.status(201).json({ success: true, data: { trip } });
}

export async function list(req: Request, res: Response): Promise<void> {
  const trips = await listTrips(req.user!.sub);
  res.json({ success: true, data: { trips } });
}

export async function detail(req: Request, res: Response): Promise<void> {
  const trip = await getTripById(req.user!.sub, String(req.params.id));
  res.json({ success: true, data: { trip } });
}

export async function update(req: Request, res: Response): Promise<void> {
  const trip = await updateTrip(req.user!.sub, String(req.params.id), req.body);
  res.json({ success: true, data: { trip } });
}

export async function remove(req: Request, res: Response): Promise<void> {
  const deleted = await deleteTrip(req.user!.sub, String(req.params.id));
  res.json({ success: true, data: deleted });
}
