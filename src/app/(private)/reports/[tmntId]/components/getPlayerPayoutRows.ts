import type {
  divPfType,
  divType,
  playerPayoutRow,
  potGamePlayerPayouts,
  potPfType,
  tmntFullType,
} from "@/lib/types/types";
import { tgrGameKey, type tmntGameResult } from "@/lib/types/resultsTypes";
import { populateStandingsRows } from "@/app/results/tmnt/[tmntId]/standings/populateStandingsRows";
import { moneyNumber } from "@/lib/currency/convert";
import {
  buildPotResultsRows,
  potGameResults,
  potGamesResultsType,
} from "@/lib/results/pots/potResults";
import { getPotShortName } from "@/lib/getName";
import { calcPositions, calcPrizes, positionName } from "@/lib/results/calcResults";
import { formatCents, toTruncatedCents } from "@/lib/currency/formatValue";
import { ptGame, ptLastGame, ptSeries } from "@/lib/validation/constants";
import type { brktType, elimPfType, elimType } from "@/lib/types/types";
import type { BracketList } from "@/components/brackets/bracketListClass";
import { getBrktOrElimName } from "@/lib/getName";
import { calcPlayerBrktEarnings } from "@/lib/results/brackets/brktEarnings";
import {
  buildElimResultsRows,
  erAliveKey,
} from "@/lib/results/elims/elimResults";

export type divPlayerPayouts = {
  /** one row for each player who won a division prize */
  rows: playerPayoutRow[];
  /**
   * divisions with prizes that are not paid because one or more scores are
   * missing, in sort order
   */
  incompleteDivs: divType[];
};

export type potSeriesPlayerPayouts = {
  /** one row for each player who won a prize in the pot */
  rows: playerPayoutRow[];
  /**
   * true when the pot has prizes that are not paid because one or more scores
   * are missing
   */
  isIncomplete: boolean;
};

export type brktPlayerPayouts = {
  /** an Earnings row and/or a Refunds row for each player in the bracket */
  rows: playerPayoutRow[];
  /** false when the bracket's results are not finished, so no earnings rows */
  complete: boolean;
};

export type elimPlayerPayouts = {
  /** one row for each player who won a prize in the eliminator */
  rows: playerPayoutRow[];
  /**
   * true when the eliminator has prizes that are not paid because one or more
   * scores are missing
   */
  isIncomplete: boolean;
};

type paidStanding = Pick<
  playerPayoutRow,
  "player_id" | "prizeStr" | "prizeCents"
> & {
  position: number;
};

/**
 * The sort order of a type the row is not for (a pot row's div_sort_order).
 * It is higher than any real sort order, so those rows sort last.
 */
export const noSortOrder = Number.MAX_SAFE_INTEGER;

/**
 * The ids and sort orders of a row before its type is filled in. Each payout
 * function starts with this, and sets the id and sort order of only its own
 * type.
 */
const blankPayoutIds = {
  div_id: "",
  div_sort_order: noSortOrder,
  pot_id: "",
  pot_sort_order: noSortOrder,
  brkt_id: "",
  brkt_sort_order: noSortOrder,
  elim_id: "",
  elim_sort_order: noSortOrder,
};

/**
 * Checks if a player is tied with the player before or after them.
 *
 * @param {(number | null)[]} positions - every player's position, in order,
 *   so tied players are next to each other
 * @param {number} index - the player's index in positions
 * @returns {boolean} - true if the player is tied
 */
const isTied = (positions: (number | null)[], index: number): boolean => {
  const position = positions[index];
  if (position == null) return false;
  return position === positions[index - 1] || position === positions[index + 1];
};

/**
 * Checks that every player in a division has a score for every game.
 *
 * Only checks that a score is there. A score of 0 counts as entered (the
 * director enters 0 for a player who left early); the score values are
 * validated when they are entered.
 *
 * @param {tmntGameResult[]} justDivResults - the game results for one division
 * @param {number} numGames - the number of games in the squad
 * @returns {boolean} - true when every score is entered; false when a score is
 *   missing, there are no results, or numGames is not positive
 */
