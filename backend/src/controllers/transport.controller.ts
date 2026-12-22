import type { Request, Response } from "express";
import {
  addTransport,
  listTransport,
  deleteTransport,
  selectTransport,
} from "../services/transport.service.js";

export async function add(req: Request, res: Response): Promise<void> {
  const option = await addTransport(
    req.user!.sub,
    String(req.params.id),
    req.body,
  );
  res.status(201).json({ success: true, data: { transportOption: option } });
}

export async function list(req: Request, res: Response): Promise<void> {
  const transport = await listTransport(req.user!.sub, String(req.params.id));
  res.json({ success: true, data: { transport } });
}

export async function remove(req: Request, res: Response): Promise<void> {
  const deleted = await deleteTransport(
    req.user!.sub,
    String(req.params.id),
    String(req.params.transportId),
  );
  res.json({ success: true, data: deleted });
}

export async function select(req: Request, res: Response): Promise<void> {
  const result = await selectTransport(
    req.user!.sub,
    String(req.params.id),
    req.body,
  );
  res.json({ success: true, data: { trip: result } });
}
