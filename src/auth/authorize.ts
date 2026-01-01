import { Request, Response, NextFunction } from "express";
import { Scope } from "../types";

export const requireScope =
  (...required: Scope[]) =>
  (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;

    if (!user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const hasAll = required.every(scope =>
      user.scopes?.includes(scope)
    );

    if (!hasAll) {
      return res.status(403).json({
        error: "Forbidden",
        missingScopes: required.filter(s => !user.scopes.includes(s)),
      });
    }

    next();
  };
