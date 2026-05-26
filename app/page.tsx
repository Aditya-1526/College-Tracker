import { Suspense } from "react";
import { CollegeListing } from "@/features/colleges/college-listing";

export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <CollegeListing />
    </Suspense>
  );
}
