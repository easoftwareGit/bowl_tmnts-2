// test/app/components/brackets/bracketsMatch.getMatchInfo.test.tsx
// get match info tests for src/components/brackets/bracketMatchClass.ts
import { Bracket } from "@/components/brackets/bracketClass";
import { BracketMatch } from "@/components/brackets/bracketMatchClass";
import {
  byeId,
  brktId1,
  mockGames,
  mockTmntFullData,
  playerId1,
  playerId2,
  playerId3,
  playerId4,
  playerId5,
  playerId6,
  playerId7,
  playerId8,
  divId1,
  divId2,
  oneBrktId1,
} from "../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import { cloneDeep } from "lodash";
import { BracketList, brktListInitialDataType } from "@/components/brackets/bracketListClass";
import { gameType, playerType } from "@/lib/types/types";
import { initPlayer } from "@/lib/db/initVals";
import { byeName } from "@/lib/validation/constants";

/*
 * Game scores in mockGames (game 1, game 2, game 3):
 *   playerId1 John Doe     201, 202, 203
 *   playerId2 Jane Doe     210, 211, 212
 *   playerId3 Joe Doe      195, 196, 197
 *   playerId4 Jill Doe     205, 206, 207
 *   playerId5 Tom Smith    225, 226, 227
 *   playerId6 Tony Smith   229, 216, 217
 *   playerId7 Tina Smith   190, 191, 192
 *   playerId8 Terri Smith  230, 231, 232
 *
 * Bracket 0 (oneBrktId1) seeds players 1-8 in order, so with no changes:
 *   match 0: Jane beats John     match 4: Jane beats Jill
 *   match 1: Jill beats Joe      match 5: Terri beats Tony
 *   match 2: Tony beats Tom      match 6: Terri beats Jane
 *   match 3: Terri beats Tina
 */

