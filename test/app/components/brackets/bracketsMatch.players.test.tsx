// test/app/components/brackets/bracketsMatch.players.test.tsx
// players tests for src/components/brackets/bracketMatchClass.ts
import { Bracket } from "@/components/brackets/bracketClass";
import { BracketMatch } from "@/components/brackets/bracketMatchClass";
import {
  brktId1,
  byeId,
  mockGames,
  mockTmntFullData,
  oneBrktId1,
  playerId1,
  playerId2,
  playerId3,
  playerId4,
  playerId5,
  playerId6,
  playerId7,
  playerId8,
  divId1,
} from "../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import { cloneDeep } from "lodash";
import { BracketList, brktListInitialDataType } from "@/components/brackets/bracketListClass";
import { gameType, playerType } from "@/lib/types/types";
import { initPlayer } from "@/lib/db/initVals";

/*
 * Game scores in mockGames (squad games 1 - 6):
 *   playerId1 John Doe     201, 202, 203, 252, 182, 185
 *   playerId2 Jane Doe     210, 211, 212, 265, 202, 186
 *   playerId3 Joe Doe      195, 196, 197, 264, 242, 207
 *   playerId4 Jill Doe     205, 206, 207, 181, 188, 195
 *   playerId5 Tom Smith    225, 226, 227, 228, 182, 224
 *   playerId6 Tony Smith   229, 216, 217, 222, 183, 213
 *   playerId7 Tina Smith   190, 191, 192, 193, 228, 199
 *   playerId8 Terri Smith  230, 231, 232, 263, 261, 239
 *
 * Bracket 0 (oneBrktId1) seeds players 1-8 in order. Using squad games 1-3:
 *   match 0: Jane beats John     match 4: Jane beats Jill
 *   match 1: Jill beats Joe      match 5: Terri beats Tony
 *   match 2: Tony beats Tom      match 6: Terri beats Jane
 *   match 3: Terri beats Tina
 */

