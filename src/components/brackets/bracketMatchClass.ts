import { playerInfoType } from "@/lib/types/types";
import { Bracket } from "./bracketClass";
import type { gameScoreMapType, playerMapType } from "./bracketMaps";
import { getGameScoreKey } from "./bracketMaps";
import { byeName, maxScore } from "@/lib/validation/constants";
import type { BracketList } from "./bracketListClass";

type brktPosInMatchType = 0 | 1; // top or bottom position

// match numbers:
// 0\
//   4
// 1/ \
//     6
// 2\ /
//   5
// 3/
//
// 0-3 - game 1
// 4-5 - game 2
// 6   - game 3

export type matchNumberType = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type matchResultType = "W" | "L" | "T" | undefined;

export type matchSeedInfoType = {
  playerId: string;
  first_name: string;
  last_name: string;
  average: number | undefined;
  score: number | undefined;
  hdcp: number | undefined;
  total: number | undefined;
  result: matchResultType;
  finalMatch: boolean;
};

const byePlayerInfo: playerInfoType = {  
  first_name: byeName,
  last_name: "",
  average: 0,
  hdcp: 0,
  bracketIds: [],
  lane: 0
};

export class BracketMatch {
  private _parent: Bracket;  

  constructor(parent: Bracket) {
    this._parent = parent;
    if (!parent) throw new Error("parent is null");
  }

  get gameScoreMap(): gameScoreMapType | null {
    return this.grandParent?.gameScoreMap ?? null;
  }
  get grandParent(): BracketList | null {
    return this.parent.parent ?? null;
  }
  get maxScore300(): boolean | undefined {
    return this.grandParent?.maxScore300;
  }
  get playerMap(): playerMapType | null {
    return this.grandParent?.playersMap ?? null;
  }
  get parent(): Bracket {
    return this._parent;
  }

  /**
   * Get the game score for a player in a match
   *
   * @param {string} playerId - player id
   * @param {number} squadGameNum - squad game number
   * @return {(number | undefined)} - game score for player in match or undefined
   * @throws {Error} - if gameScoreMap is null
   */
  private gameScore(playerId: string, squadGameNum: number): number | undefined {
    if (!this.gameScoreMap)
      throw new Error("gameScoreMap is null");
    if (!playerId || !squadGameNum) return undefined;
    if (playerId.startsWith("bye")) return 0; // bye player will have no score, return 0
    return this.gameScoreMap.get(getGameScoreKey(playerId, squadGameNum));
  }

  /**
   * gets the match number of the prior match
   *
   * @param {matchNumberType} matchNumber - current match number
   * @param {brktPosInMatchType} position - position in current match
   * @return {matchNumberType}  - match number of prior match
   */
  private getPriorMatchNumber(
    matchNumber: matchNumberType,
    position: brktPosInMatchType,
  ): matchNumberType {
    if (matchNumber === 4) {
      return position === 0 ? 0 : 1;
    }
    if (matchNumber === 5) {
      return position === 0 ? 2 : 3;
    }
    if (matchNumber === 6) {
      return position === 0 ? 4 : 5;
    }

    throw new Error(`Match ${matchNumber} has no prior match.`);
  }

  /**
   * Gets the bracket game number for a match.
   *
   * Matches 0-3 are bracket game 1.
   * Matches 4-5 are bracket game 2.
   * Match 6 is bracket game 3.
   *
   * @param {matchNumberType} matchNumber - match number
   * @return {number} - game number
   */
  private getBracketMatchGameNum(matchNumber: matchNumberType): number {
    if (matchNumber <= 3) {
      return 1;
    }
    if (matchNumber <= 5) {
      return 2;
    }
    return 3;
  }

  /**
   * Check if a match is completed
   *
   * @param {matchSeedInfoType} matchScore - match score
   * @return {boolean} - true if match is completed
   */
  private isCompletedMatchScore = (matchScore: matchSeedInfoType): boolean => {
    return matchScore.score !== undefined && matchScore.total !== undefined;
  };

