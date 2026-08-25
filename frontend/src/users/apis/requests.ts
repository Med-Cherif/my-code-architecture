import { httpClient } from "@/common/apis/http-client";
import type {
  ApiPaginatedResponse,
  ApiResponse,
} from "@/common/interfaces/api";
import type { User, UserStats } from "../interfaces/user";

export const userRequests = {
  getAll: async (params = {}) => {
    const response = await httpClient.get<ApiPaginatedResponse<User>>("/users", {
      params,
    });
    return response.data;
  },
  getStats: async () => {
    const response = await httpClient.get<ApiResponse<UserStats>>(
      "/users/stats",
    );
    return response.data.data;
  },
  getDetails: async (id: string) => {
    const response = await httpClient.get<ApiResponse<User>>(`/users/${id}`);
    return response.data.data;
  },
  create: async (data: unknown) => {
    const response = await httpClient.post("/users", data);
    return response.data;
  },
  update: async (id: string, data: unknown) => {
    const response = await httpClient.patch(`/users/${id}`, data);
    return response.data;
  },
  suspend: async (id: string) => {
    const response = await httpClient.patch(`/users/${id}/suspend`);
    return response.data;
  },
  activate: async (id: string) => {
    const response = await httpClient.patch(`/users/${id}/activate`);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await httpClient.delete(`/users/${id}`);
    return response.data;
  },
};
