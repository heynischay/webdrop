import { z } from "zod";

export const createDropSchema = z.object({
  type: z.enum(["file", "plain text", "images"]),
  expiry: z.enum(["3600", "10800", "86400"]),
  password: z.union([z.string(), z.null()]),
  burnOnRead: z.boolean(),
});

export const passwordSchema = z.object({
  password: z.union([z.string(), z.null()]),
});

export const readDropSchema = z.object({
  dropId: z.string().max(16),
});

export type createDropBody = z.infer<typeof createDropSchema>;

export type readDropBody = z.infer<typeof readDropSchema>;
