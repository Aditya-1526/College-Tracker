"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import type { CollegeListItem } from "@/types/college";

export type SavedComparison = {
  id: string;
  createdAt: string;
  selectedCollegeIds: string[];
  colleges: { id: string; name: string; slug: string }[];
};

export function useSavedItems() {
  return useQuery({
    queryKey: ["saved"],
    queryFn: () => apiClient<{ colleges: CollegeListItem[]; comparisons: SavedComparison[] }>("/api/saved")
  });
}
