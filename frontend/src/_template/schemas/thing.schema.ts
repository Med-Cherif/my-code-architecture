import { z } from "zod";

export const thingSchema = z.object({
  name: z
    .string({ message: "errors.name-is-required" })
    .min(2, { message: "errors.name-is-too-short" }),
});

export type ThingFieldValues = z.infer<typeof thingSchema>;
