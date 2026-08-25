import { httpClient } from "@/common/apis/http-client";
import type {
  ApiPaginatedResponse,
  ApiResponse,
} from "@/common/interfaces/api";
import type { Order, OrderStats, OrderStatusHistory } from "../interfaces/order";

export const orderRequests = {
  getAll: async (params = {}) => {
    const response = await httpClient.get<ApiPaginatedResponse<Order>>(
      "/orders",
      { params },
    );
    return response.data;
  },
  getStats: async () => {
    const response = await httpClient.get<ApiResponse<OrderStats>>(
      "/orders/stats",
    );
    return response.data.data;
  },
  getDetails: async (id: string) => {
    const response = await httpClient.get<ApiResponse<Order>>(`/orders/${id}`);
    return response.data.data;
  },
  getStatusHistory: async (id: string) => {
    const response = await httpClient.get<ApiResponse<OrderStatusHistory[]>>(
      `/orders/${id}/history`,
    );
    return response.data.data;
  },
  create: async (data: unknown) => {
    const response = await httpClient.post("/orders", data);
    return response.data;
  },
  cancel: async (id: string, data: unknown) => {
    const response = await httpClient.patch(`/orders/${id}/cancel`, data);
    return response.data;
  },
};
