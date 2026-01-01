import { auth } from "./auth";
import { ROLE_SCOPES } from "./scopes";
import { Request, Response, NextFunction } from "express";
import { Role, AppUser, Scope } from "../types";

export const requireAuth =
  () => async (req: Request, res: Response, next: NextFunction) => {
    // Convert Express headers → Fetch Headers
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (typeof value === "string") {
        headers.set(key, value);
      }
    }

    const session = await auth.api.getSession({ headers });

    if (!session) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const sessionUser = session.user as {
      role?: Role;
      scopes?: Scope[];
      data?: { role?: Role; scopes?: Scope[] };
    };
    const data = sessionUser.data;
    const rawRole = sessionUser.role ?? data?.role;
    const role = Object.values(Role).includes(rawRole as Role)
      ? (rawRole as Role)
      : Role.CLIENT;

    const user: AppUser = {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role,
      scopes: data?.scopes ?? sessionUser.scopes ?? ROLE_SCOPES[role],
    };

    (req as any).user = user;
    next();
  };
