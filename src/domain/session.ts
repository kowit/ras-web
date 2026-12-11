export const DEFAULT_DESTINATION = "/projects";

/** Only follow in-app paths after login, as the current app does. */
export const safeDestination = (next: string | null): string =>
  next?.startsWith("/") && !next.startsWith("//") ? next : DEFAULT_DESTINATION;

export const loginPath = (returnTo: string): string =>
  `/login?next=${encodeURIComponent(returnTo)}`;

/** Login and Register need an email address and a password. */
export const hasCredentials = (email: string, password: string): boolean =>
  email.trim() !== "" && password !== "";

/** Pages that need a signed-in user. */
const WORKSPACE_PATHS = ["/projects", "/account"];

/** Pages for visitors only: signed-in users go straight to their projects. */
const GUEST_PATHS = ["/", "/login", "/register"];

const isUnder = (pathname: string, base: string): boolean =>
  pathname === base || pathname.startsWith(`${base}/`);

export const isWorkspacePath = (pathname: string): boolean =>
  WORKSPACE_PATHS.some((base) => isUnder(pathname, base));

/**
 * Where a request should go instead, or null to let it through.
 * Visitors on a workspace page go to Login and come back after;
 * signed-in users on a visitor page go to their projects (or Login's `next`).
 */
export const authRedirect = (
  pathname: string,
  next: string | null,
  signedIn: boolean,
): string | null => {
  if (!signedIn) return isWorkspacePath(pathname) ? loginPath(pathname) : null;
  if (!GUEST_PATHS.includes(pathname)) return null;
  return pathname === "/login" ? safeDestination(next) : DEFAULT_DESTINATION;
};