export const isDivComplete = (
  justDivResults: tmntGameResult[],
  numGames: number,
): boolean => {
  if (numGames <= 0 || justDivResults.length === 0) return false;
  return justDivResults.every((result) => {
    for (let game = 1; game <= numGames; game++) {
      if (result[tgrGameKey(game)] == null) return false;
    }
    return true;
  });
};

/**
 * Gets the players who won a prize for their total score, in standings order.
 * Used for both division prizes and series pot prizes, so they are always
 * calculated the same way.
 *
 * @param {tmntGameResult[]} results - the game results for the players
 *   competing for the prizes, one result for each player
 * @param {divPfType[]} prizeFunds - the prizes
 * @returns {paidStanding[]} - the players with a prize of more than $0.00
 */
const getPaidStandings = (
  results: tmntGameResult[],
  prizeFunds: divPfType[],
): paidStanding[] =>
  populateStandingsRows(results, prizeFunds).flatMap((standing) => {
    if (!standing.prize) return []; // past the last paid place

    // the shown prize is already rounded down to the cent; Math.round only
    // removes floating point error (11.66 * 100 = 1166.0000000000002)
    const prizeCents = Math.round((moneyNumber(standing.prize) ?? 0) * 100);
    if (prizeCents <= 0) return [];

    return [
      {
        player_id: standing.player_id,
        position: standing.position,
        prizeStr: standing.prize,
        prizeCents,
      },
    ];
  });

/**
 * Builds the player payout rows for division prizes.
 *
 * A division is only paid once every player in it has a score for every
 * game. If any score is missing, no player in the division is paid, and the
 * division is listed in incompleteDivs. Divisions with no prize fund or no
 * players are skipped, and are not listed as incomplete.
 *
 * The prizes come from populateStandingsRows, so they match the standings
 * page to the cent: ties are split, and each prize is rounded down to the
 * cent before it is shown (a 3-way tie for $100 pays $33.33 each).
 *
 * Divisions are processed in sort order (1, 2, 3...), and within a division
 * the rows are in standings order. Players with no prize, or a $0.00 prize,
 * get no row.
 *
 * @param {divType[]} divs - the divisions in the tournament
 * @param {tmntGameResult[]} tmntResults - the game results for the tournament
 * @param {divPfType[]} divPfs - the division prize fund rows, all divisions
 * @param {number} numGames - the number of games in the squad
 * @returns {divPlayerPayouts} - the payout rows, and the divisions not paid
 */
export const getDivPlayerPayoutRows = (
  divs: divType[],
  tmntResults: tmntGameResult[],
  divPfs: divPfType[],
  numGames: number,
): divPlayerPayouts => {
  const rows: playerPayoutRow[] = [];
  const incompleteDivs: divType[] = [];

  const sortedDivs = [...divs].sort((a, b) => a.sort_order - b.sort_order);

  sortedDivs.forEach((div) => {
    const justDivPfs = divPfs.filter((pf) => pf.div_id === div.id);
    if (justDivPfs.length === 0) return; // no prizes to pay

    const justDivResults = tmntResults.filter(
      (result) => result.div_id === div.id,
    );
    if (justDivResults.length === 0) return; // no players to pay

    if (!isDivComplete(justDivResults, numGames)) {
      incompleteDivs.push(div);
      return;
    }

    const paidStandings = getPaidStandings(justDivResults, justDivPfs);
    const positions = paidStandings.map(({ position }) => position);

    paidStandings.forEach((standing, i) => {
      const posName = positionName(standing.position);
      const tiedStr = isTied(positions, i) ? "T" : "";

      rows.push({
        ...blankPayoutIds,
        player_id: standing.player_id,
        div_id: div.id,
        div_sort_order: div.sort_order,
        description: `${div.div_name} - ${tiedStr}${posName}`,
        prizeStr: standing.prizeStr,
        prizeCents: standing.prizeCents,
      });
    });
  });

  return { rows, incompleteDivs };
};

/**
 * Get the game results for a specific pot
 *
 * @param {string} pot_id - id of the pot
 * @param {tmntFullType} tmntFullData - full tournament data
 * @param {tmntGameResult[]} tmntResults - results of the tournament games
 * @param {number} numGames - total number of games in the squad
 * @return {potGamesResultsType[]} - game results for the pot
 */
