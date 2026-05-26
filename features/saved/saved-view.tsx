"use client";

import { ArrowRight, Trash2 } from "lucide-react";
import Link from "next/link";
import { CollegeCard } from "@/components/college/college-card";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/state";
import { useSaveCollege } from "@/hooks/use-colleges";
import { useSavedItems } from "@/hooks/use-saved";

export function SavedView() {
  const saved = useSavedItems();
  const saveCollege = useSaveCollege();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Saved items</p>
        <h1 className="mt-2 text-3xl font-semibold text-ink">Your college shortlist</h1>
        <p className="mt-2 text-muted">Return to saved colleges and comparison sets whenever you need to review options.</p>
      </div>

      {saved.isLoading ? <p className="text-muted">Loading saved items...</p> : null}
      {saved.isError ? <ErrorState message={saved.error.message} onRetry={() => saved.refetch()} /> : null}
      {saved.data && saved.data.colleges.length === 0 && saved.data.comparisons.length === 0 ? (
        <EmptyState
          title="No saved items yet"
          description="Save colleges while browsing to build a shortlist."
          action={
            <Button asChild href="/">
              Browse colleges
            </Button>
          }
        />
      ) : null}

      {saved.data && saved.data.colleges.length > 0 ? (
        <section>
          <h2 className="mb-4 text-xl font-semibold text-ink">Saved colleges</h2>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {saved.data.colleges.map((college) => (
              <div key={college.id} className="relative">
                <CollegeCard college={college} />
                <Button
                  className="absolute right-3 top-3"
                  variant="danger"
                  size="sm"
                  aria-label={`Remove ${college.name}`}
                  onClick={() => saveCollege.mutate({ collegeId: college.id, saved: true })}
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </Button>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {saved.data && saved.data.comparisons.length > 0 ? (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-semibold text-ink">Saved comparisons</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {saved.data.comparisons.map((comparison) => (
              <article key={comparison.id} className="rounded-lg border border-line bg-white p-5">
                <p className="text-sm text-muted">Saved {new Date(comparison.createdAt).toLocaleDateString("en-IN")}</p>
                <h3 className="mt-3 font-semibold text-ink">{comparison.colleges.map((college) => college.name).join(" vs ")}</h3>
                <Button asChild className="mt-5" variant="secondary" href={`/compare?ids=${comparison.selectedCollegeIds.join(",")}`}>
                  Open comparison
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
