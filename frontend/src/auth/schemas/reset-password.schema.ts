import { z } from "zod";

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, { message: "errors.password-must-be-at-least-8-characters" })
      .regex(/[A-Z]/, { message: "errors.password-must-contain-an-uppercase-letter" })
      .regex(/[0-9]/, { message: "errors.password-must-contain-a-number" }),
    confirmPassword: z.string(),
  })

  .refine((values) => values.password === values.confirmPassword, {
    message: "errors.passwords-do-not-match",
    path: ["confirmPassword"],
  });

export type ResetPasswordFieldValues = z.infer<typeof resetPasswordSchema>;
