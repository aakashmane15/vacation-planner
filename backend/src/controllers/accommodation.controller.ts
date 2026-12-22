import type { Request, Response } from "express";
import {
  addAccommodation,
  listAccommodation,
  deleteAccommodation,
  selectAccommodation,
} from "../services/accommodation.service.js";

export async function add(req: Request, res: Response): Promise<void> {
  const option = await addAccommodation(
    req.user!.sub,
    String(req.params.id),
    req.body,
  );
  res
    .status(201)
    .json({ success: true, data: { accommodationOption: option } });
}

export async function list(req: Request, res: Response): Promise<void> {
  const accommodations = await listAccommodation(
    req.user!.sub,
    String(req.params.id),
  );
  res.json({ success: true, data: { accommodations } });
}

export async function remove(req: Request, res: Response): Promise<void> {
  const deleted = await deleteAccommodation(
    req.user!.sub,
    String(req.params.id),
    String(req.params.accommodationId),
  );
  res.json({ success: true, data: deleted });
}

export async function select(req: Request, res: Response): Promise<void> {
  const result = await selectAccommodation(
    req.user!.sub,
    String(req.params.id),
    req.body,
  );
  res.json({ success: true, data: { trip: result } });
}
