"use client";

import { Save, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { apiClient } from "@/lib/api-client";
import { formatCurrency, formatLpa } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { useCompare } from "@/hooks/use-compare";
import type { CollegeListItem } from "@/types/college";

export function CompareView() {
  const searchParams = useSearchParams();
  const { selectedIds, removeCollege, clear, setSelectedIds } = useCompare();
  const { user } = useAuth();

  useEffect(() => {
    const ids = searchParams.get("ids");
    if (ids) setSelectedIds(ids.split(",").filter(Boolean));
  }, [searchParams, setSelectedIds]);

  const compareQuery = useQuery({
    queryKey: ["compare", selectedIds],
    queryFn: () => apiClient<{ colleges: CollegeListItem[] }>(`/api/compare?ids=${selectedIds.join(",")}`),
    enabled: selectedIds.length >= 2
  });

  const saveComparison = useMutation({
    mutationFn: () =>
      apiClient("/api/save-comparison", {
        method: "POST",
        body: JSON.stringify({ selectedCollegeIds: selectedIds })
      })
  });

  if (selectedIds.length < 2) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <EmptyState
          title="Select 2 to 3 colleges"
          description="Use the compare action on college cards to build a side-by-side comparison."
          action={
            <Button asChild href="/">
              Browse colleges
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Compare colleges</p>
          <h1 className="mt-2 text-3xl font-semibold text-ink">Side-by-side decision view</h1>
          <p className="mt-2 text-muted">Compare the metrics students usually check before shortlisting.</p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={clear}>
            Clear
          </Button>
          <Button
            type="button"
            disabled={!user || saveComparison.isPending}
            onClick={() => saveComparison.mutate()}
            title={!user ? "Log in to save comparisons" : undefined}
          >
            <Save className="h-4 w-4" aria-hidden />
            Save comparison
          </Button>
        </div>
      </div>

      {!user ? <p className="mb-4 rounded-md border border-line bg-white p-3 text-sm text-muted">Log in to save this comparison for later.</p> : null}
      {saveComparison.isSuccess ? <p className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">Comparison saved.</p> : null}
      {saveComparison.isError ? <p className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">{saveComparison.error.message}</p> : null}

      {compareQuery.isError ? (
        <ErrorState message={compareQuery.error.message} onRetry={() => compareQuery.refetch()} />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-line bg-white">
          <table className="w-full min-w-[760px] border-separate border-spacing-0 text-left text-sm">
            <thead className="sticky top-16 z-20 bg-white shadow-sm">
              <tr>
                <th className="w-48 border-b border-line p-4 font-medium text-muted">Metric</th>
                {compareQuery.data?.colleges.map((college) => (
                  <th key={college.id} className="border-b border-line p-4 align-top">
                    <div className="flex items-start justify-between gap-3">
                      <Link href={`/college/${college.slug}`} className="font-semibold text-ink hover:text-brand-700">
                        {college.name}
                      </Link>
                      <button className="focus-ring rounded-md p-1 text-muted hover:text-ink" aria-label={`Remove ${college.name}`} onClick={() => removeCollege(college.id)}>
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-1 text-xs font-normal text-muted">{college.location}</p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <CompareRow label="Fees" values={compareQuery.data?.colleges.map((college) => formatCurrency(college.fees)) ?? []} />
              <CompareRow label="Avg package" values={compareQuery.data?.colleges.map((college) => formatLpa(college.avgPackage)) ?? []} />
              <CompareRow label="Highest package" values={compareQuery.data?.colleges.map((college) => formatLpa(college.highestPackage)) ?? []} />
              <CompareRow label="Rating" values={compareQuery.data?.colleges.map((college) => `${college.rating} / 5`) ?? []} />
              <CompareRow label="Location" values={compareQuery.data?.colleges.map((college) => college.location) ?? []} />
              <CompareRow label="Ranking" values={compareQuery.data?.colleges.map((college) => `#${college.ranking}`) ?? []} />
              <CompareRow label="College type" values={compareQuery.data?.colleges.map((college) => college.type) ?? []} />
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function CompareRow({ label, values }: { label: string; values: string[] }) {
  return (
    <tr>
      <th className="bg-slate-50 p-4 font-medium text-ink">{label}</th>
      {values.map((value, index) => (
        <td key={`${label}-${index}`} className="p-4 text-muted">
          {value}
        </td>
      ))}
    </tr>
  );
}
