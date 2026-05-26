"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { CollegeCard } from "@/components/college/college-card";
import { CollegeCardSkeleton } from "@/components/college/college-card-skeleton";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { useColleges, type CollegeFilters } from "@/hooks/use-colleges";

function getFilters(searchParams: URLSearchParams): CollegeFilters {
  return {
    search: searchParams.get("search") ?? "",
    city: searchParams.get("city") ?? "",
    state: searchParams.get("state") ?? "",
    type: searchParams.get("type") ?? "",
    minFees: searchParams.get("minFees") ?? "",
    maxFees: searchParams.get("maxFees") ?? "",
    rating: searchParams.get("rating") ?? "",
    page: Number(searchParams.get("page") ?? 1)
  };
}

export function CollegeListing() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filters = useMemo(() => getFilters(searchParams), [searchParams]);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const colleges = useColleges(filters);

  function updateFilters(next: Partial<CollegeFilters>) {
    const params = new URLSearchParams(searchParams);
    Object.entries({ ...next, page: next.page ?? 1 }).forEach(([key, value]) => {
      if (!value) params.delete(key);
      else params.set(key, String(value));
    });
    router.push(`/?${params.toString()}`);
  }

  const filterPanel = (
    <aside className="space-y-4 rounded-lg border border-line bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-ink">Filters</h2>
        <Button type="button" variant="ghost" size="sm" onClick={() => router.push("/")}>
          Clear
        </Button>
      </div>
      <label className="block text-sm">
        <span className="font-medium text-ink">City</span>
        <select className="focus-ring mt-2 h-11 w-full rounded-md border border-line bg-white px-3" value={filters.city} onChange={(event) => updateFilters({ city: event.target.value })}>
          <option value="">All cities</option>
          {colleges.data?.filters.cities.map((city) => <option key={city}>{city}</option>)}
        </select>
      </label>
      <label className="block text-sm">
        <span className="font-medium text-ink">State</span>
        <select className="focus-ring mt-2 h-11 w-full rounded-md border border-line bg-white px-3" value={filters.state} onChange={(event) => updateFilters({ state: event.target.value })}>
          <option value="">All states</option>
          {colleges.data?.filters.states.map((state) => <option key={state}>{state}</option>)}
        </select>
      </label>
      <label className="block text-sm">
        <span className="font-medium text-ink">College type</span>
        <select className="focus-ring mt-2 h-11 w-full rounded-md border border-line bg-white px-3" value={filters.type} onChange={(event) => updateFilters({ type: event.target.value })}>
          <option value="">All types</option>
          {colleges.data?.filters.types.map((type) => <option key={type}>{type}</option>)}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm">
          <span className="font-medium text-ink">Min fees</span>
          <input className="focus-ring mt-2 h-11 w-full rounded-md border border-line px-3" inputMode="numeric" value={filters.minFees} onChange={(event) => updateFilters({ minFees: event.target.value })} />
        </label>
        <label className="block text-sm">
          <span className="font-medium text-ink">Max fees</span>
          <input className="focus-ring mt-2 h-11 w-full rounded-md border border-line px-3" inputMode="numeric" value={filters.maxFees} onChange={(event) => updateFilters({ maxFees: event.target.value })} />
        </label>
      </div>
      <label className="block text-sm">
        <span className="font-medium text-ink">Minimum rating</span>
        <select className="focus-ring mt-2 h-11 w-full rounded-md border border-line bg-white px-3" value={filters.rating} onChange={(event) => updateFilters({ rating: event.target.value })}>
          <option value="">Any rating</option>
          <option value="4">4.0+</option>
          <option value="4.3">4.3+</option>
          <option value="4.5">4.5+</option>
        </select>
      </label>
    </aside>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">College discovery</p>
        <div className="mt-3 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h1 className="text-3xl font-semibold text-ink sm:text-4xl">Find colleges that fit your goals</h1>
            <p className="mt-2 max-w-2xl text-muted">Search verified college profiles, compare important metrics, and keep a focused shortlist.</p>
          </div>
          <Button asChild href="/compare" variant="secondary">
            Compare selected colleges
          </Button>
        </div>
      </section>

      <div className="mb-5 flex gap-3">
        <label className="relative flex-1">
          <span className="sr-only">Search by college name</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden />
          <input
            className="focus-ring h-12 w-full rounded-md border border-line bg-white pl-12 pr-4"
            placeholder="Search by college name"
            value={filters.search}
            onChange={(event) => updateFilters({ search: event.target.value })}
          />
        </label>
        <Button type="button" variant="secondary" className="lg:hidden" onClick={() => setMobileFiltersOpen(true)}>
          <SlidersHorizontal className="h-4 w-4" aria-hidden />
          Filters
        </Button>
      </div>

      {mobileFiltersOpen ? (
        <div className="fixed inset-0 z-50 bg-ink/30 p-4 lg:hidden">
          <div className="ml-auto max-w-sm rounded-lg bg-white p-4">
            <div className="mb-3 flex justify-end">
              <button className="focus-ring rounded-md p-2" aria-label="Close filters" onClick={() => setMobileFiltersOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterPanel}
          </div>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <div className="hidden lg:block">{filterPanel}</div>
        <section aria-live="polite">
          {colleges.isLoading ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => <CollegeCardSkeleton key={index} />)}
            </div>
          ) : colleges.isError ? (
            <ErrorState message={colleges.error.message} onRetry={() => colleges.refetch()} />
          ) : colleges.data && colleges.data.colleges.length === 0 ? (
            <EmptyState title="No colleges found" description="Try adjusting your search terms or filters to broaden the results." />
          ) : (
            <>
              <div className="mb-4 flex items-center justify-between text-sm text-muted">
                <span>{colleges.data?.pagination.total ?? 0} colleges found</span>
                <span>Page {colleges.data?.pagination.page} of {colleges.data?.pagination.totalPages}</span>
              </div>
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {colleges.data?.colleges.map((college) => <CollegeCard key={college.id} college={college} />)}
              </div>
              <Pagination page={colleges.data?.pagination.page ?? 1} totalPages={colleges.data?.pagination.totalPages ?? 1} onPage={(page) => updateFilters({ page })} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function Pagination({ page, totalPages, onPage }: { page: number; totalPages: number; onPage: (page: number) => void }) {
  return (
    <div className="mt-8 flex items-center justify-center gap-3">
      <Button type="button" variant="secondary" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        Previous
      </Button>
      <span className="text-sm text-muted">{page} / {totalPages}</span>
      <Button type="button" variant="secondary" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
        Next
      </Button>
    </div>
  );
}
