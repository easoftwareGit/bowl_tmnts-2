// test/lib/results/pots/potResults.test.ts
// tests for src/lib/results/pots/potResults.ts

import {
  buildPotResultsRows,
  noGameResults,
  potGameResults,
  potLastGameResults,
  type potResultsRowType,
} from "@/lib/results/pots/potResults";
import {
  tgrGameKey,
  tgrHdcpKey,
  type tmntGameResult,
} from "@/lib/types/resultsTypes";
import type { potEntryType, potType, tmntFullType } from "@/lib/types/types";
import { maxGames } from "@/lib/validation/constants";

/*************
 * Test data *
 *************/

const numGames = 3;

const hdcpDivId = "div_hdcp";
const scratchDivId = "div_scratch";

// valid pot ids: "pot_" and 32 hex characters
const hdcpPotId = "pot_00000000000000000000000000000001";
const scratchPotId = "pot_00000000000000000000000000000002";
const missingPotId = "pot_00000000000000000000000000000099";

const ply = { A: "ply_A", B: "ply_B", C: "ply_C", D: "ply_D" };

/** a result with a score (or null) and a handicap for each game */
const makeResult = (
  player_id: string,
  div_id: string,
  scores: (number | null)[],
  hdcp = 0,
): tmntGameResult => {
  const result: Record<string, unknown> = { player_id, div_id };
  scores.forEach((score, i) => {
    result[tgrGameKey(i + 1)] = score;
    result[tgrHdcpKey(i + 1)] = score == null ? null : score + hdcp;
  });
  return result as unknown as tmntGameResult;
};

const makeEntry = (pot_id: string, player_id: string): potEntryType =>
  ({ id: `pen_${pot_id}_${player_id}`, pot_id, player_id, fee: "20" }) as potEntryType;

// A and B are in both divisions; C only in handicap; D only in scratch.
// In the handicap division A, B and C have a handicap; in scratch, none.
const tmntResults: tmntGameResult[] = [
  makeResult(ply.A, hdcpDivId, [200, 210, 220], 20),
  makeResult(ply.B, hdcpDivId, [190, 230, 180], 30),
  makeResult(ply.C, hdcpDivId, [215, 205, 195], 10),
  makeResult(ply.A, scratchDivId, [200, 210, 220], 0),
  makeResult(ply.B, scratchDivId, [190, 230, 180], 0),
  makeResult(ply.D, scratchDivId, [250, 150, 240], 0),
];

/** only the fields the functions read */
const makeTmntFullData = (potEntries: potEntryType[]): tmntFullType =>
  ({
    pots: [
      { id: hdcpPotId, div_id: hdcpDivId, pot_type: "Game", sort_order: 1 },
      { id: scratchPotId, div_id: scratchDivId, pot_type: "Game", sort_order: 2 },
    ] as potType[],
    potEntries,
  }) as unknown as tmntFullType;

// A, B and C entered the handicap pot; A, B and D entered the scratch pot
const potEntries = [
  makeEntry(hdcpPotId, ply.A),
  makeEntry(hdcpPotId, ply.B),
  makeEntry(hdcpPotId, ply.C),
  makeEntry(scratchPotId, ply.A),
  makeEntry(scratchPotId, ply.B),
  makeEntry(scratchPotId, ply.D),
];

let tmntFullData: tmntFullType;
let potResultsRows: potResultsRowType[];

/** "player_id:scoreWithHdcp" for each row, to compare order and contents */
const summary = (rows: potResultsRowType[]) =>
  rows.map(({ player_id, scoreWithHdcp }) => `${player_id}:${scoreWithHdcp}`);

beforeEach(() => {
  tmntFullData = makeTmntFullData(potEntries);
  potResultsRows = buildPotResultsRows(tmntResults, numGames);
});

/************************
 * buildPotResultsRows  *
 ************************/

