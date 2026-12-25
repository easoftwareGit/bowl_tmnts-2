// test/app/(private)/dataEntry/playersForm/playerFormExtractData.test.tsx
// tests for src/app/(private)/dataEntry/playersForm/extractData.tsx
//
// All test data comes from mockTmntFullData. The Syncfusion grid rows are
// built from it by buildPlayerRows() below, so the rows and the expected
// entries always come from the same source.

import type {
  gridTmntEntryDataType,
  tmntFullType,
  tmntMoneyType,
} from "@/lib/types/types";
import type { playerEntryRow } from "@/app/(private)/dataEntry/playersForm/populatePlayerRows";
import {
  brktId1,
  brktId2,
  brktId3,
  brktId4,
  divId1,
  divId2,
  elimId1,
  elimId2,
  elimId3,
  elimId4,
  mockByePlayer,
  mockTmntFullData,
  playerId1,
  playerId2,
  playerId3,
  playerId4,
  playerId5,
  playerId6,
  playerId7,
  playerId8,
  playerId9,
  playerId10,
  potId1,
  potId2,
  potId3,
  potId4,
  potId5,
  squadId1,
  timeStampNumber,
} from "../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

// The factory must not reference outer variables (jest.mock is hoisted).
// A constant default is used while modules load; each test gets a
// counter-based implementation in beforeEach so generated ids are unique.
jest.mock("@/lib/uuid", () => ({
  btDbUuid: jest.fn(
    (prefix: string) => `${prefix}_00000000000000000000000000000000`,
  ),
}));

import { btDbUuid } from "@/lib/uuid";
import {
  extractDataFromRows,
  extractFullBrktsData,
} from "@/app/(private)/dataEntry/playersForm/extractData";
import {
  BracketList,
  defaultSquadGameNums,
} from "@/components/brackets/bracketListClass";
import {
  brktsColNameEnd,
  divEntryHdcpColName,
  entryFeeColName,
  entryNumBrktsColName,
  feeColNameEnd,
  timeStampColName,
} from "@/app/(private)/dataEntry/playersForm/sfCreatePlayerColumns";
import { defaultBrktPlayers } from "@/lib/db/initVals";
import { minSortOrder } from "@/lib/validation/constants";
import { MoneyCategory, MoneyFlow } from "@prisma/client";
import { cloneDeep } from "lodash";

const mockBtDbUuid = btDbUuid as unknown as jest.Mock;

// ---------------------------------------------------------------------------
// build grid data from mockTmntFullData
// ---------------------------------------------------------------------------

/**
 * The mock data, with the Series pot's moneys corrected. In mockTmntFullData
 * the pot has no entry fees money row, and its money out rows are in the wrong
 * division, so they do not match the pot and its entries.
 */
const withSeriesPotMoneys = (): typeof mockTmntFullData => {
  const data = cloneDeep(mockTmntFullData);
  const isPotIn = (m: tmntMoneyType, potId: string) =>
    m.pot_id === potId && m.flow === MoneyFlow.IN;
  data.moneys = data.moneys
    .filter((m) => !isPotIn(m, potId5))
    .map((m) => (m.pot_id === potId5 ? { ...m, div_id: divId1 } : m))
    // the pots' entry fees are in pot order, so pot 5 goes after pot 4
    .flatMap((m) =>
      isPotIn(m, potId4)
        ? [m, {
            ...m,
            id: "mon_99999999999999999999999999999999",
            div_id: divId1,
            pot_id: potId5,
            amount: 30, // 6 entries x 5
          }]
        : [m],
    );
  return data;
};

const full = withSeriesPotMoneys();

// the tournament passed to extractDataFromRows, with no saved moneys.
// use withMoneys() for a tournament that has saved moneys.
// cloned so no test can change the shared mock.
const tmnt: tmntFullType = cloneDeep({
  ...full,
  moneys: [],
}) as unknown as tmntFullType;

type DivType = (typeof full.divs)[number];

// same handicap rule the grid uses: (hdcp_from - average) * hdcp_per, never negative
const calcHdcp = (div: DivType, average: number): number => {
  const hdcp = (Number(div.hdcp_from) - average) * Number(div.hdcp_per);
  if (hdcp <= 0) return 0;
  return div.int_hdcp ? Math.floor(hdcp) : hdcp;
};

// same column name populatePlayerRows uses for the number of brackets
const brktNumCol = (brktId: string) => entryNumBrktsColName(brktId);
const brkt1NumColName = brktNumCol(brktId1);
const brkt2NumColName = brktNumCol(brktId2);

// a grid cell is a number when entered, "" when not
const feeCell = (fee: string | undefined): number | "" =>
  fee === undefined ? "" : Number(fee);

// one grid row per player, with the same columns populatePlayerRows creates.
// player_id is required: BracketList.calcTotalBrkts() builds the brackets
// from row.player_id, so without it no brackets are created.
const buildPlayerRows = (data: typeof full): playerEntryRow[] =>
  data.players.map((player) => {
    const row: Record<string, unknown> = {
      id: player.id,
      player_id: player.id,
      first_name: player.first_name,
      last_name: player.last_name,
      average: player.average,
      lane: player.lane,
      position: player.position,
      lanePos: `${player.lane}-${player.position}`,
      feeTotal: 0, // set below, after all fee columns are filled in
    };

    data.divs.forEach((div) => {
      const entry = data.divEntries.find(
        (e) => e.player_id === player.id && e.div_id === div.id,
      );
      row[entryFeeColName(div.id)] = feeCell(entry?.fee);
      row[divEntryHdcpColName(div.id)] = calcHdcp(div, player.average);
    });

    data.pots.forEach((pot) => {
      const entry = data.potEntries.find(
        (e) => e.player_id === player.id && e.pot_id === pot.id,
      );
      row[entryFeeColName(pot.id)] = feeCell(entry?.fee);
    });

    data.brkts.forEach((brkt) => {
      const entry = data.brktEntries.find(
        (e) => e.player_id === player.id && e.brkt_id === brkt.id,
      );
      row[brktNumCol(brkt.id)] = entry ? entry.num_brackets : "";
      // the grid shows number of brackets x bracket fee
      row[entryFeeColName(brkt.id)] = feeCell(entry?.fee);
      row[timeStampColName(brkt.id)] = entry ? entry.time_stamp : "";
    });

    data.elims.forEach((elim) => {
      const entry = data.elimEntries.find(
        (e) => e.player_id === player.id && e.elim_id === elim.id,
      );
      row[entryFeeColName(elim.id)] = feeCell(entry?.fee);
    });

    // total of every fee column, same as populatePlayerRows
    // (toNum is not defined yet when mockPlayerRows is built, so convert inline)
    row.feeTotal = Object.keys(row)
      .filter((key) => key.endsWith(feeColNameEnd))
      .reduce((total: number, key) => {
        const n = Number(row[key]);
        return total + (Number.isFinite(n) ? n : 0);
      }, 0);

    return row as unknown as playerEntryRow;
  });

const mockPlayerRows = buildPlayerRows(full);

// row indexes (same order as mockTmntFullData.players)
// mockTmntFullData has 2 divs, and in each div 2 pots, 2 bracket sets and 2 elims,
// plus a Series pot (pot 5) in div 1
//   div 1 (scratch):  pot 1, pot 2, pot 5, brkt 1 (games 1-3), brkt 2 (games 4-6), elim 1, elim 2
//   div 2 (handicap): pot 3, pot 4, brkt 3 (games 1-3), brkt 4 (games 4-6), elim 3, elim 4
const P1 = 0;  // both divs, all 5 pots, all 4 elims,
               //   10 brackets in brkt 1 & 2 (9 brackets -> 1 refund), 8 in brkt 3 & 4
const P2 = 1;  // both divs, all 5 pots, all 4 elims, 8 brackets in each brkt
const P7 = 6;  // both divs, no pots, all 4 elims, 8 brackets in each brkt
const P9 = 8;  // div 1 (scratch) only
const P10 = 9; // div 2 (hdcp) only, fee 85

const gameNums4To6 = [4, 5, 6];

// bracket lists by bracket id, same as allBrktsList in the edit players page
type AllBrktsList = Record<string, BracketList>;

// one bracket list per bracket set, built from the given rows -
// use whenever a test edits the rows, so the bracket list totals match them
const buildAllBrktsList = (rows: playerEntryRow[]): AllBrktsList =>
  Object.fromEntries(
    [
      { brktId: brktId1, gameNums: defaultSquadGameNums },
      { brktId: brktId2, gameNums: gameNums4To6 },
      { brktId: brktId3, gameNums: defaultSquadGameNums },
      { brktId: brktId4, gameNums: gameNums4To6 },
    ].map(({ brktId, gameNums }) => {
      const list = new BracketList(brktId, 2, 3, gameNums, mockByePlayer);
      list.calcTotalBrkts(rows);
      return [brktId, list];
    }),
  );

const mockAllBrktsList = buildAllBrktsList(mockPlayerRows);
const mockBracketList1 = mockAllBrktsList[brktId1];
const mockBracketList2 = mockAllBrktsList[brktId2];
const mockBracketList3 = mockAllBrktsList[brktId3];
const mockBracketList4 = mockAllBrktsList[brktId4];

// ---------------------------------------------------------------------------
// shared helpers
// ---------------------------------------------------------------------------

const evt = tmnt.events[0];
// lineage is charged once per player; other and expenses on every division entry
const lineage = Number(evt.lineage);   // 21
const other = Number(evt.other);       // 2
const expenses = Number(evt.expenses); // 5
const divCharges = other + expenses;   // 7 - charged on every paid division entry

const emptyResult: gridTmntEntryDataType = {
  players: [],
  divEntries: [],
  potEntries: [],
  brktEntries: [],
  elimEntries: [],
  moneys: [],
};

const toNum = (value: unknown): number => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

const sumCol = (rows: playerEntryRow[], colName: string): number =>
  rows.reduce((total, row) => total + toNum(row[colName]), 0);

const sumAmounts = (rows: tmntMoneyType[]): number =>
  rows.reduce((total, row) => total + (row.amount ?? 0), 0);

const sumFees = (entries: { fee: string }[]): number =>
  entries.reduce((total, entry) => total + Number(entry.fee), 0);

const rowCopy = (index: number): playerEntryRow =>
  cloneDeep(mockPlayerRows[index]);

// a row for player 1 with every entry column blank
const noEntriesRow = (): playerEntryRow => {
  const row = rowCopy(P1);
  Object.keys(row).forEach((key) => {
    if (key.endsWith(feeColNameEnd) || key.endsWith(brktsColNameEnd)) {
      row[key] = "";
    }
  });
  return row;
};

// blanks the entry columns for the given pot, bracket or eliminator ids
const blankEntryCols = (row: playerEntryRow, ids: string[]): playerEntryRow => {
  ids.forEach((id) => {
    row[entryFeeColName(id)] = "";
    if (id.startsWith("brk")) row[brktNumCol(id)] = "";
  });
  return row;
};

const withTmnt = (
  mutate: (data: tmntFullType) => void,
): tmntFullType => {
  const data = cloneDeep(tmnt);
  mutate(data);
  return data;
};

// the tournament with saved moneys
const withMoneys = (
  moneys: tmntMoneyType[],
  data: tmntFullType = tmnt,
): tmntFullType => ({ ...data, moneys });

// $0 division fee rule:
// a $0 division fee is an entry only when the tournament has exactly one
// event and that event's entry fee is $0 (league night). Otherwise $0 is blank.
type EntryFee = tmntFullType["events"][number]["entry_fee"];

// one event with an entry fee -> $0 is blank
const paidTmnt = withTmnt((d) => {
  d.events = [{ ...d.events[0], entry_fee: "85" as EntryFee }];
});

// one event with a $0 entry fee -> $0 is an entry
const leagueNightTmnt = withTmnt((d) => {
  d.events = [{ ...d.events[0], entry_fee: "0" as EntryFee }];
});

// two events with $0 entry fees -> $0 is blank
const twoEventTmnt = withTmnt((d) => {
  d.events = [
    { ...d.events[0], entry_fee: "0" as EntryFee },
    { ...d.events[0], id: "evt_00000000000000000000000000000099", entry_fee: "0" as EntryFee },
  ];
});

const brktFee = (brktId: string): number =>
  Number(tmnt.brkts.find((brkt) => brkt.id === brktId)?.fee);

// money rows are matched on category, flow, division and source ids;
type MoneyMatch = {
  category: MoneyCategory;
  flow: MoneyFlow;
  divId?: string;
  potId?: string;
  brktId?: string;
  elimId?: string;
};

const findMoneys = (
  result: gridTmntEntryDataType,
  match: MoneyMatch,
): tmntMoneyType[] =>
  result.moneys.filter(
    (m) =>
      m.category === match.category &&
      m.flow === match.flow &&
      (match.divId === undefined || m.div_id === match.divId) &&
      m.pot_id === (match.potId ?? null) &&
      m.brkt_id === (match.brktId ?? null) &&
      m.elim_id === (match.elimId ?? null),
  );

// returns the single matching money row (fails the test if not exactly one)
const getMoney = (
  result: gridTmntEntryDataType,
  match: MoneyMatch,
): tmntMoneyType => {
  const rows = findMoneys(result, match);
  expect(rows).toHaveLength(1);
  return rows[0];
};

const isEventLevel = (m: tmntMoneyType) =>
  m.pot_id === null && m.brkt_id === null && m.elim_id === null;

// the single lineage row (first division)
const getLineage = (result: gridTmntEntryDataType): number =>
  getMoney(result, { category: MoneyCategory.LINEAGE, flow: MoneyFlow.OUT }).amount ?? 0;

// a division's other, expenses or prize fund money out
const getDivMoney = (
  result: gridTmntEntryDataType,
  category: MoneyCategory,
  divId: string,
): number =>
  getMoney(result, { category, flow: MoneyFlow.OUT, divId }).amount ?? 0;

// other, expenses and prize fund for one division, for toEqual checks
const getDivMoneyOut = (result: gridTmntEntryDataType, divId: string) => ({
  other: getDivMoney(result, MoneyCategory.OTHER, divId),
  expenses: getDivMoney(result, MoneyCategory.EXPENSES, divId),
  prizeFund: getDivMoney(result, MoneyCategory.PRIZEFUND, divId),
});

beforeEach(() => {
  let counter = 0;
  mockBtDbUuid.mockImplementation((prefix: string) => {
    counter++;
    return `${prefix}_${counter.toString().padStart(32, "0")}`;
  });
});

