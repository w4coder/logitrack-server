import { randomUUID } from "node:crypto";
import { getCollection } from "../db/mongo";
import type { Item } from "../types";
import { Status } from "../types";
import { stripMongoId, stripMongoIds } from "./db.utils";

const itemsCollection = () => getCollection<Item>("items");
const convoysCollection = () =>
  getCollection<{ id: string; items?: string[] }>("convoys");

const removeItemFromConvoy = async (convoyId: string, itemId: string) => {
  const convoy = await convoysCollection().findOne({ id: convoyId });
  if (!convoy?.items?.includes(itemId)) return;
  const nextItems = convoy.items.filter((entry) => entry !== itemId);
  await convoysCollection().updateOne(
    { id: convoyId },
    { $set: { items: nextItems } }
  );
};

const addItemToConvoy = async (convoyId: string, itemId: string) => {
  const convoy = await convoysCollection().findOne({ id: convoyId });
  if (!convoy) return;
  if (convoy.items?.includes(itemId)) return;
  const nextItems = [...(convoy.items ?? []), itemId];
  await convoysCollection().updateOne(
    { id: convoyId },
    { $set: { items: nextItems } }
  );
};

export const listItems = async () =>
  stripMongoIds(await itemsCollection().find({}).toArray());

export const findItemById = async (id: string) =>
  stripMongoId(await itemsCollection().findOne({ id }));

export const findItemByPublicId = async (publicId: string) =>
  stripMongoId(await itemsCollection().findOne({ publicId }));

export const findItemsByConvoyId = async (convoyId: string) =>
  stripMongoIds(await itemsCollection().find({ convoyId }).toArray());

export const findItemsByClientId = async (clientId: string) =>
  stripMongoIds(await itemsCollection().find({ clientId }).toArray());

export const createItem = async (payload: Item): Promise<Item> => {
  const item = { ...payload, id: payload.id ?? `i-${randomUUID()}` };
  await itemsCollection().insertOne(item);

  if (item.convoyId) {
    await addItemToConvoy(item.convoyId, item.id);
  }

  return item;
};

export const updateItem = async (
  id: string,
  updates: Partial<Item>
): Promise<Item | null> => {
  const existing = await itemsCollection().findOne({ id });
  const base = stripMongoId(existing);
  if (!base) return null;

  const timestamp = new Date().toISOString();
  const hasConvoyUpdate = Object.prototype.hasOwnProperty.call(
    updates,
    "convoyId"
  );
  const nextConvoyId = hasConvoyUpdate ? updates.convoyId : base.convoyId;
  const previousConvoyId = base.convoyId;

  const updated: Item = {
    ...base,
    ...updates,
    id: base.id,
    convoyId: nextConvoyId,
  };

  if (updates.status === Status.DELIVERED_WAITING && base.convoyId) {
    const siblings = await itemsCollection()
      .find({ convoyId: base.convoyId, id: { $ne: base.id } })
      .toArray();

    for (const sibling of siblings) {
      if (
        !sibling.destinationLocation ||
        [Status.DELIVERED, Status.DELIVERED_WAITING].includes(sibling.status)
      ) {
        continue;
      }

      const history = sibling.locationHistory ?? [];
      const alreadyLogged = history.some(
        (entry) =>
          entry.latitude === sibling.destinationLocation!.latitude &&
          entry.longitude === sibling.destinationLocation!.longitude
      );

      if (!alreadyLogged) {
        const nextHistory = [
          ...history,
          { ...sibling.destinationLocation, date: timestamp },
        ];
        await itemsCollection().updateOne(
          { id: sibling.id },
          { $set: { locationHistory: nextHistory } }
        );
      }
    }
  }

  await itemsCollection().updateOne({ id }, { $set: updated });

  if (hasConvoyUpdate && previousConvoyId !== nextConvoyId) {
    if (previousConvoyId) {
      await removeItemFromConvoy(previousConvoyId, id);
    }
    if (nextConvoyId) {
      await addItemToConvoy(nextConvoyId, id);
    }
  }

  return updated;
};
