import { httpClient } from "@/common/apis/http-client";
import type { ApiResponse } from "@/common/interfaces/api";
import type { User } from "@/users/interfaces/user";

export const profileRequests = {
  getProfile: async () => {
    const response = await httpClient.get<ApiResponse<User>>("/profile");

    return response.data.data;
  },
  updateProfile: async (data: unknown) => {
    const response = await httpClient.patch("/profile", data);
    return response.data;
  },
  changePassword: async (data: unknown) => {
    const response = await httpClient.patch("/profile/password", data);
    return response.data;
  },
};
