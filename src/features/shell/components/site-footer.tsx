import { ThemeToggle } from "./theme-toggle";

/** Holds the light/dark switch, below the page so the header matches the approved screens. */
export function SiteFooter() {
  return (
    <footer className="mx-auto flex w-full max-w-review justify-end px-4 pb-6 md:px-8">
      <ThemeToggle />
    </footer>
  );
}