const getPotGameResults = (
  pot_id: string,
  tmntFullData: tmntFullType,
  tmntResults: tmntGameResult[],
  numGames: number,
): potGamesResultsType[] => {
  const potResultsRows = buildPotResultsRows(tmntResults, numGames);
  return potGameResults(pot_id, tmntFullData, potResultsRows, numGames);
};

/**
 * Get player payout rows for the pot types "Game" and "Last Game"
 *
 * @param {string} pot_id - id of the pot
 * @param {tmntFullType} tmntFullData - full tournament data
 * @param {tmntGameResult[]} tmntResults - results of the tournament games
 * @param {potPfType[]} potPfs - prize funds for the pot
 * @param {number} numGames - total number of games in the squad
 * @returns {potGamePlayerPayouts} - player payout rows for the pot games
 */
export const getPotGamePlayerPayoutRows = (
  pot_id: string,
  tmntFullData: tmntFullType,
  tmntResults: tmntGameResult[],
  potPfs: potPfType[],
  numGames: number,
): potGamePlayerPayouts => {
  const payouts: potGamePlayerPayouts = { rows: [], incompleteGameNums: [] };

  const pot = tmntFullData.pots.find((p) => p.id === pot_id);
  if (!pot) return payouts;
  if (pot.pot_type !== ptGame && pot.pot_type !== ptLastGame) return payouts;

  // games 1..N all have the same prize fund for this pot
  const justPotPfs = potPfs
    .filter((pf) => pf.pot_id === pot_id)
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
  if (justPotPfs.length === 0) return payouts;

  const numPotPlayers = tmntFullData.potEntries.filter(
    (entry) => entry.pot_id === pot_id,
  ).length;
  const potName = getPotShortName(pot, tmntFullData.divs);

  getPotGameResults(pot_id, tmntFullData, tmntResults, numGames).forEach(
    ({ gameNum, rows }) => {
      if (gameNum < 1) return; // noGameResults: nothing to pay

      // if pot type is last game, and this is not the last game, skip it
      if (pot.pot_type === ptLastGame && gameNum !== numGames) return;

      // every player in the pot needs a score for this game
      const gameComplete =
        rows.length === numPotPlayers &&
        rows.every((row) => row.scoreWithHdcp != null);
      if (!gameComplete) {
        payouts.incompleteGameNums.push(gameNum);
        return;
      }

      // rows are sorted high to low, so prizes[i] is rows[i]'s prize
      const prizes = calcPrizes(rows, "scoreWithHdcp", justPotPfs);
      const positions = calcPositions(rows, "scoreWithHdcp");

      prizes.forEach((prize, i) => {
        const prizeCents = toTruncatedCents(prize);
        if (prizeCents <= 0) return;
        const posName = positionName(positions[i]);
        const tiedStr = isTied(positions, i) ? "T" : "";
        const descrip = pot.pot_type === ptGame
            ? `${potName} - Game ${gameNum} - ${tiedStr}${posName}`
            : `${potName} - ${tiedStr}${posName}`;
        payouts.rows.push({
          ...blankPayoutIds,
          player_id: rows[i].player_id,
          pot_id: pot.id,
          pot_sort_order: pot.sort_order,
          description: descrip,
          prizeStr: formatCents(prizeCents),
          prizeCents,
        });
      });
    },
  );

  return payouts;
};

/**
 * Get player payout rows for the pot type "Series"
 *
 * Works like a division payout, for only the players who entered the pot: the
 * players are ranked by their total for all games in the pot's division, ties
 * are split, and each prize is rounded down to the cent.
 *
 * The pot is only paid once every player in it has a score for every game.
 * If any score is missing, no player is paid and isIncomplete is true. A pot
 * with no prize fund or no players is skipped, and is not incomplete.
 *
 * @param {string} pot_id - id of the pot
 * @param {tmntFullType} tmntFullData - full tournament data
 * @param {tmntGameResult[]} tmntResults - results of the tournament games, all
 *   divisions
 * @param {potPfType[]} potPfs - prize funds, all pots
 * @param {number} numGames - total number of games in the squad
 * @returns {potSeriesPlayerPayouts} - player payout rows for the series pot
 */
