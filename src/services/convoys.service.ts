import { randomUUID } from "node:crypto";
import { getCollection } from "../db/mongo";
import type { Convoy, Item, LocationUpdate } from "../types";
import { stripMongoId, stripMongoIds } from "./db.utils";

const convoysCollection = () => getCollection<Convoy>("convoys");
const itemsCollection = () => getCollection<Item>("items");

const locationsMatch = (
  a?: Convoy["currentLocation"],
  b?: Convoy["currentLocation"]
) =>
  Boolean(
    a &&
      b &&
      a.latitude === b.latitude &&
      a.longitude === b.longitude
  );

const appendLocationIfNew = (
  history: LocationUpdate[] | undefined,
  location: Convoy["currentLocation"] | undefined,
  timestamp: string
) => {
  if (!location) return history;
  const base = history ?? [];
  const alreadyLogged = base.some(
    entry =>
      entry.latitude === location.latitude &&
      entry.longitude === location.longitude
  );
  if (alreadyLogged) return base;
  return [...base, { ...location, date: timestamp }];
};

export const listConvoys = async () =>
  stripMongoIds(await convoysCollection().find({}).toArray());

export const findConvoyById = async (id: string) =>
  stripMongoId(await convoysCollection().findOne({ id }));

export const findConvoyByPublicId = async (publicId: string) =>
  stripMongoId(await convoysCollection().findOne({ publicId }));

export const createConvoy = async (payload: Convoy): Promise<Convoy> => {
  const convoy: Convoy = {
    ...payload,
    id: payload.id ?? `cv-${randomUUID()}`,
    items: payload.items ?? [],
  };

  await convoysCollection().insertOne(convoy);

  if (convoy.items.length > 0) {
    await itemsCollection().updateMany(
      { id: { $in: convoy.items } },
      { $set: { convoyId: convoy.id } }
    );
  }

  return convoy;
};

export const updateConvoy = async (
  id: string,
  updates: Partial<Convoy>
): Promise<Convoy | null> => {
  const existing = await convoysCollection().findOne({ id });
  const base = stripMongoId(existing);
  if (!base) return null;

  const timestamp = new Date().toISOString();
  const hasItemsUpdate = Object.prototype.hasOwnProperty.call(updates, "items");
  const hasCurrentUpdate = Object.prototype.hasOwnProperty.call(
    updates,
    "currentLocation"
  );
  const hasHistoryUpdate = Object.prototype.hasOwnProperty.call(
    updates,
    "locationHistory"
  );

  const nextItems = hasItemsUpdate ? updates.items ?? [] : base.items ?? [];
  const nextHistory = hasHistoryUpdate
    ? updates.locationHistory
    : base.locationHistory;
  const nextCurrent = hasCurrentUpdate ? updates.currentLocation : base.currentLocation;

  const shouldLogCurrent =
    hasCurrentUpdate &&
    updates.currentLocation &&
    !locationsMatch(base.currentLocation, updates.currentLocation);

  const mergedHistory = shouldLogCurrent
    ? appendLocationIfNew(nextHistory, updates.currentLocation, timestamp)
    : nextHistory;

  const updated: Convoy = {
    ...base,
    ...updates,
    id: base.id,
    items: nextItems,
    currentLocation: nextCurrent,
    locationHistory: mergedHistory,
  };

  await convoysCollection().updateOne({ id }, { $set: updated });

  if (hasItemsUpdate) {
    const previousItems = base.items ?? [];
    const removed = previousItems.filter(itemId => !nextItems.includes(itemId));
    const added = nextItems.filter(itemId => !previousItems.includes(itemId));

    if (removed.length > 0) {
      await itemsCollection().updateMany(
        { id: { $in: removed }, convoyId: base.id },
        { $unset: { convoyId: "" } }
      );
    }
    if (added.length > 0) {
      await itemsCollection().updateMany(
        { id: { $in: added } },
        { $set: { convoyId: base.id } }
      );
    }
  }

  return updated;
};
