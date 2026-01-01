import { randomUUID } from "node:crypto";
import { getCollection } from "../db/mongo";
import type { Client } from "../types";
import { stripMongoId, stripMongoIds } from "./db.utils";

const clientsCollection = () => getCollection<Client>("clients");

export const listClients = async () =>
  stripMongoIds(await clientsCollection().find({}).toArray());

export const findClientById = async (id: string) =>
  stripMongoId(await clientsCollection().findOne({ id }));

export const createClient = async (payload: Client): Promise<Client> => {
  const client: Client = {
    ...payload,
    id: payload.id ?? `c-${randomUUID()}`,
  };
  await clientsCollection().insertOne(client);
  return client;
};

export const updateClient = async (
  id: string,
  updates: Partial<Client>
): Promise<Client | null> => {
  const existing = await clientsCollection().findOne({ id });
  const base = stripMongoId(existing);
  if (!base) return null;

  const updated: Client = {
    ...base,
    ...updates,
    id: base.id,
  };

  await clientsCollection().updateOne({ id }, { $set: updated });
  return updated;
};
