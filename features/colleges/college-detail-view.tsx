"use client";

import { ExternalLink, MapPin, Star } from "lucide-react";
import Image from "next/image";
import { SaveButton } from "@/components/college/save-button";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/state";
import { Skeleton } from "@/components/ui/skeleton";
import { useCollege } from "@/hooks/use-colleges";
import { useCompare } from "@/hooks/use-compare";
import { formatCurrency, formatLpa } from "@/lib/utils";

export function CollegeDetailView({ slug }: { slug: string }) {
  const college = useCollege(slug);
  const compare = useCompare();

  if (college.isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-72 w-full" />
        <Skeleton className="mt-8 h-56 w-full" />
      </div>
    );
  }

  if (college.isError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <ErrorState message={college.error.message} onRetry={() => college.refetch()} />
      </div>
    );
  }

  const item = college.data;
  if (!item) return null;

  return (
    <div className="bg-white">
      <section className="relative border-b border-line">
        <div className="relative h-72 w-full sm:h-80">
          <Image src={item.image} alt={`${item.name} campus`} fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/75 to-ink/10" />
        </div>
        <div className="mx-auto -mt-28 max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
          <div className="relative max-w-4xl text-white">
            <p className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4" aria-hidden />
              {item.location}
            </p>
            <h1 className="mt-3 text-3xl font-semibold sm:text-5xl">{item.name}</h1>
            <div className="mt-5 flex flex-wrap gap-3">
              <SaveButton collegeId={item.id} isSaved={item.isSaved} />
              <Button type="button" variant="secondary" onClick={() => compare.toggleCollege(item.id)}>
                {compare.isSelected(item.id) ? "Remove from compare" : "Add to compare"}
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_320px] lg:px-8">
        <div className="space-y-8">
          <Section title="Overview">
            <p className="leading-7 text-muted">{item.overview}</p>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <Metric label="Fees" value={formatCurrency(item.fees)} />
              <Metric label="Rating" value={`${item.rating} / 5`} />
              <Metric label="Ranking" value={`#${item.ranking}`} />
              <Metric label="Established" value={String(item.establishedYear)} />
            </dl>
          </Section>

          <Section title="Courses Offered">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-line text-muted">
                  <tr>
                    <th className="py-3 font-medium">Course</th>
                    <th className="py-3 font-medium">Duration</th>
                    <th className="py-3 font-medium">Fees</th>
                    <th className="py-3 font-medium">Eligibility</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {item.courses.map((course) => (
                    <tr key={course.id}>
                      <td className="py-4 font-medium text-ink">{course.name}</td>
                      <td className="py-4 text-muted">{course.duration}</td>
                      <td className="py-4 text-muted">{formatCurrency(course.fees)}</td>
                      <td className="py-4 text-muted">{course.eligibility}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section title="Placement Statistics">
            {item.placementStat ? (
              <dl className="grid gap-4 sm:grid-cols-3">
                <Metric label="Average package" value={formatLpa(item.placementStat.avgPackage)} />
                <Metric label="Highest package" value={formatLpa(item.placementStat.highestPackage)} />
                <Metric label="Placement rate" value={`${item.placementStat.placementPercentage}%`} />
              </dl>
            ) : (
              <p className="text-muted">Placement details are currently unavailable.</p>
            )}
          </Section>

          <Section title="Student Reviews">
            <div className="grid gap-4">
              {item.reviews.map((review) => (
                <article key={review.id} className="rounded-lg border border-line p-5">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-semibold text-ink">{review.studentName}</h3>
                    <span className="flex items-center gap-1 text-sm font-medium text-ink">
                      <Star className="h-4 w-4 text-amber-500" fill="currentColor" aria-hidden />
                      {review.rating}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-muted">{review.reviewText}</p>
                </article>
              ))}
            </div>
          </Section>
        </div>

        <aside className="h-max rounded-lg border border-line bg-slate-50 p-5">
          <h2 className="font-semibold text-ink">College Snapshot</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <Metric label="Type" value={item.type} />
            <Metric label="City" value={item.city} />
            <Metric label="State" value={item.state} />
            <Metric label="Avg package" value={formatLpa(item.avgPackage)} />
            <Metric label="Highest package" value={formatLpa(item.highestPackage)} />
          </dl>
          <Button asChild className="mt-5 w-full" href={item.website} target="_blank" rel="noreferrer">
            <ExternalLink className="h-4 w-4" aria-hidden />
            Visit website
          </Button>
        </aside>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-line bg-white p-6">
      <h2 className="text-xl font-semibold text-ink">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 font-semibold text-ink">{value}</dd>
    </div>
  );
}
