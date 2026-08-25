import axios from "axios";

import type { ApiErrorResponse } from "@/common/interfaces/api";
import { ErrorCodes } from "@/common/interfaces/error.d";

export const extractAxiosErrorData = (
  error: unknown,
): ApiErrorResponse | null => {
  if (!axios.isAxiosError(error)) return null;
  return (error.response?.data as ApiErrorResponse) ?? null;
};

export const getErrorCode = (error: unknown): ErrorCodes => {
  const data = extractAxiosErrorData(error);
  return (data?.errorCode as ErrorCodes) ?? ErrorCodes.DEFAULT_ERROR_CODE;
};

export const isNotFoundError = (error: unknown) =>
  axios.isAxiosError(error) && error.response?.status === 404;

export const mapErrorCodeToMessageKey = (
  errorCode: ErrorCodes,
  overrides: Partial<Record<ErrorCodes, string>> = {},
): string => {
  if (overrides[errorCode]) return overrides[errorCode] as string;

  const map: Partial<Record<ErrorCodes, string>> = {
    [ErrorCodes.INVALID_CREDENTIALS]: "errors.invalid-credentials",
    [ErrorCodes.AUTH401_USER_SUSPENDED]: "errors.your-account-is-suspended",
    [ErrorCodes.TOKEN_INVALID]: "errors.this-link-is-invalid-or-has-expired",
    [ErrorCodes.USER_NOT_FOUND]: "errors.user-not-found",
    [ErrorCodes.USER_DUPLICATE_FIELDS]: "errors.field-already-exists",
    [ErrorCodes.USER_CANNOT_BE_MODIFIED]: "errors.this-user-cannot-be-modified",
    [ErrorCodes.ORDER_NOT_FOUND]: "errors.order-not-found",
    [ErrorCodes.ORDER_NOT_CANCELLABLE]: "errors.this-order-can-no-longer-be-cancelled",
    [ErrorCodes.PAYMENT_NOT_FOUND]: "errors.payment-not-found",
    [ErrorCodes.PAYMENT_ALREADY_REFUNDED]: "errors.this-payment-was-already-refunded",
    [ErrorCodes.INSUFFICIENT_BALANCE]: "errors.insufficient-balance",
    [ErrorCodes.INSUFFICIENT_PERMISSIONS]: "errors.you-do-not-have-permission-to-do-this",
  };

  return map[errorCode] ?? "errors.error-occurred-try-again";
};
