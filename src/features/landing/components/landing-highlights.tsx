"use client";

import { Button } from "@/components/ui/button";
import { HIGHLIGHTS } from "../content";
import { useQuickLinks } from "../hooks";

export function LandingHighlights() {
  const { links } = useQuickLinks();
  return (
    <section className="pt-7">
      <h2 className="type-h2 mb-1">Why teams choose us</h2>
      <p className="mb-[18px] max-w-[60ch] text-ink-muted">
        Decision trees, document controls, and a single place for reviewers to
        act — built for busy A/E and PM teams.
      </p>
      <div className="flex flex-wrap items-center gap-2.5">
        {links.map((link) => (
          <Button key={link.label} size="sm" onClick={link.open}>
            {link.label}
          </Button>
        ))}
      </div>
      <div className="mt-[22px] grid gap-px border-line border-y bg-line md:grid-cols-3">
        {HIGHLIGHTS.map((highlight) => (
          <div key={highlight.title} className="bg-bg py-4 md:pr-4">
            <span className="type-micro text-ink-muted">
              {highlight.number}
            </span>
            <h3 className="type-h3">{highlight.title}</h3>
            <p className="mt-1 text-[15px] text-ink-muted">
              {highlight.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
