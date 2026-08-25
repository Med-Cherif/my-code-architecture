export const orderKeys = {
  all: ["orders"] as const,
  lists: () => [...orderKeys.all, "list"] as const,
  list: (params: unknown = {}) => [...orderKeys.lists(), { params }] as const,
  details: () => [...orderKeys.all, "details"] as const,
  detail: (id: string) => [...orderKeys.details(), id] as const,
  history: (id: string) => [...orderKeys.detail(id), "history"] as const,
  stats: () => [...orderKeys.all, "stats"] as const,
};
