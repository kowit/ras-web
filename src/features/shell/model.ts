import type { Theme } from "@/domain/theme";

export type HomeLink = { href: string };

/** The brand returns to the workspace when signed in, otherwise to the landing page. */
export const homeHref = (signedIn: boolean): string =>
  signedIn ? "/projects" : "/";

export type NavItem = { href: string; label: string; isCurrent: boolean };

const toNavItems = (
  links: { href: string; label: string }[],
  pathname: string,
): NavItem[] =>
  links.map((link) => ({ ...link, isCurrent: pathname === link.href }));

export const accountNavItems = (pathname: string): NavItem[] =>
  toNavItems(
    [
      { href: "/projects", label: "My Projects" },
      { href: "/account", label: "My Account" },
    ],
    pathname,
  );

export const guestNavItems = (pathname: string): NavItem[] =>
  toNavItems(
    [
      { href: "/login", label: "Login" },
      { href: "/register", label: "Register" },
    ],
    pathname,
  );

const THEME_NAMES: Record<Theme, string> = {
  system: "Auto",
  light: "Light",
  dark: "Dark",
};

export const themeLabel = (theme: Theme): string =>
  `Theme: ${THEME_NAMES[theme]}`;
