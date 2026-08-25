import { z } from "zod";

export const refundPaymentSchema = (maxAmount: number) =>
  z.object({
    amount: z

      .union([z.string(), z.number()])
      .transform((value) => (typeof value === "string" ? Number(value) : value))
      .refine((value) => !Number.isNaN(value), {
        message: "errors.amount-invalid",
      })
      .refine((value) => value > 0, { message: "errors.amount-min" })
      .refine((value) => value <= maxAmount, { message: "errors.amount-max" }),
    reason: z
      .string({ message: "errors.reason-is-required" })
      .min(5, { message: "errors.reason-is-too-short" }),
  });

export type RefundPaymentFieldValues = z.input<
  ReturnType<typeof refundPaymentSchema>
>;

export type RefundPaymentValues = z.output<
  ReturnType<typeof refundPaymentSchema>
>;
