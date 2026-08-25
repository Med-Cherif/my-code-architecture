import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios";
import { v4 as uuid } from "uuid";

import { useAuthStore } from "@/common/stores/auth.store";
import { ErrorCodes } from "@/common/interfaces/error.d";

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";
const DEVICE_ID_KEY = "x-device-id";

const REFRESH_ENDPOINT = "/auth/tokens/refresh";

const ROUTES_EXCLUDED_FROM_TOKEN_REFRESH = [
  "/auth/login",
  "/auth/check-otp",
  "/auth/resend-otp",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/set-password",
  REFRESH_ENDPOINT,
];

export const tokenStorage = {
  getAccessToken: () => localStorage.getItem(ACCESS_TOKEN_KEY),
  getRefreshToken: () => localStorage.getItem(REFRESH_TOKEN_KEY),
  setTokens: (accessToken: string, refreshToken: string) => {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  },
  clearTokens: () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
  getDeviceId: () => {
    let deviceId = localStorage.getItem(DEVICE_ID_KEY);
    if (!deviceId) {
      deviceId = uuid();
      localStorage.setItem(DEVICE_ID_KEY, deviceId);
    }
    return deviceId;
  },
};

function isExcludedFromRefresh(requestUrl: string | undefined): boolean {
  if (!requestUrl) return false;

  const path = requestUrl.replace(/^https?:\/\/[^/]+/, "") || "/";
  return ROUTES_EXCLUDED_FROM_TOKEN_REFRESH.some((route) =>
    path.startsWith(route),
  );
}

function shouldRefreshToken(error: AxiosError): boolean {
  if (error.response?.status !== 401) return false;

  const errorCode =
    (error.response?.data as { errorCode?: string } | undefined)?.errorCode ??
    "";
  if (errorCode.startsWith("AUTH401")) return false;

  return !isExcludedFromRefresh(error.config?.url);
}

export const httpClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

const refreshHttpClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

interface QueueItem {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}

let isRefreshing = false;
let failedQueue: QueueItem[] = [];

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach((promise) => {
    if (error) promise.reject(error);
    else promise.resolve(token as string);
  });
  failedQueue = [];
}

async function refreshAccessToken(): Promise<string> {
  const response = await refreshHttpClient.post(
    REFRESH_ENDPOINT,
    {},
    {
      headers: {
        Authorization: `Bearer ${tokenStorage.getRefreshToken()}`,
        [DEVICE_ID_KEY]: tokenStorage.getDeviceId(),
      },
    },
  );

  const { access_token, refresh_token } = response.data.data;
  tokenStorage.setTokens(access_token, refresh_token);

  return access_token;
}

async function handleTokenRefresh(originalRequest: InternalAxiosRequestConfig) {
  if (isRefreshing) {
    return new Promise<string>((resolve, reject) => {
      failedQueue.push({ resolve, reject });
    }).then((token) => {
      originalRequest.headers.Authorization = `Bearer ${token}`;
      return httpClient(originalRequest);
    });
  }

  isRefreshing = true;

  try {
    const newAccessToken = await refreshAccessToken();
    processQueue(null, newAccessToken);
    originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
    return httpClient(originalRequest);
  } catch (refreshError) {
    processQueue(refreshError, null);
    tokenStorage.clearTokens();
    useAuthStore.getState().onSessionExpired();
    return Promise.reject(refreshError);
  } finally {
    isRefreshing = false;
  }
}

httpClient.interceptors.request.use((config) => {
  const accessToken = tokenStorage.getAccessToken();
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  config.headers[DEVICE_ID_KEY] = tokenStorage.getDeviceId();
  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config;
    if (!originalRequest) return Promise.reject(error);

    if (shouldRefreshToken(error)) {
      return handleTokenRefresh(originalRequest);
    }

    const errorCode = (error.response?.data as { errorCode?: string } | undefined)
      ?.errorCode;
    if (
      error.response?.status === 401 &&
      errorCode === ErrorCodes.AUTH401_USER_SUSPENDED
    ) {
      useAuthStore.getState().onSessionSuspended();
    }

    return Promise.reject(error);
  },
);
