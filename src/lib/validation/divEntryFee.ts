import type { eventType } from "@/lib/types/types";

/**
 * A $0 division entry fee is only allowed when the tournament has exactly one
 * event and that event's entry fee is $0 (for example, a league night running
 * only brackets, pots and eliminators). Otherwise a $0 division fee is treated
 * as blank (not entered).
 *
 * @param {eventType[] | null | undefined} events - tournament events
 * @returns {boolean} - true if a $0 division entry fee is allowed
 */
export const isZeroDivFeeAllowed = (
  events: eventType[] | null | undefined,
): boolean =>
  Array.isArray(events) &&
  events.length === 1 &&
  Number(events[0].entry_fee) === 0;

/**
 * Parses a raw division entry fee from the grid or the database.
 *
 * @param {unknown} raw - raw fee value ("85", 85, "$1,085.00", "", null, ...)
 * @param {boolean} zeroAllowed - result of isZeroDivFeeAllowed()
 * @returns {number | null} - the fee, or null for "not entered":
 *   blank, invalid, negative, or $0 when $0 is not allowed
 */
export const parseDivEntryFee = (
  raw: unknown,
  zeroAllowed: boolean,
): number | null => {
  if (raw == null) return null;
  const cleaned = String(raw).replace(/[$,]/g, "").trim();
  if (cleaned === "") return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num < 0) return null;
  if (num === 0 && !zeroAllowed) return null;
  return num;
};

/**
 * true if the raw division fee means the player is entered in the division
 */
export const isDivEntered = (raw: unknown, zeroAllowed: boolean): boolean =>
  parseDivEntryFee(raw, zeroAllowed) !== null;