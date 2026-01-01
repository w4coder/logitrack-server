import express from "express";
import cors from "cors";
import { auth } from "./auth/auth";
import { toNodeHandler } from "better-auth/node";
import { itemsRouter } from "./routes/items.routes";
import { convoysRouter } from "./routes/convoys.routes";
import { usersRouter } from "./routes/users.routes";
import { clientsRouter } from "./routes/clients.routes";
import { kpiRouter } from "./routes/kpi.routes";
import { destinationsRouter } from "./routes/destinations.routes";

export const app = express();

const allowedOrigins = ["http://localhost:5173"];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("CORS blocked"));
    },
    credentials: true,
  })
);
app.use(express.json());

const authHandler = toNodeHandler(auth);
app.use("/auth", (req, res) => {
  void authHandler(req, res);
});
app.use("/api/items", itemsRouter);
app.use("/api/convoys", convoysRouter);
app.use("/api/users", usersRouter);
app.use("/api/clients", clientsRouter);
app.use("/api/kpis", kpiRouter);
app.use("/api/destinations", destinationsRouter);
