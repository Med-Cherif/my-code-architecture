import { z } from "zod";

export const cancelOrderSchema = z.object({
  reason: z
    .string({ message: "errors.reason-is-required" })
    .min(5, { message: "errors.reason-is-too-short" }),
});

export type CancelOrderFieldValues = z.infer<typeof cancelOrderSchema>;
