import { create } from "zustand";

import { SessionStatus } from "@/common/interfaces/session.d";
import { tokenStorage } from "@/common/apis/http-client";

interface AuthStore {
  isAuth: boolean;
  sessionStatus: SessionStatus | null;

  onAuth: (accessToken: string, refreshToken: string) => void;
  onLogout: () => void;
  onSessionExpired: () => void;
  onSessionSuspended: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  isAuth: !!localStorage.getItem("access_token"),
  sessionStatus: null,
  onAuth(accessToken, refreshToken) {
    tokenStorage.setTokens(accessToken, refreshToken);
    set({ isAuth: true, sessionStatus: SessionStatus.ACTIVE });
  },
  onLogout() {
    tokenStorage.clearTokens();
    set({ isAuth: false, sessionStatus: null });
  },
  onSessionExpired() {
    set({ sessionStatus: SessionStatus.EXPIRED });
  },
  onSessionSuspended() {
    set({ sessionStatus: SessionStatus.SUSPENDED });
  },
}));
