import { z } from "zod";

export const loginSchema = z.object({
  email: z.email({ message: "errors.enter-a-valid-email-address" }),
  password: z
    .string({ message: "errors.password-is-required" })
    .min(1, { message: "errors.password-is-required" }),
});

export type LoginFieldValues = z.infer<typeof loginSchema>;
