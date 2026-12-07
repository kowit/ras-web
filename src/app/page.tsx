import { Page } from "@/components/ui/page";
import { LandingHero } from "@/features/landing/components/landing-hero";
import { LandingHighlights } from "@/features/landing/components/landing-highlights";

export default function LandingPage() {
  return (
    <Page>
      <LandingHero />
      <LandingHighlights />
    </Page>
  );
}
