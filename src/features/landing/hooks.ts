"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAppStore } from "@/stores/app-store-provider";
import { QUICK_LINKS, SLIDE_INTERVAL_MS, SLIDES } from "./content";

/**
 * The landing slideshow. It advances every five seconds until paused; the
 * Pause button satisfies WCAG 2.2.2 for content that moves on its own.
 */
export const useLandingSlides = () => {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(
      () => setCurrent((index) => (index + 1) % SLIDES.length),
      SLIDE_INTERVAL_MS,
    );
    return () => clearInterval(timer);
  }, [paused]);

  return {
    slide: SLIDES[current],
    position: `${current + 1} of ${SLIDES.length}`,
    announce: paused ? ("polite" as const) : ("off" as const),
    paused,
    pauseLabel: paused ? "Play slideshow" : "Pause slideshow",
    togglePaused: () => setPaused((value) => !value),
    indicators: SLIDES.map((slide, index) => ({
      key: slide.title,
      label: `Go to slide ${index + 1}`,
      isCurrent: index === current,
      select: () => setCurrent(index),
    })),
  };
};

export const useQuickLinks = () => {
  const router = useRouter();
  const showToast = useAppStore((state) => state.showToast);
  return {
    links: QUICK_LINKS.map((label) => ({
      label,
      open: () => {
        showToast(`${label} requires login`);
        router.push("/login");
      },
    })),
  };
};
