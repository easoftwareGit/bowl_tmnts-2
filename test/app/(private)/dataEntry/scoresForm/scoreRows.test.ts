// test/app/(private)/dataEntry/scoresForm/scoreRows.test.ts
// tests for src/app/(private)/dataEntry/scoresForm/scoreRows.ts

import {
  scoreEntryData,
  extractGameScores,
  extractGamesToDelete,
  formatPlusMinus,
  populateScoreRows,
  toGameColName,
} from "@/app/(private)/dataEntry/scoresForm/scoreRows";
import { maxGames, minGames, PAR } from "@/lib/validation/constants";
import { btDbUuid } from "@/lib/uuid";
import { isValidBtDbId } from "@/lib/validation/validation";
import type { gameType } from "@/lib/types/types";
import { cloneDeep } from "lodash";
import {
  mockTmntFullData,
  mockGames,
  squadId1,
  playerId1,
  playerId2,
} from "../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

// The mock functions are created INSIDE the factories. The factories run
// before this file's top-level code, and btDbUuid is already called while
// the imports load (mockTmntFullData -> initVals), so the factories must
// not use any variable declared in this file.

// mock btDbUuid so tests don't depend on random UUIDs
jest.mock("@/lib/uuid", () => {
  let counter = 0;
  return {
    btDbUuid: jest.fn((prefix: string) => `${prefix}_init_${++counter}`),
  };
});

// Keep the real isValidScore (scoreRows uses it to check scores);
// replace only isValidBtDbId so tests can choose which ids are valid.
jest.mock("@/lib/validation/validation", () => ({
  ...jest.requireActual("@/lib/validation/validation"),
  isValidBtDbId: jest.fn(() => true),
}));

const mockBtDbUuid = btDbUuid as jest.MockedFunction<typeof btDbUuid>;
const mockIsValidBtDbId = isValidBtDbId as jest.MockedFunction<
  typeof isValidBtDbId
>;

// squads[0]: currently only one squad per tournament
const numGames = mockTmntFullData.squads[0].games;

type tmntPlayer = (typeof mockTmntFullData.players)[number];

const defaultScoreEntryData = {
  id: "",
  player_id: "",
  first_name: "",
  last_name: "",
  average: 0,
  lanePos: "",
  total: null,
  plus_minus: null,
};

/** The Lane-Pos text populateScoreRows builds: "29-A", or "" if either is missing. */
const expectedLanePos = (player: tmntPlayer): string =>
  player.lane && player.position ? `${player.lane}-${player.position}` : "";

const getRow = (
  rows: ReturnType<typeof populateScoreRows>,
  playerId: string,
) => {
  const row = rows.find((r) => r.player_id === playerId);
  if (!row) throw new Error(`no row for player ${playerId}`);
  return row;
};

const findGame = (playerId: string, gameNum: number): gameType => {
  const game = mockGames.find(
    (g) => g.player_id === playerId && g.game_num === gameNum,
  );
  if (!game) throw new Error(`no mock game ${gameNum} for ${playerId}`);
  return game;
};

const makeGame = (
  playerId: string,
  gameNum: number,
  score: number,
): gameType => ({
  id: `gam_test_${playerId}_${gameNum}`,
  squad_id: squadId1,
  player_id: playerId,
  game_num: gameNum,
  score,
});

// build games for one player from a list of scores (game_num 1, 2, ...)
const makeGames = (playerId: string, scores: number[]): gameType[] =>
  scores.map((score, i) => makeGame(playerId, i + 1, score));

