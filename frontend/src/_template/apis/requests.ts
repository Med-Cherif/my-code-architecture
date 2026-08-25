import { httpClient } from "@/common/apis/http-client";
import type {
  ApiPaginatedResponse,
  ApiResponse,
} from "@/common/interfaces/api";
import type { Thing } from "../interfaces/thing";

export const thingRequests = {
  getAll: async (params = {}) => {
    const response = await httpClient.get<ApiPaginatedResponse<Thing>>(
      "/things",
      { params },
    );
    return response.data;
  },
  getDetails: async (id: string) => {
    const response = await httpClient.get<ApiResponse<Thing>>(`/things/${id}`);
    return response.data.data;
  },
  create: async (data: unknown) => {
    const response = await httpClient.post("/things", data);
    return response.data;
  },
  update: async (id: string, data: unknown) => {
    const response = await httpClient.patch(`/things/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await httpClient.delete(`/things/${id}`);
    return response.data;
  },
};
