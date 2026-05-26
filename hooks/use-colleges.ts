"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import type { CollegeDetail, PaginatedColleges } from "@/types/college";

export type CollegeFilters = {
  search?: string;
  city?: string;
  state?: string;
  type?: string;
  minFees?: string;
  maxFees?: string;
  rating?: string;
  page?: number;
};

function toQueryString(filters: CollegeFilters) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });
  return params.toString();
}

export function useColleges(filters: CollegeFilters) {
  return useQuery({
    queryKey: ["colleges", filters],
    queryFn: () => apiClient<PaginatedColleges>(`/api/colleges?${toQueryString(filters)}`)
  });
}

export function useCollege(slug: string) {
  return useQuery({
    queryKey: ["college", slug],
    queryFn: () => apiClient<CollegeDetail>(`/api/college/${slug}`)
  });
}

export function useSaveCollege() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ collegeId, saved }: { collegeId: string; saved: boolean }) =>
      saved
        ? apiClient<{ collegeId: string }>(`/api/save-college?collegeId=${collegeId}`, { method: "DELETE" })
        : apiClient<{ collegeId: string }>("/api/save-college", {
            method: "POST",
            body: JSON.stringify({ collegeId })
          }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["colleges"] });
      queryClient.invalidateQueries({ queryKey: ["college"] });
      queryClient.invalidateQueries({ queryKey: ["saved"] });
    }
  });
}
