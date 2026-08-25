import { httpClient } from "@/common/apis/http-client";
import type {
  ApiPaginatedResponse,
  ApiResponse,
} from "@/common/interfaces/api";
import type { Payment, PaymentStats } from "../interfaces/payment";

export const paymentRequests = {
  getAll: async (params = {}) => {
    const response = await httpClient.get<ApiPaginatedResponse<Payment>>(
      "/payments",
      { params },
    );
    return response.data;
  },
  getStats: async () => {
    const response = await httpClient.get<ApiResponse<PaymentStats>>(
      "/payments/stats",
    );
    return response.data.data;
  },
  getDetails: async (id: string) => {
    const response = await httpClient.get<ApiResponse<Payment>>(
      `/payments/${id}`,
    );
    return response.data.data;
  },
  refund: async (id: string, data: unknown) => {
    const response = await httpClient.post(`/payments/${id}/refund`, data);
    return response.data;
  },
};
