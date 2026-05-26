"use client";

import { BarChart3, MapPin, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SaveButton } from "@/components/college/save-button";
import { Button } from "@/components/ui/button";
import { useCompare } from "@/hooks/use-compare";
import { formatCurrency, formatLpa } from "@/lib/utils";
import type { CollegeListItem } from "@/types/college";

export function CollegeCard({ college }: { college: CollegeListItem }) {
  const { isSelected, toggleCollege, selectedIds } = useCompare();
  const selected = isSelected(college.id);
  const compareDisabled = !selected && selectedIds.length >= 3;

  return (
    <article className="overflow-hidden rounded-lg border border-line bg-white shadow-sm transition hover:shadow-soft">
      <Link href={`/college/${college.slug}`} className="block">
        <div className="relative h-44 w-full">
          <Image src={college.image} alt={`${college.name} campus`} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />
        </div>
      </Link>
      <div className="space-y-4 p-5">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-muted">
            <MapPin className="h-4 w-4" aria-hidden />
            <span>{college.location}</span>
          </div>
          <Link href={`/college/${college.slug}`} className="focus-ring rounded-md">
            <h2 className="line-clamp-2 text-lg font-semibold text-ink">{college.name}</h2>
          </Link>
        </div>

        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-muted">Fees</dt>
            <dd className="font-semibold text-ink">{formatCurrency(college.fees)}</dd>
          </div>
          <div>
            <dt className="text-muted">Avg package</dt>
            <dd className="font-semibold text-ink">{formatLpa(college.avgPackage)}</dd>
          </div>
          <div>
            <dt className="text-muted">Rating</dt>
            <dd className="flex items-center gap-1 font-semibold text-ink">
              <Star className="h-4 w-4 text-amber-500" fill="currentColor" aria-hidden />
              {college.rating}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Ranking</dt>
            <dd className="font-semibold text-ink">#{college.ranking}</dd>
          </div>
        </dl>

        <div className="flex flex-wrap gap-2">
          <SaveButton collegeId={college.id} isSaved={college.isSaved} />
          <Button
            type="button"
            variant={selected ? "secondary" : "ghost"}
            size="sm"
            disabled={compareDisabled}
            onClick={() => toggleCollege(college.id)}
            aria-pressed={selected}
          >
            <BarChart3 className="h-4 w-4" aria-hidden />
            {selected ? "Selected" : "Compare"}
          </Button>
        </div>
      </div>
    </article>
  );
}
