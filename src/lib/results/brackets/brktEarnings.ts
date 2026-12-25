import type { BracketList } from "@/components/brackets/bracketListClass";

/**
 * Calculates what one player won in a bracket (all of the player's
 * one brackets in it). Only brackets the player won or was runner up in
 * count. The amount is not rounded.
 *
 * @param {BracketList} brktList - the bracket list, with the results applied
 * @param {string} playerId - the player's id
 * @returns {number} - the player's total earnings in dollars
 */
export const calcPlayerBrktEarnings = (
  brktList: BracketList,
  playerId: string,
): number =>
  brktList.playerBracketIdsSorted(playerId).reduce((sum, oneBrktId) => {
    const bindex = brktList.bracketIndexMap?.get(oneBrktId);
    if (bindex === undefined) return sum;
    const oneBrkt = brktList.brackets[bindex];
    if (!oneBrkt) return sum;
    if (oneBrkt.winnerIds.has(playerId) || oneBrkt.runnerUpIds.has(playerId)) {
      return sum + oneBrkt.playerEarnings(playerId);
    }
    return sum;
  }, 0);