describe("scoreRows", () => {
  let uuidCounter: number;

  beforeEach(() => {
    jest.clearAllMocks();

    uuidCounter = 0;
    mockBtDbUuid.mockReset();
    mockBtDbUuid.mockImplementation(
      (prefix: string) => `${prefix}_${++uuidCounter}`,
    );

    mockIsValidBtDbId.mockReset();
    mockIsValidBtDbId.mockReturnValue(true);
  });

  describe("scoreEntryData", () => {
    it("contains expected default values", () => {
      expect(scoreEntryData).toEqual(defaultScoreEntryData);
    });
  });

  describe("toGameColName", () => {
    it.each([
      [1, "game_1"],
      [6, "game_6"],
      [maxGames, `game_${maxGames}`],
    ])("returns the key for game %p: %p", (gameNum, expected) => {
      expect(toGameColName(gameNum)).toBe(expected);
    });
  });

  describe("formatPlusMinus", () => {
    it.each([
      [25, "+25"],
      [1, "+1"],
      [0, "0"],
      [-1, "-1"],
      [-10, "-10"],
    ])("formats %p as %p", (value, expected) => {
      expect(formatPlusMinus(value)).toBe(expected);
    });

    it("does not add a plus sign to zero", () => {
      expect(formatPlusMinus(0)).not.toMatch(/^\+/);
    });
  });

  describe("extractGameScores", () => {
    // invalid scores are skipped with a console.warn
    let warnSpy: jest.SpyInstance;

    beforeEach(() => {
      warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
    });

    afterEach(() => {
      warnSpy.mockRestore();
    });

    it("returns empty array when no scores changed", () => {
      const rows = populateScoreRows(mockTmntFullData, mockGames);

      expect(extractGameScores(rows, mockGames, squadId1)).toEqual([]);
      expect(mockBtDbUuid).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    });

    it("returns empty array when there are no rows", () => {
      expect(extractGameScores([], mockGames, squadId1)).toEqual([]);
    });

    it("returns edited game, keeping existing id and squad, when score changed", () => {
      const rows = populateScoreRows(mockTmntFullData, mockGames);

      getRow(rows, playerId1).game_1 = 300;

      expect(extractGameScores(rows, mockGames, squadId1)).toEqual([
        { ...findGame(playerId1, 1), score: 300 },
      ]);
      expect(mockBtDbUuid).not.toHaveBeenCalled();
    });

    it("does not mutate the existing games array", () => {
      const rows = populateScoreRows(mockTmntFullData, mockGames);
      const before = cloneDeep(mockGames);

      getRow(rows, playerId1).game_1 = 300;
      extractGameScores(rows, mockGames, squadId1);

      expect(mockGames).toEqual(before);
    });

    it("treats a numeric string equal to the existing score as unchanged", () => {
      const rows = populateScoreRows(mockTmntFullData, mockGames);
      const row = getRow(rows, playerId1);

      row.game_1 = String(row.game_1);

      expect(extractGameScores(rows, mockGames, squadId1)).toEqual([]);
    });

    it("converts numeric string scores to numbers", () => {
      const rows = populateScoreRows(mockTmntFullData, []);

      getRow(rows, playerId1).game_1 = "250";

      const result = extractGameScores(rows, [], squadId1);

      expect(result).toHaveLength(1);
      expect(result[0].score).toBe(250);
    });

    it("creates a new game when score did not previously exist", () => {
      const rows = populateScoreRows(mockTmntFullData, []);

      getRow(rows, playerId1).game_1 = 250;

      expect(extractGameScores(rows, [], squadId1)).toEqual([
        {
          id: "gam_1",
          squad_id: squadId1,
          player_id: playerId1,
          game_num: 1,
          score: 250,
        },
      ]);
      expect(mockBtDbUuid).toHaveBeenCalledTimes(1);
      expect(mockBtDbUuid).toHaveBeenCalledWith("gam");
    });

    it("creates a unique id for each new game", () => {
      const rows = populateScoreRows(mockTmntFullData, []);
      const row = getRow(rows, playerId1);

      row.game_1 = 200;
      row.game_2 = 210;

      const result = extractGameScores(rows, [], squadId1);

      expect(result.map((g) => g.id)).toEqual(["gam_1", "gam_2"]);
      expect(result.map((g) => g.game_num)).toEqual([1, 2]);
    });

    it("handles new and edited games across multiple players", () => {
      // existing games without any for player 2
      const existingGames = mockGames.filter((g) => g.player_id !== playerId2);
      const rows = populateScoreRows(mockTmntFullData, existingGames);

      getRow(rows, playerId1).game_1 = 299; // edit
      getRow(rows, playerId2).game_1 = 188; // new

      const result = extractGameScores(rows, existingGames, squadId1);

      expect(result).toHaveLength(2);
      expect(result).toContainEqual({ ...findGame(playerId1, 1), score: 299 });
      expect(result).toContainEqual({
        id: "gam_1",
        squad_id: squadId1,
        player_id: playerId2,
        game_num: 1,
        score: 188,
      });
    });

    it("does not upsert a cleared score (deletes come from extractGamesToDelete)", () => {
      const rows = populateScoreRows(mockTmntFullData, mockGames);

      getRow(rows, playerId1).game_1 = null;

      expect(extractGameScores(rows, mockGames, squadId1)).toEqual([]);
    });

    /****************
     * Blank cells  *
     ****************/

    describe("blank cells", () => {
      it.each([
        ["null", null],
        ["undefined", undefined],
        ["a blank string", ""],
        ["only spaces", "   "],
      ])("skips a cell that is %s, without a warning", (_label, value) => {
        const rows = populateScoreRows(mockTmntFullData, []);

        getRow(rows, playerId1).game_1 = value;

        expect(extractGameScores(rows, [], squadId1)).toEqual([]);
        expect(mockBtDbUuid).not.toHaveBeenCalled();
        expect(warnSpy).not.toHaveBeenCalled();
      });

      // Number(" ") is 0: a cell of spaces must not be saved as a 0 game
      it("does not save a cell of spaces as a score of 0", () => {
        const rows = populateScoreRows(mockTmntFullData, []);

        getRow(rows, playerId1).game_1 = " ";

        const result = extractGameScores(rows, [], squadId1);

        expect(result.some((g) => g.score === 0)).toBe(false);
        expect(result).toEqual([]);
      });

      it("trims spaces around a score", () => {
        const rows = populateScoreRows(mockTmntFullData, []);

        getRow(rows, playerId1).game_1 = "  250  ";

        const result = extractGameScores(rows, [], squadId1);

        expect(result).toHaveLength(1);
        expect(result[0].score).toBe(250);
        expect(warnSpy).not.toHaveBeenCalled();
      });
    });

    /*****************
     * Score values  *
     *****************/

    describe("score values", () => {
      it.each([
        ["0", 0],
        ["300 (a perfect game)", 300],
        ["the text 0", "0"],
        ["the text 300", "300"],
      ])("accepts a score of %s", (_label, value) => {
        const rows = populateScoreRows(mockTmntFullData, []);

        getRow(rows, playerId1).game_1 = value;

        const result = extractGameScores(rows, [], squadId1);

        expect(result).toHaveLength(1);
        expect(result[0].score).toBe(Number(value));
        expect(warnSpy).not.toHaveBeenCalled();
      });

      it.each([
        ["above 300", 301],
        ["below 0", -1],
        ["a decimal", 250.5],
        ["text above 300", "301"],
        ["decimal text", "199.5"],
        ["letters", "abc"],
      ])("skips a score that is %s and warns", (_label, value) => {
        const rows = populateScoreRows(mockTmntFullData, []);

        getRow(rows, playerId1).game_1 = value;

        expect(extractGameScores(rows, [], squadId1)).toEqual([]);
        expect(mockBtDbUuid).not.toHaveBeenCalled();
        expect(warnSpy).toHaveBeenCalledTimes(1);
        expect(warnSpy).toHaveBeenCalledWith(
          expect.stringContaining(playerId1),
        );
      });

      it("keeps the saved score when an existing game is edited to an invalid score", () => {
        const rows = populateScoreRows(mockTmntFullData, mockGames);

        getRow(rows, playerId1).game_1 = 301;

        // not saved, and not deleted either: the database keeps the old score
        expect(extractGameScores(rows, mockGames, squadId1)).toEqual([]);
        expect(extractGamesToDelete(rows, mockGames)).toEqual([]);
      });

      it("saves the valid scores in a row and skips the invalid one", () => {
        const rows = populateScoreRows(mockTmntFullData, []);
        const row = getRow(rows, playerId1);

        row.game_1 = 200;
        row.game_2 = 301;
        row.game_3 = 180;

        const result = extractGameScores(rows, [], squadId1);

        expect(result.map((g) => [g.game_num, g.score])).toEqual([
          [1, 200],
          [3, 180],
        ]);
        expect(warnSpy).toHaveBeenCalledTimes(1);
      });
    });

    /****************
     * Column keys  *
     ****************/

    describe("column keys", () => {
      it("ignores keys that are not game_<number> columns", () => {
        const rows = populateScoreRows(mockTmntFullData, []);
        const row = getRow(rows, playerId1);

        row.total = 500;
        row.plus_minus = "+10";
        row.average = 200;

        // keys the row type does not allow, on purpose
        const looseRow = row as unknown as Record<string, unknown>;
        looseRow.game_abc = 100;
        looseRow.gamex_1 = 100;

        expect(extractGameScores(rows, [], squadId1)).toEqual([]);
      });

      it("ignores game numbers below minGames", () => {
        const rows = populateScoreRows(mockTmntFullData, []);

        getRow(rows, playerId1)[toGameColName(minGames - 1)] = 100;

        expect(extractGameScores(rows, [], squadId1)).toEqual([]);
      });

      it("ignores game numbers above maxGames", () => {
        const rows = populateScoreRows(mockTmntFullData, []);

        getRow(rows, playerId1)[toGameColName(maxGames + 1)] = 100;

        expect(extractGameScores(rows, [], squadId1)).toEqual([]);
      });

      it("accepts game numbers at minGames and maxGames", () => {
        const rows = populateScoreRows(mockTmntFullData, []);
        const row = getRow(rows, playerId1);

        row[toGameColName(minGames)] = 150;
        row[toGameColName(maxGames)] = 160;

        const result = extractGameScores(rows, [], squadId1);

        expect(result.map((g) => g.game_num).sort((a, b) => a - b)).toEqual(
          [minGames, maxGames],
        );
      });
    });
  });

  describe("extractGamesToDelete", () => {
    it("returns empty array when no scores were cleared", () => {
      const rows = populateScoreRows(mockTmntFullData, mockGames);

      expect(extractGamesToDelete(rows, mockGames)).toEqual([]);
    });

    it("returns empty array when there are no existing games", () => {
      const rows = populateScoreRows(mockTmntFullData, []);

      expect(extractGamesToDelete(rows, [])).toEqual([]);
    });

    it.each([
      ["null", null],
      ["blank string", ""],
      ["undefined", undefined],
      ["only spaces", "   "],
    ])("returns the existing game when its score is %s", (_label, value) => {
      const rows = populateScoreRows(mockTmntFullData, mockGames);

      getRow(rows, playerId1).game_2 = value;

      expect(extractGamesToDelete(rows, mockGames)).toEqual([
        findGame(playerId1, 2),
      ]);
    });

    it("returns every cleared game across players", () => {
      const rows = populateScoreRows(mockTmntFullData, mockGames);

      getRow(rows, playerId1).game_1 = null;
      getRow(rows, playerId1).game_6 = "";
      getRow(rows, playerId2).game_3 = null;

      const result = extractGamesToDelete(rows, mockGames);

      expect(result).toHaveLength(3);
      expect(result).toEqual(
        expect.arrayContaining([
          findGame(playerId1, 1),
          findGame(playerId1, 6),
          findGame(playerId2, 3),
        ]),
      );
    });

    it("does not delete a game when its score was changed", () => {
      const rows = populateScoreRows(mockTmntFullData, mockGames);

      getRow(rows, playerId1).game_1 = 300;

      expect(extractGamesToDelete(rows, mockGames)).toEqual([]);
    });

    it("does not delete a game when its score is 0", () => {
      const rows = populateScoreRows(mockTmntFullData, mockGames);

      getRow(rows, playerId1).game_1 = 0;

      expect(extractGamesToDelete(rows, mockGames)).toEqual([]);
    });

    it("does not delete games for players without a row", () => {
      const rows = populateScoreRows(mockTmntFullData, mockGames).filter(
        (r) => r.player_id !== playerId1,
      );

      expect(extractGamesToDelete(rows, mockGames)).toEqual([]);
    });

    it("does not delete a game when its column is missing from the row", () => {
      const rows = populateScoreRows(mockTmntFullData, mockGames);

      delete getRow(rows, playerId1).game_1;

      expect(extractGamesToDelete(rows, mockGames)).toEqual([]);
    });

    it("does not delete an out-of-range game (it has no column)", () => {
      const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
      const games = [...mockGames, makeGame(playerId1, numGames + 1, 220)];
      const rows = populateScoreRows(mockTmntFullData, games);

      expect(extractGamesToDelete(rows, games)).toEqual([]);
      warnSpy.mockRestore();
    });

    it("does not mutate the existing games array", () => {
      const rows = populateScoreRows(mockTmntFullData, mockGames);
      const before = cloneDeep(mockGames);

      getRow(rows, playerId1).game_1 = null;
      extractGamesToDelete(rows, mockGames);

      expect(mockGames).toEqual(before);
    });
  });

  describe("populateScoreRows", () => {
    it("creates one score row for each player", () => {
      const rows = populateScoreRows(mockTmntFullData, mockGames);

      expect(rows).toHaveLength(mockTmntFullData.players.length);
    });

    it("copies player information", () => {
      const rows = populateScoreRows(mockTmntFullData, mockGames);

      expect(rows[0]).toMatchObject({
        id: playerId1,
        player_id: playerId1,
        first_name: "John",
        last_name: "Doe",
        average: 220,
        lanePos: "29-A",
      });
    });

    it("creates a row for each player with that player's info", () => {
      const rows = populateScoreRows(mockTmntFullData, mockGames);

      mockTmntFullData.players.forEach((player, i) => {
        expect(rows[i]).toMatchObject({
          id: player.id,
          player_id: player.id,
          first_name: player.first_name,
          last_name: player.last_name,
          average: player.average,
          lanePos: expectedLanePos(player),
        });
      });
    });

    /************
     * Lane-Pos *
     ************/

    describe("lanePos", () => {
      it.each([
        ["no lane", { lane: null }],
        ["no position", { position: null }],
        ["a blank position", { position: "" }],
        ["no lane or position", { lane: null, position: null }],
      ])("is blank when the player has %s", (_label, changes) => {
        const data = cloneDeep(mockTmntFullData);
        // Object.assign, because the player type may not allow null here
        Object.assign(data.players[0], changes);

        const rows = populateScoreRows(data, []);

        expect(getRow(rows, playerId1).lanePos).toBe("");
      });

      it("never shows 'null' or 'undefined'", () => {
        const data = cloneDeep(mockTmntFullData);
        Object.assign(data.players[0], { lane: null, position: undefined });

        const rows = populateScoreRows(data, []);

        expect(getRow(rows, playerId1).lanePos).not.toMatch(/null|undefined/);
      });
    });

    /*****************
     * Game columns  *
     *****************/

    it("creates a null game column for every game in the squad", () => {
      const rows = populateScoreRows(mockTmntFullData, []);

      for (let g = 1; g <= numGames; g++) {
        expect(rows[0]).toHaveProperty(toGameColName(g), null);
      }
      expect(rows[0]).not.toHaveProperty(toGameColName(numGames + 1));
    });

    it("creates no game columns when there are no squads", () => {
      const rows = populateScoreRows({ ...mockTmntFullData, squads: [] }, []);

      expect(rows).toHaveLength(mockTmntFullData.players.length);
      expect(Object.keys(rows[0]).some((k) => k.startsWith("game_"))).toBe(
        false,
      );
    });

    it("returns an empty array when there are no players", () => {
      expect(
        populateScoreRows({ ...mockTmntFullData, players: [] }, mockGames),
      ).toEqual([]);
    });

    it("loads existing game scores", () => {
      const rows = populateScoreRows(mockTmntFullData, mockGames);
      const row1 = getRow(rows, playerId1);
      const player1Games = mockGames.filter((g) => g.player_id === playerId1);

      expect(player1Games.length).toBeGreaterThan(0);
      player1Games.forEach((g) => {
        expect(row1[toGameColName(g.game_num)]).toBe(g.score);
      });
    });

    it("only loads scores belonging to each player", () => {
      const rows = populateScoreRows(mockTmntFullData, mockGames);
      const row2 = getRow(rows, playerId2);

      mockGames
        .filter((g) => g.player_id === playerId2)
        .forEach((g) => {
          expect(row2[toGameColName(g.game_num)]).toBe(g.score);
        });
    });

    it("calculates total score for each player", () => {
      const rows = populateScoreRows(mockTmntFullData, mockGames);

      rows.forEach((row) => {
        const expected = mockGames
          .filter((g) => g.player_id === row.player_id)
          .reduce((sum, g) => sum + g.score, 0);
        expect(row.total).toBe(expected);
      });
    });

    it("initializes totals when no games exist", () => {
      const rows = populateScoreRows(mockTmntFullData, []);

      expect(rows[0].total).toBe(0);
      expect(rows[0].plus_minus).toBe("0");
    });

    /**************
     * plus_minus *
     **************/

    describe("plus_minus", () => {
      // plus_minus is text: "+" above par, "-" below, "0" at par
      it.each([
        ["203 for one game", [203], "+3"],
        ["197 for one game", [197], "-3"],
        ["425 for two games", [225, 200], "+25"],
        ["390 for two games", [190, 200], "-10"],
        ["exactly par", [200, 200, 200], "0"],
      ])("calculates plus_minus: %s", (_label, scores, expected) => {
        const rows = populateScoreRows(
          mockTmntFullData,
          makeGames(playerId1, scores),
        );

        expect(getRow(rows, playerId1).plus_minus).toBe(expected);
      });

      it("calculates plus_minus vs PAR for each player from mock games", () => {
        const rows = populateScoreRows(mockTmntFullData, mockGames);

        rows.forEach((row) => {
          const gamesBowled = mockGames.filter(
            (g) => g.player_id === row.player_id,
          ).length;
          expect(row.plus_minus).toBe(
            formatPlusMinus((row.total ?? 0) - PAR * gamesBowled),
          );
        });
      });

      it("calculates plus_minus from only the games bowled", () => {
        // 2 of the squad's games bowled: 410 - 400 = +10
        const rows = populateScoreRows(
          mockTmntFullData,
          makeGames(playerId1, [210, 200]),
        );
        const row = getRow(rows, playerId1);

        expect(row.total).toBe(410);
        expect(row.plus_minus).toBe("+10");
        expect(row.game_3).toBeNull();
      });
    });

    /*******************
     * Duplicate games *
     *******************/

    describe("duplicate games", () => {
      let warnSpy: jest.SpyInstance;

      beforeEach(() => {
        warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
      });

      afterEach(() => {
        warnSpy.mockRestore();
      });

      // game 1 saved twice (210, then 250), plus game 2
      const duplicateGames = (): gameType[] => [
        { ...makeGame(playerId1, 1, 210), id: "gam_dup_first" },
        { ...makeGame(playerId1, 1, 250), id: "gam_dup_last" },
        makeGame(playerId1, 2, 190),
      ];

      it("shows the last duplicate's score in the cell", () => {
        const rows = populateScoreRows(mockTmntFullData, duplicateGames());

        expect(getRow(rows, playerId1).game_1).toBe(250);
      });

      it("counts a duplicate game once in the total", () => {
        const rows = populateScoreRows(mockTmntFullData, duplicateGames());

        // 250 + 190, not 210 + 250 + 190
        expect(getRow(rows, playerId1).total).toBe(440);
      });

      it("counts a duplicate game once for plus_minus", () => {
        const rows = populateScoreRows(mockTmntFullData, duplicateGames());

        // 2 distinct games: 440 - 400 = +40
        expect(getRow(rows, playerId1).plus_minus).toBe("+40");
      });

      it("keeps the total equal to the sum of the cells shown", () => {
        const rows = populateScoreRows(mockTmntFullData, duplicateGames());
        const row = getRow(rows, playerId1);

        let cellsTotal = 0;
        for (let g = 1; g <= numGames; g++) {
          const value = row[toGameColName(g)];
          if (typeof value === "number") cellsTotal += value;
        }

        expect(row.total).toBe(cellsTotal);
      });

      it("warns once, naming the game used", () => {
        populateScoreRows(mockTmntFullData, duplicateGames());

        expect(warnSpy).toHaveBeenCalledTimes(1);
        expect(warnSpy).toHaveBeenCalledWith(
          expect.stringContaining("gam_dup_last"),
        );
      });

      it("matches extractGameScores, which also keeps the last duplicate", () => {
        const games = duplicateGames();
        const rows = populateScoreRows(mockTmntFullData, games);

        getRow(rows, playerId1).game_1 = 275;

        expect(extractGameScores(rows, games, squadId1)).toEqual([
          { ...games[1], score: 275 },
        ]);
      });
    });

    /*******************
     * Out-of-range    *
     *******************/

    describe("out-of-range games", () => {
      let warnSpy: jest.SpyInstance;

      beforeEach(() => {
        warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
      });

      afterEach(() => {
        warnSpy.mockRestore();
      });

      it("does not warn when all games are in range", () => {
        populateScoreRows(mockTmntFullData, mockGames);

        expect(warnSpy).not.toHaveBeenCalled();
      });

      it("skips a game past the squad's game count and warns", () => {
        const inRange = makeGames(playerId1, Array(numGames).fill(200));
        const extra = makeGame(playerId1, numGames + 1, 220);

        const rows = populateScoreRows(mockTmntFullData, [...inRange, extra]);
        const row = getRow(rows, playerId1);

        expect(row).not.toHaveProperty(toGameColName(numGames + 1));
        expect(row.total).toBe(200 * numGames);
        expect(row.plus_minus).toBe("0");
        expect(warnSpy).toHaveBeenCalledTimes(1);
        expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining(extra.id));
      });

      it.each([0, -1, 1.5])("skips game_num %p and warns", (gameNum) => {
        const rows = populateScoreRows(mockTmntFullData, [
          makeGame(playerId1, 1, 210),
          makeGame(playerId1, gameNum, 250),
        ]);
        const row = getRow(rows, playerId1);

        expect(row).not.toHaveProperty(toGameColName(gameNum));
        expect(row.total).toBe(210);
        expect(row.plus_minus).toBe("+10");
        expect(warnSpy).toHaveBeenCalledTimes(1);
      });

      it("skips all games and warns for each when there are no squads", () => {
        const rows = populateScoreRows({ ...mockTmntFullData, squads: [] }, [
          makeGame(playerId1, 1, 210),
          makeGame(playerId1, 2, 190),
        ]);
        const row = getRow(rows, playerId1);

        expect(row.total).toBe(0);
        expect(row.plus_minus).toBe("0");
        expect(warnSpy).toHaveBeenCalledTimes(2);
      });
    });

    it("skips players with invalid ids", () => {
      mockIsValidBtDbId.mockImplementation(
        (id: unknown) => typeof id === "string" && id.startsWith("ply"),
      );

      const data = {
        ...mockTmntFullData,
        players: [
          ...mockTmntFullData.players,
          { ...mockTmntFullData.players[0], id: "bad_id" },
        ],
      };

      const rows = populateScoreRows(data, mockGames);

      expect(rows).toHaveLength(mockTmntFullData.players.length);
      expect(rows.some((r) => r.id === "bad_id")).toBe(false);
      expect(mockIsValidBtDbId).toHaveBeenCalledWith("bad_id", "ply");
    });

    it("does not mutate scoreEntryData", () => {
      populateScoreRows(mockTmntFullData, mockGames);

      expect(scoreEntryData).toEqual(defaultScoreEntryData);
    });

    it("returns independent row objects", () => {
      const rows = populateScoreRows(mockTmntFullData, []);

      rows[0].game_1 = 123;

      expect(rows[1].game_1).toBeNull();
    });
  });

  describe("round trip", () => {
    it("rows built from games extract back to the same games when re-created", () => {
      const rows = populateScoreRows(mockTmntFullData, mockGames);

      const result = extractGameScores(rows, [], squadId1);

      expect(result).toHaveLength(mockGames.length);
      mockGames.forEach((g) => {
        expect(result).toContainEqual(
          expect.objectContaining({
            player_id: g.player_id,
            game_num: g.game_num,
            score: g.score,
          }),
        );
      });
    });
  });
});