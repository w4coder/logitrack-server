import { Router } from "express";
import { randomUUID } from "node:crypto";
import { requireAuth } from "../auth/middleware";
import { requireScope } from "../auth/authorize";
import { buildConvoyItinerary } from "../services/geo.service";
import {
  createConvoy,
  findConvoyByPublicId,
  listConvoys,
  updateConvoy,
} from "../services/convoys.service";
import { findItemsByConvoyId } from "../services/items.service";
import { stripPrivateFields } from "../utils/sanitize";
import type { Convoy } from "../types";

export const convoysRouter = Router();

convoysRouter.get(
  "/",
  requireAuth(),
  requireScope("convoys:read"),
  async (req, res) => {
    const canSeePrivate = req.user?.scopes.includes("private:data") ?? false;
    const storedConvoys = await listConvoys();
    res.json(storedConvoys.map(c => stripPrivateFields(c, canSeePrivate)));
  }
);

convoysRouter.get(
  "/:publicId",
  requireAuth(),
  requireScope("convoys:read"),
  async (req, res) => {
    const convoy = await findConvoyByPublicId(req.params.publicId);
    if (!convoy) return res.status(404).json({ error: "Convoy not found" });

    const canSeePrivate = req.user?.scopes.includes("private:data") ?? false;
    res.json(stripPrivateFields(convoy, canSeePrivate));
  }
);

convoysRouter.get(
  "/:publicId/items",
  requireAuth(),
  requireScope("items:read"),
  async (req, res) => {
    const convoy = await findConvoyByPublicId(req.params.publicId);
    if (!convoy) return res.status(404).json({ error: "Convoy not found" });

    const canSeePrivate = req.user?.scopes.includes("private:data") ?? false;
    const convoyItems = await findItemsByConvoyId(convoy.id);
    res.json(convoyItems.map(i => stripPrivateFields(i, canSeePrivate)));
  }
);

convoysRouter.get(
  "/:publicId/itinerary",
  requireAuth(),
  requireScope("maps"),
  async (req, res) => {
    const convoy = await findConvoyByPublicId(req.params.publicId);
    if (!convoy) return res.status(404).json({ error: "Convoy not found" });

    const convoyItems = await findItemsByConvoyId(convoy.id);
    const itinerary = buildConvoyItinerary(
      convoyItems,
      convoy.locationHistory ?? []
    );
    res.json(itinerary);
  }
);

convoysRouter.post(
  "/",
  requireAuth(),
  requireScope("convoys:write"),
  async (req, res) => {
    const payload = req.body as Partial<Convoy>;

    if (!payload.publicId || !payload.status || !payload.vehicle || !payload.driverName) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const convoy: Convoy = {
      id: payload.id ?? `cv-${randomUUID()}`,
      publicId: payload.publicId,
      transporterId: payload.transporterId ?? "",
      status: payload.status,
      items: payload.items ?? [],
      vehicle: payload.vehicle,
      driverName: payload.driverName,
      description: payload.description,
      privateDescription: payload.privateDescription,
      originLocation: payload.originLocation,
      currentLocation: payload.currentLocation,
      destinationLocation: payload.destinationLocation,
      locationHistory: payload.locationHistory,
      history: payload.history ?? [],
    };

    const created = await createConvoy(convoy);
    res.status(201).json(created);
  }
);

convoysRouter.patch(
  "/:id",
  requireAuth(),
  requireScope("convoys:write"),
  async (req, res) => {
    const updated = await updateConvoy(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: "Convoy not found" });
    res.json(updated);
  }
);
