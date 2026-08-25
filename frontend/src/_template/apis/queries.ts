import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { thingKeys } from "./keys";
import { thingRequests } from "./requests";

export const useGetThingsQuery = (params = {}) => {
  return useQuery({
    queryKey: thingKeys.list(params),
    queryFn: () => thingRequests.getAll(params),
    placeholderData: (prev) => prev,
  });
};

export const useGetThingDetailsQuery = (id: string) => {
  return useQuery({
    queryKey: thingKeys.detail(id),
    queryFn: () => thingRequests.getDetails(id),
    enabled: !!id,
  });
};

export const useCreateThingMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: unknown) => thingRequests.create(data),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: thingKeys.lists() });
    },
  });
};

export const useUpdateThingMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: unknown }) =>
      thingRequests.update(id, data),
    onSuccess(_, variables) {
      queryClient.invalidateQueries({ queryKey: thingKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: thingKeys.detail(variables.id),
      });
    },
  });
};

export const useDeleteThingMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => thingRequests.delete(id),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: thingKeys.all });
    },
  });
};
