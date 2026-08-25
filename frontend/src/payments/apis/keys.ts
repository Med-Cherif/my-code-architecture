export const paymentKeys = {
  all: ["payments"] as const,
  lists: () => [...paymentKeys.all, "list"] as const,
  list: (params: unknown = {}) => [...paymentKeys.lists(), { params }] as const,
  details: () => [...paymentKeys.all, "details"] as const,
  detail: (id: string) => [...paymentKeys.details(), id] as const,
  stats: () => [...paymentKeys.all, "stats"] as const,
};
