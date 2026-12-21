import { z } from "zod";

import {
  isValidDate,
} from "../utils/analysisHistory.utils.js";

const dateSchema = z.string()
  .refine(
    (value) =>
      value === "" || isValidDate(value),
    "Enter a valid date in YYYY-MM-DD format"
  )
  .default("");

export const historyQuerySchema = z.object({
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

  search: z.string()
    .trim()
    .max(100)
    .default(""),

  sort: z.enum([
    "newest",
    "oldest",
  ]).default("newest"),

  dateFrom: dateSchema,

  dateTo: dateSchema,

}).strict().refine(
  (data) =>
    !data.dateFrom ||
    !data.dateTo ||
    data.dateFrom <= data.dateTo,
  {
    message:
      "Start date must be before or equal to end date",
    path: ["dateTo"],
  }
);

export type HistoryQueryInput = z.infer<
  typeof historyQuerySchema
>;