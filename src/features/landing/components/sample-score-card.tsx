import { HERO_SAMPLE } from "../content";

/** A sample of the final score readout, in the app's dark display style. */
export function SampleScoreCard() {
  return (
    <div className="fade-in -bottom-12 -left-6 md:-left-14 absolute w-[52%] max-w-[230px] rounded-md border border-display-line bg-display-bg p-4 text-display-ink [animation-delay:1.8s]">
      <span className="type-micro text-display-muted">
        {HERO_SAMPLE.scoreLabel}
      </span>
      <div className="mt-2 font-medium font-mono text-[44px] leading-none tracking-[-0.06em]">
        {HERO_SAMPLE.score}
      </div>
      <div className="relative mt-3 h-[3px] bg-display-line">
        <b
          style={{ width: HERO_SAMPLE.barWidth }}
          className="absolute inset-y-0 left-0 bg-display-ink"
        />
      </div>
      <div className="mt-1.5 flex justify-between font-medium font-mono text-[11px] text-display-muted leading-[normal]">
        <span>{HERO_SAMPLE.best}</span>
        <span>{HERO_SAMPLE.worst}</span>
      </div>
    </div>
  );
}
