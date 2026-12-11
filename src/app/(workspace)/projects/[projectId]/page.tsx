import type { Metadata } from "next";
import { Suspense } from "react";
import { ReviewScreen } from "@/features/review/components/review-screen";
import { verifySession } from "@/lib/supabase/dal";

export const metadata: Metadata = { title: "Preliminary PCR review" };

export default async function ProjectReviewPage() {
  await verifySession();
  return (
    <Suspense>
      <ReviewScreen />
    </Suspense>
  );
}
