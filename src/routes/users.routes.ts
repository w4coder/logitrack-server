import { Router } from "express";
import { randomUUID } from "node:crypto";
import { requireAuth } from "../auth/middleware";
import { requireScope } from "../auth/authorize";
import { ROLE_SCOPES } from "../auth/scopes";
import {
  createUser,
  findUserByEmail,
  findUsersByRole,
  listUsers,
  updateUser,
} from "../services/users.service";
import { Role, Scope } from "../types";

const isRole = (value: unknown): value is Role =>
  typeof value === "string" && Object.values(Role).includes(value as Role);

export const usersRouter = Router();

/**
 * GET /api/users
 * ADMIN only
 */
usersRouter.get(
  "/",
  requireAuth(),
  requireScope("users:manage"),
  async (_req, res) => {
    const storedUsers = await listUsers();
    res.json(storedUsers);
  }
);

/**
 * GET /api/users/transporters
 */
usersRouter.get(
  "/transporters",
  requireAuth(),
  requireScope("users:manage"),
  async (_req, res) => {
    const transporters = await findUsersByRole(Role.TRANSPORTER);
    res.json(transporters);
  }
);

/**
 * GET /api/users/clients
 */
usersRouter.get(
  "/clients",
  requireAuth(),
  requireScope("users:manage"),
  async (_req, res) => {
    const clients = await findUsersByRole(Role.CLIENT);
    res.json(clients);
  }
);

/**
 * POST /api/users
 * ADMIN creates users (client / transporter / admin)
 */
usersRouter.post(
  "/",
  requireAuth(),
  requireScope("users:manage"),
  async (req, res) => {
    const {
      email,
      password,
      name,
      role,
      scopes,
      avatar,
    }: {
      email: string;
      password: string;
      name: string;
      role: Role;
      scopes?: Scope[];
      avatar?: string;
    } = req.body;

    if (!email || !password || !name || !role) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (!isRole(role)) {
      return res.status(400).json({ error: "Invalid role" });
    }

    const exists = await findUserByEmail(email);
    if (exists) {
      return res.status(409).json({ error: "User already exists" });
    }

    const user = {
      id: `u-${randomUUID()}`,
      email,
      name,
      role,
      scopes: scopes ?? ROLE_SCOPES[role],
      avatar,
      createdAt: new Date().toISOString(),
    };

    const created = await createUser(user);
    res.status(201).json(created);
  }
);

/**
 * PATCH /api/users/:id
 * ADMIN only
 */
usersRouter.patch(
  "/:id",
  requireAuth(),
  requireScope("users:manage"),
  async (req, res) => {
    const { name, email, role, scopes, avatar } = req.body as {
      name?: string;
      email?: string;
      role?: Role;
      scopes?: Scope[];
      avatar?: string;
    };

    if (role && !isRole(role)) {
      return res.status(400).json({ error: "Invalid role" });
    }

    const updates = {
      ...(name ? { name } : {}),
      ...(email ? { email } : {}),
      ...(typeof avatar !== "undefined" ? { avatar } : {}),
      ...(role
        ? { role, scopes: scopes ?? ROLE_SCOPES[role] }
        : scopes
        ? { scopes }
        : {}),
    };

    const updated = await updateUser(req.params.id, updates);
    if (!updated) return res.status(404).json({ error: "User not found" });
    res.json(updated);
  }
);
