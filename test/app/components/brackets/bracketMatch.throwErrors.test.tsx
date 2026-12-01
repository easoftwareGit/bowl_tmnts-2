// test/app/components/brackets/bracketMatch.throwErrors.test.tsx
// throw tests for src/components/brackets/bracketMatchClass.ts
import { Bracket } from "@/components/brackets/bracketClass";
import { BracketMatch, matchNumberType } from "@/components/brackets/bracketMatchClass";
import {
  byeId,
  brktId1,
  divId1,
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
} from "../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import {
  BracketList,
  type brktListInitialDataType,
} from "@/components/brackets/bracketListClass";
import { cloneDeep } from "lodash";

/*
 * createPlayersMap() is now private in BracketList. The playersMap is
 * built by the BracketList constructor when it is given initial data,
 * so these tests build their lists that way.
 *
 * A BracketList always has a game score map (it starts as an empty Map),
 * so the "gameScoreMap is null" guard can only be reached by forcing the
 * BracketMatch gameScoreMap getter to return null.
 */

describe("BracketMatch - throw errors", () => {
  const seededPlayers = [
    playerId1,
    playerId2,
    playerId3,
    playerId4,
    playerId5,
    playerId6,
    playerId7,
    playerId8,
  ];

  const initData: brktListInitialDataType = {
    tmntFullData: mockTmntFullData,
    divId: divId1,
  };

  /**
   * BracketList with brackets, a players map and game scores loaded
   */
  const makeLoadedBrktList = (): BracketList => {
    const brktList = new BracketList(
      brktId1,
      2,
      3,
      [1, 2, 3],
      undefined,
      initData,
    );
    brktList.createGameScoresMap(cloneDeep(mockGames));
    return brktList;
  };

  /**
   * Bracket with the 8 seeded players whose parent has no players map
   * (a BracketList built without initial data)
   */
  const makeBracketWithoutPlayersMap = (): Bracket => {
    const brktList = new BracketList(brktId1, 2, 3, [1, 2, 3]);
    brktList.createGameScoresMap(cloneDeep(mockGames));

    const bracket = new Bracket(oneBrktId1);
    bracket.parent = brktList;
    addPlayersToBracket(bracket, seededPlayers);
    return bracket;
  };

  const addPlayersToBracket = (bracket: Bracket, players: string[]): void => {
    if (players.length > 0 && players.length % 2 === 0) {
      for (let i = 0; i < players.length; i += 2) {
        bracket.addMatch([players[i], players[i + 1]]);
      }
    }
  };

  const forceNullGameScoreMap = () =>
    jest
      .spyOn(BracketMatch.prototype, "gameScoreMap", "get")
      .mockReturnValue(null);

  let bracket: Bracket;
  let bracketMatch: BracketMatch;

  beforeEach(() => {
    const brktList = makeLoadedBrktList();
    bracket = brktList.brackets[0];
    expect(bracket.players).toEqual(seededPlayers);

    bracketMatch = new BracketMatch(bracket);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("constructor", () => {
    it("throws when BracketMatch parent is null", () => {
      expect(() => {
        new BracketMatch(null as unknown as Bracket);
      }).toThrow("parent is null");
    });

    it("throws when BracketMatch parent is undefined", () => {
      expect(() => {
        new BracketMatch(undefined as unknown as Bracket);
      }).toThrow("parent is null");
    });
  });

  describe("gameScoreMap is null", () => {
    it("throws from getMatchInfo()", () => {
      forceNullGameScoreMap();

      expect(() => {
        bracketMatch.getMatchInfo([playerId1, playerId2], 1);
      }).toThrow("gameScoreMap is null");
    });

    it("throws from getPlayersForPosition() for a later match", () => {
      // match 4 needs the match 0 scores to find its players
      forceNullGameScoreMap();

      expect(() => {
        bracketMatch.getPlayersForPosition(4, 0);
      }).toThrow("gameScoreMap is null");
    });

    it("throws from getMatchPlayers() for the final", () => {
      forceNullGameScoreMap();

      expect(() => {
        bracketMatch.getMatchPlayers(6);
      }).toThrow("gameScoreMap is null");
    });

    it("does not throw for a bye, which never reads the game score map", () => {
      forceNullGameScoreMap();

      expect(() => {
        bracketMatch.getMatchInfo([byeId], 1);
      }).not.toThrow();
    });

    it("does not throw for first round match players, which need no scores", () => {
      forceNullGameScoreMap();

      expect(bracketMatch.getMatchPlayers(0)).toEqual([playerId1, playerId2]);
    });
  });

  describe("playerMap is null", () => {
    it("throws from getMatchInfo()", () => {
      const testBracket = makeBracketWithoutPlayersMap();
      const testBracketMatch = new BracketMatch(testBracket);

      expect(() => {
        testBracketMatch.getMatchInfo([playerId1, playerId2], 1);
      }).toThrow("playerMap is null");
    });

    it("throws from getMatchInfo() even when the match is empty", () => {
      const testBracket = makeBracketWithoutPlayersMap();
      const testBracketMatch = new BracketMatch(testBracket);

      expect(() => {
        testBracketMatch.getMatchInfo([], 1);
      }).toThrow("playerMap is null");
    });

    it("throws from getMatchPlayers() for a later match", () => {
      const testBracket = makeBracketWithoutPlayersMap();
      const testBracketMatch = new BracketMatch(testBracket);

      expect(() => {
        testBracketMatch.getMatchPlayers(4);
      }).toThrow("playerMap is null");
    });

    it("does not throw for first round match players", () => {
      const testBracket = makeBracketWithoutPlayersMap();
      const testBracketMatch = new BracketMatch(testBracket);

      expect(testBracketMatch.getMatchPlayers(3)).toEqual([playerId7, playerId8]);
    });

    it("throws from getMatchInfo() when the bracket has no parent", () => {
      const noParentBracket = new Bracket(oneBrktId1);
      const noParentMatch = new BracketMatch(noParentBracket);

      expect(() => {
        noParentMatch.getMatchInfo([playerId1, playerId2], 1);
      }).toThrow("playerMap is null");
    });
  });

  describe("invalid match numbers", () => {
    it("throws when requesting players for an invalid later match", () => {
      expect(() => {
        bracketMatch.getPlayersForPosition(
          7 as unknown as matchNumberType,
          0,
        );
      }).toThrow("Match 7 has no prior match.");
    });

    it("throws for the bottom position of an invalid later match", () => {
      expect(() => {
        bracketMatch.getPlayersForPosition(
          8 as unknown as matchNumberType,
          1,
        );
      }).toThrow("Match 8 has no prior match.");
    });

    it("throws from getMatchPlayers() for an invalid later match", () => {
      expect(() => {
        bracketMatch.getMatchPlayers(7 as unknown as matchNumberType);
      }).toThrow("Match 7 has no prior match.");
    });
  });

  describe("no parent BracketList", () => {
    it("returns no players for a later match instead of throwing", () => {
      // players can only be added while the bracket has a parent,
      // so add them first, then remove the parent
      const testBracket = new Bracket(oneBrktId1);
      testBracket.parent = new BracketList(brktId1, 2, 3, [1, 2, 3]);
      addPlayersToBracket(testBracket, seededPlayers);
      testBracket.parent = undefined;

      const testBracketMatch = new BracketMatch(testBracket);

      expect(testBracketMatch.getMatchPlayers(0)).toEqual([playerId1, playerId2]);
      expect(() => testBracketMatch.getMatchPlayers(4)).not.toThrow();
      expect(testBracketMatch.getMatchPlayers(4)).toEqual([]);
    });
  });
});