// ---------------------------------------------------------------------------
// extractDataFromRows
// ---------------------------------------------------------------------------

describe("extractDataFromRows()", () => {

  describe("validation", () => {

    it.each<[string, playerEntryRow[], tmntFullType, AllBrktsList]>([
      ["rows is empty", [], tmnt, {}],
      ["rows is null", null as unknown as playerEntryRow[], tmnt, {}],
      ["tmntFullData is an empty object", mockPlayerRows, {} as tmntFullType, {}],
      ["tmntFullData is null", mockPlayerRows, null as unknown as tmntFullType, {}],
      ["allBrktsList is null", mockPlayerRows, tmnt, null as unknown as AllBrktsList],
      ["allBrktsList is undefined", mockPlayerRows, tmnt, undefined as unknown as AllBrktsList],
      ["allBrktsList is an empty array", mockPlayerRows, tmnt, [] as unknown as AllBrktsList],
      [
        "allBrktsList is an array of bracket lists",
        mockPlayerRows,
        tmnt,
        [mockBracketList1] as unknown as AllBrktsList,
      ],
      ["there are 0 events", mockPlayerRows, withTmnt((d) => { d.events = []; }), {}],
      ["there are 0 squads", mockPlayerRows, withTmnt((d) => { d.squads = []; }), {}],
      ["there are 0 divisions", mockPlayerRows, withTmnt((d) => { d.divs = []; }), {}],
      [
        "pots is missing",
        mockPlayerRows,
        withTmnt((d) => { d.pots = undefined as unknown as typeof d.pots; }),
        {},
      ],
      [
        "brkts is missing",
        mockPlayerRows,
        withTmnt((d) => { d.brkts = undefined as unknown as typeof d.brkts; }),
        {},
      ],
      [
        "elims is missing",
        mockPlayerRows,
        withTmnt((d) => { d.elims = undefined as unknown as typeof d.elims; }),
        {},
      ],
      ["event id is invalid", mockPlayerRows, withTmnt((d) => { d.events[0].id = "bad_event_id"; }), {}],
      ["squad id is invalid", mockPlayerRows, withTmnt((d) => { d.squads[0].id = "bad_squad_id"; }), {}],
      ["division id is invalid", mockPlayerRows, withTmnt((d) => { d.divs[0].id = "bad_div_id"; }), {}],
    ])("returns an empty result when %s", (_label, rows, data, allBrktsList) => {
      expect(extractDataFromRows(rows, data, allBrktsList)).toEqual(emptyResult);
    });

    it.each<[string, (d: tmntFullType) => void]>([
      ["1 division", (d) => { d.divs = [d.divs[0]]; }],
      ["0 pots", (d) => { d.pots = []; }],
      ["1 pot", (d) => { d.pots = [d.pots[0]]; }],
      ["0 brackets", (d) => { d.brkts = []; }],
      ["1 bracket", (d) => { d.brkts = [d.brkts[0]]; }],
      ["0 eliminators", (d) => { d.elims = []; }],
      ["1 eliminator", (d) => { d.elims = [d.elims[0]]; }],
      ["2 divisions, 2 pots, 2 brackets and 2 eliminators", () => {}],
    ])("passes validation with %s", (_label, mutate) => {
      const result = extractDataFromRows(
        mockPlayerRows,
        withTmnt(mutate),
        mockAllBrktsList,
      );

      expect(result.players).toHaveLength(mockPlayerRows.length);
    });

    it("passes validation with an empty allBrktsList record", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, {});
      expect(result.players).toHaveLength(mockPlayerRows.length);
    });

    it("does not mutate the input rows, tournament data or bracket lists", () => {
      const rows = cloneDeep(mockPlayerRows);
      const data = cloneDeep(tmnt);
      const allBrktsList = cloneDeep(mockAllBrktsList);

      extractDataFromRows(rows, data, allBrktsList);

      expect(rows).toEqual(mockPlayerRows);
      expect(data).toEqual(tmnt);
      expect(allBrktsList).toEqual(mockAllBrktsList);
    });
  });

  describe("players", () => {

    it("creates one player per row, in row order", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, {});

      expect(result.players.map((p) => p.id)).toEqual(
        full.players.map((p) => p.id),
      );
    });

    it("copies player fields correctly", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, {});
      const player = result.players.find((p) => p.id === playerId1);

      expect(player).toMatchObject({
        id: playerId1,
        squad_id: squadId1,
        first_name: "John",
        last_name: "Doe",
        average: 220,
        lane: 29,
        position: "A",
      });
    });

    it("copies every player in the mock", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, {});

      full.players.forEach((mockPlayer, index) => {
        expect(result.players[index]).toMatchObject({
          id: mockPlayer.id,
          squad_id: mockPlayer.squad_id,
          first_name: mockPlayer.first_name,
          last_name: mockPlayer.last_name,
          average: mockPlayer.average,
          lane: mockPlayer.lane,
          position: mockPlayer.position,
        });
      });
    });

    it("assigns every player to the first squad", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, {});
      expect(result.players.every((p) => p.squad_id === squadId1)).toBe(true);
    });

    it("creates a player even when the row has no entries", () => {
      const result = extractDataFromRows([noEntriesRow()], tmnt, {});
      expect(result.players).toHaveLength(1);
      expect(result.players[0].id).toBe(playerId1);
    });
  });

  describe("division entries", () => {

    const div1FeeCol = entryFeeColName(divId1);
    const div2FeeCol = entryFeeColName(divId2);

    it("creates no division entry when player has no division fees", () => {
      const result = extractDataFromRows([noEntriesRow()], tmnt, {});
      expect(result.divEntries).toHaveLength(0);
    });

    it("creates one division entry when player enters only the first division", () => {
      const result = extractDataFromRows([rowCopy(P9)], tmnt, {});

      expect(result.divEntries).toHaveLength(1);
      expect(result.divEntries[0]).toMatchObject({
        player_id: playerId9,
        div_id: divId1,
        squad_id: squadId1,
        fee: "85",
        hdcp: 0,
      });
      expect(result.divEntries[0].id).toMatch(/^den_/);
    });

    it("creates one division entry when player enters only the second division", () => {
      const row = rowCopy(P10);
      const result = extractDataFromRows([row], tmnt, {});

      expect(result.divEntries).toHaveLength(1);
      expect(result.divEntries[0]).toMatchObject({
        player_id: playerId10,
        div_id: divId2,
        fee: "85",
        hdcp: row[divEntryHdcpColName(divId2)],
      });
    });

    it("creates two division entries when both division fees are entered", () => {
      const result = extractDataFromRows([rowCopy(P1)], tmnt, {});

      expect(result.divEntries).toHaveLength(2);
      expect(result.divEntries.every((d) => d.player_id === playerId1)).toBe(true);
      expect(result.divEntries.map((d) => [d.div_id, d.fee])).toEqual(
        expect.arrayContaining([
          [divId1, "85"],
          [divId2, "64"],
        ]),
      );
    });

    it("stores the handicap value for the handicap division", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, {});
      const hdcpEntry = result.divEntries.find(
        (d) => d.player_id === playerId3 && d.div_id === divId2,
      );

      // (230 - 200) * 0.9 = 27
      expect(hdcpEntry?.hdcp).toBe(27);
    });

    it("stores 0 handicap for the scratch division", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, {});

      result.divEntries
        .filter((d) => d.div_id === divId1)
        .forEach((d) => expect(d.hdcp).toBe(0));
    });

    it("gives every division entry a unique id", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, {});
      const ids = result.divEntries.map((d) => d.id);

      expect(new Set(ids).size).toBe(ids.length);
    });

    it("ignores fee columns for divisions not in the tournament", () => {
      const tmntFullData = withTmnt((d) => { d.divs = [d.divs[0]]; });

      const result = extractDataFromRows([rowCopy(P1)], tmntFullData, {});

      expect(result.divEntries).toHaveLength(1);
      expect(result.divEntries[0].div_id).toBe(divId1);
    });

    // ---- division money out ----
    // lineage: once per player, from the highest division fee, one row (division 1)
    // other and expenses: every paid division entry, to that division
    // prize fund: what is left of each division fee, to that division

    it("leaves lineage, other, expenses and prize fund at 0 when no division fees exist", () => {
      const result = extractDataFromRows([noEntriesRow()], tmnt, {});

      expect(getLineage(result)).toBe(0);
      [divId1, divId2].forEach((divId) => {
        expect(getDivMoneyOut(result, divId)).toEqual({ other: 0, expenses: 0, prizeFund: 0 });
      });
    });

    it("allocates one division fee to lineage, other, expenses and prize fund", () => {
      const result = extractDataFromRows([rowCopy(P9)], tmnt, {});

      // 85 - lineage 21 - other 2 - expenses 5 = 57 (events[0].prize_fund)
      expect(getLineage(result)).toBe(lineage);
      expect(getDivMoneyOut(result, divId1)).toEqual({ other, expenses, prizeFund: 57 });
      expect(getDivMoney(result, MoneyCategory.PRIZEFUND, divId1)).toBe(Number(evt.prize_fund));
      // nothing in division 2
      expect(getDivMoneyOut(result, divId2)).toEqual({ other: 0, expenses: 0, prizeFund: 0 });
    });

    it("charges lineage once, and other and expenses in each division, when player enters two divisions", () => {
      const result = extractDataFromRows([rowCopy(P1)], tmnt, {});

      expect(getLineage(result)).toBe(lineage);
      // scratch: 85 - 21 - 2 - 5 = 57 (pays lineage - the higher fee)
      expect(getDivMoneyOut(result, divId1)).toEqual({ other, expenses, prizeFund: 57 });
      // handicap: 64 - 2 - 5 = 57 (no lineage - the lower fee is entry fee - lineage)
      expect(getDivMoneyOut(result, divId2)).toEqual({ other, expenses, prizeFund: 57 });
    });

    it("takes lineage from the higher fee when the second division costs more", () => {
      const row = rowCopy(P1);
      row[div1FeeCol] = 40;
      row[div2FeeCol] = 85;

      const result = extractDataFromRows([row], tmnt, {});

      expect(getLineage(result)).toBe(lineage);
      // scratch: 40 - 2 - 5 = 33 (no lineage)
      expect(getDivMoney(result, MoneyCategory.PRIZEFUND, divId1)).toBe(40 - divCharges);
      // handicap: 85 - 21 - 2 - 5 = 57 (pays lineage)
      expect(getDivMoney(result, MoneyCategory.PRIZEFUND, divId2)).toBe(85 - lineage - divCharges);
    });

    it("takes lineage from the first division when the fees tie", () => {
      const row = rowCopy(P1);
      row[div1FeeCol] = 85;
      row[div2FeeCol] = 85;

      const result = extractDataFromRows([row], tmnt, {});

      expect(getLineage(result)).toBe(lineage);
      expect(getDivMoney(result, MoneyCategory.PRIZEFUND, divId1)).toBe(85 - lineage - divCharges);
      expect(getDivMoney(result, MoneyCategory.PRIZEFUND, divId2)).toBe(85 - divCharges);
    });

    it("charges only the paid division when the other is $0 and $0 is not allowed", () => {
      const row = rowCopy(P1);
      row[div1FeeCol] = 0;
      row[div2FeeCol] = 85;

      const result = extractDataFromRows([row], tmnt, {});

      // division 1 ($0) is not entered; division 2 pays lineage, other and expenses
      expect(getLineage(result)).toBe(lineage);
      expect(getDivMoneyOut(result, divId1)).toEqual({ other: 0, expenses: 0, prizeFund: 0 });
      expect(getDivMoneyOut(result, divId2)).toEqual({ other, expenses, prizeFund: 85 - lineage - divCharges });
    });

    it("puts lineage in the first division, even when paid from the second division", () => {
      // player 10 only entered division 2 (handicap) at 85
      const result = extractDataFromRows([rowCopy(P10)], tmnt, {});
      const lineageRow = getMoney(result, { category: MoneyCategory.LINEAGE, flow: MoneyFlow.OUT });

      expect(lineageRow.div_id).toBe(divId1);
      expect(lineageRow.amount).toBe(lineage);
      expect(getDivMoneyOut(result, divId2)).toEqual({ other, expenses, prizeFund: 57 });
    });

    it("treats a negative division fee as not entered", () => {
      const row = rowCopy(P9);
      row[div1FeeCol] = -5;

      const result = extractDataFromRows([row], leagueNightTmnt, {});

      expect(result.divEntries).toHaveLength(0);
    });

    it("accumulates division money out across all players", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, {});

      // lineage: 10 players x 21 = 210
      expect(getLineage(result)).toBe(full.players.length * lineage);

      // scratch:  9 entries (players 1-8 and 9) x 85 = 765
      //   other 9 x 2 = 18, expenses 9 x 5 = 45
      //   prize fund 765 - 9 x 21 (all 9 pay lineage here) - 18 - 45 = 513
      expect(getDivMoneyOut(result, divId1)).toEqual({ other: 18, expenses: 45, prizeFund: 513 });

      // handicap: 8 entries x 64 + player 10 x 85 = 597
      //   other 9 x 2 = 18, expenses 9 x 5 = 45
      //   prize fund 597 - 1 x 21 (only player 10 pays lineage here) - 18 - 45 = 513
      expect(getDivMoneyOut(result, divId2)).toEqual({ other: 18, expenses: 45, prizeFund: 513 });
    });
  });

  describe("division $0 rule", () => {

    const div1FeeCol = entryFeeColName(divId1);
    const div2FeeCol = entryFeeColName(divId2);

    const getDivEntriesIn = (result: gridTmntEntryDataType, divId: string) =>
      getMoney(result, { category: MoneyCategory.ENTRIES, flow: MoneyFlow.IN, divId }).amount;

    // league night: in the division, paid nothing
    it.each<[string, unknown]>([
      ["the number 0", 0],
      ["the text 0", "0"],
      ["the text 0.00", "0.00"],
      ["the text $0.00", "$0.00"],
    ])("creates a $0 division entry on league night for %s", (_label, fee) => {
      const row = rowCopy(P9);
      row[div1FeeCol] = fee;

      const result = extractDataFromRows([row], leagueNightTmnt, {});

      expect(result.divEntries).toHaveLength(1);
      expect(result.divEntries[0]).toMatchObject({ div_id: divId1, fee: "0" });
    });

    it.each<[string, tmntFullType]>([
      ["the event has an entry fee", paidTmnt],
      ["there are two events", twoEventTmnt],
    ])("creates no division entry for a $0 fee when %s", (_label, tmntFullData) => {
      const row = rowCopy(P9);
      row[div1FeeCol] = 0;

      const result = extractDataFromRows([row], tmntFullData, {});

      expect(result.divEntries).toHaveLength(0);
      // the player is still created
      expect(result.players).toHaveLength(1);
    });

    it("keeps the paid division and drops the $0 one when $0 is not allowed", () => {
      const row = rowCopy(P1);
      row[div1FeeCol] = 0;
      row[div2FeeCol] = 85;

      const result = extractDataFromRows([row], paidTmnt, {});

      expect(result.divEntries).toHaveLength(1);
      expect(result.divEntries[0]).toMatchObject({ div_id: divId2, fee: "85" });
    });

    it("keeps both divisions on league night when one is $0 and one is paid", () => {
      const row = rowCopy(P1);
      row[div1FeeCol] = 0;
      row[div2FeeCol] = 85;

      const result = extractDataFromRows([row], leagueNightTmnt, {});

      const entries = result.divEntries.map((d) => [d.div_id, d.fee]);
      expect(entries).toHaveLength(2);
      expect(entries).toEqual(expect.arrayContaining([
        [divId1, "0"],
        [divId2, "85"],
      ]));
      // the paid division pays lineage, other and expenses; the $0 division pays nothing
      expect(getLineage(result)).toBe(lineage);
      expect(getDivMoneyOut(result, divId2)).toEqual({ other, expenses, prizeFund: 85 - lineage - divCharges });
      expect(getDivMoneyOut(result, divId1)).toEqual({ other: 0, expenses: 0, prizeFund: 0 });
    });

    it("charges no event expenses when the player's only division is $0 on league night", () => {
      const row = rowCopy(P9);
      row[div1FeeCol] = 0;

      const result = extractDataFromRows([row], leagueNightTmnt, {});

      expect(result.divEntries).toHaveLength(1);
      expect(getLineage(result)).toBe(0);
      expect(getDivMoneyOut(result, divId1)).toEqual({ other: 0, expenses: 0, prizeFund: 0 });
    });

    it("charges no event expenses and adds no division money for a $0 fee when $0 is not allowed", () => {
      const row = rowCopy(P9);
      row[div1FeeCol] = 0;

      const result = extractDataFromRows([row], paidTmnt, {});

      expect(getLineage(result)).toBe(0);
      expect(getDivMoney(result, MoneyCategory.PRIZEFUND, divId1)).toBe(0);
      expect(getDivEntriesIn(result, divId1)).toBe(0);
    });

    // pots, brackets and eliminators: 0 is never an entry, even on league night
    it("still skips a $0 pot and eliminator on league night", () => {
      const row = rowCopy(P1);
      row[entryFeeColName(potId1)] = 0;
      row[entryFeeColName(elimId1)] = 0;

      const result = extractDataFromRows([row], leagueNightTmnt, {});

      expect(result.potEntries.some((p) => p.pot_id === potId1)).toBe(false);
      expect(result.elimEntries.some((e) => e.elim_id === elimId1)).toBe(false);
    });

    it("still skips a bracket count of 0 on league night", () => {
      const row = rowCopy(P1);
      row[brkt1NumColName] = 0;

      const result = extractDataFromRows([row], leagueNightTmnt, mockAllBrktsList);

      expect(result.brktEntries.some((b) => b.brkt_id === brktId1)).toBe(false);
    });

    it("handles a league night with no tournament fees but brackets, pots and eliminators", () => {
      const leagueNight = withTmnt((d) => {
        d.events[0].entry_fee = "0" as EntryFee;
        d.events[0].lineage = "0" as typeof d.events[0]["lineage"];
        d.events[0].other = "0" as typeof d.events[0]["other"];
        d.events[0].expenses = "0" as typeof d.events[0]["expenses"];
        d.events[0].added_money = "0" as typeof d.events[0]["added_money"];
      });
      const rows = mockPlayerRows.map((r) => {
        const row = cloneDeep(r);
        if (row[div1FeeCol] !== "" && row[div1FeeCol] != null) row[div1FeeCol] = 0;
        if (row[div2FeeCol] !== "" && row[div2FeeCol] != null) row[div2FeeCol] = 0;
        return row;
      });

      const result = extractDataFromRows(rows, leagueNight, mockAllBrktsList);

      // players are still in their divisions
      expect(result.divEntries).toHaveLength(full.divEntries.length);
      expect(result.divEntries.every((d) => d.fee === "0")).toBe(true);

      // no event money in or out
      result.moneys.filter(isEventLevel).forEach((m) => expect(m.amount).toBe(0));

      // side games still work
      expect(result.potEntries).toHaveLength(full.potEntries.length);
      expect(result.brktEntries).toHaveLength(full.brktEntries.length);
      expect(result.elimEntries).toHaveLength(full.elimEntries.length);
      expect(getMoney(result, { category: MoneyCategory.PRIZEFUND, flow: MoneyFlow.OUT, potId: potId1 }).amount)
        .toBe(sumCol(rows, entryFeeColName(potId1)));
    });
  });

  describe("added money", () => {

    const addedMoney = 100;

    const addedTmnt = withTmnt((d) => {
      d.events[0].added_money =
        String(addedMoney) as unknown as typeof d.events[0]["added_money"];
    });

    // added money goes to the first division's prize fund
    const getDiv1PrizeFund = (result: gridTmntEntryDataType) =>
      getDivMoney(result, MoneyCategory.PRIZEFUND, divId1);

    const eventTotal = (result: gridTmntEntryDataType, flow: MoneyFlow) =>
      sumAmounts(result.moneys.filter((m) => m.flow === flow && isEventLevel(m)));

    it("creates one ADDED IN row with the added money", () => {
      const result = extractDataFromRows(mockPlayerRows, addedTmnt, {});

      expect(getMoney(result, { category: MoneyCategory.ADDED, flow: MoneyFlow.IN }).amount)
        .toBe(addedMoney);
    });

    it("adds the added money to the first division's prize fund", () => {
      const result = extractDataFromRows([rowCopy(P9)], addedTmnt, {});

      // 100 added + (85 - 21 - 2 - 5)
      expect(getDiv1PrizeFund(result)).toBe(addedMoney + 57);
    });

    it("adds the added money only once, and only to the first division", () => {
      const result = extractDataFromRows(mockPlayerRows, addedTmnt, {});

      // 100 added + 513 from scratch fees (see the full tournament tests)
      expect(getDiv1PrizeFund(result)).toBe(addedMoney + 513);
      // handicap prize fund is unchanged
      expect(getDivMoney(result, MoneyCategory.PRIZEFUND, divId2)).toBe(513);
    });

    it("puts the added money in the prize fund even when no one entered a division", () => {
      const result = extractDataFromRows([noEntriesRow()], addedTmnt, {});

      expect(getDiv1PrizeFund(result)).toBe(addedMoney);
      expect(getLineage(result)).toBe(0);
    });

    it("does not add the added money to division entries in", () => {
      const result = extractDataFromRows(mockPlayerRows, addedTmnt, {});

      expect(getMoney(result, { category: MoneyCategory.ENTRIES, flow: MoneyFlow.IN, divId: divId1 }).amount)
        .toBe(765);
    });

    it("balances event money in and out with added money", () => {
      const result = extractDataFromRows(mockPlayerRows, addedTmnt, {});

      expect(eventTotal(result, MoneyFlow.OUT)).toBeCloseTo(eventTotal(result, MoneyFlow.IN));
    });

    it("leaves the prize fund unchanged when there is no added money", () => {
      const result = extractDataFromRows([rowCopy(P9)], tmnt, {});

      expect(getDiv1PrizeFund(result)).toBe(57);
    });
  });

  describe("pot entries", () => {

    const pot1FeeCol = entryFeeColName(potId1);

    const getPotPrizeFund = (result: gridTmntEntryDataType, potId: string) =>
      getMoney(result, { category: MoneyCategory.PRIZEFUND, flow: MoneyFlow.OUT, potId });

    it("creates no pot entries when tournament has 0 pots", () => {
      const tmntFullData = withTmnt((d) => { d.pots = []; });
      const result = extractDataFromRows(mockPlayerRows, tmntFullData, {});

      expect(result.potEntries).toHaveLength(0);
    });

    it("creates no pot entries when player has no pot fees", () => {
      const result = extractDataFromRows([rowCopy(P7)], tmnt, {});
      expect(result.potEntries).toHaveLength(0);
    });

    it("creates one pot entry when player enters only the first pot", () => {
      const row = blankEntryCols(rowCopy(P1), [potId2, potId3, potId4, potId5]);

      const result = extractDataFromRows([row], tmnt, {});

      expect(result.potEntries).toHaveLength(1);
      expect(result.potEntries[0]).toMatchObject({
        player_id: playerId1,
        pot_id: potId1,
        fee: "20",
      });
      expect(result.potEntries[0].id).toMatch(/^pen_/);
    });

    it("creates one pot entry when only the second pot has data", () => {
      const row = blankEntryCols(rowCopy(P1), [potId1, potId3, potId4, potId5]);

      const result = extractDataFromRows([row], tmnt, {});

      expect(result.potEntries).toHaveLength(1);
      expect(result.potEntries[0]).toMatchObject({ pot_id: potId2, fee: "10" });
    });

    it("creates a pot entry for every pot the player entered", () => {
      const result = extractDataFromRows([rowCopy(P1)], tmnt, {});

      expect(result.potEntries).toHaveLength(5);
      expect(result.potEntries.every((p) => p.player_id === playerId1)).toBe(true);
      expect(result.potEntries.map((p) => p.pot_id).sort())
        .toEqual([potId1, potId2, potId3, potId4, potId5].sort());
    });

    it.each<[string, string | number]>([
      ["0", 0],
      ["'0'", "0"],
      ["blank", ""],
      ["text", "abc"],
    ])("skips a pot fee of %s", (_label, value) => {
      const row = rowCopy(P1);
      row[pot1FeeCol] = value;

      const result = extractDataFromRows([row], tmnt, {});

      expect(result.potEntries.some((p) => p.pot_id === potId1)).toBe(false);
      expect(getPotPrizeFund(result, potId1).amount).toBe(0);
    });

    it("stores the pot fee as a plain number string", () => {
      const row = rowCopy(P1);
      row[pot1FeeCol] = "20.00";

      const result = extractDataFromRows([row], tmnt, {});
      const entry = result.potEntries.find((p) => p.pot_id === potId1);

      expect(entry?.fee).toBe("20");
    });

    it("updates each pot prize fund independently", () => {
      const result = extractDataFromRows([rowCopy(P1)], tmnt, {});

      expect(getPotPrizeFund(result, potId1).amount).toBe(20);
      expect(getPotPrizeFund(result, potId2).amount).toBe(10);
      expect(getPotPrizeFund(result, potId3).amount).toBe(20);
      expect(getPotPrizeFund(result, potId4).amount).toBe(10);
      expect(getPotPrizeFund(result, potId5).amount).toBe(5);
    });

    it.each([potId1, potId2, potId3, potId4, potId5])(
      "accumulates the prize fund for %s to the mock pot entry total",
      (potId) => {
        const result = extractDataFromRows(mockPlayerRows, tmnt, {});
        const mockTotal = sumFees(full.potEntries.filter((p) => p.pot_id === potId));

        expect(getPotPrizeFund(result, potId).amount).toBe(mockTotal);
      },
    );

    it("pays the whole pot fee to the prize fund and nothing to pot expenses", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, {});

      [potId1, potId2, potId3, potId4, potId5].forEach((potId) => {
        expect(getPotPrizeFund(result, potId).amount)
          .toBe(sumCol(mockPlayerRows, entryFeeColName(potId)));
        expect(getMoney(result, { category: MoneyCategory.EXPENSES, flow: MoneyFlow.OUT, potId }).amount)
          .toBe(0);
      });
    });

    it("assigns pot money rows to the pot's division", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, {});

      tmnt.pots.forEach((pot) => {
        result.moneys
          .filter((m) => m.pot_id === pot.id)
          .forEach((m) => expect(m.div_id).toBe(pot.div_id));
      });
    });
  });

  describe("bracket entries", () => {

    const getBrktMoney = (
      result: gridTmntEntryDataType,
      category: MoneyCategory,
      brktId: string,
    ) => getMoney(result, { category, flow: MoneyFlow.OUT, brktId });

    it("creates no bracket entries when tournament has 0 brackets", () => {
      const tmntFullData = withTmnt((d) => { d.brkts = []; });
      const result = extractDataFromRows(mockPlayerRows, tmntFullData, {});

      expect(result.brktEntries).toHaveLength(0);
      expect(result.moneys.some((m) => m.brkt_id !== null)).toBe(false);
    });

    it("creates no bracket entries when player has no bracket data", () => {
      const result = extractDataFromRows([rowCopy(P9)], tmnt, mockAllBrktsList);
      expect(result.brktEntries).toHaveLength(0);
    });

    it("creates one bracket entry with all fields when player enters one bracket", () => {
      const row = blankEntryCols(rowCopy(P1), [brktId2, brktId3, brktId4]);

      const result = extractDataFromRows([row], tmnt, mockAllBrktsList);

      expect(result.brktEntries).toHaveLength(1);
      expect(result.brktEntries[0]).toMatchObject({
        player_id: playerId1,
        brkt_id: brktId1,
        num_brackets: 10,
        fee: "50",
        time_stamp: timeStampNumber,
      });
      expect(result.brktEntries[0].id).toMatch(/^ben_/);
    });

    it("calculates the bracket entry fee as number of brackets times bracket fee", () => {
      const row = rowCopy(P2);
      row[brkt2NumColName] = "";
      row[brkt1NumColName] = 10;
      delete row[entryFeeColName(brktId1)]; // fee column is not used for the entry

      const result = extractDataFromRows([row], tmnt, {});
      const entry = result.brktEntries.find((b) => b.brkt_id === brktId1);

      expect(entry?.fee).toBe(String(10 * brktFee(brktId1)));
    });

    it("matches the grid's calculated fee column for every bracket entry", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);

      result.brktEntries.forEach((entry) => {
        const row = mockPlayerRows.find((r) => r.id === entry.player_id)!;
        expect(Number(entry.fee)).toBe(toNum(row[entryFeeColName(entry.brkt_id)]));
      });
    });

    it.each<[string, string | number]>([
      ["0", 0],
      ["'0'", "0"],
      ["text", "abc"],
    ])("creates no bracket entry for a bracket count of %s", (_label, value) => {
      const row = rowCopy(P1);
      row[brkt1NumColName] = value;

      const result = extractDataFromRows([row], tmnt, mockAllBrktsList);

      expect(result.brktEntries.some((b) => b.brkt_id === brktId1)).toBe(false);
      // the other bracket sets are not affected
      expect(result.brktEntries).toHaveLength(3);
    });

    it("creates one bracket entry when only the second bracket has data", () => {
      const row = blankEntryCols(rowCopy(P2), [brktId1, brktId3, brktId4]);

      const result = extractDataFromRows([row], tmnt, mockAllBrktsList);

      expect(result.brktEntries).toHaveLength(1);
      expect(result.brktEntries[0]).toMatchObject({ brkt_id: brktId2, num_brackets: 8 });
    });

    it("creates a bracket entry for every bracket set the player entered", () => {
      const result = extractDataFromRows([rowCopy(P1)], tmnt, mockAllBrktsList);

      expect(result.brktEntries.map((b) => b.brkt_id).sort())
        .toEqual([brktId1, brktId2, brktId3, brktId4].sort());
    });

    it("calculates refunds for brackets beyond the total number of brackets", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);
      const entry = result.brktEntries.find(
        (b) => b.player_id === playerId1 && b.brkt_id === brktId1,
      );

      expect(entry).toBeDefined();
      expect(entry!.num_refunds).toBeGreaterThan(0);
      expect(entry!.num_refunds).toBe(
        entry!.num_brackets -
          (mockBracketList1.fullCount + mockBracketList1.oneByeCount),
      );
    });

    it("gives no refunds to players who entered no more than the total number of brackets", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);

      result.brktEntries
        .filter((b) => b.player_id !== playerId1)
        .forEach((b) => expect(b.num_refunds).toBe(0));
    });

    it("calculates no refunds when there is no bracket list for the bracket", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, {});

      expect(result.brktEntries.every((b) => b.num_refunds === 0)).toBe(true);
      expect(getBrktMoney(result, MoneyCategory.REFUNDS, brktId1).amount).toBe(0);
    });

    it("still creates bracket entries when there is no bracket list", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, {});

      expect(result.brktEntries).toHaveLength(full.brktEntries.length);
    });

    it("sets the refunds money row to total refunds times the bracket fee", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);
      const totalRefunds = result.brktEntries
        .filter((b) => b.brkt_id === brktId1)
        .reduce((total, b) => total + b.num_refunds, 0);

      expect(totalRefunds).toBeGreaterThan(0);
      expect(getBrktMoney(result, MoneyCategory.REFUNDS, brktId1).amount)
        .toBeCloseTo(totalRefunds * brktFee(brktId1));
    });

    it.each([brktId1, brktId2, brktId3, brktId4])(
      "pays out every bracket dollar taken in for %s",
      (brktId) => {
        const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);
        const totalBrkts = sumCol(mockPlayerRows, brktNumCol(brktId));

        const paidOut =
          (getBrktMoney(result, MoneyCategory.PRIZEFUND, brktId).amount ?? 0) +
          (getBrktMoney(result, MoneyCategory.EXPENSES, brktId).amount ?? 0) +
          (getBrktMoney(result, MoneyCategory.REFUNDS, brktId).amount ?? 0);

        expect(paidOut).toBeCloseTo(totalBrkts * brktFee(brktId));
      },
    );

    it("assigns bracket money rows to the bracket's division", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);

      tmnt.brkts.forEach((brkt) => {
        result.moneys
          .filter((m) => m.brkt_id === brkt.id)
          .forEach((m) => expect(m.div_id).toBe(brkt.div_id));
      });
    });
  });

  // -------------------------------------------------------------------------
  // bracket money - calculated once per bracket (calcBracketMoney) from the
  // allBrktsList totals, and the refunds counted from the grid rows
  //
  //   fee        = $5 (brkts[].fee)        players = 8 (brkts[].players)
  //   money in   = (totalEntries + totalNumRefunds) x fee
  //   prize fund = fullCount x fee x (players - 1)
  //              + oneByeCount x fee x (players - 2)
  //   expenses   = (fullCount + oneByeCount) x fee
  //   refunds    = brackets entered beyond (fullCount + oneByeCount), added up
  //                for every player, x fee
  //
  // the refunds counted from the rows must equal the list's totalNumRefunds;
  // a bracket list that does not match its rows is invalid test data
  //
  // money in = money out only when totalEntries = fullCount x 8 + oneByeCount x 7
  // (every placed entry is in a full or one-bye bracket); tested below.
  //
  // the mock has both bracket cases:
  //   option 1 - brkt 1 & 2: player 1 enters 10, players 2-8 enter 8
  //              -> 2 full + 7 one-bye brackets, player 1 gets 1 refund
  //   option 2 - brkt 3 & 4: players 1-8 all enter 8
  //              -> 8 full brackets, no refunds
  // -------------------------------------------------------------------------

  describe("bracket money (from allBrktsList and the grid rows)", () => {

    const option1Brkts: [string, BracketList][] = [
      [brktId1, mockBracketList1],
      [brktId2, mockBracketList2],
    ];
    const option2Brkts: [string, BracketList][] = [
      [brktId3, mockBracketList3],
      [brktId4, mockBracketList4],
    ];
    const brktIds = [...option1Brkts, ...option2Brkts];

    const brktAmounts = (result: gridTmntEntryDataType, brktId: string) => ({
      in: getMoney(result, { category: MoneyCategory.ENTRIES, flow: MoneyFlow.IN, brktId }).amount,
      prizeFund: getMoney(result, { category: MoneyCategory.PRIZEFUND, flow: MoneyFlow.OUT, brktId }).amount,
      expenses: getMoney(result, { category: MoneyCategory.EXPENSES, flow: MoneyFlow.OUT, brktId }).amount,
      refunds: getMoney(result, { category: MoneyCategory.REFUNDS, flow: MoneyFlow.OUT, brktId }).amount,
    });

    // the formulas, worked from one bracket list
    const expectedFromList = (list: BracketList) => {
      const fee = brktFee(list.brktId);
      return {
        in: (list.totalEntries + list.totalNumRefunds) * fee,
        prizeFund:
          list.fullCount * (defaultBrktPlayers - 1) * fee +
          list.oneByeCount * (defaultBrktPlayers - 2) * fee,
        expenses: (list.fullCount + list.oneByeCount) * fee,
        refunds: list.totalNumRefunds * fee,
      };
    };

    // --- preconditions: the values the formulas and hand totals assume ---

    it("uses the values the formulas expect", () => {
      [brktId1, brktId2, brktId3, brktId4].forEach((brktId) => {
        expect(brktFee(brktId)).toBe(5);
        expect(Number(tmnt.brkts.find((b) => b.id === brktId)?.players)).toBe(8);
      });
      expect(defaultBrktPlayers).toBe(8);
    });

    it.each(brktIds)(
      "has totalEntries + totalNumRefunds equal to the brackets entered in the grid for %s",
      (brktId, list) => {
        // option 1: 10 + 7 x 8 = 66; option 2: 8 x 8 = 64
        expect(list.totalEntries + list.totalNumRefunds)
          .toBe(sumCol(mockPlayerRows, brktNumCol(brktId)));
      },
    );

    it.each(brktIds)(
      "has totalEntries equal to the bracket seats filled for %s",
      (_brktId, list) => {
        expect(list.totalEntries).toBe(
          list.fullCount * defaultBrktPlayers +
          list.oneByeCount * (defaultBrktPlayers - 1),
        );
      },
    );

    // --- option 1: brkt 1 & 2 - player 1 enters 10 brackets ---

    it.each(option1Brkts)("option 1 (player 1 enters 10): has the expected bracket list totals for %s", (_brktId, list) => {
      // 66 brackets entered (player 1: 10, players 2-8: 8 each)
      // calcTotalBrkts: 3 full + 6 one-bye = 9 brackets, player 1 (10) > 9,
      //   so player 1 is cut to 9 (1 refund) and the brackets are recalculated
      //   for 65 entries: 2 full (2 x 8 = 16) + 7 one-bye (7 x 7 = 49) = 65
      expect(list.fullCount).toBe(2);
      expect(list.oneByeCount).toBe(7);
      expect(list.totalBrackets).toBe(9);
      expect(list.totalEntries).toBe(65);
      expect(list.totalNumRefunds).toBe(1);
    });

    it.each(option1Brkts)("option 1 (player 1 enters 10): calculates one-bye brackets and a refund for %s", (brktId, list) => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);

      // in (65 + 1) x 5 = 330; refunds 1 x 5 = 5;
      // prize fund 2 x 7 x 5 + 7 x 6 x 5 = 70 + 210 = 280;
      // expenses (2 + 7) x 5 = 45;   5 + 280 + 45 = 330
      expect(brktAmounts(result, brktId)).toEqual({
        in: 330,
        prizeFund: 280,
        expenses: 45,
        refunds: 5,
      });
      expect(brktAmounts(result, brktId)).toEqual(expectedFromList(list));
    });

    it.each(option1Brkts)("option 1 (player 1 enters 10): refunds 1 bracket to player 1 only for %s", (brktId) => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);

      result.brktEntries
        .filter((b) => b.brkt_id === brktId)
        .forEach((b) => expect(b.num_refunds).toBe(b.player_id === playerId1 ? 1 : 0));
    });

    // --- option 2: brkt 3 & 4 - players 1-8 all enter 8 brackets ---

    it.each(option2Brkts)("option 2 (all enter 8): has the expected bracket list totals for %s", (brktId, list) => {
      // 8 players x 8 = 64 entries fill exactly 8 full brackets
      expect(list.fullCount).toBe(8);
      expect(list.oneByeCount).toBe(0);
      expect(list.totalBrackets).toBe(8);
      expect(list.totalEntries).toBe(64);
      expect(list.totalNumRefunds).toBe(0);
      // same number of brackets as the mock's oneBrkts
      expect(list.totalBrackets).toBe(
        full.oneBrkts.filter((b) => b.brkt_id === brktId).length,
      );
    });

    it.each(option2Brkts)("option 2 (all enter 8): calculates all full brackets and no refunds for %s", (brktId, list) => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);
      const amounts = brktAmounts(result, brktId);

      // in (64 + 0) x 5 = 320; refunds 0;
      // prize fund 8 x 7 x 5 + 0 x 6 x 5 = 280; expenses (8 + 0) x 5 = 40
      expect(amounts).toEqual({ in: 320, prizeFund: 280, expenses: 40, refunds: 0 });
      expect(amounts).toEqual(expectedFromList(list));
      // with every bracket full, the prize fund is (players - 1) x expenses
      expect(amounts.prizeFund).toBe((defaultBrktPlayers - 1) * amounts.expenses!);
      // no bracket entry has a refund
      result.brktEntries
        .filter((b) => b.brkt_id === brktId)
        .forEach((b) => expect(b.num_refunds).toBe(0));
    });

    // --- other cases ---

    it("calculates one-bye brackets when a player drops out of a bracket", () => {
      // player 8 leaves bracket 1: 7 players are left (player 1: 10, 2-7: 8 each)
      // calcTotalBrkts edge case (7 players = 8 - 1): one-bye brackets only,
      //   8 brackets (the fewest entered); player 1 cut to 8 (2 refunds)
      //   56 entries in 8 one-bye brackets
      // in (56 + 2) x 5 = 290; prize fund 8 x 6 x 5 = 240; expenses 8 x 5 = 40;
      // refunds 2 x 5 = 10
      const rows = cloneDeep(mockPlayerRows);
      rows[7][brkt1NumColName] = "";
      rows[7][entryFeeColName(brktId1)] = "";
      const allBrktsList = buildAllBrktsList(rows);
      const list1 = allBrktsList[brktId1];

      const result = extractDataFromRows(rows, tmnt, allBrktsList);
      const amounts = brktAmounts(result, brktId1);

      expect(list1.fullCount).toBe(0);
      expect(list1.oneByeCount).toBe(8);
      expect(amounts).toEqual({ in: 290, prizeFund: 240, expenses: 40, refunds: 10 });
      expect(amounts).toEqual(expectedFromList(list1));
      // every bracket dollar in goes out
      expect(amounts.prizeFund! + amounts.expenses! + amounts.refunds!).toBe(amounts.in);
    });

    it.each(brktIds)("pays out every bracket dollar taken in for %s", (brktId) => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);
      const amounts = brktAmounts(result, brktId);

      expect(amounts.prizeFund! + amounts.expenses! + amounts.refunds!).toBe(amounts.in);
    });

    it("sets bracket money in to the sum of the bracket entry fees", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);

      brktIds.forEach(([brktId]) => {
        const entryFees = result.brktEntries
          .filter((b) => b.brkt_id === brktId)
          .reduce((total, b) => total + Number(b.fee), 0);

        expect(brktAmounts(result, brktId).in).toBe(entryFees);
      });
    });

    it("sets the refunds money to the bracket entries' refunds x fee", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);

      brktIds.forEach(([brktId]) => {
        const entryRefunds = result.brktEntries
          .filter((b) => b.brkt_id === brktId)
          .reduce((total, b) => total + b.num_refunds, 0);

        expect(brktAmounts(result, brktId).refunds).toBe(entryRefunds * brktFee(brktId));
      });
    });

    it("does not use the grid's bracket fee column", () => {
      const rows = mockPlayerRows.map((r) => {
        const row = cloneDeep(r);
        delete row[entryFeeColName(brktId1)];   // missing
        row[entryFeeColName(brktId2)] = 999;   // out of date
        return row;
      });

      const result = extractDataFromRows(rows, tmnt, buildAllBrktsList(rows));

      expect(brktAmounts(result, brktId1).in).toBe(330);
      expect(brktAmounts(result, brktId2).in).toBe(330);
    });

    it("keeps every bracket amount in whole dollars", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);

      result.moneys
        .filter((m) => m.brkt_id !== null)
        .forEach((m) => expect(Number.isInteger(m.amount)).toBe(true));
    });

    // --- hand-built bracket lists: totals the mock tournament does not have ---

    // rows that only enter bracket 1, one row per number of brackets
    const brkt1Rows = (counts: number[]): playerEntryRow[] =>
      counts.map((count, index) => {
        const row = blankEntryCols(rowCopy(index), [brktId2, brktId3, brktId4]);
        row[brkt1NumColName] = count;
        row[entryFeeColName(brktId1)] = count * brktFee(brktId1);
        return row;
      });

    type BrktTotals = Pick<
      BracketList,
      "fullCount" | "oneByeCount" | "totalEntries" | "totalNumRefunds"
    >;

    const brkt1List = (totals: BrktTotals): AllBrktsList =>
      ({
        [brktId1]: {
          brktId: brktId1,
          brackets: [],
          totalBrackets: totals.fullCount + totals.oneByeCount,
          ...totals,
        },
      }) as unknown as AllBrktsList;

    const brkt1Refunds = (result: gridTmntEntryDataType) =>
      result.brktEntries.map((b) => b.num_refunds);

    it("adds up the refunds of every player over the number of brackets", () => {
      // 4 full brackets: players 1, 2 and 3 are over by 3, 2 and 1
      // in (32 + 6) x 5 = 190; prize fund 4 x 5 x 7 = 140; expenses 4 x 5 = 20;
      // refunds 6 x 5 = 30
      const rows = brkt1Rows([7, 6, 5, 4, 4, 4, 4, 4]);
      const allBrktsList = brkt1List({
        fullCount: 4, oneByeCount: 0, totalEntries: 32, totalNumRefunds: 6,
      });

      const result = extractDataFromRows(rows, tmnt, allBrktsList);

      expect(brkt1Refunds(result)).toEqual([3, 2, 1, 0, 0, 0, 0, 0]);
      expect(brktAmounts(result, brktId1))
        .toEqual({ in: 190, prizeFund: 140, expenses: 20, refunds: 30 });
    });

    it("counts one-bye brackets when checking for refunds", () => {
      // 1 full + 2 one-bye = 3 brackets: player 1 is over by 1, and the
      // players who entered 3 get no refund
      // in (22 + 1) x 5 = 115; prize fund 1 x 5 x 7 + 2 x 5 x 6 = 95;
      // expenses 3 x 5 = 15; refunds 1 x 5 = 5
      const rows = brkt1Rows([4, 3, 3, 3, 3, 3, 2, 2]);
      const allBrktsList = brkt1List({
        fullCount: 1, oneByeCount: 2, totalEntries: 22, totalNumRefunds: 1,
      });

      const result = extractDataFromRows(rows, tmnt, allBrktsList);

      expect(brkt1Refunds(result)).toEqual([1, 0, 0, 0, 0, 0, 0, 0]);
      expect(brktAmounts(result, brktId1))
        .toEqual({ in: 115, prizeFund: 95, expenses: 15, refunds: 5 });
    });

    it("refunds every entry when there are no brackets", () => {
      // 2 players cannot fill a bracket: in (0 + 5) x 5 = 25, all refunded
      const rows = brkt1Rows([2, 3]);
      const allBrktsList = brkt1List({
        fullCount: 0, oneByeCount: 0, totalEntries: 0, totalNumRefunds: 5,
      });

      const result = extractDataFromRows(rows, tmnt, allBrktsList);

      expect(brkt1Refunds(result)).toEqual([2, 3]);
      expect(brktAmounts(result, brktId1))
        .toEqual({ in: 25, prizeFund: 0, expenses: 0, refunds: 25 });
    });

    it("uses the bracket's number of players for the prize fund", () => {
      // 4 player brackets: 2 full (2 x 4) + 1 one-bye (1 x 3) = 11 entries
      // in 11 x 5 = 55; prize fund 2 x 5 x 3 + 1 x 5 x 2 = 40; expenses 3 x 5 = 15
      const fourPlayerTmnt = withTmnt((d) => {
        d.brkts.find((b) => b.id === brktId1)!.players = 4;
      });
      const rows = brkt1Rows([3, 3, 3, 2]);
      const allBrktsList = brkt1List({
        fullCount: 2, oneByeCount: 1, totalEntries: 11, totalNumRefunds: 0,
      });

      const result = extractDataFromRows(rows, fourPlayerTmnt, allBrktsList);

      expect(brktAmounts(result, brktId1))
        .toEqual({ in: 55, prizeFund: 40, expenses: 15, refunds: 0 });
    });

    it("uses defaultBrktPlayers when the bracket has no number of players", () => {
      const noPlayersTmnt = withTmnt((d) => {
        const brkt = d.brkts.find((b) => b.id === brktId1)!;
        brkt.players = undefined as unknown as typeof brkt.players;
      });

      const result = extractDataFromRows(mockPlayerRows, noPlayersTmnt, mockAllBrktsList);

      expect(brktAmounts(result, brktId1))
        .toEqual({ in: 330, prizeFund: 280, expenses: 45, refunds: 5 });
    });

    it("ignores bracket lists for brackets not in the tournament", () => {
      const tmntFullData = withTmnt((d) => {
        d.brkts = d.brkts.filter((b) => b.id === brktId1);
      });

      const result = extractDataFromRows(mockPlayerRows, tmntFullData, mockAllBrktsList);

      expect(result.brktEntries.every((b) => b.brkt_id === brktId1)).toBe(true);
      // money in, prize fund, expenses and refunds for bracket 1 only
      const brktMoneys = result.moneys.filter((m) => m.brkt_id !== null);
      expect(brktMoneys).toHaveLength(4);
      expect(brktMoneys.every((m) => m.brkt_id === brktId1)).toBe(true);
    });

    it("sets all bracket money to 0 when there is no bracket list", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, {});

      brktIds.forEach(([brktId]) => {
        expect(brktAmounts(result, brktId)).toEqual({
          in: 0,
          prizeFund: 0,
          expenses: 0,
          refunds: 0,
        });
      });
    });

    it("only calculates money for brackets with a bracket list", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, { [brktId1]: mockBracketList1 });

      expect(brktAmounts(result, brktId1).in).toBe(330);
      expect(brktAmounts(result, brktId2).in).toBe(0);
    });
  });

  describe("eliminator entries", () => {

    const elim1FeeCol = entryFeeColName(elimId1);
    const elim2FeeCol = entryFeeColName(elimId2);

    const getElimPrizeFund = (result: gridTmntEntryDataType, elimId: string) =>
      getMoney(result, { category: MoneyCategory.PRIZEFUND, flow: MoneyFlow.OUT, elimId });

    it("creates no eliminator entries when tournament has 0 eliminators", () => {
      const tmntFullData = withTmnt((d) => { d.elims = []; });
      const result = extractDataFromRows(mockPlayerRows, tmntFullData, {});

      expect(result.elimEntries).toHaveLength(0);
      expect(result.moneys.some((m) => m.elim_id !== null)).toBe(false);
    });

    it("creates no eliminator entries when player has no eliminator fees", () => {
      const result = extractDataFromRows([rowCopy(P9)], tmnt, {});
      expect(result.elimEntries).toHaveLength(0);
    });

    it("creates one eliminator entry when player enters only the first eliminator", () => {
      const row = blankEntryCols(rowCopy(P1), [elimId2, elimId3, elimId4]);

      const result = extractDataFromRows([row], tmnt, {});

      expect(result.elimEntries).toHaveLength(1);
      expect(result.elimEntries[0]).toMatchObject({
        player_id: playerId1,
        elim_id: elimId1,
        fee: "5",
      });
      expect(result.elimEntries[0].id).toMatch(/^een_/);
    });

    it("creates one eliminator entry when only the second eliminator has data", () => {
      const row = blankEntryCols(rowCopy(P1), [elimId1, elimId3, elimId4]);

      const result = extractDataFromRows([row], tmnt, {});

      expect(result.elimEntries).toHaveLength(1);
      expect(result.elimEntries[0].elim_id).toBe(elimId2);
    });

    it.each<[string, string | number]>([
      ["0", 0],
      ["'0'", "0"],
      ["text", "abc"],
    ])("skips an eliminator fee of %s", (_label, value) => {
      const row = rowCopy(P1);
      row[elim1FeeCol] = value;

      const result = extractDataFromRows([row], tmnt, {});

      expect(result.elimEntries.some((e) => e.elim_id === elimId1)).toBe(false);
      expect(getElimPrizeFund(result, elimId1).amount).toBe(0);
    });

    it("creates an eliminator entry for every eliminator the player entered", () => {
      const result = extractDataFromRows([rowCopy(P1)], tmnt, {});

      expect(result.elimEntries.map((e) => e.elim_id).sort())
        .toEqual([elimId1, elimId2, elimId3, elimId4].sort());
    });

    it("updates each eliminator prize fund independently", () => {
      const row = rowCopy(P1);
      row[elim2FeeCol] = 10;

      const result = extractDataFromRows([row], tmnt, {});

      expect(getElimPrizeFund(result, elimId1).amount).toBe(5);
      expect(getElimPrizeFund(result, elimId2).amount).toBe(10);
      expect(getElimPrizeFund(result, elimId3).amount).toBe(5);
      expect(getElimPrizeFund(result, elimId4).amount).toBe(5);
    });

    it.each([elimId1, elimId2, elimId3, elimId4])(
      "accumulates the prize fund for %s to the mock eliminator entry total",
      (elimId) => {
        const result = extractDataFromRows(mockPlayerRows, tmnt, {});
        const mockTotal = sumFees(full.elimEntries.filter((e) => e.elim_id === elimId));

        expect(getElimPrizeFund(result, elimId).amount).toBe(mockTotal);
      },
    );

    it("assigns eliminator money rows to the eliminator's division", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, {});

      tmnt.elims.forEach((elim) => {
        result.moneys
          .filter((m) => m.elim_id === elim.id)
          .forEach((m) => expect(m.div_id).toBe(elim.div_id));
      });
    });
  });

  describe("money rows", () => {

    const inRows = (result: gridTmntEntryDataType) =>
      result.moneys.filter((m) => m.flow === MoneyFlow.IN);
    const outRows = (result: gridTmntEntryDataType) =>
      result.moneys.filter((m) => m.flow === MoneyFlow.OUT);

    it("creates the expected number of IN and OUT rows", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);

      // ADDED + one ENTRIES row per div, pot, bracket and eliminator
      expect(inRows(result)).toHaveLength(
        1 + tmnt.divs.length + tmnt.pots.length + tmnt.brkts.length + tmnt.elims.length,
      );
      // 1 lineage row + other, expenses and prize fund per division
      // + pot (2), bracket (3) and eliminator (2) rows
      expect(outRows(result)).toHaveLength(
        1 + 3 * tmnt.divs.length +
        2 * tmnt.pots.length + 3 * tmnt.brkts.length + 2 * tmnt.elims.length,
      );
    });

    it("creates exactly one ADDED row in the first division with the added money", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);
      const added = getMoney(result, { category: MoneyCategory.ADDED, flow: MoneyFlow.IN });

      expect(added.div_id).toBe(divId1);
      expect(added.amount).toBe(Number(evt.added_money));
    });

    it("creates exactly one LINEAGE OUT row, in the first division", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);
      const row = getMoney(result, { category: MoneyCategory.LINEAGE, flow: MoneyFlow.OUT });

      expect(row.div_id).toBe(divId1);
    });

    it.each<[MoneyCategory, string]>([
      [MoneyCategory.OTHER, divId1],
      [MoneyCategory.EXPENSES, divId1],
      [MoneyCategory.PRIZEFUND, divId1],
      [MoneyCategory.OTHER, divId2],
      [MoneyCategory.EXPENSES, divId2],
      [MoneyCategory.PRIZEFUND, divId2],
    ])("creates exactly one division level %s OUT row for division %s", (category, divId) => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);

      // getMoney fails the test unless there is exactly one matching row
      expect(getMoney(result, { category, flow: MoneyFlow.OUT, divId }).div_id).toBe(divId);
    });

    it("lists division money out in division sort order: lineage, then other, expenses and prize fund per division", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);
      const divOut = outRows(result)
        .filter(isEventLevel)
        .map((m) => [m.category, m.div_id]);

      expect(divOut).toEqual([
        [MoneyCategory.LINEAGE, divId1],
        [MoneyCategory.OTHER, divId1],
        [MoneyCategory.EXPENSES, divId1],
        [MoneyCategory.PRIZEFUND, divId1],
        [MoneyCategory.OTHER, divId2],
        [MoneyCategory.EXPENSES, divId2],
        [MoneyCategory.PRIZEFUND, divId2],
      ]);
    });

    it("sets ENTRIES IN amounts to the entry totals", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);

      tmnt.divs.forEach((div) => {
        expect(getMoney(result, { category: MoneyCategory.ENTRIES, flow: MoneyFlow.IN, divId: div.id }).amount)
          .toBe(sumCol(mockPlayerRows, entryFeeColName(div.id)));
      });
      tmnt.pots.forEach((pot) => {
        expect(getMoney(result, { category: MoneyCategory.ENTRIES, flow: MoneyFlow.IN, potId: pot.id }).amount)
          .toBe(sumCol(mockPlayerRows, entryFeeColName(pot.id)));
      });
      tmnt.brkts.forEach((brkt) => {
        expect(getMoney(result, { category: MoneyCategory.ENTRIES, flow: MoneyFlow.IN, brktId: brkt.id }).amount)
          .toBe(sumCol(mockPlayerRows, entryFeeColName(brkt.id)));
      });
      tmnt.elims.forEach((elim) => {
        expect(getMoney(result, { category: MoneyCategory.ENTRIES, flow: MoneyFlow.IN, elimId: elim.id }).amount)
          .toBe(sumCol(mockPlayerRows, entryFeeColName(elim.id)));
      });
    });

    it("balances event money in and out", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, {});

      // ADDED + division ENTRIES in = lineage + other + expenses + prize fund out
      const eventIn = result.moneys.filter(
        (m) => m.flow === MoneyFlow.IN && isEventLevel(m),
      );
      const eventOut = result.moneys.filter(
        (m) => m.flow === MoneyFlow.OUT && isEventLevel(m),
      );

      expect(sumAmounts(eventOut)).toBeCloseTo(sumAmounts(eventIn));
    });

    it("balances pot and eliminator money in and out", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, {});

      [...tmnt.pots.map((p) => ({ potId: p.id })), ...tmnt.elims.map((e) => ({ elimId: e.id }))]
        .forEach((ids) => {
          const inAmt = getMoney(result, { category: MoneyCategory.ENTRIES, flow: MoneyFlow.IN, ...ids }).amount;
          const outAmt = sumAmounts([
            getMoney(result, { category: MoneyCategory.PRIZEFUND, flow: MoneyFlow.OUT, ...ids }),
            getMoney(result, { category: MoneyCategory.EXPENSES, flow: MoneyFlow.OUT, ...ids }),
          ]);
          expect(outAmt).toBeCloseTo(inAmt ?? 0);
        });
    });

    it("balances bracket money in and out", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);

      tmnt.brkts.forEach((brkt) => {
        const brktId = brkt.id;
        const inAmt = getMoney(result, { category: MoneyCategory.ENTRIES, flow: MoneyFlow.IN, brktId }).amount;
        const outAmt = sumAmounts([
          getMoney(result, { category: MoneyCategory.PRIZEFUND, flow: MoneyFlow.OUT, brktId }),
          getMoney(result, { category: MoneyCategory.EXPENSES, flow: MoneyFlow.OUT, brktId }),
          getMoney(result, { category: MoneyCategory.REFUNDS, flow: MoneyFlow.OUT, brktId }),
        ]);
        expect(outAmt).toBeCloseTo(inAmt ?? 0);
      });
    });

    it("lists all IN rows before all OUT rows", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);
      const firstOut = result.moneys.findIndex((m) => m.flow === MoneyFlow.OUT);

      expect(firstOut).toBe(inRows(result).length);
    });

    it("assigns sequential sort order values starting at minSortOrder", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);

      result.moneys.forEach((money, index) => {
        expect(money.sort_order).toBe(index + minSortOrder);
      });
    });

    it("gives every money row exactly the tmntMoneyType fields", () => {
      const result = extractDataFromRows(mockPlayerRows, withMoneys(full.moneys), mockAllBrktsList);
      const fields = [
        "id", "event_id", "squad_id", "div_id", "category", "flow",
        "amount", "pot_id", "brkt_id", "elim_id", "sort_order",
      ].sort();

      result.moneys.forEach((m) => {
        expect(Object.keys(m).sort()).toEqual(fields);
        expect(m).not.toHaveProperty("descrip");
      });
    });

    it("uses only valid MoneyCategory and MoneyFlow values", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);
      const categories = Object.values(MoneyCategory) as string[];
      const flows = Object.values(MoneyFlow) as string[];

      result.moneys.forEach((m) => {
        expect(categories).toContain(m.category);
        expect(flows).toContain(m.flow);
        expect(m.category).not.toBe(MoneyCategory.ERROR);
      });
    });

    it("gives every money row a unique id and the event and squad ids", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);
      const ids = result.moneys.map((m) => m.id);

      expect(new Set(ids).size).toBe(ids.length);
      result.moneys.forEach((m) => {
        expect(m.id).toMatch(/^mon_/);
        expect(m.event_id).toBe(evt.id);
        expect(m.squad_id).toBe(squadId1);
      });
    });

    it("creates only division money rows when no pots, brackets or eliminators exist", () => {
      const tmntFullData = withTmnt((d) => {
        d.pots = [];
        d.brkts = [];
        d.elims = [];
      });

      const result = extractDataFromRows(mockPlayerRows, tmntFullData, {});

      expect(result.moneys.length).toBeGreaterThan(0);
      expect(result.moneys.every(isEventLevel)).toBe(true);
    });

    it("balances division money in and out for a formatted division fee", () => {
      const row = rowCopy(P9);
      row[entryFeeColName(divId1)] = "$1,085.00";

      const result = extractDataFromRows([row], paidTmnt, {});

      const divIn = result.moneys.filter(
        (m) => m.category === MoneyCategory.ENTRIES && m.flow === MoneyFlow.IN && isEventLevel(m),
      );
      const eventOut = result.moneys.filter(
        (m) => m.flow === MoneyFlow.OUT && isEventLevel(m),
      );

      expect(result.divEntries[0].fee).toBe("1085");
      expect(sumAmounts(divIn)).toBe(1085);
      expect(sumAmounts(eventOut)).toBeCloseTo(sumAmounts(divIn));
    });

    it("only creates division ENTRIES IN rows for divisions in the tournament", () => {
      const tmntFullData = withTmnt((d) => { d.divs = [d.divs[0]]; });

      const result = extractDataFromRows(mockPlayerRows, tmntFullData, {});
      const divIn = result.moneys.filter(
        (m) => m.category === MoneyCategory.ENTRIES && m.flow === MoneyFlow.IN && isEventLevel(m),
      );

      expect(divIn).toHaveLength(1);
      expect(divIn[0].div_id).toBe(divId1);
    });

    // division money in is parsed the same way as the division entries

    const divInTotal = (result: gridTmntEntryDataType) =>
      sumAmounts(result.moneys.filter(
        (m) => m.category === MoneyCategory.ENTRIES && m.flow === MoneyFlow.IN && isEventLevel(m),
      ));

    const divEntryTotal = (result: gridTmntEntryDataType) =>
      result.divEntries.reduce((total, d) => total + Number(d.fee), 0);

    it.each<[string, unknown]>([
      ["a number", 85],
      ["plain text", "85"],
      ["text with cents", "85.50"],
      ["a formatted amount", "$1,085.00"],
      ["text with spaces", " 85 "],
      ["scientific notation", "1e2"],
      ["a negative number", -5],
      ["non-numeric text", "abc"],
      ["blank", ""],
      ["0", 0],
    ])("division money in equals the division entry fees for %s", (_label, fee) => {
      const row = rowCopy(P9);
      row[entryFeeColName(divId1)] = fee;

      const result = extractDataFromRows([row], paidTmnt, {});

      expect(divInTotal(result)).toBeCloseTo(divEntryTotal(result));
    });

    it("division money in equals the division entry fees on league night", () => {
      const row = rowCopy(P1);
      row[entryFeeColName(divId1)] = "$0.00";
      row[entryFeeColName(divId2)] = 64;

      const result = extractDataFromRows([row], leagueNightTmnt, {});

      expect(result.divEntries).toHaveLength(2);
      expect(divInTotal(result)).toBe(64);
      expect(divInTotal(result)).toBeCloseTo(divEntryTotal(result));
    });

    it("pot and eliminator money in still uses parseFee", () => {
      const row = rowCopy(P1);
      row[entryFeeColName(potId1)] = "$20.00";
      row[entryFeeColName(elimId1)] = -5;

      const result = extractDataFromRows([row], tmnt, {});

      expect(getMoney(result, { category: MoneyCategory.ENTRIES, flow: MoneyFlow.IN, potId: potId1 }).amount).toBe(20);
      expect(getMoney(result, { category: MoneyCategory.ENTRIES, flow: MoneyFlow.IN, elimId: elimId1 }).amount).toBe(0);
    });
  });

  // -------------------------------------------------------------------------
  // the whole mock tournament, checked against hand-calculated values
  // -------------------------------------------------------------------------

  describe("full tournament (mockTmntFullData)", () => {

    const extractFull = () =>
      extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);

    it("creates the same number of entries as the mock", () => {
      const result = extractFull();

      expect(result.players).toHaveLength(full.players.length);
      expect(result.divEntries).toHaveLength(full.divEntries.length);
      expect(result.potEntries).toHaveLength(full.potEntries.length);
      expect(result.brktEntries).toHaveLength(full.brktEntries.length);
      expect(result.elimEntries).toHaveLength(full.elimEntries.length);
    });

    it("creates division entries that match the mock", () => {
      const key = (e: { player_id: string; div_id: string; fee: string }) =>
        `${e.player_id}|${e.div_id}|${Number(e.fee)}`;

      expect(extractFull().divEntries.map(key).sort())
        .toEqual(full.divEntries.map(key).sort());
    });

    it("creates pot entries that match the mock", () => {
      const key = (e: { player_id: string; pot_id: string; fee: string }) =>
        `${e.player_id}|${e.pot_id}|${Number(e.fee)}`;

      expect(extractFull().potEntries.map(key).sort())
        .toEqual(full.potEntries.map(key).sort());
    });

    it("creates bracket entries that match the mock, including refunds", () => {
      // mock: player 1 has num_refunds 1 in brkt 1 & 2, every other entry 0
      const key = (e: {
        player_id: string;
        brkt_id: string;
        num_brackets: number;
        num_refunds?: number | null;
        fee: string;
      }) =>
        `${e.player_id}|${e.brkt_id}|${e.num_brackets}|${e.num_refunds ?? 0}|${Number(e.fee)}`;

      expect(extractFull().brktEntries.map(key).sort())
        .toEqual(full.brktEntries.map(key).sort());
    });

    it("creates eliminator entries that match the mock", () => {
      const key = (e: { player_id: string; elim_id: string; fee: string }) =>
        `${e.player_id}|${e.elim_id}|${Number(e.fee)}`;

      expect(extractFull().elimEntries.map(key).sort())
        .toEqual(full.elimEntries.map(key).sort());
    });

    // hand-calculated from the mock, using the extractDataFromRows rules:
    //  division entries in:
    //    scratch:  9 players x 85                     = 765
    //    handicap: 8 players x 64 + 1 player x 85     = 597
    //  division money out:
    //    lineage: 10 players x 21, once per player    = 210 (one row, scratch)
    //    scratch:  other 9 x 2 = 18, expenses 9 x 5 = 45,
    //              prize fund 765 - 9 x 21 - 18 - 45  = 513
    //    handicap: other 9 x 2 = 18, expenses 9 x 5 = 45,
    //              prize fund 597 - 1 x 21 - 18 - 45  = 513
    //  pots (6 players each) - no saved moneys, so no expenses:
    //  prize fund = money in, expenses = 0:
    //    pot 1 & 3: in 6 x 20 = 120, prize fund 120, expenses 0
    //    pot 2 & 4: in 6 x 10 = 60,  prize fund 60,  expenses 0
    //    pot 5:     in 6 x 5 = 30,   prize fund 30,  expenses 0
    //  brackets:
    //    brkt 1 & 2 (option 1): 2 full + 7 one-bye, 65 entries, 1 refund
    //      in (65 + 1) x 5 = 330, prize fund 2 x 7 x 5 + 7 x 6 x 5 = 280,
    //      expenses 9 x 5 = 45, refunds 1 x 5 = 5
    //    brkt 3 & 4 (option 2): 8 full, 64 entries, no refunds
    //      in 64 x 5 = 320, prize fund 8 x 7 x 5 = 280,
    //      expenses 8 x 5 = 40, refunds 0
    //  elims (8 players each) - same as pots, no saved moneys:
    //      in 8 x 5 = 40, prize fund 40, expenses 0
    const IN = MoneyFlow.IN;
    const OUT = MoneyFlow.OUT;
    const { ADDED, ENTRIES, LINEAGE, OTHER, EXPENSES, PRIZEFUND, REFUNDS } = MoneyCategory;

    const expectedMoneys: [string, MoneyMatch, number][] = [
      ["added money", { category: ADDED, flow: IN }, 0],
      ["scratch entries", { category: ENTRIES, flow: IN, divId: divId1 }, 765],
      ["handicap entries", { category: ENTRIES, flow: IN, divId: divId2 }, 597],
      ["pot 1 entries", { category: ENTRIES, flow: IN, potId: potId1 }, 120],
      ["pot 2 entries", { category: ENTRIES, flow: IN, potId: potId2 }, 60],
      ["pot 3 entries", { category: ENTRIES, flow: IN, potId: potId3 }, 120],
      ["pot 4 entries", { category: ENTRIES, flow: IN, potId: potId4 }, 60],
      ["pot 5 entries", { category: ENTRIES, flow: IN, potId: potId5 }, 30],
      ["brkt 1 entries", { category: ENTRIES, flow: IN, brktId: brktId1 }, 330],
      ["brkt 2 entries", { category: ENTRIES, flow: IN, brktId: brktId2 }, 330],
      ["brkt 3 entries", { category: ENTRIES, flow: IN, brktId: brktId3 }, 320],
      ["brkt 4 entries", { category: ENTRIES, flow: IN, brktId: brktId4 }, 320],
      ["elim 1 entries", { category: ENTRIES, flow: IN, elimId: elimId1 }, 40],
      ["elim 2 entries", { category: ENTRIES, flow: IN, elimId: elimId2 }, 40],
      ["elim 3 entries", { category: ENTRIES, flow: IN, elimId: elimId3 }, 40],
      ["elim 4 entries", { category: ENTRIES, flow: IN, elimId: elimId4 }, 40],

      ["lineage", { category: LINEAGE, flow: OUT, divId: divId1 }, 210],
      ["scratch other", { category: OTHER, flow: OUT, divId: divId1 }, 18],
      ["scratch expenses", { category: EXPENSES, flow: OUT, divId: divId1 }, 45],
      ["scratch prize fund", { category: PRIZEFUND, flow: OUT, divId: divId1 }, 513],
      ["handicap other", { category: OTHER, flow: OUT, divId: divId2 }, 18],
      ["handicap expenses", { category: EXPENSES, flow: OUT, divId: divId2 }, 45],
      ["handicap prize fund", { category: PRIZEFUND, flow: OUT, divId: divId2 }, 513],

      ["pot 1 prize fund", { category: PRIZEFUND, flow: OUT, divId: divId1, potId: potId1 }, 120],
      ["pot 1 expenses", { category: EXPENSES, flow: OUT, divId: divId1, potId: potId1 }, 0],
      ["pot 2 prize fund", { category: PRIZEFUND, flow: OUT, divId: divId1, potId: potId2 }, 60],
      ["pot 2 expenses", { category: EXPENSES, flow: OUT, divId: divId1, potId: potId2 }, 0],
      ["pot 3 prize fund", { category: PRIZEFUND, flow: OUT, divId: divId2, potId: potId3 }, 120],
      ["pot 3 expenses", { category: EXPENSES, flow: OUT, divId: divId2, potId: potId3 }, 0],
      ["pot 4 prize fund", { category: PRIZEFUND, flow: OUT, divId: divId2, potId: potId4 }, 60],
      ["pot 4 expenses", { category: EXPENSES, flow: OUT, divId: divId2, potId: potId4 }, 0],
      ["pot 5 prize fund", { category: PRIZEFUND, flow: OUT, divId: divId1, potId: potId5 }, 30],
      ["pot 5 expenses", { category: EXPENSES, flow: OUT, divId: divId1, potId: potId5 }, 0],

      ["brkt 1 prize fund", { category: PRIZEFUND, flow: OUT, divId: divId1, brktId: brktId1 }, 280],
      ["brkt 1 expenses", { category: EXPENSES, flow: OUT, divId: divId1, brktId: brktId1 }, 45],
      ["brkt 1 refunds", { category: REFUNDS, flow: OUT, divId: divId1, brktId: brktId1 }, 5],
      ["brkt 2 prize fund", { category: PRIZEFUND, flow: OUT, divId: divId1, brktId: brktId2 }, 280],
      ["brkt 2 expenses", { category: EXPENSES, flow: OUT, divId: divId1, brktId: brktId2 }, 45],
      ["brkt 2 refunds", { category: REFUNDS, flow: OUT, divId: divId1, brktId: brktId2 }, 5],
      ["brkt 3 prize fund", { category: PRIZEFUND, flow: OUT, divId: divId2, brktId: brktId3 }, 280],
      ["brkt 3 expenses", { category: EXPENSES, flow: OUT, divId: divId2, brktId: brktId3 }, 40],
      ["brkt 3 refunds", { category: REFUNDS, flow: OUT, divId: divId2, brktId: brktId3 }, 0],
      ["brkt 4 prize fund", { category: PRIZEFUND, flow: OUT, divId: divId2, brktId: brktId4 }, 280],
      ["brkt 4 expenses", { category: EXPENSES, flow: OUT, divId: divId2, brktId: brktId4 }, 40],
      ["brkt 4 refunds", { category: REFUNDS, flow: OUT, divId: divId2, brktId: brktId4 }, 0],

      ["elim 1 prize fund", { category: PRIZEFUND, flow: OUT, divId: divId1, elimId: elimId1 }, 40],
      ["elim 1 expenses", { category: EXPENSES, flow: OUT, divId: divId1, elimId: elimId1 }, 0],
      ["elim 2 prize fund", { category: PRIZEFUND, flow: OUT, divId: divId1, elimId: elimId2 }, 40],
      ["elim 2 expenses", { category: EXPENSES, flow: OUT, divId: divId1, elimId: elimId2 }, 0],
      ["elim 3 prize fund", { category: PRIZEFUND, flow: OUT, divId: divId2, elimId: elimId3 }, 40],
      ["elim 3 expenses", { category: EXPENSES, flow: OUT, divId: divId2, elimId: elimId3 }, 0],
      ["elim 4 prize fund", { category: PRIZEFUND, flow: OUT, divId: divId2, elimId: elimId4 }, 40],
      ["elim 4 expenses", { category: EXPENSES, flow: OUT, divId: divId2, elimId: elimId4 }, 0],
    ];

    it("creates exactly one money row for each expected amount", () => {
      // 16 money in + 37 money out
      expect(extractFull().moneys).toHaveLength(expectedMoneys.length);
    });

    it.each(expectedMoneys)("sets %s", (_label, match, amount) => {
      expect(getMoney(extractFull(), match).amount).toBeCloseTo(amount);
    });

    // with the saved moneys in the tournament (they hold the pot and eliminator
    // expenses the grid does not have), extracting the mock's grid rows
    // gives back the (corrected) mock's money rows: same rows, same order, same amounts
    it("rebuilds mockTmntFullData.moneys from the grid rows and the saved moneys", () => {
      const result = extractDataFromRows(
        mockPlayerRows,
        withMoneys(full.moneys),
        mockAllBrktsList,
      );

      const comparable = (m: tmntMoneyType) => ({
        event_id: m.event_id,
        squad_id: m.squad_id,
        div_id: m.div_id,
        category: m.category,
        flow: m.flow,
        amount: m.amount,
        pot_id: m.pot_id,
        brkt_id: m.brkt_id,
        elim_id: m.elim_id,
      });

      expect(result.moneys.map(comparable)).toEqual(full.moneys.map(comparable));
    });
  });

  describe("saved moneys (tmntFullData.moneys)", () => {
    const { PRIZEFUND, EXPENSES, ENTRIES } = MoneyCategory;
    const { IN, OUT } = MoneyFlow;

    const savedMoneys = full.moneys;

    // generated ids differ between calls, so compare money rows without ids
    const withoutIds = (moneys: tmntMoneyType[]) =>
      moneys.map((m) => ({ ...m, id: "" }));

    // true for a pot or eliminator PRIZEFUND / EXPENSES OUT row
    const isPotElimOut = (m: tmntMoneyType) =>
      m.flow === OUT &&
      (m.category === PRIZEFUND || m.category === EXPENSES) &&
      (m.pot_id !== null || m.elim_id !== null);

    const potIds = [potId1, potId2, potId3, potId4, potId5];
    const elimIds = [elimId1, elimId2, elimId3, elimId4];

    // pot and eliminator money out in mockTmntFullData.moneys
    // prize fund = money in - expenses (pot 1: 120 - 30 = 90)
    const savedPotOut: [string, number, number][] = [
      // [potId, prize fund, expenses]
      [potId1, 90, 30],
      [potId2, 55, 5],
      [potId3, 90, 30],
      [potId4, 55, 5],
      [potId5, 25, 5],
    ];
    const savedElimOut: [string, number, number][] = [
      // [elimId, prize fund, expenses]
      [elimId1, 35, 5],
      [elimId2, 35, 5],
      [elimId3, 35, 5],
      [elimId4, 35, 5],
    ];

    const findSaved = (match: MoneyMatch): tmntMoneyType => {
      const rows = savedMoneys.filter(
        (m) =>
          m.category === match.category &&
          m.flow === match.flow &&
          m.pot_id === (match.potId ?? null) &&
          m.elim_id === (match.elimId ?? null),
      );
      expect(rows).toHaveLength(1);
      return rows[0];
    };

    describe("no saved moneys", () => {

      it.each(potIds)("sets pot %s prize fund to the pot money in and expenses to 0", (potId) => {
        const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);
        const potIn = sumCol(mockPlayerRows, entryFeeColName(potId));

        expect(potIn).toBeGreaterThan(0);
        expect(getMoney(result, { category: ENTRIES, flow: IN, potId }).amount).toBe(potIn);
        expect(getMoney(result, { category: PRIZEFUND, flow: OUT, potId }).amount).toBe(potIn);
        expect(getMoney(result, { category: EXPENSES, flow: OUT, potId }).amount).toBe(0);
      });

      it.each(elimIds)("sets eliminator %s prize fund to the eliminator money in and expenses to 0", (elimId) => {
        const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);
        const elimIn = sumCol(mockPlayerRows, entryFeeColName(elimId));

        expect(elimIn).toBeGreaterThan(0);
        expect(getMoney(result, { category: ENTRIES, flow: IN, elimId }).amount).toBe(elimIn);
        expect(getMoney(result, { category: PRIZEFUND, flow: OUT, elimId }).amount).toBe(elimIn);
        expect(getMoney(result, { category: EXPENSES, flow: OUT, elimId }).amount).toBe(0);
      });

      it("gives the same moneys when moneys is undefined as when it is empty", () => {
        const noMoneys = withMoneys(undefined as unknown as tmntMoneyType[]);

        const empty = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);
        const undefinedMoneys = extractDataFromRows(mockPlayerRows, noMoneys, mockAllBrktsList);

        expect(withoutIds(undefinedMoneys.moneys)).toEqual(withoutIds(empty.moneys));
      });

      it("creates new ids for the pot and eliminator money out rows", () => {
        const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);
        const savedIds = new Set(savedMoneys.map((m) => m.id));

        result.moneys.filter(isPotElimOut).forEach((m) => {
          expect(m.id).toMatch(/^mon_/);
          expect(savedIds.has(m.id)).toBe(false);
        });
      });
    });

    describe("with the moneys from mockTmntFullData", () => {
      const extractWithSaved = (moneys: tmntMoneyType[] = savedMoneys) =>
        extractDataFromRows(mockPlayerRows, withMoneys(moneys), mockAllBrktsList);

      it.each(savedPotOut)("keeps the saved expenses and pays the rest of the money in to the prize fund for pot %s", (potId, prizeFund, potExpenses) => {
        const result = extractWithSaved();

        expect(getMoney(result, { category: PRIZEFUND, flow: OUT, potId }).amount).toBe(prizeFund);
        expect(getMoney(result, { category: EXPENSES, flow: OUT, potId }).amount).toBe(potExpenses);
      });

      it.each(savedElimOut)("keeps the saved expenses and pays the rest of the money in to the prize fund for eliminator %s", (elimId, prizeFund, elimExpenses) => {
        const result = extractWithSaved();

        expect(getMoney(result, { category: PRIZEFUND, flow: OUT, elimId }).amount).toBe(prizeFund);
        expect(getMoney(result, { category: EXPENSES, flow: OUT, elimId }).amount).toBe(elimExpenses);
      });

      it("keeps the saved id and division, and matches the saved amount when entries have not changed", () => {
        const result = extractWithSaved();
        const potElimOut = result.moneys.filter(isPotElimOut);

        expect(potElimOut).toHaveLength(2 * (potIds.length + elimIds.length));
        potElimOut.forEach((m) => {
          const saved = findSaved({
            category: m.category,
            flow: m.flow,
            potId: m.pot_id ?? undefined,
            elimId: m.elim_id ?? undefined,
          });
          expect(m.id).toBe(saved.id);
          expect(m.div_id).toBe(saved.div_id);
          expect(m.amount).toBe(saved.amount);
        });
      });

      it("still calculates pot and eliminator money in from the grid", () => {
        const result = extractWithSaved();

        potIds.forEach((potId) => {
          expect(getMoney(result, { category: ENTRIES, flow: IN, potId }).amount)
            .toBe(sumCol(mockPlayerRows, entryFeeColName(potId)));
        });
        elimIds.forEach((elimId) => {
          expect(getMoney(result, { category: ENTRIES, flow: IN, elimId }).amount)
            .toBe(sumCol(mockPlayerRows, entryFeeColName(elimId)));
        });
      });

      it("does not change any other money row", () => {
        const calculated = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);
        const result = extractWithSaved();

        const others = (moneys: tmntMoneyType[]) =>
          withoutIds(moneys.filter((m) => !isPotElimOut(m)));

        expect(others(result.moneys)).toEqual(others(calculated.moneys));
      });

      it("ignores saved division and bracket money out rows", () => {
        const changed = cloneDeep(savedMoneys).map((m) =>
          m.flow === OUT && !isPotElimOut(m) ? { ...m, amount: 999 } : m,
        );

        const result = extractWithSaved(changed);

        expect(getDivMoneyOut(result, divId1)).toEqual({ other: 18, expenses: 45, prizeFund: 513 });
        expect(getLineage(result)).toBe(210);
        expect(getMoney(result, { category: PRIZEFUND, flow: OUT, brktId: brktId1 }).amount).toBe(280);
      });

      it("returns the same number of money rows, in the same order, as without saved moneys", () => {
        const calculated = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);
        const result = extractWithSaved();

        const key = (m: tmntMoneyType) =>
          [m.category, m.flow, m.div_id, m.pot_id, m.brkt_id, m.elim_id].join("|");

        expect(result.moneys).toHaveLength(calculated.moneys.length);
        expect(result.moneys.map(key)).toEqual(calculated.moneys.map(key));
      });

      it("renumbers sort_order from minSortOrder, ignoring the saved sort_order", () => {
        const shuffled = cloneDeep(savedMoneys).map((m, i) => ({ ...m, sort_order: 900 - i }));

        const result = extractWithSaved(shuffled);

        result.moneys.forEach((money, index) => {
          expect(money.sort_order).toBe(index + minSortOrder);
        });
      });

      it("does not change the moneys array passed in", () => {
        const before = cloneDeep(savedMoneys);

        const result = extractWithSaved();

        expect(savedMoneys).toEqual(before);
        result.moneys.forEach((m) => {
          expect(savedMoneys.includes(m)).toBe(false);
        });
      });

      it("calculates a pot that has no saved rows", () => {
        const withoutPot2 = savedMoneys.filter((m) => m.pot_id !== potId2);

        const result = extractWithSaved(withoutPot2);

        // pot 2 calculated
        expect(getMoney(result, { category: PRIZEFUND, flow: OUT, potId: potId2 }).amount)
          .toBe(sumCol(mockPlayerRows, entryFeeColName(potId2)));
        expect(getMoney(result, { category: EXPENSES, flow: OUT, potId: potId2 }).amount).toBe(0);
        // pot 1 still has its saved expenses
        expect(getMoney(result, { category: PRIZEFUND, flow: OUT, potId: potId1 }).amount).toBe(90);
        expect(getMoney(result, { category: EXPENSES, flow: OUT, potId: potId1 }).amount).toBe(30);
      });

      it("calculates an eliminator that has no saved rows", () => {
        const withoutElim3 = savedMoneys.filter((m) => m.elim_id !== elimId3);

        const result = extractWithSaved(withoutElim3);

        expect(getMoney(result, { category: PRIZEFUND, flow: OUT, elimId: elimId3 }).amount)
          .toBe(sumCol(mockPlayerRows, entryFeeColName(elimId3)));
        expect(getMoney(result, { category: EXPENSES, flow: OUT, elimId: elimId3 }).amount).toBe(0);
        expect(getMoney(result, { category: PRIZEFUND, flow: OUT, elimId: elimId4 }).amount).toBe(35);
      });

      it("uses 0 expenses when the saved expenses row is missing", () => {
        const noPot1Expenses = savedMoneys.filter(
          (m) => !(m.pot_id === potId1 && m.category === EXPENSES),
        );

        const result = extractWithSaved(noPot1Expenses);

        // all of the 120 in goes to the prize fund, not the saved 90
        expect(getMoney(result, { category: PRIZEFUND, flow: OUT, potId: potId1 }).amount).toBe(120);
        expect(getMoney(result, { category: EXPENSES, flow: OUT, potId: potId1 }).amount).toBe(0);
      });

      it("subtracts the saved expenses when the saved prize fund row is missing", () => {
        const noPot1PrizeFund = savedMoneys.filter(
          (m) => !(m.pot_id === potId1 && m.category === PRIZEFUND),
        );

        const result = extractWithSaved(noPot1PrizeFund);

        expect(getMoney(result, { category: PRIZEFUND, flow: OUT, potId: potId1 }).amount).toBe(90);
        expect(getMoney(result, { category: EXPENSES, flow: OUT, potId: potId1 }).amount).toBe(30);
      });

      it("does not use the saved prize fund amounts", () => {
        const wrongPrizeFunds = savedMoneys.map((m) =>
          isPotElimOut(m) && m.category === PRIZEFUND ? { ...m, amount: 999 } : m,
        );

        const result = extractWithSaved(wrongPrizeFunds);

        savedPotOut.forEach(([potId, prizeFund]) => {
          expect(getMoney(result, { category: PRIZEFUND, flow: OUT, potId }).amount).toBe(prizeFund);
        });
        savedElimOut.forEach(([elimId, prizeFund]) => {
          expect(getMoney(result, { category: PRIZEFUND, flow: OUT, elimId }).amount).toBe(prizeFund);
        });
      });

      it("ignores saved rows for a pot that is no longer in the tournament", () => {
        const tmntFullData = withTmnt((d) => { d.pots = d.pots.filter((pot) => pot.id !== potId4); });
        const rows = mockPlayerRows.map((r) => {
          const row = cloneDeep(r);
          delete row[entryFeeColName(potId4)];
          return row;
        });

        const result = extractDataFromRows(
          rows,
          withMoneys(savedMoneys, tmntFullData),
          mockAllBrktsList,
        );

        expect(result.moneys.some((m) => m.pot_id === potId4)).toBe(false);
        expect(getMoney(result, { category: PRIZEFUND, flow: OUT, potId: potId3 }).amount).toBe(90);
      });
    });
  });

  // entries can change after the first save: expenses are kept and the prize
  // fund is recalculated, so money in always equals money out
  describe("entries changed after a save", () => {
    const { PRIZEFUND, EXPENSES, ENTRIES } = MoneyCategory;
    const { IN, OUT } = MoneyFlow;

    const amounts = (
      result: gridTmntEntryDataType,
      ids: { potId?: string; elimId?: string },
    ) => ({
      in: getMoney(result, { category: ENTRIES, flow: IN, ...ids }).amount,
      prizeFund: getMoney(result, { category: PRIZEFUND, flow: OUT, ...ids }).amount,
      expenses: getMoney(result, { category: EXPENSES, flow: OUT, ...ids }).amount,
    });

    it("updates the prize funds on a second save when players are added", () => {
      const first = extractDataFromRows(mockPlayerRows.slice(0, 3), tmnt, {});
      const second = extractDataFromRows(mockPlayerRows, withMoneys(first.moneys), {});

      // pot 1: 3 x 20 = 60, then 6 x 20 = 120
      expect(amounts(first, { potId: potId1 })).toEqual({ in: 60, prizeFund: 60, expenses: 0 });
      expect(amounts(second, { potId: potId1 })).toEqual({ in: 120, prizeFund: 120, expenses: 0 });
      // elim 1: 3 x 5 = 15, then 8 x 5 = 40
      expect(amounts(first, { elimId: elimId1 })).toEqual({ in: 15, prizeFund: 15, expenses: 0 });
      expect(amounts(second, { elimId: elimId1 })).toEqual({ in: 40, prizeFund: 40, expenses: 0 });
    });

    it("keeps the saved expenses when a player is removed", () => {
      // player 1 removed: pot 1 in 5 x 20 = 100, elim 1 in 7 x 5 = 35
      const result = extractDataFromRows(mockPlayerRows.slice(1), withMoneys(full.moneys), {});

      expect(amounts(result, { potId: potId1 })).toEqual({ in: 100, prizeFund: 70, expenses: 30 });
      expect(amounts(result, { elimId: elimId1 })).toEqual({ in: 35, prizeFund: 30, expenses: 5 });
    });

    it("gives a negative prize fund when the saved expenses are more than the money in", () => {
      // only player 1: pot 1 in 20, saved expenses 30
      const result = extractDataFromRows([rowCopy(P1)], withMoneys(full.moneys), {});

      expect(amounts(result, { potId: potId1 })).toEqual({ in: 20, prizeFund: -10, expenses: 30 });
    });
  });

  describe("integration", () => {

    it("extracts all data structures when everything is configured", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);

      expect(result.players).toHaveLength(mockPlayerRows.length);
      expect(result.divEntries.length).toBeGreaterThan(0);
      expect(result.potEntries.length).toBeGreaterThan(0);
      expect(result.brktEntries.length).toBeGreaterThan(0);
      expect(result.elimEntries.length).toBeGreaterThan(0);

      expect(result.moneys.some((m) => m.pot_id !== null)).toBe(true);
      expect(result.moneys.some((m) => m.brkt_id !== null)).toBe(true);
      expect(result.moneys.some((m) => m.elim_id !== null)).toBe(true);
    });

    it("only references players from the rows", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockAllBrktsList);
      const playerIds = new Set(mockPlayerRows.map((r) => r.id));

      [
        ...result.divEntries,
        ...result.potEntries,
        ...result.brktEntries,
        ...result.elimEntries,
      ].forEach((entry) => expect(playerIds.has(entry.player_id)).toBe(true));
    });

    it("extracts correctly with only one division configured", () => {
      const tmntFullData = withTmnt((d) => { d.divs = [d.divs[0]]; });

      const result = extractDataFromRows(mockPlayerRows, tmntFullData, mockAllBrktsList);

      expect(result.players).toHaveLength(mockPlayerRows.length);
      // players 1-8 and 9 entered div 1; player 10 (div 2 only) has no entry
      expect(result.divEntries).toHaveLength(9);
      expect(result.divEntries.every((entry) => entry.div_id === divId1)).toBe(true);
      result.moneys.forEach((money, index) => {
        expect(money.sort_order).toBe(index + minSortOrder);
      });
    });
  });
});