  /**
   * Get the handicap for a player
   *
   * @param {string} playerId - player id
   * @return {number} - player's handicap
   * @throws {Error} - if playerMap is null
   */
  private playerHdcp(playerId: string): number {
    if (!this.playerMap)
      throw new Error("playerMap is null");
    if (!playerId || playerId.startsWith("bye")) return 0;
    return this.playerMap.get(playerId)?.hdcp || 0;
  }

  /**
   * checks if match has players from both positions in the prior match
   * matches 0-3: not checked - valid by bracket setup
   * match 4: prior matches are 0 and 1
   * match 5: prior matches are 2 and 3
   * match 6: prior matches are 4 and 5
   *
   * @param {string[]} matchPlayers - array of player ids in the match
   * @param {number} squadGameNum - squad game number
   * @return {boolean} - true if match has players from both sides of prior match   
   */
  private hasPlayersFromBothSides(
    matchPlayers: string[],
    squadGameNum: number,
  ): boolean {
  
    // 0 = bracket game 1, 1 = bracket game 2, 2 = bracket game 3
    const gameIndex =
      this.grandParent?.squadGameNums.indexOf(squadGameNum) ?? -1;
    if (gameIndex < 0) return false;  // not a game in this bracket
    if (gameIndex === 0) return true; // matches 0-3, no need to check prior matches
    
    // game index will be 0, 1 or 2
    // 2 ** gameIndex is 2 for matches 4-5 and 4 for match 6    
    const seedsPerSide = 2 ** gameIndex;  
    const sides = new Set<number>();
    matchPlayers.forEach((playerId) => {
      // get the bracket starting index for each player
      const seedIndex = this.parent.players.indexOf(playerId);
      // if got the seed index, determine which side the player is on
      if (seedIndex >= 0) {
        // determine which side the player is on based on seed index and seeds per side
        // %2 only matters when gameIndex = 1, second game of bracket
        sides.add(Math.floor(seedIndex / seedsPerSide) % 2);
      }
    });
    // if got players from both sides, sides.size will be 2
    return sides.size === 2;     
  }

  /**
   * Get the winner(s) of a match
   * can return more than one player if there is a tie
   *
   * @param {matchSeedInfoType[]} matchInfo - player's info in match   
   * @return {string[]} - player id(s) of winner of match
   */
  private matchWinner(matchInfo: matchSeedInfoType[]): string[] {
    if (matchInfo.length === 0) {
      return [];
    }
    if (!matchInfo.every(this.isCompletedMatchScore)) {
      return [];
    }

    // confirms that every player has a score and total
    const highestScore = Math.max(
      ...matchInfo.map((onePlayerInfo) => onePlayerInfo.total!),
    );
    return matchInfo
      .filter((onePlayerInfo) => onePlayerInfo.total === highestScore)
      .map((onePlayerInfo) => onePlayerInfo.playerId);
  }

