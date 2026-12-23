import { z } from "zod";

export const paginationSchema = z.object({
  page: z.coerce.number()
    .int()
    .min(1)
    .max(10000)
    .default(1),

  limit: z.coerce.number()
    .int()
    .min(1)
    .max(50)
    .default(10),
});

export const adminUsersQuerySchema =
  paginationSchema.extend({
    search: z.string()
      .trim()
      .max(100)
      .default(""),

    status: z.enum([
      "all",
      "active",
      "suspended",
    ]).default("all"),
  });

export const updateUserStatusSchema = z.object({
  isActive: z.boolean(),
}).strict();

export type PaginationQuery =
  z.infer<typeof paginationSchema>;

export type AdminUsersQuery =
  z.infer<typeof adminUsersQuerySchema>;