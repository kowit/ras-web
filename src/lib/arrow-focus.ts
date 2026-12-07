import type { KeyboardEvent } from "react";

const NEXT_KEYS = ["ArrowRight", "ArrowDown"];
const PREVIOUS_KEYS = ["ArrowLeft", "ArrowUp"];

const siblingFor = (key: string, element: HTMLElement): Element | null => {
  if (NEXT_KEYS.includes(key)) return element.nextElementSibling;
  if (PREVIOUS_KEYS.includes(key)) return element.previousElementSibling;
  return null;
};

/** Arrow keys move focus between sibling controls, as the current app's answers do. */
export const moveFocusOnArrow = (event: KeyboardEvent<HTMLElement>): void => {
  const target = siblingFor(event.key, event.currentTarget);
  if (target instanceof HTMLElement) {
    event.preventDefault();
    target.focus();
  }
};
