import { moduleLabel } from "@/domain/modules";
import { formatScore } from "@/lib/format";

/** Landing copy, kept word for word from the current app. */
export const SLIDES = [
  {
    title: "Welcome to Construction Project",
    subtitle: "Professional Project Intake",
    description:
      "Streamline reviews, centralize documents, and get projects moving faster with our review toolkit.",
  },
  {
    title: "Collaborate with A/E Teams",
    subtitle: "Clear guidance for review workflows",
    description:
      "Module-driven decision trees and checklists keep teams aligned and reduce rework.",
  },
  {
    title: "Risk Assessment and Scoring (RAS)",
    subtitle: "Includes nine modules",
    description:
      "Nine expert-weighted modules generate a single RAS score (0 = no risk → −900 = extreme risk) to quickly quantify and prioritize project risk.",
  },
] as const;

export const SLIDE_INTERVAL_MS = 5000;

/** Module pages that need a session; visitors are sent to Login. */
export const QUICK_LINKS = [
  "A/E Selection",
  "Contract Review",
  "Construction Docs",
] as const;

export const HIGHLIGHTS = [
  {
    number: "01",
    title: "Decision Trees",
    description:
      "Step-by-step modules reduce ambiguity and accelerate approvals.",
  },
  {
    number: "02",
    title: "Shared Documentation",
    description:
      "Attach drawings and reports to reviews so everyone sees the same information.",
  },
  {
    number: "03",
    title: "Role-based Access",
    description:
      "Grant reviewers exactly the access they need for efficient collaboration.",
  },
] as const;

/**
 * The decorative drawing in the hero: a sample building elevation on a drafting
 * sheet. It is an illustration only and is hidden from assistive technology.
 */
const BUILDING = {
  left: 110,
  right: 410,
  top: 90,
  ground: 330,
  bays: 4,
  floors: 5,
};
const BAY = (BUILDING.right - BUILDING.left) / BUILDING.bays;
const FLOOR = (BUILDING.ground - BUILDING.top) / BUILDING.floors;
const GRID_LETTERS = ["A", "B", "C", "D", "E"];
const LEVEL_NAMES = ["ROOF", "L5", "L4", "L3", "L2", "L1"];

const range = (count: number): number[] =>
  Array.from({ length: count }, (_, index) => index);

export const ELEVATION = {
  building: BUILDING,
  /** Column grid lines with their lettered bubbles. */
  gridLines: GRID_LETTERS.map((letter, index) => ({
    letter,
    x: BUILDING.left + index * BAY,
    delay: `${0.15 * index}s`,
  })),
  /** Floor lines and their level markers, from the roof down. */
  levels: LEVEL_NAMES.map((name, index) => ({
    name,
    y: BUILDING.top + index * FLOOR,
    delay: `${0.6 + 0.1 * index}s`,
  })),
  windows: range(BUILDING.floors).flatMap((floor) =>
    range(BUILDING.bays).map((bay) => ({
      key: `${floor}-${bay}`,
      x: BUILDING.left + bay * BAY + BAY / 2 - 14,
      y: BUILDING.top + floor * FLOOR + 12,
      delay: `${1.1 + 0.04 * (floor * BUILDING.bays + bay)}s`,
    })),
  ),
} as const;

/** The sample readouts layered over the drawing. Labels are the app's own. */
export const HERO_SAMPLE = {
  scoreLabel: "Preliminary PCR Score",
  score: formatScore(-35),
  barWidth: `${(35 / 900) * 100}%`,
  best: "0",
  worst: formatScore(-900),
  modules: [
    { label: moduleLabel("permits"), status: "Saved", isCurrent: false },
    { label: moduleLabel("budget"), status: "Saved", isCurrent: false },
    { label: moduleLabel("geotech"), status: "PENDING", isCurrent: true },
  ],
} as const;
