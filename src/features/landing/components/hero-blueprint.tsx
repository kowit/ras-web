import { BlueprintSheet } from "./blueprint-sheet";
import { SampleModulesCard } from "./sample-modules-card";
import { SampleScoreCard } from "./sample-score-card";

/** The hero illustration: a drafting sheet with sample readouts layered over it. Decorative. */
export function HeroBlueprint() {
  return (
    <div
      aria-hidden="true"
      className="relative mt-16 mr-3 mb-12 ml-6 md:mt-14 md:mr-6 md:mb-10 md:ml-16"
    >
      <BlueprintSheet />
      <SampleModulesCard />
      <SampleScoreCard />
    </div>
  );
}
