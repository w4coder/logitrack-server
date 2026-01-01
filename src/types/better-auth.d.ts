import "better-auth";
import { Role, Scope } from "./index";

declare module "better-auth" {
  interface User {
    role?: Role;
    scopes?: Scope[];
    data?: {
      role?: Role;
      scopes?: Scope[];
    };
  }
}
