/** live site, used when the current address would not work on a phone */
const LIVE_SITE_URL = "https://bowl-tmnts-2.onrender.com";

/**
 * Base part of the current url, e.g. "https://bowl-tmnts-2.onrender.com".
 * Uses the live site on localhost, because a phone cannot open localhost.
 */
const getBaseUrl = (): string => {
  // window does not exist when Next.js renders on the server
  if (typeof window === "undefined") return LIVE_SITE_URL;

  const { origin, hostname } = window.location;
  return hostname === "localhost" ? LIVE_SITE_URL : origin;
};

/**
 * Returns the full URL of a tournament's public standings page.
 *
 * @param tmntId - id of the tournament
 * @returns full URL of the standings page
 */
export const getStandingsUrl = (tmntId: string): string =>
  `${getBaseUrl()}/results/tmnt/${tmntId}/standings`;