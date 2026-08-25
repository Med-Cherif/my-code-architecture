import { httpClient } from "@/common/apis/http-client";
import type { ApiResponse } from "@/common/interfaces/api";
import type { LoginResult } from "../interfaces/auth";

export const authRequests = {
  login: async (data: unknown) => {
    const response = await httpClient.post<ApiResponse<LoginResult>>(
      "/auth/login",
      data,
    );
    return response.data.data;
  },
  checkOtp: async (data: unknown) => {
    const response = await httpClient.post("/auth/check-otp", data);
    return response.data.data;
  },
  resendOtp: async (data: unknown) => {
    const response = await httpClient.post("/auth/resend-otp", data);
    return response.data;
  },
  forgotPassword: async (data: unknown) => {
    const response = await httpClient.post("/auth/forgot-password", data);
    return response.data;
  },
  resetPassword: async (data: unknown) => {
    const response = await httpClient.post("/auth/reset-password", data);
    return response.data;
  },
  logout: async () => {
    const response = await httpClient.post("/auth/logout");
    return response.data;
  },
};
