import type { prizeFundType, prizeFundEntryRow, idTypes } from "@/lib/types/types";
import { btDbUuid } from "@/lib/uuid";

/**
 * Gets the database ID prefix for a prize-fund parent.
 *
 * @param {string} parentId - division, pot, or eliminator ID
 * @returns {idTypes | null} - prize-fund ID prefix, or null when invalid
 */
const getPfIdPrefix = (parentId: string): idTypes | null => {
  if (parentId.startsWith("div_")) {
    return "dpf";
  }

  if (parentId.startsWith("pot_")) {
    return "ppf";
  }

  if (parentId.startsWith("elm_")) {
    return "epf";
  }

  return null;
};

/**
 * Populates prize-fund entry rows for one division, pot, or eliminator.
 * Positions without an existing prize fund get a new id and a 0 amount.
 *
 * @param {prizeFundType[]} prizeFunds - existing prize funds
 * @param {string} parentId - division, pot, or eliminator id
 * @param {number} prizeFund - total prize-fund amount
 * @param {number} positions - number of cashers
 * @returns {prizeFundEntryRow[]} - one row per position, in position order
 */
export const populatePfRows = (
  prizeFunds: prizeFundType[],
  parentId: string,
  prizeFund: number,
  positions: number,
): prizeFundEntryRow[] => {
  const pfIdPrefix = getPfIdPrefix(parentId);
  if (
    !pfIdPrefix ||
    !Number.isFinite(prizeFund) ||
    prizeFund < 0 ||
    !Number.isFinite(positions) ||
    positions <= 0
  ) {
    return [];
  }

  const pfEntries: prizeFundEntryRow[] = [];

  for (let p = 1; p <= positions; p++) {
    const found = prizeFunds.find(
      (pf) => pf.parent_id === parentId && pf.position === p,
    );

    if (found) {
      const amount = found.amount ?? 0;
      pfEntries.push({
        id: found.id,
        parent_id: found.parent_id,
        position: p,
        amount,
         // a 0 prize fund has no meaningful percentage
        percentage: prizeFund > 0 ? amount / prizeFund : 0,        
      });
    } else {
      pfEntries.push({
        id: btDbUuid(pfIdPrefix),
        parent_id: parentId,
        position: p,
        amount: 0,
        percentage: 0,
      });
    }
  }

  return pfEntries;
};