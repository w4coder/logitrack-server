export const stripPrivateFields = <T extends Record<string, any>>(
  entity: T,
  canSeePrivate: boolean
): T => {
  if (canSeePrivate) return entity;

  const clone = { ...entity };
  delete clone.privateDescription;
  return clone;
};