describe("BracketMatch - players functions", () => {
  let brktList: BracketList;
  let bracket: Bracket;
  let bracketMatch: BracketMatch | undefined;
  let testGames: gameType[];

  const oneBrkt = mockTmntFullData.oneBrkts[0];

  const initData: brktListInitialDataType = {
    tmntFullData: mockTmntFullData,
    divId: divId1,
  };

  const brktSeeds = mockTmntFullData.brktSeeds
    .filter((brktSeed) => brktSeed.one_brkt_id === oneBrkt.id)
    .sort((a, b) => a.seed - b.seed);

  const playerIds = brktSeeds.map((brktSeed) => brktSeed.player_id);

  const setGameScore = (
    games: gameType[],
    playerId: string,
    gameNum: number,
    score: number,
  ): void => {
    const game = games.find(
      (game) =>
        game.player_id === playerId &&
        game.game_num === gameNum,
    );

    if (game === undefined) {
      throw new Error(
        `Game ${gameNum} not found for player ${playerId}.`,
      );
    }

    game.score = score;
  };

  /**
   * Builds a BracketList from the mock tournament, loads the games and
   * returns the match for the first bracket (oneBrktId1).
   */
  const createBracketMatch = (
    games: gameType[],
    squadGameNums: number[] = [1, 2, 3],
    listInitData: brktListInitialDataType = initData,
    byePlayer?: playerType,
  ): BracketMatch => {
    const testBrktList = new BracketList(
      brktId1,
      2,            // two players per match
      3,            // three games
      squadGameNums,
      byePlayer,
      listInitData,
    );
    testBrktList.createGameScoresMap(games);

    const testMatch = testBrktList.brackets[0]?.match;
    if (testMatch == null) {
      throw new Error("bracket 0 has no match");
    }
    return testMatch;
  };

  beforeEach(() => {
    testGames = cloneDeep(mockGames);

    brktList = new BracketList(
      brktId1,
      2,
      3,
      [1, 2, 3], // game numbers
      undefined, // no bye player
      initData,
    );

    brktList.createGameScoresMap(testGames);

    bracket = brktList.brackets[0];
    bracketMatch = bracket.match;
  });

  describe('constructor', () => {
    it('sets the parent', () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;
      expect(bracketMatch.parent).toBe(bracket);
    });

    it('uses the gameScoreMap from the BracketList', () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;
      expect(bracketMatch.gameScoreMap).toBe(brktList.gameScoreMap);
    });

    it('uses the playerMap from the BracketList', () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;
      expect(bracketMatch.playerMap).not.toBeNull();
      expect(bracketMatch.playerMap).toBe(brktList.playersMap);
    });

    it('sees a new gameScoreMap after the BracketList reloads its games', () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;

      const oldMap = bracketMatch.gameScoreMap;
      brktList.createGameScoresMap(cloneDeep(mockGames));

      expect(bracketMatch.gameScoreMap).not.toBe(oldMap);
      expect(bracketMatch.gameScoreMap).toBe(brktList.gameScoreMap);
    });

    it("throws when parent is null", () => {
      expect(() => {
        new BracketMatch(null as unknown as Bracket);
      }).toThrow("parent is null");
    });
  });

  describe("getPlayersForPosition()", () => {
    // The first 4 matches are seeded. [match, position, seed]
    it.each([
      [0, 0, 0],
      [0, 1, 1],
      [1, 0, 2],
      [1, 1, 3],
      [2, 0, 4],
      [2, 1, 5],
      [3, 0, 6],
      [3, 1, 7],
    ] as const)(
      "returns player in match %i position %i, seed %i",
      (matchNumber, position, seed) => {
        expect(bracketMatch?.getPlayersForPosition(matchNumber, position)).toEqual([
          playerIds[seed],
        ]);
      },
    );

    it('gets the players for the second round matches', () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;

      // 1st round matches:
      // match 0 playerId1 vs playerId2: playerId2 wins (210 to 201)
      // match 1 playerId3 vs playerId4: playerId4 wins (205 to 195)
      // match 2 playerId5 vs playerId6: playerId6 wins (229 to 225)
      // match 3 playerId7 vs playerId8: playerId8 wins (230 to 190)
      expect(bracketMatch.getPlayersForPosition(4, 0)).toEqual([playerId2]);
      expect(bracketMatch.getPlayersForPosition(4, 1)).toEqual([playerId4]);
      expect(bracketMatch.getPlayersForPosition(5, 0)).toEqual([playerId6]);
      expect(bracketMatch.getPlayersForPosition(5, 1)).toEqual([playerId8]);
    })

    it('gets the players for the third round match', () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;

      // second round matches:
      // match 4 playerId2 vs playerId4: playerId2 wins (211 to 206)
      // match 5 playerId6 vs playerId8: playerId8 wins (231 to 216)
      expect(bracketMatch.getPlayersForPosition(6, 0)).toEqual([playerId2]);
      expect(bracketMatch.getPlayersForPosition(6, 1)).toEqual([playerId8]);
    })

  });

  describe("getMatchPlayers()", () => {

    it("returns the players for all first round matches", () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;

      expect(bracketMatch.getMatchPlayers(0)).toEqual([
        playerId1,
        playerId2,
      ]);

      expect(bracketMatch.getMatchPlayers(1)).toEqual([
        playerId3,
        playerId4,
      ]);

      expect(bracketMatch.getMatchPlayers(2)).toEqual([
        playerId5,
        playerId6,
      ]);

      expect(bracketMatch.getMatchPlayers(3)).toEqual([
        playerId7,
        playerId8,
      ]);
    });

    it("returns the players for the second round matches", () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;

      expect(bracketMatch.getMatchPlayers(4)).toEqual([
        playerId2,
        playerId4,
      ]);

      expect(bracketMatch.getMatchPlayers(5)).toEqual([
        playerId6,
        playerId8,
      ]);
    });

    it("returns the players for the championship match", () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;

      expect(bracketMatch.getMatchPlayers(6)).toEqual([
        playerId2,
        playerId8,
      ]);
    });

    it("returns the players for the second bracket's first match", () => {
      // bracket 1 (oneBrktId2) seeds start with playerId4, playerId7
      const secondMatch = brktList.brackets[1]?.match;
      expect(secondMatch).not.toBeUndefined();
      if (secondMatch == null) return;

      expect(secondMatch.getMatchPlayers(0)).toEqual([playerId4, playerId7]);
    });

    it("uses the bracket's squad game numbers to decide who advances", () => {
      // bracket games 1, 2, 3 are squad games 4, 5, 6
      //   game 4: Jane 265 beats John 252, Joe 264 beats Jill 181,
      //           Tom 228 beats Tony 222, Terri 263 beats Tina 193
      //   game 5: Joe 242 beats Jane 202, Terri 261 beats Tom 182
      const laterGamesMatch = createBracketMatch(
        cloneDeep(mockGames),
        [4, 5, 6],
      );

      expect(laterGamesMatch.getMatchPlayers(4)).toEqual([playerId2, playerId3]);
      expect(laterGamesMatch.getMatchPlayers(5)).toEqual([playerId5, playerId8]);
      expect(laterGamesMatch.getMatchPlayers(6)).toEqual([playerId3, playerId8]);
    });

  });

  describe('getMatchPlayers() - ties', () => {

    it("returns three players when match 0 is tied", () => {
      const tieGames = cloneDeep(mockGames);

      // Tie match 0: John 210, Jane 210.
      setGameScore(tieGames, playerId1, 1, 210);

      const tieBracketMatch = createBracketMatch(tieGames);

      expect(tieBracketMatch.getMatchPlayers(4)).toEqual([
        playerId1,
        playerId2,
        playerId4,
      ]);
    });

    it("returns three finalists when match 4 is tied", () => {
      const tieGames = cloneDeep(mockGames);

      // Tie match 4.
      setGameScore(tieGames, playerId2, 2, 211);
      setGameScore(tieGames, playerId4, 2, 211);

      const tieBracketMatch = createBracketMatch(tieGames);

      expect(tieBracketMatch.getMatchPlayers(6)).toEqual([
        playerId2,
        playerId4,
        playerId8,
      ]);
    });

    it("returns three finalists when match 5 is tied", () => {
      const tieGames = cloneDeep(mockGames);

      // Tie match 5: Tony (won match 2) and Terri (won match 3).
      setGameScore(tieGames, playerId6, 2, 231);

      const tieBracketMatch = createBracketMatch(tieGames);

      expect(tieBracketMatch.getMatchPlayers(6)).toEqual([
        playerId2,
        playerId6,
        playerId8,
      ]);
    });

    it("returns four finalists when matches 4 and 5 are tied", () => {
      const tieGames = cloneDeep(mockGames);

      // Tie match 4.
      setGameScore(tieGames, playerId2, 2, 211);
      setGameScore(tieGames, playerId4, 2, 211);
      // Tie match 5.
      setGameScore(tieGames, playerId6, 2, 231);
      setGameScore(tieGames, playerId8, 2, 231);

      const tieBracketMatch = createBracketMatch(tieGames);

      expect(tieBracketMatch.getMatchPlayers(6)).toEqual([
        playerId2,
        playerId4,
        playerId6,
        playerId8,
      ]);
    });

    it("returns five finalists when matches 1, 4, and 5 are tied", () => {
      const tieGames = cloneDeep(mockGames);

      // Tie match 1:
      // playerId3 and playerId4 advance to match 4.
      setGameScore(tieGames, playerId3, 1, 205);
      setGameScore(tieGames, playerId4, 1, 205);

      // Tie all three players in match 4:
      // playerId2, playerId3, and playerId4.
      setGameScore(tieGames, playerId2, 2, 211);
      setGameScore(tieGames, playerId3, 2, 211);
      setGameScore(tieGames, playerId4, 2, 211);

      // Tie match 5:
      // playerId6 and playerId8.
      setGameScore(tieGames, playerId6, 2, 231);
      setGameScore(tieGames, playerId8, 2, 231);

      const tieBracketMatch = createBracketMatch(tieGames);

      expect(tieBracketMatch.getMatchPlayers(6)).toEqual([
        playerId2,
        playerId3,
        playerId4,
        playerId6,
        playerId8,
      ]);
    });

    it("returns only players from completed prior matches", () => {
      const partialGames = testGames.filter(
        (game) =>
          !(
            game.player_id === playerId2 &&
            game.game_num === 1
          ),
      );

      const partialBracketMatch = createBracketMatch(partialGames);

      // match 0 has no winner yet, match 1 does
      expect(partialBracketMatch.getMatchPlayers(4)).toEqual([playerId4]);
    });

  })

  describe('getMatchPlayers() - byes', () => {
    it("advances the opponent of a bye", () => {
      const byePlayer: playerType = {
        ...initPlayer,
        id: byeId,
        first_name: 'Bye',
        average: 0,
      };

      // replace John (playerId1) with a bye in bracket 0
      const byeTmntData = cloneDeep(mockTmntFullData);
      const byeSeed = byeTmntData.brktSeeds.find(
        (seed) => seed.one_brkt_id === oneBrktId1 && seed.player_id === playerId1,
      );
      if (byeSeed == null) {
        throw new Error("mock data has no seed for playerId1 in oneBrktId1");
      }
      byeSeed.player_id = byeId;

      const byeMatch = createBracketMatch(
        cloneDeep(mockGames),
        [1, 2, 3],
        { tmntFullData: byeTmntData, divId: divId1 },
        byePlayer,
      );

      expect(byeMatch.getMatchPlayers(0)).toEqual([byeId, playerId2]);
      expect(byeMatch.getMatchPlayers(4)).toEqual([playerId2, playerId4]);
    });
  });

  describe('getMatchPlayers() - missing data', () => {

    const missingPlayerInitData: brktListInitialDataType = {
      tmntFullData: cloneDeep(mockTmntFullData),
      divId: divId1,
    };

    it("returns an empty array when the seeded player does not exist", () => {
      const missingPlayerBrktList = new BracketList(
        brktId1,
        2,
        3,
        [1, 2, 3],
        undefined,
        missingPlayerInitData,
      );

      const missingPlayerBracket = missingPlayerBrktList.brackets[0];
      missingPlayerBracket.players.pop();

      const missingPlayerBracketMatch = missingPlayerBracket.match;
      expect(missingPlayerBracketMatch).not.toBeUndefined();
      if (missingPlayerBracketMatch == null) return;

      expect(missingPlayerBracketMatch.getPlayersForPosition(3, 1)).toEqual([]);
      expect(missingPlayerBracketMatch.getMatchPlayers(3)).toEqual([playerId7]);
    });

    it("returns an empty array when the prior match has a missing score", () => {
      const partialGames = testGames.filter(
        (game) =>
          !(
            game.player_id === playerId2 &&
            game.game_num === 1
          ),
      );

      const partialBracketMatch = createBracketMatch(
        partialGames,
        [1, 2, 3],
        missingPlayerInitData,
      );

      expect(partialBracketMatch.getPlayersForPosition(4, 0)).toEqual([]);
    });

    it("returns no later match players when no games are loaded", () => {
      const noGamesMatch = createBracketMatch([]);

      expect(noGamesMatch.getMatchPlayers(0)).toEqual([playerId1, playerId2]);
      expect(noGamesMatch.getMatchPlayers(4)).toEqual([]);
      expect(noGamesMatch.getMatchPlayers(6)).toEqual([]);
    });

  })

});