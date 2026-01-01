export const stripMongoId = <T extends Record<string, any>>(
  doc: T | null
): T | null => {
  if (!doc) return null;
  const { _id, ...rest } = doc as T & { _id?: unknown };
  return rest as T;
};

export const stripMongoIds = <T extends Record<string, any>>(docs: T[]): T[] =>
  docs.map((doc) => stripMongoId(doc) as T);