export const getPotSeriesPlayerPayoutRows = (
  pot_id: string,
  tmntFullData: tmntFullType,
  tmntResults: tmntGameResult[],
  potPfs: potPfType[],
  numGames: number,
): potSeriesPlayerPayouts => {
  const pot = tmntFullData.pots.find((p) => p.id === pot_id);
  if (!pot || pot.pot_type !== ptSeries)
    return { rows: [], isIncomplete: false };

  // populateStandingsRows takes division prize funds
  const prizeFunds: divPfType[] = potPfs
    .filter((pf) => pf.pot_id === pot_id)
    .map((pf) => ({
      id: pf.id,
      div_id: pot.div_id,
      position: pf.position,
      amount: pf.amount,
    }));
  if (prizeFunds.length === 0) return { rows: [], isIncomplete: false }; // no prizes to pay

  const potPlayerIds = new Set(
    tmntFullData.potEntries
      .filter((entry) => entry.pot_id === pot_id)
      .map((entry) => entry.player_id),
  );
  if (potPlayerIds.size === 0) return { rows: [], isIncomplete: false }; // no players to pay

  // a player in two divisions has a result for each one; only use the result
  // for the pot's division, so a scratch pot uses scratch scores
  const justPotResults = tmntResults.filter(
    (result) =>
      result.div_id === pot.div_id && potPlayerIds.has(result.player_id),
  );

  // every player in the pot needs a score for every game
  if (
    justPotResults.length !== potPlayerIds.size ||
    !isDivComplete(justPotResults, numGames)
  ) {
    return { rows: [], isIncomplete: true };
  }

  const rows: playerPayoutRow[] = [];
  const potName = getPotShortName(pot, tmntFullData.divs);
  const paidStandings = getPaidStandings(justPotResults, prizeFunds);
  const positions = paidStandings.map(({ position }) => position);

  paidStandings.forEach((standing, i) => {
    const posName = positionName(standing.position);
    const tiedStr = isTied(positions, i) ? "T" : "";

    rows.push({
      ...blankPayoutIds,
      player_id: standing.player_id,
      pot_id: pot.id,
      pot_sort_order: pot.sort_order,
      description: `${potName} - ${tiedStr}${posName}`,
      prizeStr: standing.prizeStr,
      prizeCents: standing.prizeCents,
    });
  });

  return { rows, isIncomplete: false };
};

/**
 * Builds the player payout rows for one bracket.
 *
 * Each player in the bracket can get two rows:
 * - Earnings: what they won, rounded down to the cent like the bracket
 *   payouts page. Only once every one of the bracket's brackets is complete;
 *   no row for $0.00.
 * - Refunds: num_refunds x the bracket fee, for brackets that were not
 *   used. Refunds do not depend on scores, so they are always included;
 *   no row when there are no refunds. When the player also has an Earnings
 *   row, brkt_sort_order is 0.5 higher, so Refunds sorts after Earnings.
 *
 * @param {brktType} brkt - the bracket
 * @param {tmntFullType} tmntFullData - full tournament data
 * @param {BracketList | undefined} brktList - the bracket's list, with the
 *   results applied (brktListRecords[brkt.id])
 * @returns {brktPlayerPayouts} - the payout rows, and whether the bracket is complete
 */
