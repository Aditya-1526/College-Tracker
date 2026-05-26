import { z } from "zod";
import { DEFAULT_PAGE_SIZE } from "@/constants/app";

const numberQuery = z
  .string()
  .optional()
  .transform((value) => (value ? Number(value) : undefined))
  .pipe(z.number().finite().optional());

export const collegeQuerySchema = z.object({
  search: z.string().trim().optional(),
  city: z.string().trim().optional(),
  state: z.string().trim().optional(),
  type: z.string().trim().optional(),
  minFees: numberQuery,
  maxFees: numberQuery,
  rating: numberQuery,
  page: z
    .string()
    .optional()
    .transform((value) => (value ? Number(value) : 1))
    .pipe(z.number().int().min(1)),
  pageSize: z
    .string()
    .optional()
    .transform((value) => (value ? Number(value) : DEFAULT_PAGE_SIZE))
    .pipe(z.number().int().min(1).max(24))
});

export const slugParamSchema = z.object({
  slug: z.string().trim().min(1)
});
