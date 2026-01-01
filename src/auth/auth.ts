import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { Role } from "../types";
import { mongoDb } from "../db/mongo";

export const auth = betterAuth({
  baseURL: "http://localhost:3000",
  basePath: "/auth",
  trustedOrigins: ["http://localhost:5173"],
  database: mongodbAdapter(mongoDb),
  emailAndPassword: {
    enabled: true,
  },
  session: {
    expiresIn: 60 * 60 * 24, // 24h
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: Role.CLIENT,
      },
      scopes: {
        type: "string[]",
        required: false,
      },
    },
  },
});
