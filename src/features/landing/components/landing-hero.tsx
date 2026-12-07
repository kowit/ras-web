"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useLandingSlides } from "../hooks";
import { HeroBlueprint } from "./hero-blueprint";

const LINK_BUTTON =
  "inline-flex min-h-12 items-center justify-center rounded-sm border px-[18px] font-medium text-[15px] transition-colors";

export function LandingHero() {
  const slides = useLandingSlides();
  return (
    <section
      aria-roledescription="carousel"
      aria-label="Highlights"
      className="-mx-4 -mt-5 md:-mx-8 md:-mt-9 relative border-line border-b px-4 pt-8 pb-7 md:px-8 md:pt-12 md:pb-10"
    >
      <div aria-hidden="true" className="blueprint-grid absolute inset-0" />
      <div className="relative grid items-center gap-6 md:grid-cols-2 md:gap-4">
        <div>
          <div
            aria-live={slides.announce}
            className="min-h-[210px] md:min-h-[290px]"
          >
            <span className="type-micro text-ink-muted">
              {slides.slide.subtitle} · {slides.position}
            </span>
            <h1 className="type-dsp mt-2 mb-3.5">{slides.slide.title}</h1>
            <p className="mb-[18px] max-w-[60ch] text-ink-muted">
              {slides.slide.description}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/login"
              className={`${LINK_BUTTON} border-signal bg-signal text-on-signal hover:border-signal-hover hover:bg-signal-hover`}
            >
              Login
            </Link>
            <Link
              href="/register"
              className={`${LINK_BUTTON} border-line-strong hover:border-ink`}
            >
              Register
            </Link>
          </div>
          <div className="mt-[22px] flex flex-wrap items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              aria-pressed={slides.paused}
              onClick={slides.togglePaused}
            >
              {slides.pauseLabel}
            </Button>
            {slides.indicators.map((indicator) => (
              <button
                key={indicator.key}
                type="button"
                aria-label={indicator.label}
                aria-current={indicator.isCurrent ? "true" : undefined}
                onClick={indicator.select}
                className="group grid size-11 place-items-center"
              >
                <span className="h-[3px] w-6 rounded-[1px] bg-line-strong group-aria-[current=true]:bg-signal" />
              </button>
            ))}
          </div>
        </div>
        <HeroBlueprint />
      </div>
    </section>
  );
}
