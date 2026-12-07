export const DEFAULT_DESTINATION = "/projects";

/** Only follow in-app paths after login, as the current app does. */
export const safeDestination = (next: string | null): string =>
  next?.startsWith("/") && !next.startsWith("//") ? next : DEFAULT_DESTINATION;

export const loginPath = (returnTo: string): string =>
  `/login?next=${encodeURIComponent(returnTo)}`;

/** The shell accepts any non-empty username and password. */
export const hasCredentials = (username: string, password: string): boolean =>
  username.trim() !== "" && password !== "";
