import { Role, Scope } from "../types";

export const ROLE_SCOPES: Record<Role, Scope[]> = {
  [Role.ADMIN]: [
    "maps",
    "private:data",
    "items:read",
    "items:write",
    "convoys:read",
    "convoys:write",
    "users:manage",
  ],

  [Role.TRANSPORTER]: [
    "maps",
    "items:read",
    "items:write",
    "convoys:read",
    "convoys:write",
  ],

  [Role.CLIENT]: [
    "items:read",
  ],
};
