import { Router } from "express";
import { randomUUID } from "node:crypto";
import { requireAuth } from "../auth/middleware";
import { requireScope } from "../auth/authorize";
import {
  createClient,
  findClientById,
  listClients,
  updateClient,
} from "../services/clients.service";
import { findItemsByClientId } from "../services/items.service";
import { stripPrivateFields } from "../utils/sanitize";

export const clientsRouter = Router();

clientsRouter.get(
  "/",
  requireAuth(),
  requireScope("items:read"),
  async (_req, res) => {
    const storedClients = await listClients();
    res.json(storedClients);
  }
);

clientsRouter.post(
  "/",
  requireAuth(),
  requireScope("users:manage"),
  async (req, res) => {
    const { id, name, email, company, itemsCount } = req.body as {
      id?: string;
      name?: string;
      email?: string;
      company?: string;
      itemsCount?: number;
    };

    if (!name || !company) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const client = {
      id: id ?? `c-${randomUUID()}`,
      name,
      email: email ?? "",
      company,
      itemsCount: itemsCount ?? 0,
    };

    const created = await createClient(client);
    res.status(201).json(created);
  }
);

clientsRouter.get(
  "/:id",
  requireAuth(),
  requireScope("items:read"),
  async (req, res) => {
    const client = await findClientById(req.params.id);
    if (!client) return res.status(404).json({ error: "Client not found" });
    res.json(client);
  }
);

clientsRouter.patch(
  "/:id",
  requireAuth(),
  requireScope("users:manage"),
  async (req, res) => {
    const { name, email, company, itemsCount } = req.body as {
      name?: string;
      email?: string;
      company?: string;
      itemsCount?: number;
    };

    const updated = await updateClient(req.params.id, {
      ...(name ? { name } : {}),
      ...(typeof email === "string" ? { email } : {}),
      ...(company ? { company } : {}),
      ...(typeof itemsCount === "number" ? { itemsCount } : {}),
    });

    if (!updated) return res.status(404).json({ error: "Client not found" });
    res.json(updated);
  }
);

clientsRouter.get(
  "/:id/items",
  requireAuth(),
  requireScope("items:read"),
  async (req, res) => {
    const client = await findClientById(req.params.id);
    if (!client) return res.status(404).json({ error: "Client not found" });

    const canSeePrivate = req.user?.scopes.includes("private:data") ?? false;
    const clientItems = await findItemsByClientId(client.id);
    res.json(clientItems.map(i => stripPrivateFields(i, canSeePrivate)));
  }
);
