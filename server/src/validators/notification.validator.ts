import { z } from "zod";

export const notificationsQuerySchema =
  z.object({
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

    status: z.enum([
      "all",
      "unread",
    ]).default("all"),
  });

export const notificationPreferencesSchema =
  z.object({
    emailNotificationsEnabled: z.boolean(),
  }).strict();