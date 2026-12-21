import { publicApi } from "@/lib/api/axios";
import { baseResultsApi } from "@/lib/api/apiPaths";
import { testBaseResultsApi } from "../../../../test/testApi";
import { isValidBtDbId } from "@/lib/validation/validation";
import { calcNumGames } from "@/components/tmnts/games";
import {
  tmntGameResult,
  tgrGameKey,
  tgrHdcpKey,
  totalPlusHdcpSqlName
} from "@/lib/types/resultsTypes";

// If running tests AND a test URL is defined, use it; otherwise use the app API path
const url = process.env.NODE_ENV === "test" && testBaseResultsApi
  ? testBaseResultsApi
  : baseResultsApi;

const gameTmntUrl = url + "/games/tmnt/";

/**
 * gets the scores + hdcp for each game, only if there is a score
 *
 * @param {tmntGameResult[]} gameResults - raw data from db
 * @param {boolean} maxScore300 - if true, max score in a game + hdcp is 300
 * @return {tmntGameResult[]} - data with scores + hdcp and total + total hdcp
 */
const getHdcpGameScores = (
  gameResults: tmntGameResult[],
  maxScore300: boolean,
): tmntGameResult[] => {
  const numGames = calcNumGames(gameResults);
  gameResults.forEach((gameResult) => {
    let totalHdcp = 0;    
    for (let i = 1; i <= numGames; i++) {
      const score = gameResult[tgrGameKey(i)];
      if (score != null) {
        // get game hdcp, but if maxScore300 is true, make sure score + hdcp does not exceed 300        
        const gameHdcp = (maxScore300 && (score + gameResult.hdcp > 300))
          ? 300 - score
          : gameResult.hdcp;
        // get score + hdcp for this game and add to total hdcp
        const hdcpScore = score + gameHdcp;        
        gameResult[tgrHdcpKey(i)] = hdcpScore;
        // add to total hdcp for this player
        totalHdcp += gameHdcp;
      }      
    }
    gameResult.total_hdcp = totalHdcp;
    gameResult[totalPlusHdcpSqlName] = gameResult.total + totalHdcp;
  })
  return gameResults
};

/**
 * gets all game results for a tmnt
 *
 * @param {string} tmntId - id of tmnt to get game results for
 * @param {boolean} maxScore300 - if true, max score in a game is 300
 * @returns {tmntGameResult[] | null} - array of game results or null
 * @throws {Error} - if tmntId is invalid or API call fails
 */
export const getGameResultsForTmnt = async (
  tmntId: string,
  maxScore300: boolean,
): Promise<tmntGameResult[] | null> => {
  if (!isValidBtDbId(tmntId, "tmt")) {
    throw new Error("Invalid tmnt id");
  }

  try {
    const response = await publicApi.get(gameTmntUrl + tmntId);

    if (!response.data?.games) {
      throw new Error("Invalid API response: missing games");
    }

    const tmntResults = response.data.games as tmntGameResult[];
    if (tmntResults.length === 0) {
      return tmntResults;
    }

    // get handicaps and then sort by total + total_hdcp
    return getHdcpGameScores(tmntResults, maxScore300)
      .sort((a, b) =>
        (b[totalPlusHdcpSqlName] ?? 0) -
        (a[totalPlusHdcpSqlName] ?? 0)
      );

  } catch (err) {
    throw new Error(
      `getGameResultsForTmnt failed: ${
        err instanceof Error ? err.message : err
      }`
    );
  }
};
