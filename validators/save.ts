import { z } from "zod";
import { MAX_COMPARE_COLLEGES, MIN_COMPARE_COLLEGES } from "@/constants/app";

export const saveCollegeSchema = z.object({
  collegeId: z.string().min(1)
});

export const deleteSavedCollegeQuerySchema = z.object({
  collegeId: z.string().min(1)
});

export const compareQuerySchema = z.object({
  ids: z
    .string()
    .min(1)
    .transform((value) =>
      value
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean)
    )
    .refine((ids) => new Set(ids).size === ids.length, "Duplicate colleges are not allowed")
    .refine((ids) => ids.length >= MIN_COMPARE_COLLEGES && ids.length <= MAX_COMPARE_COLLEGES, {
      message: "Select 2 to 3 colleges"
    })
});

export const saveComparisonSchema = z.object({
  selectedCollegeIds: z
    .array(z.string().min(1))
    .min(MIN_COMPARE_COLLEGES, "Select at least 2 colleges")
    .max(MAX_COMPARE_COLLEGES, "Select at most 3 colleges")
    .refine((ids) => new Set(ids).size === ids.length, "Duplicate colleges are not allowed")
});
