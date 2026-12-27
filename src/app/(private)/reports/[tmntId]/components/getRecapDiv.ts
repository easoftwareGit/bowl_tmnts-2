import { divEntryType, divType } from "@/lib/types/types";

/**
 * The division to use for a player's recap. A player gets one recap, no matter
 * how many divisions are entered. If any of them has a handicap, the handicap
 * recap is used: it has the scratch scores too.
 *
 * @param divs - all divisions, in sort order
 * @param playerDivEntries - the player's division entries
 * @returns the first handicap division entered, or if there are none, the first
 * division entered. undefined if the player is not in any division
 */
export const getRecapDiv = (
  divs: divType[],
  playerDivEntries: divEntryType[],
): divType | undefined => {
  const enteredDivs = divs.filter((div) =>
    playerDivEntries.some((pde) => pde.div_id === div.id),
  );
  return enteredDivs.find((div) => div.hdcp_per > 0) ?? enteredDivs[0];
};