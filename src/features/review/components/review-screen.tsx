"use client";

import type { ReactNode } from "react";
import { useReviewScreen } from "../hooks";
import type { ReviewView } from "../model";
import { ReviewCompleted } from "./review-completed";
import { ReviewFailed } from "./review-failed";
import { ReviewReadyToComplete } from "./review-ready-to-complete";
import { ReviewRunning } from "./review-running";
import { ReviewUnavailable } from "./review-unavailable";

const SCREENS: Record<ReviewView, () => ReactNode> = {
  running: ReviewRunning,
  ready_to_complete: ReviewReadyToComplete,
  completed: ReviewCompleted,
  failed: ReviewFailed,
  unavailable: ReviewUnavailable,
};

/** The master flow for one project: shows the screen that matches its stage. */
export function ReviewScreen() {
  const { view } = useReviewScreen();
  const Screen = SCREENS[view];
  return <Screen />;
}
