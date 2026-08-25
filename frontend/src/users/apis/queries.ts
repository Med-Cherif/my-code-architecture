import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { ApiPaginatedResponse } from "@/common/interfaces/api";

import { userKeys } from "./keys";
import { userRequests } from "./requests";
import { UserStatus } from "../interfaces/user.d";
import type { User } from "../interfaces/user";

export const useGetUsersQuery = (params = {}) => {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => userRequests.getAll(params),
    placeholderData: (prev) => prev,
  });
};

export const useGetUsersStatsQuery = () => {
  return useQuery({
    queryKey: userKeys.stats(),
    queryFn: () => userRequests.getStats(),
  });
};

export const useGetUserDetailsQuery = (id: string) => {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => userRequests.getDetails(id),
    enabled: !!id,
  });
};

export const useCreateUserMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: unknown) => userRequests.create(data),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
      queryClient.invalidateQueries({ queryKey: userKeys.stats() });
    },
  });
};

export const useUpdateUserMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: unknown }) =>
      userRequests.update(id, data),
    onSuccess(_, variables) {
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
      queryClient.invalidateQueries({ queryKey: userKeys.detail(variables.id) });
    },
  });
};

const setUserStatusInCache = (
  queryClient: ReturnType<typeof useQueryClient>,
  id: string,
  status: UserStatus,
) => {
  queryClient.setQueryData<User>(userKeys.detail(id), (old) =>
    old ? { ...old, status } : old,
  );

  queryClient.setQueriesData<ApiPaginatedResponse<User>>(
    { queryKey: userKeys.lists() },
    (old) =>
      old
        ? {
            ...old,
            data: old.data.map((user) =>
              user.id === id ? { ...user, status } : user,
            ),
          }
        : old,
  );

  queryClient.invalidateQueries({ queryKey: userKeys.stats() });
};

export const useSuspendUserMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => userRequests.suspend(id),
    onSuccess(_, id) {
      setUserStatusInCache(queryClient, id, UserStatus.SUSPENDED);
    },
  });
};

export const useActivateUserMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => userRequests.activate(id),
    onSuccess(_, id) {
      setUserStatusInCache(queryClient, id, UserStatus.ACTIVE);
    },
  });
};

export const useDeleteUserMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => userRequests.delete(id),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
  });
};