  /**
   * Get the player info and match scores for a match
   *
   * @param {string[]} matchPlayers - players in match
   * @param {number} squadGameNum - squad game number
   * @return {matchSeedInfoType[]} - match scores for players in match
   * @throws {Error} - if playerMap is null
   */
  getMatchInfo(matchPlayers: string[], squadGameNum: number): matchSeedInfoType[] {
    if (!this.playerMap)
      throw new Error("playerMap is null");
    const matchSeedsInfo: matchSeedInfoType[] = [];
    matchPlayers.forEach((playerId) => {
      const gScore = playerId.startsWith("bye")
        ? 0
        : this.gameScore(playerId, squadGameNum);
      const playerInfo = playerId.startsWith("bye")
        ? {
            ...byePlayerInfo,
            id: playerId,
          }
        : this.playerMap!.get(playerId);
      const oneMatchSeedInfo: matchSeedInfoType = {
        playerId: playerId,
        first_name: "",
        last_name: "",
        average: undefined,
        score: undefined,
        hdcp: undefined,
        total: undefined,
        result: undefined,
        finalMatch: false,
      }
      if (gScore != null) {
        oneMatchSeedInfo.score = gScore;
      }
      if (playerInfo != null) {
        const fullHdcp = this.playerHdcp(playerId);
        oneMatchSeedInfo.first_name = playerInfo.first_name || "";
        oneMatchSeedInfo.last_name = playerInfo.last_name || "";
        oneMatchSeedInfo.average = playerInfo.average;
        oneMatchSeedInfo.hdcp = fullHdcp;

        if (gScore != null) {
          // when max score is 300, reduce hdcp so the total is not over 300
          const gameHdcp = this.maxScore300
            ? Math.min(fullHdcp, maxScore - gScore)
            : fullHdcp;
          oneMatchSeedInfo.hdcp = gameHdcp;
          oneMatchSeedInfo.total = gScore + gameHdcp;
        }
      }
      matchSeedsInfo.push(oneMatchSeedInfo);
    });

    // get the match winner(s), no winner until both sides of the match have player(s)
    const winnerIds = this.hasPlayersFromBothSides(matchPlayers, squadGameNum)
      ? this.matchWinner(matchSeedsInfo)
      : [];

    // set the match result if got winner(s)
    if (winnerIds.length > 0) { 
      matchSeedsInfo.forEach((matchInfo) => {
        matchInfo.result = winnerIds.includes(matchInfo.playerId)
          ? (winnerIds.length === 1) ? "W" : "T"
          : "L";
      });
    };
    return matchSeedsInfo;
  }

  /**
   * Get the players in a match
   *
   * @param {matchNumberType} matchNumber - match number
   * @return {string[]} - player ids in match   
   */
  getMatchPlayers(matchNumber: matchNumberType): string[] {
    return [
      ...this.getPlayersForPosition(matchNumber, 0),
      ...this.getPlayersForPosition(matchNumber, 1),
    ];
  }

  /**
   * Get the players for a position in a match.
   *
   * Even though matches 0-3 will only return one player per position,
   * matches 4-6 can return multiple players per position because of ties.
   *
   * @param {matchNumberType} matchNumber - match number
   * @param {brktPosInMatchType} position - position in match
   * @return {string[]} - player ids for position in match
   */
  getPlayersForPosition(
    matchNumber: matchNumberType,
    position: brktPosInMatchType,
  ): string[] {
    // Matches 0-3 contain the original seeded players.
    if (matchNumber <= 3) {
      const playerIndex = matchNumber * 2 + position;
      const playerId = this._parent.players[playerIndex];

      return playerId === undefined
        ? []
        : [playerId];
    }

    // Matches 4-6 receive players from one prior match.
    const priorMatchNumber =
      this.getPriorMatchNumber(
        matchNumber,
        position,
      );

    const topPlayers = this.getPlayersForPosition(priorMatchNumber, 0);
    const bottomPlayers = this.getPlayersForPosition(priorMatchNumber, 1);

    // prior match is not ready until both positions are filled
    if (topPlayers.length === 0 || bottomPlayers.length === 0) {
      return [];
    }
    const priorMatchPlayers = [...topPlayers, ...bottomPlayers];

    /*
    * getBracketMatchGameNum() returns the game
    * number within the bracket: 1, 2, or 3.
    *
    * getMatchInfo() requires the actual squad
    * game number, so convert the bracket game
    * number through the parent BracketList.
    */
    const priorMatchBrktGameNum =
      this.getBracketMatchGameNum(
        priorMatchNumber,
      );

    const bracketList = this.grandParent;

    if (bracketList == null) {
      return [];
    }

    const priorMatchSquadGameNum =
      bracketList.squadGameNumber(
        priorMatchBrktGameNum,
      );

    const matchInfo =
      this.getMatchInfo(
        priorMatchPlayers,
        priorMatchSquadGameNum,
      );

    return this.matchWinner(matchInfo);
  }
}
