import { Router } from "express";
import { randomUUID } from "node:crypto";
import { requireAuth } from "../auth/middleware";
import { requireScope } from "../auth/authorize";
import {
  createItem,
  findItemByPublicId,
  listItems,
  updateItem,
} from "../services/items.service";
import { stripPrivateFields } from "../utils/sanitize";
import type { Item } from "../types";

export const itemsRouter = Router();

itemsRouter.get(
  "/",
  requireAuth(),
  requireScope("items:read"),
  async (req, res) => {
    const canSeePrivate = req.user?.scopes.includes("private:data") ?? false;
    const storedItems = await listItems();
    res.json(storedItems.map(i => stripPrivateFields(i, canSeePrivate)));
  }
);

itemsRouter.get(
  "/:publicId",
  requireAuth(),
  requireScope("items:read"),
  async (req, res) => {
    const item = await findItemByPublicId(req.params.publicId);
    if (!item) return res.status(404).json({ error: "Item not found" });

    const canSeePrivate = req.user?.scopes.includes("private:data") ?? false;
    res.json(stripPrivateFields(item, canSeePrivate));
  }
);

itemsRouter.post(
  "/",
  requireAuth(),
  requireScope("items:write"),
  async (req, res) => {
    const payload = req.body as Partial<Item>;

    if (!payload.name || !payload.clientId || !payload.publicId || !payload.status) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const item: Item = {
      id: payload.id ?? `i-${randomUUID()}`,
      publicId: payload.publicId,
      name: payload.name,
      description: payload.description ?? "",
      clientId: payload.clientId,
      weight: payload.weight ?? 0,
      status: payload.status,
      convoyId: payload.convoyId,
      history: payload.history ?? [],
      destination: payload.destination,
      originLocation: payload.originLocation,
      currentLocation: payload.currentLocation,
      destinationLocation: payload.destinationLocation,
      locationHistory: payload.locationHistory,
    };

    const created = await createItem(item);
    res.status(201).json(created);
  }
);

itemsRouter.patch(
  "/:id",
  requireAuth(),
  requireScope("items:write"),
  async (req, res) => {
    const updated = await updateItem(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: "Item not found" });
    res.json(updated);
  }
);