describe("BracketMatch.getMatchInfo()", () => {
  let brktList: BracketList;
  let bracket: Bracket;
  let bracketMatch: BracketMatch | undefined;
  let testGames: gameType[];

  const oneBrkt = mockTmntFullData.oneBrkts[0];

  const brktSeeds = mockTmntFullData.brktSeeds
    .filter((brktSeed) => brktSeed.one_brkt_id === oneBrkt.id)
    .sort((a, b) => a.seed - b.seed);

  const playerIds = brktSeeds.map((brktSeed) => brktSeed.player_id);

  const byePlayer: playerType = {
    ...initPlayer,
    id: byeId,
    first_name: 'Bye',
    average: 0,
  }

  beforeEach(() => {
    testGames = cloneDeep(mockGames);

    const initData: brktListInitialDataType = {
      tmntFullData: mockTmntFullData,
      divId: divId1,
    };
    brktList = new BracketList(
      brktId1,
      2,
      3,
      undefined,
      undefined,
      initData,
    );

    brktList.createGameScoresMap(testGames);

    bracket = brktList.brackets[0];
    bracketMatch = bracket.match;
  });

  describe("getMatchInfo() - first round matches", () => {
    it("returns match info for the players in match 0", () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;

      const matchPlayers = [playerId1, playerId2];
      const result = bracketMatch.getMatchInfo(matchPlayers, 1);

      expect(result).toEqual([
        {
          playerId: playerId1,
          first_name: 'John',
          last_name: 'Doe',
          average: 220,
          score: 201,
          hdcp: 0,
          total: 201,
          result: 'L',
          finalMatch: false,
        },
        {
          playerId: playerId2,
          first_name: 'Jane',
          last_name: 'Doe',
          average: 210,
          score: 210,
          hdcp: 0,
          total: 210,
          result: 'W',
          finalMatch: false,
        },
      ]);
    });

    it("returns match info for the players in match 1", () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;

      const matchPlayers = [playerId3, playerId4];
      const result = bracketMatch.getMatchInfo(matchPlayers, 1);

      expect(result).toEqual([
        {
          playerId: playerId3,
          first_name: 'Joe',
          last_name: 'Doe',
          average: 200,
          score: 195,
          hdcp: 0,
          total: 195,
          result: 'L',
          finalMatch: false,
        },
        {
          playerId: playerId4,
          first_name: 'Jill',
          last_name: 'Doe',
          average: 190,
          score: 205,
          hdcp: 0,
          total: 205,
          result: 'W',
          finalMatch: false,
        },
      ]);
    });

    it("returns match info for the players in match 2", () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;

      const matchPlayers = [playerId5, playerId6];
      const result = bracketMatch.getMatchInfo(matchPlayers, 1);

      expect(result).toEqual([
        {
          playerId: playerId5,
          first_name: 'Tom',
          last_name: 'Smith',
          average: 221,
          score: 225,
          hdcp: 0,
          total: 225,
          result: 'L',
          finalMatch: false,
        },
        {
          playerId: playerId6,
          first_name: 'Tony',
          last_name: 'Smith',
          average: 211,
          score: 229,
          hdcp: 0,
          total: 229,
          result: 'W',
          finalMatch: false,
        },
      ]);
    });

    it("returns match info for the players in match 3", () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;

      const matchPlayers = [playerId7, playerId8];
      const result = bracketMatch.getMatchInfo(matchPlayers, 1);

      expect(result).toEqual([
        {
          playerId: playerId7,
          first_name: 'Tina',
          last_name: 'Smith',
          average: 201,
          score: 190,
          hdcp: 0,
          total: 190,
          result: 'L',
          finalMatch: false,
        },
        {
          playerId: playerId8,
          first_name: 'Terri',
          last_name: 'Smith',
          average: 191,
          score: 230,
          hdcp: 0,
          total: 230,
          result: 'W',
          finalMatch: false,
        },
      ]);
    });

    it("returns match info for the players in match 0 - bracket 2", () => {
      bracket = brktList.brackets[1];
      bracketMatch = bracket.match;
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;

      const matchPlayers = bracketMatch.getMatchPlayers(0);
      expect(matchPlayers).toEqual([playerId4, playerId7]);

      const result = bracketMatch.getMatchInfo(matchPlayers, 1);

      expect(result).toEqual([
        {
          playerId: playerId4,
          first_name: 'Jill',
          last_name: 'Doe',
          average: 190,
          score: 205,
          hdcp: 0,
          total: 205,
          result: 'W',
          finalMatch: false,
        },
        {
          playerId: playerId7,
          first_name: 'Tina',
          last_name: 'Smith',
          average: 201,
          score: 190,
          hdcp: 0,
          total: 190,
          result: 'L',
          finalMatch: false,
        },
      ]);
    });

    it("sets finalMatch to false for every player", () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;

      const result = bracketMatch.getMatchInfo(playerIds, 3);

      expect(result).toHaveLength(8);
      result.forEach((matchInfo) => {
        expect(matchInfo.finalMatch).toBe(false);
      });
    });
  });

  describe("getMatchInfo() - first round matches with a bye", () => {
    let byeBrktList: BracketList;
    let byeBracket: Bracket;
    let byeMatch: BracketMatch | undefined;

    const byeTmntData = cloneDeep(mockTmntFullData);
    const byeSeed = byeTmntData.brktSeeds.find(
      (seed) => seed.one_brkt_id === oneBrktId1 && seed.player_id === playerId1
    )
    if (byeSeed == null) {
      throw new Error("mock data has no seed for playerId1 in oneBrktId1");
    }
    byeSeed.player_id = byePlayer.id

    const initByeData: brktListInitialDataType = {
      tmntFullData: byeTmntData,
      divId: divId1,
    };

    beforeEach(() => {
      byeBrktList = new BracketList(
        brktId1,
        2,
        3,
        undefined,
        byePlayer,
        initByeData,
      );
      byeBrktList.createGameScoresMap(testGames);
      byeBracket = byeBrktList.brackets[0];
      byeMatch = byeBracket.match;
    });

    it("returns match info for the players in match 0 when one player is a bye", () => {
      expect(byeMatch).not.toBeUndefined();
      if (byeMatch == null) return;

      const byeMatchPlayers = byeMatch.getMatchPlayers(0)
      expect(byeMatchPlayers).toEqual([byeId, playerId2]);

      const result = byeMatch.getMatchInfo(byeMatchPlayers, 1);

      expect(result).toEqual([
        {
          playerId: byeId,
          first_name: byeName,
          last_name: '',
          average: 0,
          score: 0,
          hdcp: 0,
          total: 0,
          result: "L",
          finalMatch: false,
        },
        {
          playerId: playerId2,
          first_name: 'Jane',
          last_name: 'Doe',
          average: 210,
          score: 210,
          hdcp: 0,
          total: 210,
          result: 'W',
          finalMatch: false,
        },
      ]);
    });

    it("gives a bye a score of 0 in any game, even with no game scores loaded", () => {
      byeBrktList.createGameScoresMap([]);
      expect(byeMatch).not.toBeUndefined();
      if (byeMatch == null) return;

      const result = byeMatch.getMatchInfo([byeId], 3);

      expect(result).toEqual([
        {
          playerId: byeId,
          first_name: byeName,
          last_name: '',
          average: 0,
          score: 0,
          hdcp: 0,
          total: 0,
          result: "W",
          finalMatch: false,
        },
      ]);
    });
  });

  describe("getMatchInfo() - matches with more than two players", () => {

    it("returns match info for more than two players", () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;

      const matchPlayers = [playerId1, playerId2, playerId3];
      // normally, game 1 would only have two players, no ties.
      // but same code for getMatchInfo for ties (more than 2 players)
      // so ok to test here for game 1
      const result = bracketMatch.getMatchInfo(matchPlayers, 1);

      expect(result).toEqual([
        {
          playerId: playerId1,
          first_name: 'John',
          last_name: 'Doe',
          average: 220,
          score: 201,
          hdcp: 0,
          total: 201,
          result: "L",
          finalMatch: false,
        },
        {
          playerId: playerId2,
          first_name: 'Jane',
          last_name: 'Doe',
          average: 210,
          score: 210,
          hdcp: 0,
          total: 210,
          result: "W",
          finalMatch: false,
        },
        {
          playerId: playerId3,
          first_name: 'Joe',
          last_name: 'Doe',
          average: 200,
          score: 195,
          hdcp: 0,
          total: 195,
          result: "L",
          finalMatch: false,
        },
      ]);
    });
  })

  describe("getMatchInfo() - first round matches with missing game scores", () => {

    it("returns match info with undefined score and total when one player is missing a game 1 score", () => {
      const partialGame1 = cloneDeep(mockGames.filter(
        (game) =>
          game.game_num === 1 &&
          (game.player_id === playerId1 ||
            game.player_id === playerId2 ||
            game.player_id === playerId3 ||
            game.player_id === playerId4 ||
            game.player_id === playerId5),
      ));

      const partialInitData: brktListInitialDataType = {
        tmntFullData: mockTmntFullData,
        divId: divId1,
      }

      const partialGame1BrktList = new BracketList(
        brktId1,
        2,          // two players per match
        3,          // three games
        undefined,  // use games 1, 2, 3
        undefined,  // no bye player
        partialInitData,
      );
      partialGame1BrktList.createGameScoresMap(partialGame1);

      const partialBracket = partialGame1BrktList.brackets[0];
      const partialBracketMatch = partialBracket.match;

      expect(partialBracketMatch).not.toBeUndefined();
      if (partialBracketMatch == null) return;

      const matchPlayers = [playerId5, playerId6];

      const result = partialBracketMatch.getMatchInfo(matchPlayers, 1);
      expect(result).toEqual([
        {
          playerId: playerId5,
          first_name: 'Tom',
          last_name: 'Smith',
          average: 221,
          score: 225,
          hdcp: 0,
          total: 225,
          result: undefined,
          finalMatch: false,
        },
        {
          playerId: playerId6,
          first_name: 'Tony',
          last_name: 'Smith',
          average: 211,
          score: undefined,
          hdcp: 0,
          total: undefined,
          result: undefined,
          finalMatch: false,
        },
      ]);
    });
  });

  describe("getMatchInfo() - second round matches", () => {

    it("returns game scores for two advancing players - no round 1 ties", () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;

      const matchPlayers = [
        playerId2, // winner of match 0
        playerId4, // winner of match 1
      ];
      const result = bracketMatch.getMatchInfo(matchPlayers, 2);

      expect(result).toEqual([
        {
          playerId: playerId2,
          first_name: 'Jane',
          last_name: 'Doe',
          average: 210,
          score: 211,
          hdcp: 0,
          total: 211,
          result: "W",
          finalMatch: false,
        },
        {
          playerId: playerId4,
          first_name: 'Jill',
          last_name: 'Doe',
          average: 190,
          score: 206,
          hdcp: 0,
          total: 206,
          result: "L",
          finalMatch: false,
        },
      ]);
    });

    it("returns game scores for three advancing players - 1 round 1 match with a tie", () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;

      const matchPlayers = [
        playerId1,
        playerId2,
        playerId4,
      ];
      const result = bracketMatch.getMatchInfo(matchPlayers, 2);

      expect(result).toEqual([
        {
          playerId: playerId1,
          first_name: 'John',
          last_name: 'Doe',
          average: 220,
          score: 202,
          hdcp: 0,
          total: 202,
          result: "L",
          finalMatch: false,
        },
        {
          playerId: playerId2,
          first_name: 'Jane',
          last_name: 'Doe',
          average: 210,
          score: 211,
          hdcp: 0,
          total: 211,
          result: "W",
          finalMatch: false,
        },
        {
          playerId: playerId4,
          first_name: 'Jill',
          last_name: 'Doe',
          average: 190,
          score: 206,
          hdcp: 0,
          total: 206,
          result: "L",
          finalMatch: false,
        },
      ]);
    });

    it("returns game scores for four advancing players - 2 round 1 matches with a tie", () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;

      const matchPlayers = [
        playerId1,
        playerId2,
        playerId3,
        playerId4,
      ];
      const result = bracketMatch.getMatchInfo(matchPlayers, 2);

      expect(result).toEqual([
        {
          playerId: playerId1,
          first_name: 'John',
          last_name: 'Doe',
          average: 220,
          score: 202,
          hdcp: 0,
          total: 202,
          result: "L",
          finalMatch: false,
        },
        {
          playerId: playerId2,
          first_name: 'Jane',
          last_name: 'Doe',
          average: 210,
          score: 211,
          hdcp: 0,
          total: 211,
          result: "W",
          finalMatch: false,
        },
        {
          playerId: playerId3,
          first_name: 'Joe',
          last_name: 'Doe',
          average: 200,
          score: 196,
          hdcp: 0,
          total: 196,
          result: "L",
          finalMatch: false,
        },
        {
          playerId: playerId4,
          first_name: 'Jill',
          last_name: 'Doe',
          average: 190,
          score: 206,
          hdcp: 0,
          total: 206,
          result: "L",
          finalMatch: false,
        },
      ]);
    });

    it("returns match info with undefined score and total when one player is missing a game 2 score", () => {
      const partialGame2 = mockGames.filter(
        (game) =>
          game.game_num === 2 &&
          (game.player_id === playerId1 ||
            game.player_id === playerId2 ||
            game.player_id === playerId3),
      );
      const partialInitData: brktListInitialDataType = {
        tmntFullData: mockTmntFullData,
        divId: divId1,
      }

      const partialGame2BrktList = new BracketList(
        brktId1,
        2,          // two players per match
        3,          // three games
        undefined,  // use games 1, 2, 3
        undefined,  // no bye player
        partialInitData,
      );
      partialGame2BrktList.createGameScoresMap(partialGame2);

      const partialBracket = partialGame2BrktList.brackets[0];
      const partialBracketMatch = partialBracket.match;

      expect(partialBracketMatch).not.toBeUndefined();
      if (partialBracketMatch == null) return;

      const matchPlayers = [playerId2, playerId4];
      const result = partialBracketMatch.getMatchInfo(matchPlayers, 2);
      // player 2: playerId2, game 2. no score for player 4: playerId4
      expect(result).toEqual([
        {
          playerId: playerId2,
          first_name: 'Jane',
          last_name: 'Doe',
          average: 210,
          score: 211,
          hdcp: 0,
          total: 211,
          result: undefined,
          finalMatch: false,
        },
        {
          playerId: playerId4,
          first_name: 'Jill',
          last_name: 'Doe',
          average: 190,
          score: undefined,
          hdcp: 0,
          total: undefined,
          result: undefined,
          finalMatch: false,
        },
      ]);
    });

  })

  describe("getMatchInfo() - third round match", () => {
    const getFinalPlayers = (
      testBracketMatch: BracketMatch,
    ): string[] => {
      return [
        ...testBracketMatch.getPlayersForPosition(6, 0),
        ...testBracketMatch.getPlayersForPosition(6, 1),
      ];
    };

    it("returns game 3 scores for the two finalists when there are no ties", () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;

      const matchPlayers = getFinalPlayers(bracketMatch);

      expect(matchPlayers).toEqual([
        playerId2,
        playerId8,
      ]);

      const result = bracketMatch.getMatchInfo(matchPlayers, 3);

      expect(result).toEqual([
        {
          playerId: playerId2,
          first_name: 'Jane',
          last_name: 'Doe',
          average: 210,
          score: 212, // playerId2 game 3 score in mockGames
          hdcp: 0,
          total: 212,
          result: "L",
          finalMatch: false,
        },
        {
          playerId: playerId8,
          first_name: 'Terri',
          last_name: 'Smith',
          average: 191,
          score: 232, // playerId8 game 3 score in mockGames
          hdcp: 0,
          total: 232,
          result: "W",
          finalMatch: false,
        },
      ]);
    });

    it("returns match info with undefined score and total when one player is missing a game 3 score", () => {
      const partialGame3 = mockGames.filter(
        (game) =>
          game.game_num === 3 &&
          (game.player_id === playerId2 ||
            game.player_id === playerId3 ||
            game.player_id === playerId5), // no playerId4
      );
      const partialInitData: brktListInitialDataType = {
        tmntFullData: mockTmntFullData,
        divId: divId1,
      }

      const partialGame3BrktList = new BracketList(
        brktId1,
        2,          // two players per match
        3,          // three games
        undefined,  // use games 1, 2, 3
        undefined,  // no bye player
        partialInitData,
      );
      partialGame3BrktList.createGameScoresMap(partialGame3);

      const partialBracket = partialGame3BrktList.brackets[0];
      const partialBracketMatch = partialBracket.match;

      expect(partialBracketMatch).not.toBeUndefined();
      if (partialBracketMatch == null) return;

      const matchPlayers = [playerId2, playerId4];
      const result = partialBracketMatch.getMatchInfo(matchPlayers, 3);

      // player 2: playerId2, game 3. no score for player 4: playerId4
      expect(result).toEqual([
        {
          playerId: playerId2,
          first_name: 'Jane',
          last_name: 'Doe',
          average: 210,
          score: 212,
          hdcp: 0,
          total: 212,
          result: undefined,
          finalMatch: false,
        },
        {
          playerId: playerId4,
          first_name: 'Jill',
          last_name: 'Doe',
          average: 190,
          score: undefined,
          hdcp: 0,
          total: undefined,
          result: undefined,
          finalMatch: false,
        },
      ]);
    });

  })

  describe("getMatchInfo() - ties", () => {
    let tiesBrktList: BracketList;
    let tiesBracket: Bracket;
    let tiesBracketMatch: BracketMatch | undefined;

    const setGameScore = (
        games: typeof mockGames,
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

    const createTiesBrktList = (testGames: typeof mockGames) => {

      const tiesInitData: brktListInitialDataType = {
        tmntFullData: mockTmntFullData,
        divId: divId1,
      }

      tiesBrktList = new BracketList(
        brktId1,
        2,          // two players per match
        3,          // three games
        undefined,  // use games 1, 2, 3
        undefined,  // no bye player
        tiesInitData,
      );
      tiesBrktList.createGameScoresMap(testGames);

      tiesBracket = tiesBrktList.brackets[0];
      tiesBracketMatch = tiesBracket.match;

    };

    const getFinalPlayers = (
      testBracketMatch: BracketMatch,
    ): string[] => {
      return [
        ...testBracketMatch.getPlayersForPosition(6, 0),
        ...testBracketMatch.getPlayersForPosition(6, 1),
      ];
    };

    describe('first round matches with ties', () => {
      it("returns match info for the players in match 0 tie", () => {
        const tieGames = cloneDeep(mockGames);

        // Tie first-round match 0.
        setGameScore(tieGames, playerId1, 1, 210);
        setGameScore(tieGames, playerId2, 1, 210);

        createTiesBrktList(tieGames);
        expect(tiesBracketMatch).not.toBeUndefined();
        if (tiesBracketMatch == null) return;

        const matchPlayers = [playerId1, playerId2];
        const result = tiesBracketMatch.getMatchInfo(matchPlayers, 1);

        expect(result).toEqual([
          {
            playerId: playerId1,
            first_name: 'John',
            last_name: 'Doe',
            average: 220,
            score: 210,
            hdcp: 0,
            total: 210,
            result: 'T',
            finalMatch: false,
          },
          {
            playerId: playerId2,
            first_name: 'Jane',
            last_name: 'Doe',
            average: 210,
            score: 210,
            hdcp: 0,
            total: 210,
            result: 'T',
            finalMatch: false,
          },
        ]);
      });

      it("returns match info for the players in match 1 tie", () => {
        const tieGames = cloneDeep(mockGames);

        // Tie first-round match 1.
        setGameScore(tieGames, playerId3, 1, 205);
        setGameScore(tieGames, playerId4, 1, 205);

        createTiesBrktList(tieGames);
        expect(tiesBracketMatch).not.toBeUndefined();
        if (tiesBracketMatch == null) return;

        const matchPlayers = [playerId3, playerId4];
        const result = tiesBracketMatch.getMatchInfo(matchPlayers, 1);

        expect(result).toEqual([
          {
            playerId: playerId3,
            first_name: 'Joe',
            last_name: 'Doe',
            average: 200,
            score: 205,
            hdcp: 0,
            total: 205,
            result: 'T',
            finalMatch: false,
          },
          {
            playerId: playerId4,
            first_name: 'Jill',
            last_name: 'Doe',
            average: 190,
            score: 205,
            hdcp: 0,
            total: 205,
            result: 'T',
            finalMatch: false,
          },
        ]);
      });

      it("returns match info for the players in match 2 tie", () => {
        const tieGames = cloneDeep(mockGames);

        // Tie first-round match 2.
        setGameScore(tieGames, playerId5, 1, 215);
        setGameScore(tieGames, playerId6, 1, 215);

        createTiesBrktList(tieGames);
        expect(tiesBracketMatch).not.toBeUndefined();
        if (tiesBracketMatch == null) return;

        const matchPlayers = [playerId5, playerId6];
        const result = tiesBracketMatch.getMatchInfo(matchPlayers, 1);

        expect(result).toEqual([
          {
            playerId: playerId5,
            first_name: 'Tom',
            last_name: 'Smith',
            average: 221,
            score: 215,
            hdcp: 0,
            total: 215,
            result: 'T',
            finalMatch: false,
          },
          {
            playerId: playerId6,
            first_name: 'Tony',
            last_name: 'Smith',
            average: 211,
            score: 215,
            hdcp: 0,
            total: 215,
            result: 'T',
            finalMatch: false,
          },
        ]);
      });

      it("returns match info for the players in match 3 tie", () => {
        const tieGames = cloneDeep(mockGames);

        // Tie first-round match 3.
        setGameScore(tieGames, playerId7, 1, 230);
        setGameScore(tieGames, playerId8, 1, 230);

        createTiesBrktList(tieGames);
        expect(tiesBracketMatch).not.toBeUndefined();
        if (tiesBracketMatch == null) return;

        const matchPlayers = [playerId7, playerId8];
        const result = tiesBracketMatch.getMatchInfo(matchPlayers, 1);

        expect(result).toEqual([
          {
            playerId: playerId7,
            first_name: 'Tina',
            last_name: 'Smith',
            average: 201,
            score: 230,
            hdcp: 0,
            total: 230,
            result: 'T',
            finalMatch: false,
          },
          {
            playerId: playerId8,
            first_name: 'Terri',
            last_name: 'Smith',
            average: 191,
            score: 230,
            hdcp: 0,
            total: 230,
            result: 'T',
            finalMatch: false,
          },
        ]);
      });
    });

    describe('second round matches with ties', () => {
      it("returns a tie for two advancing players - no round 1 ties", () => {
        const tieGames = cloneDeep(mockGames);

        // Tie match 4.
        setGameScore(tieGames, playerId2, 2, 206);
        setGameScore(tieGames, playerId4, 2, 206);

        createTiesBrktList(tieGames);
        expect(tiesBracketMatch).not.toBeUndefined();
        if (tiesBracketMatch == null) return;

        // winner of match 0, winner of match 1
        const matchPlayers = [playerId2, playerId4];
        const result = tiesBracketMatch.getMatchInfo(matchPlayers, 2);

        expect(result).toEqual([
          {
            playerId: playerId2,
            first_name: 'Jane',
            last_name: 'Doe',
            average: 210,
            score: 206,
            hdcp: 0,
            total: 206,
            result: "T",
            finalMatch: false,
          },
          {
            playerId: playerId4,
            first_name: 'Jill',
            last_name: 'Doe',
            average: 190,
            score: 206,
            hdcp: 0,
            total: 206,
            result: "T",
            finalMatch: false,
          },
        ]);
      });

      it("returns ties for multiple winners in a match with more than two players", () => {
        const tieGames = cloneDeep(mockGames);

        // Tie two of the three players in match 4.
        setGameScore(tieGames, playerId2, 2, 211);
        setGameScore(tieGames, playerId4, 2, 211);

        createTiesBrktList(tieGames);
        expect(tiesBracketMatch).not.toBeUndefined();
        if (tiesBracketMatch == null) return;

        const matchPlayers = [playerId1, playerId2, playerId4];
        const result = tiesBracketMatch.getMatchInfo(matchPlayers, 2);

        expect(result).toEqual([
          {
            playerId: playerId1,
            first_name: 'John',
            last_name: 'Doe',
            average: 220,
            score: 202,
            hdcp: 0,
            total: 202,
            result: 'L',
            finalMatch: false,
          },
          {
            playerId: playerId2,
            first_name: 'Jane',
            last_name: 'Doe',
            average: 210,
            score: 211,
            hdcp: 0,
            total: 211,
            result: 'T',
            finalMatch: false,
          },
          {
            playerId: playerId4,
            first_name: 'Jill',
            last_name: 'Doe',
            average: 190,
            score: 211,
            hdcp: 0,
            total: 211,
            result: 'T',
            finalMatch: false,
          },
        ]);
      });

    });

    describe('third round matches with ties', () => {
      it("returns game 3 scores for three finalists when match 4 is tied", () => {
        const tieGames = cloneDeep(mockGames);

        // Tie in match 4
        setGameScore(tieGames, playerId2, 2, 211);
        setGameScore(tieGames, playerId4, 2, 211);

        createTiesBrktList(tieGames);
        expect(tiesBracketMatch).not.toBeUndefined();
        if (tiesBracketMatch == null) return;

        const matchPlayers = getFinalPlayers(tiesBracketMatch);

        expect(matchPlayers).toEqual([playerId2, playerId4, playerId8]);

        const result = tiesBracketMatch.getMatchInfo(matchPlayers, 3);

        expect(result).toEqual([
          {
            playerId: playerId2,
            first_name: 'Jane',
            last_name: 'Doe',
            average: 210,
            score: 212,
            hdcp: 0,
            total: 212,
            result: "L",
            finalMatch: false,
          },
          {
            playerId: playerId4,
            first_name: 'Jill',
            last_name: 'Doe',
            average: 190,
            score: 207,
            hdcp: 0,
            total: 207,
            result: "L",
            finalMatch: false,
          },
          {
            playerId: playerId8,
            first_name: 'Terri',
            last_name: 'Smith',
            average: 191,
            score: 232,
            hdcp: 0,
            total: 232,
            result: "W",
            finalMatch: false,
          },
        ]);
      });

      it("returns game 3 scores for three finalists when match 5 is tied", () => {
        const tieGames = cloneDeep(mockGames);

        // Tie match 5: Tony (won match 2) and Terri (won match 3)
        setGameScore(tieGames, playerId6, 2, 211);
        setGameScore(tieGames, playerId8, 2, 211);

        createTiesBrktList(tieGames);
        expect(tiesBracketMatch).not.toBeUndefined();
        if (tiesBracketMatch == null) return;

        const matchPlayers = getFinalPlayers(tiesBracketMatch);

        expect(matchPlayers).toEqual([playerId2, playerId6, playerId8]);

        const result = tiesBracketMatch.getMatchInfo(matchPlayers, 3);

        expect(result).toEqual([
          {
            playerId: playerId2,
            first_name: 'Jane',
            last_name: 'Doe',
            average: 210,
            score: 212,
            hdcp: 0,
            total: 212,
            result: "L",
            finalMatch: false,
          },
          {
            playerId: playerId6,
            first_name: 'Tony',
            last_name: 'Smith',
            average: 211,
            score: 217, // playerId6 game 3 score in mockGames
            hdcp: 0,
            total: 217,
            result: "L",
            finalMatch: false,
          },
          {
            playerId: playerId8,
            first_name: 'Terri',
            last_name: 'Smith',
            average: 191,
            score: 232,
            hdcp: 0,
            total: 232,
            result: "W",
            finalMatch: false,
          },
        ]);
      });

      it("returns game 3 scores for four finalists when matches 4 and 5 are tied", () => {
        const tieGames = cloneDeep(mockGames);

        // Tie second-round matches 4 and 5.
        setGameScore(tieGames, playerId2, 2, 211);
        setGameScore(tieGames, playerId4, 2, 211);
        setGameScore(tieGames, playerId6, 2, 221);
        setGameScore(tieGames, playerId8, 2, 221);

        createTiesBrktList(tieGames);
        expect(tiesBracketMatch).not.toBeUndefined();
        if (tiesBracketMatch == null) return;

        const matchPlayers = getFinalPlayers(tiesBracketMatch);

        expect(matchPlayers).toEqual([
          playerId2,
          playerId4,
          playerId6,
          playerId8,
        ]);

        const result = tiesBracketMatch.getMatchInfo(matchPlayers, 3);

        expect(result).toEqual([
          {
            playerId: playerId2,
            first_name: 'Jane',
            last_name: 'Doe',
            average: 210,
            score: 212,
            hdcp: 0,
            total: 212,
            result: "L",
            finalMatch: false,
          },
          {
            playerId: playerId4,
            first_name: 'Jill',
            last_name: 'Doe',
            average: 190,
            score: 207,
            hdcp: 0,
            total: 207,
            result: "L",
            finalMatch: false,
          },
          {
            playerId: playerId6,
            first_name: 'Tony',
            last_name: 'Smith',
            average: 211,
            score: 217,
            hdcp: 0,
            total: 217,
            result: "L",
            finalMatch: false,
          },
          {
            playerId: playerId8,
            first_name: 'Terri',
            last_name: 'Smith',
            average: 191,
            score: 232,
            hdcp: 0,
            total: 232,
            result: "W",
            finalMatch: false,
          },
        ]);
      });

      it("returns two finalists when matches 0 and 1 tie but later matches do not", () => {
        const tieGames = cloneDeep(mockGames);

        // Match 0 tie: player 1 and player 2.
        setGameScore(tieGames, playerId1, 1, 210);
        setGameScore(tieGames, playerId2, 1, 210);
        // Match 1 tie: player 3 and player 4.
        setGameScore(tieGames, playerId3, 1, 205);
        setGameScore(tieGames, playerId4, 1, 205);

        createTiesBrktList(tieGames);
        expect(tiesBracketMatch).not.toBeUndefined();
        if (tiesBracketMatch == null) return;

        expect(
          tiesBracketMatch.getPlayersForPosition(6, 0),
        ).toEqual([playerId2]);

        expect(
          tiesBracketMatch.getPlayersForPosition(6, 1),
        ).toEqual([playerId8]);

        const matchPlayers = getFinalPlayers(tiesBracketMatch);

        const result = tiesBracketMatch.getMatchInfo(matchPlayers, 3);

        expect(result).toEqual([
          {
            playerId: playerId2,
            first_name: 'Jane',
            last_name: 'Doe',
            average: 210,
            score: 212,
            hdcp: 0,
            total: 212,
            result: "L",
            finalMatch: false,
          },
          {
            playerId: playerId8,
            first_name: 'Terri',
            last_name: 'Smith',
            average: 191,
            score: 232,
            hdcp: 0,
            total: 232,
            result: "W",
            finalMatch: false,
          },
        ]);
      });

      it("returns three finalists when matches 3 and 4 are tied", () => {
        const tieGames = cloneDeep(mockGames);

        // Tie match 3.
        setGameScore(tieGames, playerId7, 1, 230);
        setGameScore(tieGames, playerId8, 1, 230);

        // Tie match 4.
        setGameScore(tieGames, playerId2, 2, 211);
        setGameScore(tieGames, playerId4, 2, 211);

        createTiesBrktList(tieGames);
        expect(tiesBracketMatch).not.toBeUndefined();
        if (tiesBracketMatch == null) return;

        const matchPlayers = getFinalPlayers(tiesBracketMatch);

        expect(matchPlayers).toEqual([playerId2, playerId4, playerId8]);

        const result = tiesBracketMatch.getMatchInfo(matchPlayers, 3);

        expect(result).toEqual([
          {
            playerId: playerId2,
            first_name: 'Jane',
            last_name: 'Doe',
            average: 210,
            score: 212,
            hdcp: 0,
            total: 212,
            result: "L",
            finalMatch: false,
          },
          {
            playerId: playerId4,
            first_name: 'Jill',
            last_name: 'Doe',
            average: 190,
            score: 207,
            hdcp: 0,
            total: 207,
            result: "L",
            finalMatch: false,
          },
          {
            playerId: playerId8,
            first_name: 'Terri',
            last_name: 'Smith',
            average: 191,
            score: 232,
            hdcp: 0,
            total: 232,
            result: "W",
            finalMatch: false,
          },
        ]);
      });

      it("returns five finalists when matches 0, 1, and 4 are tied", () => {
        const tieGames = cloneDeep(mockGames);

        // Match 0 tie.
        setGameScore(tieGames, playerId1, 1, 210);
        setGameScore(tieGames, playerId2, 1, 210);

        // Match 1 tie.
        setGameScore(tieGames, playerId3, 1, 205);
        setGameScore(tieGames, playerId4, 1, 205);

        // All four players tie in match 4.
        [
          playerId1,
          playerId2,
          playerId3,
          playerId4,
        ].forEach((playerId) => {
          setGameScore(tieGames, playerId, 2, 220);
        });

        createTiesBrktList(tieGames);
        expect(tiesBracketMatch).not.toBeUndefined();
        if (tiesBracketMatch == null) return;

        expect(
          tiesBracketMatch.getPlayersForPosition(6, 0),
        ).toEqual([
          playerId1,
          playerId2,
          playerId3,
          playerId4,
        ]);

        expect(
          tiesBracketMatch.getPlayersForPosition(6, 1),
        ).toEqual([playerId8]);

        const matchPlayers = getFinalPlayers(tiesBracketMatch);

        expect(matchPlayers).toHaveLength(5);

        const result = tiesBracketMatch.getMatchInfo(matchPlayers, 3);

        expect(result).toEqual([
          {
            playerId: playerId1,
            first_name: 'John',
            last_name: 'Doe',
            average: 220,
            score: 203,
            hdcp: 0,
            total: 203,
            result: "L",
            finalMatch: false,
          },
          {
            playerId: playerId2,
            first_name: 'Jane',
            last_name: 'Doe',
            average: 210,
            score: 212,
            hdcp: 0,
            total: 212,
            result: "L",
            finalMatch: false,
          },
          {
            playerId: playerId3,
            first_name: 'Joe',
            last_name: 'Doe',
            average: 200,
            score: 197,
            hdcp: 0,
            total: 197,
            result: "L",
            finalMatch: false,
          },
          {
            playerId: playerId4,
            first_name: 'Jill',
            last_name: 'Doe',
            average: 190,
            score: 207,
            hdcp: 0,
            total: 207,
            result: "L",
            finalMatch: false,
          },
          {
            playerId: playerId8,
            first_name: 'Terri',
            last_name: 'Smith',
            average: 191,
            score: 232,
            hdcp: 0,
            total: 232,
            result: "W",
            finalMatch: false,
          },
        ]);
      });

      it("returns five finalists when matches 2, 3, and 5 are tied", () => {
        const tieGames = cloneDeep(mockGames);

        // Match 2 tie.
        setGameScore(tieGames, playerId5, 1, 225);
        setGameScore(tieGames, playerId6, 1, 225);

        // Match 3 tie.
        setGameScore(tieGames, playerId7, 1, 230);
        setGameScore(tieGames, playerId8, 1, 230);

        // All four players tie in match 5.
        [
          playerId5,
          playerId6,
          playerId7,
          playerId8,
        ].forEach((playerId) => {
          setGameScore(tieGames, playerId, 2, 220);
        });

        createTiesBrktList(tieGames);
        expect(tiesBracketMatch).not.toBeUndefined();
        if (tiesBracketMatch == null) return;

        expect(
          tiesBracketMatch.getPlayersForPosition(6, 0),
        ).toEqual([playerId2]);

        expect(
          tiesBracketMatch.getPlayersForPosition(6, 1),
        ).toEqual([
          playerId5,
          playerId6,
          playerId7,
          playerId8,
        ]);

        const matchPlayers = getFinalPlayers(tiesBracketMatch);

        expect(matchPlayers).toHaveLength(5);

        const result = tiesBracketMatch.getMatchInfo(matchPlayers, 3);

        expect(result).toEqual([
          {
            playerId: playerId2,
            first_name: 'Jane',
            last_name: 'Doe',
            average: 210,
            score: 212,
            hdcp: 0,
            total: 212,
            result: "L",
            finalMatch: false,
          },
          {
            playerId: playerId5,
            first_name: 'Tom',
            last_name: 'Smith',
            average: 221,
            score: 227,
            hdcp: 0,
            total: 227,
            result: "L",
            finalMatch: false,
          },
          {
            playerId: playerId6,
            first_name: 'Tony',
            last_name: 'Smith',
            average: 211,
            score: 217,
            hdcp: 0,
            total: 217,
            result: "L",
            finalMatch: false,
          },
          {
            playerId: playerId7,
            first_name: 'Tina',
            last_name: 'Smith',
            average: 201,
            score: 192,
            hdcp: 0,
            total: 192,
            result: "L",
            finalMatch: false,
          },
          {
            playerId: playerId8,
            first_name: 'Terri',
            last_name: 'Smith',
            average: 191,
            score: 232,
            hdcp: 0,
            total: 232,
            result: "W",
            finalMatch: false,
          },
        ]);
      });

      it("returns game 3 scores for all eight players when every prior match is tied", () => {
        const tieGames = cloneDeep(mockGames);

        // Tie first-round matches 0 through 3.
        setGameScore(tieGames, playerId1, 1, 210);
        setGameScore(tieGames, playerId2, 1, 210);

        setGameScore(tieGames, playerId3, 1, 205);
        setGameScore(tieGames, playerId4, 1, 205);

        setGameScore(tieGames, playerId5, 1, 225);
        setGameScore(tieGames, playerId6, 1, 225);

        setGameScore(tieGames, playerId7, 1, 230);
        setGameScore(tieGames, playerId8, 1, 230);

        // Tie all four players in match 4.
        [
          playerId1,
          playerId2,
          playerId3,
          playerId4,
        ].forEach((playerId) => {
          setGameScore(tieGames, playerId, 2, 220);
        });

        // Tie all four players in match 5.
        [
          playerId5,
          playerId6,
          playerId7,
          playerId8,
        ].forEach((playerId) => {
          setGameScore(tieGames, playerId, 2, 230);
        });

        // All eight players tie in match 6.
        playerIds.forEach((playerId) => {
          setGameScore(tieGames, playerId, 3, 240);
        });

        createTiesBrktList(tieGames);
        expect(tiesBracketMatch).not.toBeUndefined();
        if (tiesBracketMatch == null) return;

        const matchPlayers = getFinalPlayers(tiesBracketMatch);

        expect(matchPlayers).toEqual(playerIds);

        const result = tiesBracketMatch.getMatchInfo(matchPlayers, 3);

        expect(result).toHaveLength(8);

        result.forEach((matchScore) => {
          expect(matchScore).toEqual({
            playerId: matchScore.playerId,
            first_name: matchScore.first_name,
            last_name: matchScore.last_name,
            average: matchScore.average,
            score: 240,
            hdcp: 0,
            total: 240,
            result: "T",
            finalMatch: false,
          });
        });
      });
    });
  });

  describe("getMatchInfo() - edge cases", () => {
    it("returns an empty array when matchPlayers is empty", () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;

      const result = bracketMatch.getMatchInfo([], 1);

      expect(result).toEqual([]);
    });

    it("returns blank player info and no result for a player not in the player map", () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;

      const unknownId = "ply_00000000000000000000000000000000";
      const result = bracketMatch.getMatchInfo([unknownId, playerId2], 1);

      expect(result).toEqual([
        {
          playerId: unknownId,
          first_name: '',
          last_name: '',
          average: undefined,
          score: undefined,
          hdcp: undefined,
          total: undefined,
          result: undefined,
          finalMatch: false,
        },
        {
          playerId: playerId2,
          first_name: 'Jane',
          last_name: 'Doe',
          average: 210,
          score: 210,
          hdcp: 0,
          total: 210,
          result: undefined,
          finalMatch: false,
        },
      ]);
    });

    it("returns undefined scores and no result when the squad game number is 0", () => {
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;

      const result = bracketMatch.getMatchInfo([playerId1, playerId2], 0);

      expect(result).toEqual([
        {
          playerId: playerId1,
          first_name: 'John',
          last_name: 'Doe',
          average: 220,
          score: undefined,
          hdcp: 0,
          total: undefined,
          result: undefined,
          finalMatch: false,
        },
        {
          playerId: playerId2,
          first_name: 'Jane',
          last_name: 'Doe',
          average: 210,
          score: undefined,
          hdcp: 0,
          total: undefined,
          result: undefined,
          finalMatch: false,
        },
      ]);
    });

    it("throws when playerMap is null", () => {
      // no initial data, so no brackets and no playersMap
      const noPlayerMapBrktList = new BracketList(
        brktId1,
        2,
        3,
      );

      noPlayerMapBrktList.createGameScoresMap(testGames);
      expect(noPlayerMapBrktList.brackets.length).toBe(0);
      expect(noPlayerMapBrktList.playersMap).toBeNull();

      const noPlayerMapBracket = new Bracket(oneBrktId1);
      noPlayerMapBrktList.brackets.push(noPlayerMapBracket);
      noPlayerMapBracket.parent = noPlayerMapBrktList;
      const noPlayerMapBracketMatch = noPlayerMapBracket.match;

      expect(noPlayerMapBracketMatch).not.toBeUndefined();
      if (noPlayerMapBracketMatch == null) return;

      expect(() =>
        noPlayerMapBracketMatch.getMatchInfo(
          [playerId1, playerId2],
          1,
        ),
      ).toThrow("playerMap is null");
    });

    it("returns undefined scores before createGameScoresMap is called", () => {
      const noScoresInitData: brktListInitialDataType = {
        tmntFullData: cloneDeep(mockTmntFullData),
        divId: divId1,
      };

      // BracketList is built with player data but no game scores loaded
      const noScoresBrktList = new BracketList(
        brktId1,
        2,
        3,
        undefined,
        undefined,
        noScoresInitData,
      );

      const noScoresBracketMatch = noScoresBrktList.brackets[0].match;
      expect(noScoresBracketMatch).not.toBeUndefined();
      if (noScoresBracketMatch == null) return;

      const result = noScoresBracketMatch.getMatchInfo([playerId1, playerId2], 1);

      expect(result.map((r) => r.score)).toEqual([undefined, undefined]);
      expect(result.map((r) => r.total)).toEqual([undefined, undefined]);
      expect(result.map((r) => r.result)).toEqual([undefined, undefined]);
    });

    it("throws when gameScoreMap is null", () => {
      // A BracketList always has a game score map, so the only way to reach
      // this guard is to force the getter to return null.
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;
      const testMatch = bracketMatch;

      const gameScoreMapSpy = jest
        .spyOn(BracketMatch.prototype, "gameScoreMap", "get")
        .mockReturnValue(null);

      try {
        expect(() =>
          testMatch.getMatchInfo([playerId1, playerId2], 1),
        ).toThrow("gameScoreMap is null");
      } finally {
        gameScoreMapSpy.mockRestore();
      }
    });

    it("does not need the gameScoreMap for a bye", () => {
      // a bye's score is always 0, so the null gameScoreMap is never read
      expect(bracketMatch).not.toBeUndefined();
      if (bracketMatch == null) return;
      const testMatch = bracketMatch;

      const gameScoreMapSpy = jest
        .spyOn(BracketMatch.prototype, "gameScoreMap", "get")
        .mockReturnValue(null);

      try {
        const result = testMatch.getMatchInfo([byeId], 1);
        expect(result[0].score).toBe(0);
        expect(result[0].total).toBe(0);
      } finally {
        gameScoreMapSpy.mockRestore();
      }
    });
  });

  describe("getMatchInfo() - handicap division (90% of 230)", () => {
    /*
     * Handicap = 90% of (230 - average), as a whole number.
     * Every value is the same whether the code rounds or truncates.
     *
     *   player       avg  hdcp   game 1     game 2     game 3
     *   John Doe     220    9   201+9=210  202+9=211  203+9=212
     *   Jane Doe     210   18   210+18=228 211+18=229 212+18=230
     *   Joe Doe      200   27   195+27=222 196+27=223 197+27=224
     *   Jill Doe     190   36   205+36=241 206+36=242 207+36=243
     *   Tom Smith    221    8   225+8=233  226+8=234  227+8=235
     *   Tony Smith   211   17   229+17=246 216+17=233 217+17=234
     *   Tina Smith   201   26   190+26=216 191+26=217 192+26=218
     *   Terri Smith  191   35   230+35=265 231+35=266 232+35=267
     *
     * With handicap, Jill beats Jane in match 4 (242 to 229), even though
     * Jane has the higher scratch score. In the scratch tests Jane wins.
     */
    const expectedHdcps: Record<string, number> = {
      [playerId1]: 9,
      [playerId2]: 18,
      [playerId3]: 27,
      [playerId4]: 36,
      [playerId5]: 8,
      [playerId6]: 17,
      [playerId7]: 26,
      [playerId8]: 35,
    };

    /**
     * Copies the mock tournament and moves the bracket and its entries into
     * the HDCP division, set to 90% of 230 with whole-number handicaps.
     */
    const makeHdcpTmntData = () => {
      const hdcpData = cloneDeep(mockTmntFullData);

      const hdcpDiv = hdcpData.divs.find((div) => div.id === divId2);
      if (hdcpDiv == null) {
        throw new Error("mock data has no divId2 division");
      }
      hdcpDiv.div_name = "HDCP";
      hdcpDiv.hdcp_per = 0.9;
      hdcpDiv.hdcp_from = 230;
      hdcpDiv.int_hdcp = true;
      hdcpDiv.hdcp_for = "Game";

      hdcpData.brkts.forEach((brkt) => {
        brkt.div_id = divId2;
      });
      hdcpData.divEntries.forEach((divEntry) => {
        divEntry.div_id = divId2;
      });

      return hdcpData;
    };

    const createHdcpBrktList = (
      games: gameType[],
      tmntData = makeHdcpTmntData(),
      byePlayerArg?: playerType,
    ): BracketList => {
      const hdcpInitData: brktListInitialDataType = {
        tmntFullData: tmntData,
        divId: divId2,
      };
      const hdcpBrktList = new BracketList(
        brktId1,
        2,          // two players per match
        3,          // three games
        undefined,  // use games 1, 2, 3
        byePlayerArg,
        hdcpInitData,
      );
      hdcpBrktList.createGameScoresMap(games);
      return hdcpBrktList;
    };

    const getHdcpMatch = (hdcpBrktList: BracketList): BracketMatch => {
      const hdcpMatch = hdcpBrktList.brackets[0]?.match;
      if (hdcpMatch == null) {
        throw new Error("handicap bracket has no match");
      }
      return hdcpMatch;
    };

    const setGameScore = (
      games: gameType[],
      playerId: string,
      gameNum: number,
      score: number,
    ): void => {
      const game = games.find(
        (g) => g.player_id === playerId && g.game_num === gameNum,
      );
      if (game === undefined) {
        throw new Error(`Game ${gameNum} not found for player ${playerId}.`);
      }
      game.score = score;
    };

    it("player map has 90% of 230 handicaps for every player", () => {
      const hdcpBrktList = createHdcpBrktList(cloneDeep(mockGames));

      playerIds.forEach((playerId) => {
        expect(hdcpBrktList.playersMap?.get(playerId)?.hdcp).toBe(
          expectedHdcps[playerId],
        );
      });
    });

    it("adds the handicap to the score in match 0", () => {
      const hdcpMatch = getHdcpMatch(createHdcpBrktList(cloneDeep(mockGames)));

      const result = hdcpMatch.getMatchInfo([playerId1, playerId2], 1);

      expect(result).toEqual([
        {
          playerId: playerId1,
          first_name: 'John',
          last_name: 'Doe',
          average: 220,
          score: 201,
          hdcp: 9,
          total: 210,
          result: 'L',
          finalMatch: false,
        },
        {
          playerId: playerId2,
          first_name: 'Jane',
          last_name: 'Doe',
          average: 210,
          score: 210,
          hdcp: 18,
          total: 228,
          result: 'W',
          finalMatch: false,
        },
      ]);
    });

    it("rounds a fractional handicap to a whole number in match 2", () => {
      // Tom: 90% of 9 = 8.1 -> 8, Tony: 90% of 19 = 17.1 -> 17
      const hdcpMatch = getHdcpMatch(createHdcpBrktList(cloneDeep(mockGames)));

      const result = hdcpMatch.getMatchInfo([playerId5, playerId6], 1);

      expect(result).toEqual([
        {
          playerId: playerId5,
          first_name: 'Tom',
          last_name: 'Smith',
          average: 221,
          score: 225,
          hdcp: 8,
          total: 233,
          result: 'L',
          finalMatch: false,
        },
        {
          playerId: playerId6,
          first_name: 'Tony',
          last_name: 'Smith',
          average: 211,
          score: 229,
          hdcp: 17,
          total: 246,
          result: 'W',
          finalMatch: false,
        },
      ]);
    });

    it("decides the winner by total, not scratch score, in match 4", () => {
      const hdcpMatch = getHdcpMatch(createHdcpBrktList(cloneDeep(mockGames)));

      const result = hdcpMatch.getMatchInfo([playerId2, playerId4], 2);

      // Jane has the higher score (211 vs 206) but Jill has the higher total
      expect(result).toEqual([
        {
          playerId: playerId2,
          first_name: 'Jane',
          last_name: 'Doe',
          average: 210,
          score: 211,
          hdcp: 18,
          total: 229,
          result: 'L',
          finalMatch: false,
        },
        {
          playerId: playerId4,
          first_name: 'Jill',
          last_name: 'Doe',
          average: 190,
          score: 206,
          hdcp: 36,
          total: 242,
          result: 'W',
          finalMatch: false,
        },
      ]);
    });

    it("advances players by total, so Jill reaches the final instead of Jane", () => {
      const hdcpMatch = getHdcpMatch(createHdcpBrktList(cloneDeep(mockGames)));

      expect(hdcpMatch.getPlayersForPosition(6, 0)).toEqual([playerId4]);
      expect(hdcpMatch.getPlayersForPosition(6, 1)).toEqual([playerId8]);

      const result = hdcpMatch.getMatchInfo([playerId4, playerId8], 3);

      expect(result).toEqual([
        {
          playerId: playerId4,
          first_name: 'Jill',
          last_name: 'Doe',
          average: 190,
          score: 207,
          hdcp: 36,
          total: 243,
          result: 'L',
          finalMatch: false,
        },
        {
          playerId: playerId8,
          first_name: 'Terri',
          last_name: 'Smith',
          average: 191,
          score: 232,
          hdcp: 35,
          total: 267,
          result: 'W',
          finalMatch: false,
        },
      ]);
    });

    it("returns a tie when different scores have the same total", () => {
      const hdcpGames = cloneDeep(mockGames);
      // John 219 + 9 = 228, Jane 210 + 18 = 228
      setGameScore(hdcpGames, playerId1, 1, 219);
      const hdcpMatch = getHdcpMatch(createHdcpBrktList(hdcpGames));

      const result = hdcpMatch.getMatchInfo([playerId1, playerId2], 1);

      expect(result).toEqual([
        {
          playerId: playerId1,
          first_name: 'John',
          last_name: 'Doe',
          average: 220,
          score: 219,
          hdcp: 9,
          total: 228,
          result: 'T',
          finalMatch: false,
        },
        {
          playerId: playerId2,
          first_name: 'Jane',
          last_name: 'Doe',
          average: 210,
          score: 210,
          hdcp: 18,
          total: 228,
          result: 'T',
          finalMatch: false,
        },
      ]);
    });

    it("sends both players to the final when match 4 totals tie", () => {
      const hdcpGames = cloneDeep(mockGames);
      // Jane 224 + 18 = 242, Jill 206 + 36 = 242
      setGameScore(hdcpGames, playerId2, 2, 224);
      const hdcpMatch = getHdcpMatch(createHdcpBrktList(hdcpGames));

      const finalPlayers = [
        ...hdcpMatch.getPlayersForPosition(6, 0),
        ...hdcpMatch.getPlayersForPosition(6, 1),
      ];
      expect(finalPlayers).toEqual([playerId2, playerId4, playerId8]);

      const result = hdcpMatch.getMatchInfo(finalPlayers, 3);

      expect(result).toEqual([
        {
          playerId: playerId2,
          first_name: 'Jane',
          last_name: 'Doe',
          average: 210,
          score: 212,
          hdcp: 18,
          total: 230,
          result: 'L',
          finalMatch: false,
        },
        {
          playerId: playerId4,
          first_name: 'Jill',
          last_name: 'Doe',
          average: 190,
          score: 207,
          hdcp: 36,
          total: 243,
          result: 'L',
          finalMatch: false,
        },
        {
          playerId: playerId8,
          first_name: 'Terri',
          last_name: 'Smith',
          average: 191,
          score: 232,
          hdcp: 35,
          total: 267,
          result: 'W',
          finalMatch: false,
        },
      ]);
    });

    it("keeps the handicap but leaves total undefined when a score is missing", () => {
      const game2NoJill = mockGames.filter(
        (game) => game.game_num === 2 && game.player_id !== playerId4,
      );
      const hdcpMatch = getHdcpMatch(createHdcpBrktList(game2NoJill));

      const result = hdcpMatch.getMatchInfo([playerId2, playerId4], 2);

      expect(result).toEqual([
        {
          playerId: playerId2,
          first_name: 'Jane',
          last_name: 'Doe',
          average: 210,
          score: 211,
          hdcp: 18,
          total: 229,
          result: undefined,
          finalMatch: false,
        },
        {
          playerId: playerId4,
          first_name: 'Jill',
          last_name: 'Doe',
          average: 190,
          score: undefined,
          hdcp: 36,
          total: undefined,
          result: undefined,
          finalMatch: false,
        },
      ]);
    });

    it("gives a bye a handicap of 0", () => {
      const hdcpByeData = makeHdcpTmntData();
      const byeSeed = hdcpByeData.brktSeeds.find(
        (seed) => seed.one_brkt_id === oneBrktId1 && seed.player_id === playerId1,
      );
      if (byeSeed == null) {
        throw new Error("mock data has no seed for playerId1 in oneBrktId1");
      }
      byeSeed.player_id = byePlayer.id;

      const hdcpMatch = getHdcpMatch(
        createHdcpBrktList(cloneDeep(mockGames), hdcpByeData, byePlayer),
      );

      const matchPlayers = hdcpMatch.getMatchPlayers(0);
      expect(matchPlayers).toEqual([byeId, playerId2]);

      const result = hdcpMatch.getMatchInfo(matchPlayers, 1);

      expect(result).toEqual([
        {
          playerId: byeId,
          first_name: byeName,
          last_name: '',
          average: 0,
          score: 0,
          hdcp: 0,
          total: 0,
          result: 'L',
          finalMatch: false,
        },
        {
          playerId: playerId2,
          first_name: 'Jane',
          last_name: 'Doe',
          average: 210,
          score: 210,
          hdcp: 18,
          total: 228,
          result: 'W',
          finalMatch: false,
        },
      ]);
    });
  });

});
