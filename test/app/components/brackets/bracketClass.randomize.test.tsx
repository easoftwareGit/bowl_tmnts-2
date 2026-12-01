// test/app/components/brackets/bracketClass.randomize.test.tsx
// randomize tests for src/components/brackets/bracketClass.ts
import { Bracket } from "@/components/brackets/bracketClass";
import { isOdd } from "@/lib/validation/validation";
import {
  defaultBrktGames,
  defaultPlayersPerMatch,
} from "@/lib/db/initVals";
import {
  BracketList,
  defaultSquadGameNums,
  type brktListInitialDataType,
} from "@/components/brackets/bracketListClass";
import {
  brktId1,
  divId1,
  mockTmntFullData,
} from "../../../mocks/tmnts/tmntFullData/mockTmntFullData";

/*
 * A Bracket gets its number of games from its parent BracketList.
 * With no parent, games is 0, so playersPerBracket is playersPerMatch ** 0 = 1
 * and the bracket cannot hold a match. Most tests below therefore use
 * makeBracket(), which attaches a 2 player per match, 3 game parent
 * (8 players per bracket).
 */

describe("BracketClass - randomize", () => {
  const quarterFullPlayers = [
    "player-1",
    "player-2",
  ];

  const halfFullPlayers = [
    "player-1",
    "player-2",
    "player-3",
    "player-4",
  ];

  const fullPlayers = [
    "player-1",
    "player-2",
    "player-3",
    "player-4",
    "player-5",
    "player-6",
    "player-7",
    "player-8",
  ];

  const makeParentList = (
    playersPerMatch: number = defaultPlayersPerMatch,
    games: number = defaultBrktGames,
    squadGameNums: number[] = defaultSquadGameNums,
  ): BracketList =>
    new BracketList(brktId1, playersPerMatch, games, squadGameNums);

  /**
   * creates a bracket with a default parent BracketList
   * (2 players per match, 3 games, 8 players per bracket)
   */
  const makeBracket = (id?: string): Bracket => {
    const bracket = new Bracket(id);
    bracket.parent = makeParentList();
    return bracket;
  };

  const addPlayersToBracket = (
    bracket: Bracket,
    players: string[],
  ): void => {
    if (
      players.length > 0 &&
      players.length % 2 === 0
    ) {
      for (let i = 0; i < players.length; i += 2) {
        bracket.addMatch([
          players[i],
          players[i + 1],
        ]);
      }
    }
  };

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("constructor", () => {
    it("should initialize with an empty players array", () => {
      const bracket = new Bracket(brktId1);

      expect(bracket.players).toEqual([]);
    });

    it("should use the supplied bracket id", () => {
      const bracket = new Bracket(brktId1);

      expect(bracket.id).toBe(brktId1);
    });

    it("should create an id when no id is supplied", () => {
      const bracket = new Bracket();

      expect(bracket.id).toBeTruthy();
      expect(bracket.id.startsWith("obk_")).toBe(true);
    });

    it("should create an id when an empty id is supplied", () => {
      // BracketList.createBracket() calls new Bracket("", playersPerMatch)
      const bracket = new Bracket("", defaultPlayersPerMatch);

      expect(bracket.id).toBeTruthy();
      expect(bracket.id.startsWith("obk_")).toBe(true);
    });

    it("should create a different id for each new bracket", () => {
      expect(new Bracket().id).not.toBe(new Bracket().id);
    });

    it("should default to the default number of players per match", () => {
      const bracket = new Bracket(brktId1);

      expect(bracket.playersPerMatch).toBe(defaultPlayersPerMatch);
    });

    it("should use the supplied number of players per match", () => {
      const bracket = new Bracket(brktId1, 3);

      expect(bracket.playersPerMatch).toBe(3);
    });

    it("should create a BracketMatch", () => {
      const bracket = new Bracket(brktId1);

      expect(bracket.match).toBeDefined();
      expect(bracket.match?.parent).toBe(bracket);
    });

    it("should have 0 games and 1 player per bracket with no parent", () => {
      const bracket = new Bracket(brktId1);

      expect(bracket.games).toBe(0);
      expect(bracket.playersPerBracket).toBe(defaultPlayersPerMatch ** 0);
    });

    it("should not be full when constructed", () => {
      const bracket = makeBracket();

      expect(bracket.isFull).toBe(false);
    });

    it("should start with no prize amounts", () => {
      const bracket = new Bracket(brktId1);

      expect(bracket.winnerAmount).toBe(0);
      expect(bracket.runnerUpAmount).toBe(0);
    });
  });

  describe("parent", () => {
    it("should initially have an undefined parent", () => {
      const bracket = new Bracket(brktId1);

      expect(bracket.parent).toBeUndefined();
    });

    it("should set the parent BracketList", () => {
      const bracket = new Bracket(brktId1);
      const bracketList = makeParentList();

      bracket.parent = bracketList;

      expect(bracket.parent).toBe(bracketList);
    });

    it("should get the number of games from the default parent", () => {
      const bracket = makeBracket(brktId1);

      expect(bracket.games).toBe(defaultBrktGames);
      expect(bracket.playersPerBracket).toBe(
        defaultPlayersPerMatch ** defaultBrktGames,
      );
    });

    it("should get the number of games from a custom parent", () => {
      const playersPerMatch = 3;
      const games = 2;
      const bracket = new Bracket(brktId1, playersPerMatch);

      bracket.parent = makeParentList(playersPerMatch, games, [1, 2]);

      expect(bracket.playersPerMatch).toBe(playersPerMatch);
      expect(bracket.games).toBe(games);
      expect(bracket.playersPerBracket).toBe(playersPerMatch ** games);
    });

    it("should go back to 0 games when the parent is cleared", () => {
      const bracket = makeBracket(brktId1);

      expect(bracket.games).toBe(defaultBrktGames);

      bracket.parent = undefined;

      expect(bracket.parent).toBeUndefined();
      expect(bracket.games).toBe(0);
    });

    it("should set the parent on every bracket created from initial data", () => {
      const initData: brktListInitialDataType = {
        tmntFullData: mockTmntFullData,
        divId: divId1,
      };

      const bracketList = new BracketList(
        brktId1,
        defaultPlayersPerMatch,
        defaultBrktGames,
        undefined,
        undefined,
        initData,
      );

      const oneBrktCount = mockTmntFullData.oneBrkts.filter(
        (oneBrkt) => oneBrkt.brkt_id === brktId1,
      ).length;

      expect(bracketList.brackets).toHaveLength(oneBrktCount);
      bracketList.brackets.forEach((bracket) => {
        expect(bracket.parent).toBe(bracketList);
        expect(bracket.games).toBe(defaultBrktGames);
        expect(bracket.playersPerMatch).toBe(defaultPlayersPerMatch);
        expect(bracket.isFull).toBe(true);
      });
    });

    it("should calculate prize amounts from the parent's bracket fee", () => {
      // brktId1 fee is 5: winner gets 5 fees, runner up gets 2 fees
      const initData: brktListInitialDataType = {
        tmntFullData: mockTmntFullData,
        divId: divId1,
      };

      const bracketList = new BracketList(
        brktId1,
        defaultPlayersPerMatch,
        defaultBrktGames,
        undefined,
        undefined,
        initData,
      );

      const bracket = bracketList.brackets[0];
      expect(bracket.hasByePlayer()).toBe(false);
      expect(bracket.winnerAmount).toBe(25);
      expect(bracket.runnerUpAmount).toBe(10);
    });

    it("should leave prize amounts at 0 when the parent has no bracket", () => {
      // a BracketList built without initial data has no brkt, so no fee
      const bracket = makeBracket(brktId1);

      expect(bracket.winnerAmount).toBe(0);
      expect(bracket.runnerUpAmount).toBe(0);
    });
  });

  describe("isFull", () => {
    it("should return false when the bracket is empty", () => {
      const bracket = makeBracket();

      expect(bracket.isFull).toBe(false);
    });

    it("should return false when the bracket is partially full", () => {
      const bracket = makeBracket();

      addPlayersToBracket(
        bracket,
        halfFullPlayers,
      );

      expect(bracket.isFull).toBe(false);
    });

    it("should return true when the bracket is full", () => {
      const bracket = makeBracket();

      addPlayersToBracket(
        bracket,
        fullPlayers,
      );

      expect(bracket.isFull).toBe(true);
    });
  });

  describe("addMatch", () => {
    it("should add a match to the bracket", () => {
      const bracket = makeBracket();

      const result = bracket.addMatch([
        "player-1",
        "player-2",
      ]);

      expect(result).toBe(2);
      expect(bracket.players).toEqual([
        "player-1",
        "player-2",
      ]);
    });

    it("should return the number of players after each match is added", () => {
      const bracket = makeBracket();

      expect(bracket.addMatch(["player-1", "player-2"])).toBe(2);
      expect(bracket.addMatch(["player-3", "player-4"])).toBe(4);
      expect(bracket.addMatch(["player-5", "player-6"])).toBe(6);
      expect(bracket.addMatch(["player-7", "player-8"])).toBe(8);
      expect(bracket.players).toEqual(fullPlayers);
    });

    it("should return errInvalidMatch for an invalid match length", () => {
      const bracket = makeBracket();

      const result = bracket.addMatch([
        "player-1",
        "player-2",
        "player-3",
      ]);

      expect(result).toBe(Bracket.errInvalidMatch);
      expect(bracket.players).toEqual([]);
    });

    it("should return errInvalidMatch for a one player match", () => {
      const bracket = makeBracket();

      const result = bracket.addMatch(["player-1"]);

      expect(result).toBe(Bracket.errInvalidMatch);
      expect(bracket.players).toEqual([]);
    });

    it("should return errInvalidPlayerId for an empty match", () => {
      const bracket = makeBracket();

      const result = bracket.addMatch([]);

      expect(result).toBe(Bracket.errInvalidPlayerId);
      expect(bracket.players).toEqual([]);
    });

    it("should return errInvalidPlayerId for a null match", () => {
      const bracket = makeBracket();

      const result = bracket.addMatch(null as any);

      expect(result).toBe(Bracket.errInvalidPlayerId);
      expect(bracket.players).toEqual([]);
    });

    it("should return errBracketIsFull when the bracket is full", () => {
      const bracket = makeBracket();

      addPlayersToBracket(
        bracket,
        fullPlayers,
      );

      const playersBeforeAdd = [...bracket.players];

      const result = bracket.addMatch([
        "player-9",
        "player-10",
      ]);

      expect(result).toBe(Bracket.errBracketIsFull);
      expect(bracket.players).toEqual(playersBeforeAdd);
    });

    it("should return errBracketIsFull when the bracket has no parent", () => {
      // with no parent, playersPerBracket is 1, so a 2 player match never fits
      const bracket = new Bracket();

      const result = bracket.addMatch([
        "player-1",
        "player-2",
      ]);

      expect(result).toBe(Bracket.errBracketIsFull);
      expect(bracket.players).toEqual([]);
    });

    it("should return errAlreadyInBracket when the first player is already in the bracket", () => {
      const bracket = makeBracket();

      addPlayersToBracket(
        bracket,
        halfFullPlayers,
      );

      const playersBeforeAdd = [...bracket.players];

      const result = bracket.addMatch([
        "player-1",
        "player-5",
      ]);

      expect(result).toBe(Bracket.errAlreadyInBracket);
      expect(bracket.players).toEqual(playersBeforeAdd);
    });

    it("should return errAlreadyInBracket when the second player is already in the bracket", () => {
      const bracket = makeBracket();

      addPlayersToBracket(
        bracket,
        halfFullPlayers,
      );

      const playersBeforeAdd = [...bracket.players];

      const result = bracket.addMatch([
        "player-5",
        "player-2",
      ]);

      expect(result).toBe(Bracket.errAlreadyInBracket);
      expect(bracket.players).toEqual(playersBeforeAdd);
    });

    it("should return errAlreadyInBracket when both players are already in the bracket", () => {
      const bracket = makeBracket();

      addPlayersToBracket(
        bracket,
        halfFullPlayers,
      );

      const playersBeforeAdd = [...bracket.players];

      const result = bracket.addMatch([
        "player-1",
        "player-2",
      ]);

      expect(result).toBe(Bracket.errAlreadyInBracket);
      expect(bracket.players).toEqual(playersBeforeAdd);
    });
  });

  describe("hasPlayer", () => {
    it("should return true for a player in the bracket", () => {
      const bracket = makeBracket();

      addPlayersToBracket(bracket, halfFullPlayers);

      expect(bracket.hasPlayer("player-1")).toBe(true);
      expect(bracket.hasPlayer("player-4")).toBe(true);
    });

    it("should return false for a player not in the bracket", () => {
      const bracket = makeBracket();

      addPlayersToBracket(bracket, halfFullPlayers);

      expect(bracket.hasPlayer("player-5")).toBe(false);
    });

    it("should return false for an empty bracket", () => {
      const bracket = makeBracket();

      expect(bracket.hasPlayer("player-1")).toBe(false);
    });
  });

  describe("clearPlayers", () => {
    it("should clear all players", () => {
      const bracket = makeBracket();

      addPlayersToBracket(
        bracket,
        halfFullPlayers,
      );

      expect(bracket.players).toHaveLength(4);

      bracket.clearPlayers();

      expect(bracket.players).toEqual([]);
      expect(bracket.isFull).toBe(false);
    });

    it("should allow matches to be added again after clearing a full bracket", () => {
      const bracket = makeBracket();

      addPlayersToBracket(bracket, fullPlayers);
      bracket.clearPlayers();

      expect(bracket.addMatch(["player-1", "player-2"])).toBe(2);
    });
  });

  describe("emptySpots", () => {
    it("should return the total bracket size when empty", () => {
      const bracket = makeBracket();

      expect(bracket.emptySpots()).toBe(8);
    });

    it("should return the correct number of empty spots when partially full", () => {
      const bracket = makeBracket();

      addPlayersToBracket(
        bracket,
        quarterFullPlayers,
      );

      expect(bracket.emptySpots()).toBe(6);
    });

    it("should return 0 when the bracket is full", () => {
      const bracket = makeBracket();

      addPlayersToBracket(
        bracket,
        fullPlayers,
      );

      expect(bracket.emptySpots()).toBe(0);
    });
  });

  describe("hasByePlayer", () => {
    it("should return false when the bracket has no bye player", () => {
      const bracket = makeBracket();

      addPlayersToBracket(
        bracket,
        halfFullPlayers,
      );

      expect(bracket.hasByePlayer()).toBe(false);
    });

    it("should return false when the bracket is empty", () => {
      const bracket = makeBracket();

      expect(bracket.hasByePlayer()).toBe(false);
    });

    it("should return true when the bracket has a bye player", () => {
      const bracket = makeBracket();

      addPlayersToBracket(
        bracket,
        [
          "player-1",
          "player-2",
          "player-3",
          Bracket.byePlayerId,
        ],
      );

      expect(bracket.hasByePlayer()).toBe(true);
    });
  });

  describe("numEmptySpots", () => {
    it("should return the total bracket size when empty", () => {
      const bracket = makeBracket();

      expect(bracket.numEmptySpots()).toBe(8);
    });

    it("should return the correct number when the bracket is partially full", () => {
      const bracket = makeBracket();

      addPlayersToBracket(bracket, quarterFullPlayers);

      expect(bracket.numEmptySpots()).toBe(6);
    });

    it("should return 0 when the bracket is full", () => {
      const bracket = makeBracket();

      addPlayersToBracket(bracket, fullPlayers);

      expect(bracket.numEmptySpots()).toBe(0);
    });
  });

  describe("shuffle", () => {
    it("should keep all players in the bracket after shuffling", () => {
      const bracket = makeBracket();

      addPlayersToBracket(bracket, fullPlayers);

      bracket.shuffle();

      expect(bracket.players).toHaveLength(fullPlayers.length);

      expect(
        [...bracket.players].sort(),
      ).toEqual(
        [...fullPlayers].sort(),
      );
    });

    it("should keep each original match intact after shuffling", () => {
      const bracket = makeBracket();

      addPlayersToBracket(bracket, fullPlayers);

      const originalPlayers = [
        ...bracket.players,
      ];

      bracket.shuffle();

      for (
        let i = 0;
        i < bracket.players.length;
        i++
      ) {
        const opponentIndex =
          isOdd(i)
            ? i - 1
            : i + 1;

        const playerId = bracket.players[i];

        const originalIndex =
          originalPlayers.indexOf(playerId);

        const originalOpponentIndex =
          isOdd(originalIndex)
            ? originalIndex - 1
            : originalIndex + 1;

        expect(
          bracket.players[opponentIndex],
        ).toBe(
          originalPlayers[originalOpponentIndex],
        );
      }
    });

    it("should swap the players within each match when Math.random is above 0.5", () => {
      // 0.9999: every match is reversed, and the Fisher-Yates shuffle
      // picks j = i every time, so the match order does not change
      jest.spyOn(Math, "random").mockReturnValue(0.9999);
      const bracket = makeBracket();

      addPlayersToBracket(bracket, fullPlayers);
      bracket.shuffle();

      expect(bracket.players).toEqual([
        "player-2", "player-1",
        "player-4", "player-3",
        "player-6", "player-5",
        "player-8", "player-7",
      ]);
    });

    it("should reorder the matches without swapping players when Math.random is 0", () => {
      // 0: no match is reversed, and the Fisher-Yates shuffle
      // picks j = 0 every time
      jest.spyOn(Math, "random").mockReturnValue(0);
      const bracket = makeBracket();

      addPlayersToBracket(bracket, fullPlayers);
      bracket.shuffle();

      expect(bracket.players).toEqual([
        "player-3", "player-4",
        "player-5", "player-6",
        "player-7", "player-8",
        "player-1", "player-2",
      ]);
    });

    it("should remain full after shuffling", () => {
      const bracket = makeBracket();

      addPlayersToBracket(bracket, fullPlayers);

      bracket.shuffle();

      expect(bracket.isFull).toBe(true);
      expect(bracket.emptySpots()).toBe(0);
    });

    it("should not shuffle when the bracket is not full", () => {
      const bracket = makeBracket();

      addPlayersToBracket(bracket, quarterFullPlayers);

      const playersBeforeShuffle = [...bracket.players];

      bracket.shuffle();

      expect(bracket.players).toEqual(playersBeforeShuffle);
    });

    it("should do nothing when the bracket is empty", () => {
      const bracket = makeBracket();

      bracket.shuffle();

      expect(bracket.players).toEqual([]);
    });
  });
});
