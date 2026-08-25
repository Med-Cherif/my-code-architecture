import { z } from "zod";

import { UserRole } from "../interfaces/user.d";

export const userSchema = z.object({
  name: z
    .string({ message: "errors.name-is-required" })
    .min(2, { message: "errors.name-is-too-short" }),
  email: z.email({ message: "errors.enter-a-valid-email-address" }),
  phone: z
    .string({ message: "errors.phone-is-required" })
    .min(10, { message: "errors.enter-a-valid-phone-number" }),
  role: z.enum(UserRole, { message: "errors.role-is-required" }),
});

export type UserFieldValues = z.infer<typeof userSchema>;
