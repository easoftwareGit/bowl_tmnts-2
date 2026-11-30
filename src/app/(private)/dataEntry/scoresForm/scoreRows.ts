import type { gameType, tmntFullType } from "@/lib/types/types";
import { btDbUuid } from "@/lib/uuid";
import { maxGames, minGames, PAR } from "@/lib/validation/constants";
import { isValidBtDbId, isValidScore } from "@/lib/validation/validation";
import { cloneDeep } from "lodash";

export type gameColName = `game_${number}`;

export type scoreEntryRow = {
  id: string;
  player_id: string;
  first_name: string;
  last_name: string;
  average: number;
  lanePos: string;
  total: number | null;
  plus_minus: string | null;
} & {
  // a cell can hold a number, text typed into the grid, or be blank
  [key: gameColName]: number | string | null | undefined;
};

export const scoreEntryData: scoreEntryRow = {
  id: "",
  player_id: "",
  first_name: "",
  last_name: "",
  average: 0,
  lanePos: "",
  total: null,
  plus_minus: null,
};

/**
 * Gets the row key for a game's score cell: 1 -> "game_1"
 *
 * @param {number} gameNum - game number
 * @returns {gameColName} - the row key for that game's score cell
 */
export const toGameColName = (gameNum: number): gameColName =>
  `game_${gameNum}`;

/**
 * Returns true when a score cell is empty: null, undefined, "" or only
 * spaces. A cell of spaces must not become a score: Number(" ") is 0.
 *
 * @param {unknown} value - the value in a score cell
 * @returns {boolean} - true if the cell is blank
 */
export const isBlankScore = (value: unknown): boolean =>
  value === null ||
  value === undefined ||
  (typeof value === "string" && value.trim() === "");

/**
 * Extract game scores from score entry rows
 *
 * Blank cells are skipped (extractGamesToDelete handles cleared scores).
 * Cells that are not a valid score (a whole number from 0 to 300) are
 * skipped with a warning.
 *
 * @param {scoreEntryRow[]} rows - array of score entry rows
 * @param {gameType[]} games - array of existing games for squad
 * @param {string} squadId - id of squad
 * @returns {gameType[]} - array of new/edited games to upsert
 */
export const extractGameScores = (
  rows: scoreEntryRow[],
  games: gameType[],
  squadId: string,
): gameType[] => {
  const gameScores: gameType[] = [];

  // create a map of existing games for quick lookup
  const existingGamesMap = new Map<string, gameType>();
  games.forEach((game) => {
    existingGamesMap.set(`${game.player_id}_${game.game_num}`, game);
  });

  // iterate through rows and extract game scores
  rows.forEach((row) => {
    for (const [key, value] of Object.entries(row)) {
      if (!key.startsWith("game_")) continue;
      if (isBlankScore(value)) continue;

      const gameNum = Number(key.split("_")[1]);
      if (
        !Number.isInteger(gameNum) ||
        gameNum < minGames ||
        gameNum > maxGames
      )
        continue;

      const score = Number(typeof value === "string" ? value.trim() : value);
      if (!isValidScore(score)) {
        console.warn(
          `extractGameScores: skipped game ${gameNum} for player ` +
            `${row.player_id}: ${String(value)} is not a valid score`,
        );
        continue;
      }

      // check if game already exists
      const existingGame = existingGamesMap.get(`${row.player_id}_${gameNum}`);

      if (existingGame) {
        if (existingGame.score !== score) {
          gameScores.push({
            ...existingGame,
            score,
          });
        }
      } else {
        gameScores.push({
          id: btDbUuid("gam"),
          squad_id: squadId,
          player_id: row.player_id,
          game_num: gameNum,
          score,
        });
      }
    }
  });

  return gameScores;
};

/**
 * Find existing games whose score was cleared in the score entry rows.
 * These games should be deleted from the database on save.
 *
 * A game is only deleted when its player has a row and that row has the
 * game's column with a blank value (null, undefined, "" or only spaces).
 *
 * @param {scoreEntryRow[]} rows - array of score entry rows
 * @param {gameType[]} games - array of existing games for squad
 * @returns {gameType[]} - array of existing games to delete
 */
export const extractGamesToDelete = (
  rows: scoreEntryRow[],
  games: gameType[],
): gameType[] => {
  const rowsByPlayer = new Map<string, scoreEntryRow>();
  rows.forEach((row) => {
    rowsByPlayer.set(row.player_id, row);
  });

  return games.filter((game) => {
    const row = rowsByPlayer.get(game.player_id);
    if (!row) return false;
    const colName = toGameColName(game.game_num);
    if (!(colName in row)) return false;
    return isBlankScore(row[colName]);
  });
};

/**
 * Format a plus/minus value for display: "+25", "-10" or "0"
 *
 * @param {number} plusMinus - total minus PAR per game bowled
 * @returns {string} - plus/minus as text, with a leading "+" when above par
 */
export const formatPlusMinus = (plusMinus: number): string =>
  plusMinus > 0 ? `+${plusMinus}` : `${plusMinus}`;

/**
 * Populate rows for scores form
 *
 * @param {tmntFullType} tmntFullData - tmnt full data
 * @param {gameType[]} games - array of games
 * @returns {scoreEntryRow[]} - array of scoreEntryRow objects
 */
export const populateScoreRows = (
  tmntFullData: tmntFullType,
  games: gameType[],
): scoreEntryRow[] => {
  const sRows: scoreEntryRow[] = [];
  // squads[0]: currently only one squad per tournament
  const numGames = tmntFullData?.squads?.[0]?.games ?? 0;

  // populate all players
  tmntFullData?.players?.forEach((player) => {
    // if a player, then add player to sRows
    if (isValidBtDbId(player.id, "ply")) {
      const sRow: scoreEntryRow = cloneDeep(scoreEntryData);
      sRow.id = player.id;
      sRow.player_id = player.id;
      sRow.first_name = player.first_name;
      sRow.last_name = player.last_name;
      sRow.average = player.average;
      sRow.lanePos =
        player.lane && player.position
          ? `${player.lane}-${player.position}`
          : "";
      for (let g = 1; g <= numGames; g++) {
        sRow[toGameColName(g)] = null;
      }

      // only use games 1..numGames, so the total matches the cells shown
      const playerScores = games.filter((game) => {
        if (game.player_id !== player.id) return false;
        if (
          Number.isInteger(game.game_num) &&
          game.game_num >= 1 &&
          game.game_num <= numGames
        ) {
          return true;
        }
        console.warn(
          `populateScoreRows: skipped game ${game.id} for player ${player.id}: ` +
            `game_num ${game.game_num} is outside 1-${numGames}`,
        );
        return false;
      });

      // one score per game number, so a duplicate game is not counted twice.
      // The last duplicate wins, matching extractGameScores' existingGamesMap.
      const scoresByGameNum = new Map<number, number>();
      playerScores.forEach((game) => {
        if (scoresByGameNum.has(game.game_num)) {
          console.warn(
            `populateScoreRows: duplicate game ${game.game_num} for player ` +
              `${player.id}; using game ${game.id}`,
          );
        }
        scoresByGameNum.set(game.game_num, game.score);
      });

      let total = 0;
      scoresByGameNum.forEach((score, gameNum) => {
        sRow[toGameColName(gameNum)] = score;
        total += score;
      });

      sRow.total = total;
      // plus_minus is a running total vs PAR per game bowled, as text
      // e.g. 425 for 2 games = "+25", 390 for 2 games = "-10"
      sRow.plus_minus = formatPlusMinus(total - PAR * scoresByGameNum.size);
      sRows.push(sRow);
    }
  });
  return sRows;
};