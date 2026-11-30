import { notFound } from "next/navigation";
import { isValidBtDbId } from "@/lib/validation/validation";

/**
 * gets the run tournament url
 * shows the not-found page if tmntId is invalid
 *
 * NOTE: call during render, not inside an event handler.
 * notFound() only shows not-found.tsx when it is thrown during render.
 *
 * @param {string} tmntId - tournament id
 * @returns {string} - url to run tournament page
 */
export const getRunTmntUrl = (tmntId: string): string => {
  if (!isValidBtDbId(tmntId, "tmt")) notFound();
  return `/dataEntry/${tmntId}/runTmnt`;
};