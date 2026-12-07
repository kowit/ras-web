import { useSyncExternalStore } from "react";

const WIDE_QUERY = "(min-width: 720px)";

const subscribe = (notify: () => void) => {
  const query = window.matchMedia(WIDE_QUERY);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

/** True from tablet width up, where side-by-side layouts apply. */
export const useIsWide = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(WIDE_QUERY).matches,
    () => true,
  );