describe("buildPotResultsRows", () => {
  it("builds one row per result per game", () => {
    expect(potResultsRows).toHaveLength(tmntResults.length * numGames);
  });

  it("fills each row from the result", () => {
    const rows = buildPotResultsRows([tmntResults[0]], numGames);

    expect(rows).toEqual([
      { player_id: ply.A, div_id: hdcpDivId, gameNum: 1, score: 200, hdcp: 20, scoreWithHdcp: 220, prizeMoney: null },
      { player_id: ply.A, div_id: hdcpDivId, gameNum: 2, score: 210, hdcp: 20, scoreWithHdcp: 230, prizeMoney: null },
      { player_id: ply.A, div_id: hdcpDivId, gameNum: 3, score: 220, hdcp: 20, scoreWithHdcp: 240, prizeMoney: null },
    ]);
  });

  it("keeps a row for each division a player is in", () => {
    const aRows = potResultsRows.filter((row) => row.player_id === ply.A && row.gameNum === 1);

    expect(aRows.map(({ div_id, scoreWithHdcp }) => `${div_id}:${scoreWithHdcp}`)).toEqual([
      `${hdcpDivId}:220`,
      `${scratchDivId}:200`,
    ]);
  });

  it("sets hdcp to null when a score is missing", () => {
    const rows = buildPotResultsRows(
      [makeResult(ply.A, hdcpDivId, [200, null, 220], 20)],
      numGames,
    );

    expect(rows[1]).toMatchObject({ gameNum: 2, score: null, hdcp: null, scoreWithHdcp: null });
  });

  it("returns no rows with no results or no games", () => {
    expect(buildPotResultsRows([], numGames)).toEqual([]);
    expect(buildPotResultsRows(tmntResults, 0)).toEqual([]);
  });
});

/*******************
 * potGameResults  *
 *******************/

describe("potGameResults", () => {
  describe("division", () => {
    // A and B are in both divisions, so without the division filter they
    // would each appear twice in every game
    it("returns only the rows for the pot's division", () => {
      const results = potGameResults(hdcpPotId, tmntFullData, potResultsRows, numGames);

      results.forEach(({ rows }) => {
        expect(rows).toHaveLength(3);
        rows.forEach((row) => expect(row.div_id).toBe(hdcpDivId));
      });
    });

    it("returns one row per player per game", () => {
      const results = potGameResults(hdcpPotId, tmntFullData, potResultsRows, numGames);

      results.forEach(({ rows }) => {
        const ids = rows.map(({ player_id }) => player_id);
        expect(new Set(ids).size).toBe(ids.length);
      });
    });

    it("uses the handicap of the pot's division", () => {
      const [game1] = potGameResults(hdcpPotId, tmntFullData, potResultsRows, numGames);

      expect(game1.rows.find(({ player_id }) => player_id === ply.A)?.scoreWithHdcp).toBe(220);
    });

    it("uses the scratch division's rows for a scratch pot", () => {
      const [game1] = potGameResults(scratchPotId, tmntFullData, potResultsRows, numGames);

      expect(summary(game1.rows)).toEqual([`${ply.D}:250`, `${ply.A}:200`, `${ply.B}:190`]);
    });
  });

  describe("players", () => {
    it("returns only the players entered in the pot", () => {
      // C is in the handicap division but not in the scratch pot
      const results = potGameResults(scratchPotId, tmntFullData, potResultsRows, numGames);

      results.forEach(({ rows }) => {
        expect(rows.map(({ player_id }) => player_id)).not.toContain(ply.C);
      });
    });

    it("leaves out a player in the division who did not enter the pot", () => {
      tmntFullData = makeTmntFullData(
        potEntries.filter((entry) => !(entry.pot_id === hdcpPotId && entry.player_id === ply.C)),
      );

      const results = potGameResults(hdcpPotId, tmntFullData, potResultsRows, numGames);

      results.forEach(({ rows }) => {
        expect(rows.map(({ player_id }) => player_id).sort()).toEqual([ply.A, ply.B]);
      });
    });
  });

  describe("games", () => {
    it("returns one entry per game, in game order", () => {
      const results = potGameResults(hdcpPotId, tmntFullData, potResultsRows, numGames);

      expect(results.map(({ gameNum }) => gameNum)).toEqual([1, 2, 3]);
    });

    it("sorts each game by score with handicap, high to low", () => {
      // handicap, game 1: A 220, B 220, C 225; game 2: A 230, B 260, C 215
      const results = potGameResults(hdcpPotId, tmntFullData, potResultsRows, numGames);

      expect(summary(results[0].rows)[0]).toBe(`${ply.C}:225`);
      expect(summary(results[1].rows)).toEqual([`${ply.B}:260`, `${ply.A}:230`, `${ply.C}:215`]);
    });

    it("puts a missing score last", () => {
      const rows = buildPotResultsRows(
        [
          makeResult(ply.A, hdcpDivId, [null, 210, 220], 20),
          makeResult(ply.B, hdcpDivId, [190, 230, 180], 30),
          makeResult(ply.C, hdcpDivId, [215, 205, 195], 10),
        ],
        numGames,
      );

      const [game1] = potGameResults(hdcpPotId, tmntFullData, rows, numGames);

      expect(game1.rows[2]).toMatchObject({ player_id: ply.A, scoreWithHdcp: null });
    });
  });

  describe("returns noGameResults", () => {
    it.each([
      ["an invalid pot id", "not_a_pot_id"],
      ["an empty pot id", ""],
    ])("for %s", (_, potId) => {
      expect(potGameResults(potId, tmntFullData, potResultsRows, numGames)).toBe(noGameResults);
    });

    it("for a valid pot id that is not in the tournament", () => {
      expect(potGameResults(missingPotId, tmntFullData, potResultsRows, numGames)).toBe(
        noGameResults,
      );
    });

    it("with no tournament data", () => {
      expect(
        potGameResults(hdcpPotId, null as unknown as tmntFullType, potResultsRows, numGames),
      ).toBe(noGameResults);
    });

    it.each([
      ["no rows", []],
      ["rows that are not an array", null as unknown as potResultsRowType[]],
    ])("with %s", (_, rows) => {
      expect(potGameResults(hdcpPotId, tmntFullData, rows, numGames)).toBe(noGameResults);
    });

    it.each([0, -1, 1.5, maxGames + 1])("with %p games", (games) => {
      expect(potGameResults(hdcpPotId, tmntFullData, potResultsRows, games)).toBe(noGameResults);
    });

    it("when nobody entered the pot", () => {
      tmntFullData = makeTmntFullData(potEntries.filter(({ pot_id }) => pot_id !== hdcpPotId));

      expect(potGameResults(hdcpPotId, tmntFullData, potResultsRows, numGames)).toBe(
        noGameResults,
      );
    });
  });

  it("does not change the rows passed in", () => {
    const copy = [...potResultsRows];

    potGameResults(hdcpPotId, tmntFullData, potResultsRows, numGames);

    expect(potResultsRows).toEqual(copy);
  });
});

