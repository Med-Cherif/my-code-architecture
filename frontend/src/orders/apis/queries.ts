import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { orderKeys } from "./keys";
import { orderRequests } from "./requests";
import { isOrderCancellable } from "../utils/order.utils";

export const useGetOrdersQuery = (params = {}) => {
  return useQuery({
    queryKey: orderKeys.list(params),
    queryFn: () => orderRequests.getAll(params),
    placeholderData: (prev) => prev,
  });
};

export const useGetOrdersStatsQuery = () => {
  return useQuery({
    queryKey: orderKeys.stats(),
    queryFn: () => orderRequests.getStats(),
  });
};

export const useGetOrderDetailsQuery = (id: string) => {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () => orderRequests.getDetails(id),
    enabled: !!id,
    select(order) {
      return {
        ...order,
        canBeCancelled: isOrderCancellable(order.status),
        itemsCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
      };
    },
  });
};

export const useGetOrderStatusHistoryQuery = (id: string) => {
  return useQuery({
    queryKey: orderKeys.history(id),
    queryFn: () => orderRequests.getStatusHistory(id),
    enabled: !!id,
  });
};

export const useCreateOrderMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: unknown) => orderRequests.create(data),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      queryClient.invalidateQueries({ queryKey: orderKeys.stats() });
    },
  });
};

export const useCancelOrderMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: unknown }) =>
      orderRequests.cancel(id, data),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
};
