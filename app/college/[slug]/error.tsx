"use client";

import { ErrorState } from "@/components/ui/state";

export default function CollegeError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <ErrorState message="College details could not be loaded." onRetry={reset} />
    </div>
  );
}
