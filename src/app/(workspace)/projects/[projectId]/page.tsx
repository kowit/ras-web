import type { Metadata } from "next";
import { Suspense } from "react";
import { ReviewScreen } from "@/features/review/components/review-screen";

export const metadata: Metadata = { title: "Preliminary PCR review" };

export default function ProjectReviewPage() {
  return (
    <Suspense>
      <ReviewScreen />
    </Suspense>
  );
}
