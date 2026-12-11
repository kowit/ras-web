const ONE_YEAR = 60 * 60 * 24 * 365;

/** Saves a small display setting the server reads on the next page load. */
export const saveSetting = (name: string, value: string): void => {
  // biome-ignore lint/suspicious/noDocumentCookie: a one-line setting cookie; the Cookie Store API is not in every browser.
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${ONE_YEAR}; SameSite=Lax`;
};
