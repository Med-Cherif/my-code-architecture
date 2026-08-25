import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { orderKeys } from "@/orders/apis/keys";

import { paymentKeys } from "./keys";
import { paymentRequests } from "./requests";
import { getRefundableAmount } from "../utils/payment.utils";

export const useGetPaymentsQuery = (params = {}) => {
  return useQuery({
    queryKey: paymentKeys.list(params),
    queryFn: () => paymentRequests.getAll(params),
    placeholderData: (prev) => prev,
  });
};

export const useGetPaymentsStatsQuery = () => {
  return useQuery({
    queryKey: paymentKeys.stats(),
    queryFn: () => paymentRequests.getStats(),
  });
};

export const useGetPaymentDetailsQuery = (id: string) => {
  return useQuery({
    queryKey: paymentKeys.detail(id),
    queryFn: () => paymentRequests.getDetails(id),
    enabled: !!id,
    select(payment) {
      const refundableAmount = getRefundableAmount(payment);
      return {
        ...payment,
        refundableAmount,
        canBeRefunded: refundableAmount > 0,
      };
    },
  });
};

export const useRefundPaymentMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: unknown }) =>
      paymentRequests.refund(id, data),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: paymentKeys.all });
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
};