export const getBrktPlayerPayoutRows = (
  brkt: brktType,
  tmntFullData: tmntFullType,
  brktList: BracketList | undefined,
): brktPlayerPayouts => {
  const rows: playerPayoutRow[] = [];
  const complete = brktList?.allBracketsCompleted() ?? false;
  const brktName = getBrktOrElimName(brkt, tmntFullData.divs);
  // whole cents, so refunds add up exactly ("5" -> 500)
  const feeCents = Math.round(Number(brkt.fee) * 100);

  tmntFullData.brktEntries
    .filter((entry) => entry.brkt_id === brkt.id)
    .forEach((entry) => {
      const rowBase = {
        ...blankPayoutIds,
        player_id: entry.player_id,
        brkt_id: brkt.id,
        brkt_sort_order: brkt.sort_order,
      };
      let hasEarnings = false;

      if (complete && brktList) {
        const prizeCents = toTruncatedCents(
          calcPlayerBrktEarnings(brktList, entry.player_id),
        );
        if (prizeCents > 0) {
          hasEarnings = true;
          rows.push({
            ...rowBase,
            description: `${brktName} - Earnings`,
            prizeStr: formatCents(prizeCents),
            prizeCents,
          });
        }
      }

      const numRefunds = entry.num_refunds ?? 0;
      if (numRefunds > 0 && Number.isFinite(feeCents) && feeCents > 0) {
        const refundCents = feeCents * numRefunds;
        rows.push({
          ...rowBase,
          // after the player's Earnings row, and before the next bracket
          brkt_sort_order: hasEarnings ? brkt.sort_order + 0.5 : brkt.sort_order,
          description: `${brktName} - ${numRefunds} ${numRefunds === 1 ? "Refund" : "Refunds"}`,
          prizeStr: formatCents(refundCents),
          prizeCents: refundCents,
        });
      }
    });

  return { rows, complete };
};

/**
 * Builds the player payout rows for one eliminator.
 *
 * The results come from buildElimResultsRows, so the players, positions and
 * prizes match the eliminators page: only the players still in for the last
 * game are paid, ties are split, and each prize is rounded down to the cent.
 *
 * The eliminator is only paid once its last game is completed. A player who
 * was eliminated does not need scores for the later games. An eliminator with
 * no prize fund or no players is skipped, and is not incomplete.
 *
 * @param {elimType} elim - the eliminator
 * @param {tmntFullType} tmntFullData - full tournament data
 * @param {tmntGameResult[]} tmntResults - results of the tournament games, all divisions
 * @param {elimPfType[]} elimPfs - prize funds, all eliminators
 * @returns {elimPlayerPayouts} - player payout rows for the eliminator
 */
export const getElimPlayerPayoutRows = (
  elim: elimType,
  tmntFullData: tmntFullType,
  tmntResults: tmntGameResult[],
  elimPfs: elimPfType[],
): elimPlayerPayouts => {
  const justElimPfs = elimPfs.filter((pf) => pf.elim_id === elim.id);
  if (justElimPfs.length === 0) return { rows: [], isIncomplete: false }; // no prizes to pay

  const elimPlayerIds = new Set(
    tmntFullData.elimEntries
      .filter((entry) => entry.elim_id === elim.id)
      .map((entry) => entry.player_id),
  );
  if (elimPlayerIds.size === 0) return { rows: [], isIncomplete: false }; // no players to pay

  const elimResultsRows = buildElimResultsRows(
    elim.id,
    tmntFullData,
    tmntResults,
    justElimPfs,
  );

  // players are only marked alive in the last game once it is completed.
  // buildElimResultsRows leaves out players with no results, so also check
  // that everyone who entered has a row
  const lastGame = elim.start + elim.games - 1;
  const isComplete =
    elimResultsRows.length === elimPlayerIds.size &&
    elimResultsRows.some((row) => row[erAliveKey(lastGame)] === true);
  if (!isComplete) return { rows: [], isIncomplete: true };

  const elimName = getBrktOrElimName(elim, tmntFullData.divs);
  const rows: playerPayoutRow[] = [];
  const positions = elimResultsRows.map(({ position }) => position);

  elimResultsRows.forEach((row, i) => {
    if (row.prize == null) return; // eliminated, or past the last paid place

    const prizeCents = toTruncatedCents(row.prize); // $25 / 3 -> 833
    if (prizeCents <= 0) return;

    const posName = positionName(row.position ?? 0);
    const tiedStr = isTied(positions, i) ? "T" : "";

    rows.push({
      ...blankPayoutIds,
      player_id: row.player_id,
      elim_id: elim.id,
      elim_sort_order: elim.sort_order,
      description: `${elimName} - ${tiedStr}${posName}`,
      prizeStr: formatCents(prizeCents),
      prizeCents,
    });
  });

  return { rows, isIncomplete: false };
};