// ---------------------------------------------------------------------------
// extractFullBrktsData
// ---------------------------------------------------------------------------

describe("extractFullBrktsData()", () => {

  const emptyBrkts = { oneBrkts: [], brktSeeds: [] };

  describe("validation", () => {

    it.each<[string, unknown]>([
      ["undefined", undefined],
      ["null", null],
      ["an empty record", {}],
      ["an empty array", []],
      [
        "an array of bracket lists",
        [{ brktId: brktId1, brackets: [{ players: [playerId1, playerId2] }] }],
      ],
    ])("returns empty arrays for %s", (_label, input) => {
      expect(extractFullBrktsData(input as AllBrktsList)).toEqual(emptyBrkts);
    });
  });

  describe("one bracket list", () => {

    it("creates a oneBrkt row and linked seed rows for a single bracket", () => {
      const allBrktsList = {
        [brktId1]: {
          brktId: brktId1,
          brackets: [{ players: [playerId1, playerId2, playerId3, playerId4] }],
        },
      } as unknown as AllBrktsList;

      const result = extractFullBrktsData(allBrktsList);

      expect(result.oneBrkts).toHaveLength(1);
      expect(result.oneBrkts[0]).toEqual({
        id: expect.stringMatching(/^obk_/),
        brkt_id: brktId1,
        bindex: 0,
      });

      const oneBrktId = result.oneBrkts[0].id;
      expect(result.brktSeeds).toEqual([
        { one_brkt_id: oneBrktId, seed: 0, player_id: playerId1 },
        { one_brkt_id: oneBrktId, seed: 1, player_id: playerId2 },
        { one_brkt_id: oneBrktId, seed: 2, player_id: playerId3 },
        { one_brkt_id: oneBrktId, seed: 3, player_id: playerId4 },
      ]);
    });

    it("creates no rows when the bracket list has no brackets", () => {
      const allBrktsList = {
        [brktId1]: { brktId: brktId1, brackets: [] },
      } as unknown as AllBrktsList;

      expect(extractFullBrktsData(allBrktsList)).toEqual(emptyBrkts);
    });
  });

  describe("multiple bracket lists", () => {

    const allBrktsList = {
      [brktId1]: {
        brktId: brktId1,
        brackets: [
          { players: [playerId1, playerId2] },
          { players: [playerId3, playerId4] },
        ],
      },
      [brktId2]: {
        brktId: brktId2,
        brackets: [
          { players: [playerId5, playerId6] },
          { players: [playerId7, playerId8] },
        ],
      },
    } as unknown as AllBrktsList;

    it("creates oneBrkts with the correct bracket id and index", () => {
      const result = extractFullBrktsData(allBrktsList);

      expect(result.oneBrkts.map(({ brkt_id, bindex }) => ({ brkt_id, bindex })))
        .toEqual([
          { brkt_id: brktId1, bindex: 0 },
          { brkt_id: brktId1, bindex: 1 },
          { brkt_id: brktId2, bindex: 0 },
          { brkt_id: brktId2, bindex: 1 },
        ]);
    });

    it("gives every oneBrkt a unique id", () => {
      const result = extractFullBrktsData(allBrktsList);
      const ids = result.oneBrkts.map((b) => b.id);

      expect(new Set(ids).size).toBe(4);
    });

    it("links each seed to the oneBrkt it belongs to", () => {
      const result = extractFullBrktsData(allBrktsList);
      const [b0, b1, b2, b3] = result.oneBrkts.map((b) => b.id);

      expect(result.brktSeeds).toEqual([
        { one_brkt_id: b0, seed: 0, player_id: playerId1 },
        { one_brkt_id: b0, seed: 1, player_id: playerId2 },
        { one_brkt_id: b1, seed: 0, player_id: playerId3 },
        { one_brkt_id: b1, seed: 1, player_id: playerId4 },
        { one_brkt_id: b2, seed: 0, player_id: playerId5 },
        { one_brkt_id: b2, seed: 1, player_id: playerId6 },
        { one_brkt_id: b3, seed: 0, player_id: playerId7 },
        { one_brkt_id: b3, seed: 1, player_id: playerId8 },
      ]);
    });
  });

  describe("seed generation", () => {

    it("keeps seeds in the order of the bracket's players", () => {
      const allBrktsList = {
        [brktId1]: {
          brktId: brktId1,
          brackets: [{ players: [playerId8, playerId4, playerId2, playerId6] }],
        },
      } as unknown as AllBrktsList;

      const result = extractFullBrktsData(allBrktsList);

      expect(result.brktSeeds.map((s) => [s.seed, s.player_id])).toEqual([
        [0, playerId8],
        [1, playerId4],
        [2, playerId2],
        [3, playerId6],
      ]);
    });
  });

  describe("error handling", () => {

    it("returns empty arrays when an exception is thrown", () => {
      const allBrktsList = {
        [brktId1]: { brktId: brktId1, brackets: null },
      } as unknown as AllBrktsList;

      expect(extractFullBrktsData(allBrktsList)).toEqual(emptyBrkts);
    });

    it("discards partial results when a later bracket list throws", () => {
      const allBrktsList = {
        [brktId1]: { brktId: brktId1, brackets: [{ players: [playerId1, playerId2] }] },
        [brktId2]: { brktId: brktId2, brackets: [null] },
      } as unknown as AllBrktsList;

      expect(extractFullBrktsData(allBrktsList)).toEqual(emptyBrkts);
    });
  });

  // the mock's oneBrkts and brktSeeds, loaded into BracketLists the same way
  // the app does when scores are entered (BracketList initialData)
  describe("with the mockTmntFullData brackets and seeds", () => {

    const brktGameNums: [string, number[]][] = [
      [brktId1, defaultSquadGameNums],
      [brktId2, gameNums4To6],
      [brktId3, defaultSquadGameNums],
      [brktId4, gameNums4To6],
    ];

    const loadAllBrktsList = (): AllBrktsList =>
      Object.fromEntries(
        brktGameNums.map(([brktId, gameNums]) => {
          const divId = full.brkts.find((b) => b.id === brktId)!.div_id;
          const list = new BracketList(brktId, 2, 3, gameNums, mockByePlayer, {
            tmntFullData: full,
            divId,
          });
          return [brktId, list];
        }),
      );

    // player ids in seed order, one array per oneBrkt, in bindex order
    const mockSeedsByBracket = (brktId: string): string[][] =>
      full.oneBrkts
        .filter((ob) => ob.brkt_id === brktId)
        .sort((a, b) => a.bindex - b.bindex)
        .map((ob) =>
          full.brktSeeds
            .filter((seed) => seed.one_brkt_id === ob.id)
            .sort((a, b) => a.seed - b.seed)
            .map((seed) => seed.player_id),
        );

    const resultSeedsByBracket = (
      result: ReturnType<typeof extractFullBrktsData>,
      brktId: string,
    ): string[][] =>
      result.oneBrkts
        .filter((ob) => ob.brkt_id === brktId)
        .sort((a, b) => a.bindex - b.bindex)
        .map((ob) =>
          result.brktSeeds
            .filter((seed) => seed.one_brkt_id === ob.id)
            .sort((a, b) => a.seed - b.seed)
            .map((seed) => seed.player_id),
        );

    it("has 8 oneBrkts with 8 seeds each, every player once per bracket, in the mock", () => {
      [brktId1, brktId2, brktId3, brktId4].forEach((brktId) => {
        const brackets = mockSeedsByBracket(brktId);

        expect(brackets).toHaveLength(8);
        brackets.forEach((players) => {
          expect(players).toHaveLength(8);
          expect([...players].sort()).toEqual(
            [playerId1, playerId2, playerId3, playerId4,
              playerId5, playerId6, playerId7, playerId8].sort(),
          );
        });
      });
    });

    it("creates one oneBrkt per mock oneBrkt (32) and one seed per mock seed (256)", () => {
      const result = extractFullBrktsData(loadAllBrktsList());

      expect(result.oneBrkts).toHaveLength(full.oneBrkts.length);
      expect(result.brktSeeds).toHaveLength(full.brktSeeds.length);
    });

    it.each([brktId1, brktId2, brktId3, brktId4])(
      "keeps the mock's brackets and seed order for %s",
      (brktId) => {
        const result = extractFullBrktsData(loadAllBrktsList());

        expect(resultSeedsByBracket(result, brktId)).toEqual(mockSeedsByBracket(brktId));
      },
    );

    it("gives every oneBrkt a new id and links every seed to one of them", () => {
      const result = extractFullBrktsData(loadAllBrktsList());
      const oneBrktIds = new Set(result.oneBrkts.map((ob) => ob.id));

      expect(oneBrktIds.size).toBe(result.oneBrkts.length);
      result.oneBrkts.forEach((ob) => expect(ob.id).toMatch(/^obk_/));
      result.brktSeeds.forEach((seed) => expect(oneBrktIds.has(seed.one_brkt_id)).toBe(true));
    });
  });
});