/***********************
 * potLastGameResults  *
 ***********************/

describe("potLastGameResults", () => {
  describe("division", () => {
    it("returns only the rows for the pot's division", () => {
      const rows = potLastGameResults(hdcpPotId, tmntFullData, potResultsRows, numGames);

      expect(rows).toHaveLength(3);
      rows.forEach((row) => expect(row.div_id).toBe(hdcpDivId));
    });

    it("returns one row per player", () => {
      const rows = potLastGameResults(hdcpPotId, tmntFullData, potResultsRows, numGames);
      const ids = rows.map(({ player_id }) => player_id);

      expect(new Set(ids).size).toBe(ids.length);
    });

    it("uses the handicap of the pot's division", () => {
      // handicap, game 3: A 240, B 210, C 205
      const rows = potLastGameResults(hdcpPotId, tmntFullData, potResultsRows, numGames);

      expect(summary(rows)).toEqual([`${ply.A}:240`, `${ply.B}:210`, `${ply.C}:205`]);
    });

    it("uses the scratch division's rows for a scratch pot", () => {
      // scratch, game 3: A 220, B 180, D 240
      const rows = potLastGameResults(scratchPotId, tmntFullData, potResultsRows, numGames);

      expect(summary(rows)).toEqual([`${ply.D}:240`, `${ply.A}:220`, `${ply.B}:180`]);
    });
  });

  it("returns only the last game", () => {
    const rows = potLastGameResults(hdcpPotId, tmntFullData, potResultsRows, numGames);

    rows.forEach((row) => expect(row.gameNum).toBe(numGames));
  });

  it("returns only the players entered in the pot", () => {
    const rows = potLastGameResults(scratchPotId, tmntFullData, potResultsRows, numGames);

    expect(rows.map(({ player_id }) => player_id)).not.toContain(ply.C);
  });

  describe("returns []", () => {
    it.each([
      ["an invalid pot id", "not_a_pot_id"],
      ["an empty pot id", ""],
      ["a valid pot id that is not in the tournament", missingPotId],
    ])("for %s", (_, potId) => {
      expect(potLastGameResults(potId, tmntFullData, potResultsRows, numGames)).toEqual([]);
    });

    it("with no tournament data", () => {
      expect(
        potLastGameResults(hdcpPotId, null as unknown as tmntFullType, potResultsRows, numGames),
      ).toEqual([]);
    });

    it("with no rows", () => {
      expect(potLastGameResults(hdcpPotId, tmntFullData, [], numGames)).toEqual([]);
    });

    it.each([0, -1, 1.5, maxGames + 1])("with %p games", (games) => {
      expect(potLastGameResults(hdcpPotId, tmntFullData, potResultsRows, games)).toEqual([]);
    });

    it("when nobody entered the pot", () => {
      tmntFullData = makeTmntFullData(potEntries.filter(({ pot_id }) => pot_id !== hdcpPotId));

      expect(potLastGameResults(hdcpPotId, tmntFullData, potResultsRows, numGames)).toEqual([]);
    });
  });
});
