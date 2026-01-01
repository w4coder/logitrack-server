import { Router } from "express";
import { requireAuth } from "../auth/middleware";
import { requireScope } from "../auth/authorize";
import {
  createDestination,
  deleteDestination,
  findDestinationById,
  listDestinations,
  updateDestination,
} from "../services/destinations.service";
import type { Destination } from "../types";

export const destinationsRouter = Router();

destinationsRouter.get(
  "/",
  requireAuth(),
  requireScope("items:read"),
  async (_req, res) => {
    const destinations = await listDestinations();
    res.json(destinations);
  }
);

destinationsRouter.get(
  "/:id",
  requireAuth(),
  requireScope("items:read"),
  async (req, res) => {
    const destination = await findDestinationById(req.params.id);
    if (!destination) return res.status(404).json({ error: "Destination not found" });
    res.json(destination);
  }
);

destinationsRouter.post(
  "/",
  requireAuth(),
  requireScope("users:manage"),
  async (req, res) => {
    const payload = req.body as Partial<Destination>;
    if (!payload.name || !payload.location) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const created = await createDestination({
      id: payload.id,
      name: payload.name,
      location: payload.location,
    });
    res.status(201).json(created);
  }
);

destinationsRouter.patch(
  "/:id",
  requireAuth(),
  requireScope("users:manage"),
  async (req, res) => {
    const updates = req.body as Partial<Destination>;
    const updated = await updateDestination(req.params.id, updates);
    if (!updated) return res.status(404).json({ error: "Destination not found" });
    res.json(updated);
  }
);

destinationsRouter.delete(
  "/:id",
  requireAuth(),
  requireScope("users:manage"),
  async (req, res) => {
    const removed = await deleteDestination(req.params.id);
    if (!removed) return res.status(404).json({ error: "Destination not found" });
    res.json({ success: true });
  }
);
