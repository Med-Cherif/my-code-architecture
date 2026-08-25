import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useAuthStore } from "@/common/stores/auth.store";

import { authRequests } from "./requests";
import type { AuthTokens, LoginResult } from "../interfaces/auth";

export const useLoginMutation = () => {
  const onAuth = useAuthStore((store) => store.onAuth);

  return useMutation({
    mutationFn: (data: unknown) => authRequests.login(data),
    onSuccess(result: LoginResult) {
      if ("twoFactorAuthEnabled" in result && !result.twoFactorAuthEnabled) {
        const { access_token, refresh_token } = result as AuthTokens & {
          twoFactorAuthEnabled: false;
        };
        onAuth(access_token, refresh_token);
      }
    },
  });
};

export const useCheckOtpMutation = () => {
  const onAuth = useAuthStore((store) => store.onAuth);

  return useMutation({
    mutationFn: (data: unknown) => authRequests.checkOtp(data),
    onSuccess(tokens: AuthTokens) {
      onAuth(tokens.access_token, tokens.refresh_token);
    },
  });
};

export const useResendOtpMutation = () =>
  useMutation({ mutationFn: (data: unknown) => authRequests.resendOtp(data) });

export const useForgotPasswordMutation = () =>
  useMutation({
    mutationFn: (data: unknown) => authRequests.forgotPassword(data),
  });

export const useResetPasswordMutation = () =>
  useMutation({
    mutationFn: (data: unknown) => authRequests.resetPassword(data),
  });

export const useLogoutMutation = () => {
  const queryClient = useQueryClient();
  const onLogout = useAuthStore((store) => store.onLogout);

  return useMutation({
    mutationFn: () => authRequests.logout(),
    onSettled() {
      onLogout();
      queryClient.removeQueries();
    },
  });
};
