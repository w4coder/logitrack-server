import { randomUUID } from "node:crypto";
import { getCollection } from "../db/mongo";
import type { Destination } from "../types";
import { stripMongoId, stripMongoIds } from "./db.utils";

const destinationsCollection = () => getCollection<Destination>("destinations");

const withLabel = (name: string, destination: Destination["location"]) => ({
  ...destination,
  label: destination.label || name,
});

export const listDestinations = async () =>
  stripMongoIds(await destinationsCollection().find({}).toArray());

export const findDestinationById = async (id: string) =>
  stripMongoId(await destinationsCollection().findOne({ id }));

export const createDestination = async (
  payload: Omit<Destination, "id"> & { id?: string }
): Promise<Destination> => {
  const destination: Destination = {
    id: payload.id ?? `dst-${randomUUID()}`,
    name: payload.name,
    location: withLabel(payload.name, payload.location),
  };
  await destinationsCollection().insertOne(destination);
  return destination;
};

export const updateDestination = async (
  id: string,
  updates: Partial<Destination>
): Promise<Destination | null> => {
  const existing = await destinationsCollection().findOne({ id });
  const base = stripMongoId(existing);
  if (!base) return null;

  const nextName = updates.name ?? base.name;
  const nextLocation = updates.location
    ? withLabel(nextName, updates.location)
    : base.location
    ? { ...base.location, label: nextName }
    : base.location;

  const updated: Destination = {
    ...base,
    ...updates,
    id: base.id,
    name: nextName,
    location: nextLocation,
  };

  await destinationsCollection().updateOne({ id }, { $set: updated });
  return updated;
};

export const deleteDestination = async (id: string): Promise<boolean> => {
  const result = await destinationsCollection().deleteOne({ id });
  return result.deletedCount > 0;
};
