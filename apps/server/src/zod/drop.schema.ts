import { z } from "zod";

const nullableContent = z
  .string()
  .transform((value) => (value === "null" ? null : value));

export const createDropSchema = z.object({
  type: z.enum(["file", "text"]),
  content: nullableContent,
  expiry: z.enum(["3600", "10800", "86400"], {
    error: "expiry can only be 1h , 3h , or 24 at the moment",
  }),
  password: z.union([
    z.string().transform((value) => (value === "null" ? null : value)),
    z.null(),
  ]),
  burnOnRead: z.union([
    z.string().transform((val) => (val === "false" ? false : true)),
    z.boolean(),
  ]),
});

export const passwordSchema = z.object({
  password: z.string().max(16, "password cannot be more than 16 chars"),
});

export const readDropSchema = z.object({
  dropId: z.string().max(16),
});

export const tokenSchema = z.object({
  token: z.string().optional(),
});

export type createDropBody = z.infer<typeof createDropSchema>;

export type readDropBody = z.infer<typeof readDropSchema>;
