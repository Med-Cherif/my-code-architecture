export const thingKeys = {
  all: ["things"] as const,
  lists: () => [...thingKeys.all, "list"] as const,
  list: (params: unknown = {}) => [...thingKeys.lists(), { params }] as const,
  details: () => [...thingKeys.all, "details"] as const,
  detail: (id: string) => [...thingKeys.details(), id] as const,
  stats: () => [...thingKeys.all, "stats"] as const,
};
