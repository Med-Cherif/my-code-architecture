import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuthStore } from "@/common/stores/auth.store";

import { profileKeys } from "./keys";
import { profileRequests } from "./requests";

export const useGetProfileQuery = () => {
  const isAuth = useAuthStore((store) => store.isAuth);

  return useQuery({
    queryKey: profileKeys.detail(),
    queryFn: () => profileRequests.getProfile(),
    enabled: isAuth,
    staleTime: 60_000,
  });
};

export const useUpdateProfileMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: unknown) => profileRequests.updateProfile(data),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: profileKeys.all });
    },
  });
};

export const useChangePasswordMutation = () => {
  return useMutation({
    mutationFn: (data: unknown) => profileRequests.changePassword(data),
  });
};
