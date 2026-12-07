import { useEffect, useRef } from "react";

/**
 * Moves keyboard focus to an element when it appears and whenever `key` changes.
 * With `fromTop`, the page also returns to the top, as a new step of a flow does.
 */
export const useFocusOnChange = <T extends HTMLElement>(
  key: string,
  fromTop = false,
) => {
  const ref = useRef<T>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: refocus when the key changes
  useEffect(() => {
    if (fromTop) window.scrollTo(0, 0);
    ref.current?.focus({ preventScroll: true });
  }, [key]);
  return ref;
};

export const focusById = (id: string): void =>
  document.getElementById(id)?.focus();
