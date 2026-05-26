import { CollegeDetailView } from "@/features/colleges/college-detail-view";

export default function CollegeDetailPage({ params }: { params: { slug: string } }) {
  return <CollegeDetailView slug={params.slug} />;
}
