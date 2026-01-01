import { randomUUID } from "node:crypto";
import { getCollection } from "../db/mongo";
import { ObjectId } from "mongodb";
import { Role } from "../types";
import type { Scope, User } from "../types";
import { ROLE_SCOPES } from "../auth/scopes";

type AuthUserDoc = {
  id: string;
  name: string;
  email: string;
  role?: Role;
  scopes?: Scope[];
  image?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
  emailVerified?: boolean;
};

const usersCollection = () => getCollection<AuthUserDoc>("user");

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const resolveRole = (value: unknown): Role =>
  typeof value === "string" && Object.values(Role).includes(value as Role)
    ? (value as Role)
    : Role.CLIENT;

const normalizeDate = (value?: Date | string) => {
  if (!value) return undefined;
  if (value instanceof Date) return value.toISOString();
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? undefined : new Date(parsed).toISOString();
};

const normalizeUserDoc = (
  doc: (AuthUserDoc & { _id?: unknown }) | null
): AuthUserDoc | null => {
  if (!doc) return null;
  const { _id, ...rest } = doc as AuthUserDoc & { _id?: unknown };
  const hasId = typeof rest.id === "string" && rest.id.length > 0;
  if (hasId) return rest;
  if (!_id) return rest;
  const id =
    typeof _id === "string"
      ? _id
      : typeof (_id as { toString?: () => string }).toString === "function"
      ? (_id as { toString: () => string }).toString()
      : "";
  return id ? { ...rest, id } : rest;
};

const buildUserIdQuery = (id: string) => {
  const clauses: Array<Record<string, unknown>> = [{ id }, { _id: id }];
  if (ObjectId.isValid(id)) {
    clauses.push({ _id: new ObjectId(id) });
  }
  return { $or: clauses };
};

const toUser = (doc: (AuthUserDoc & { _id?: unknown }) | null): User | null => {
  const normalized = normalizeUserDoc(doc);
  if (!normalized) return null;
  if (!normalized.id) return null;
  const role = resolveRole(normalized.role);
  return {
    id: normalized.id,
    name: normalized.name,
    email: normalized.email,
    role,
    scopes: normalized.scopes ?? ROLE_SCOPES[role],
    avatar: normalized.image,
    createdAt: normalizeDate(normalized.createdAt),
  };
};

const toUsers = (docs: Array<AuthUserDoc & { _id?: unknown }>) =>
  docs
    .map(doc => toUser(doc))
    .filter((user): user is User => Boolean(user));

export const listUsers = async () =>
  toUsers(await usersCollection().find({}).toArray());

export const findUserById = async (id: string) =>
  toUser(await usersCollection().findOne(buildUserIdQuery(id)));

export const findUsersByRole = async (role: Role) => {
  const query =
    role === Role.CLIENT
      ? { $or: [{ role }, { role: { $exists: false } }, { role: null }] }
      : { role };
  return toUsers(await usersCollection().find(query).toArray());
};

export const findUserByEmail = async (email: string) =>
  toUser(
    await usersCollection().findOne({
      email: { $regex: `^${escapeRegex(email)}$`, $options: "i" },
    })
  );

export const createUser = async (payload: User): Promise<User> => {
  const role = resolveRole(payload.role);
  const timestamp = new Date();
  const userDoc: AuthUserDoc = {
    id: payload.id ?? `u-${randomUUID()}`,
    name: payload.name,
    email: payload.email,
    role,
    scopes: payload.scopes ?? ROLE_SCOPES[role],
    image: payload.avatar,
    emailVerified: false,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  await usersCollection().insertOne(userDoc);
  return toUser(userDoc) as User;
};

export const updateUser = async (
  id: string,
  updates: Partial<User>
): Promise<User | null> => {
  const existing = await usersCollection().findOne(buildUserIdQuery(id));
  const base = normalizeUserDoc(existing);
  if (!base) return null;

  const role = resolveRole(
    Object.prototype.hasOwnProperty.call(updates, "role")
      ? updates.role
      : base.role
  );
  const updated: AuthUserDoc = {
    ...base,
    ...updates,
    role,
    scopes: updates.scopes ?? base.scopes ?? ROLE_SCOPES[role],
    image: Object.prototype.hasOwnProperty.call(updates, "avatar")
      ? updates.avatar
      : base.image,
    updatedAt: new Date(),
  };

  await usersCollection().updateOne(buildUserIdQuery(id), { $set: updated });
  return toUser(updated);
};
