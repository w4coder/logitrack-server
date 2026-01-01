import { Router } from "express";
import { requireAuth } from "../auth/middleware";
import { requireScope } from "../auth/authorize";
import { listConvoys } from "../services/convoys.service";
import { listItems } from "../services/items.service";
import { Status } from "../types";

export const kpiRouter = Router();

kpiRouter.get(
  "/",
  requireAuth(),
  requireScope("items:read", "convoys:read"),
  async (_req, res) => {
    const [items, convoys] = await Promise.all([listItems(), listConvoys()]);
    const todayKey = new Date().toDateString();
    const deliveredToday = items.filter(item => {
      if (item.status !== Status.DELIVERED) return false;
      const delivered = [...(item.history ?? [])]
        .reverse()
        .find(event => event.status === Status.DELIVERED);
      return delivered ? new Date(delivered.date).toDateString() === todayKey : false;
    }).length;

    res.json({
      totalItems: items.length,
      activeConvoys: convoys.filter(
        convoy => ![Status.DELIVERED, Status.CANCELLED].includes(convoy.status)
      ).length,
      deliveredToday,
      exceptions: items.filter(item => item.status === Status.EXCEPTION).length,
    });
  }
);
