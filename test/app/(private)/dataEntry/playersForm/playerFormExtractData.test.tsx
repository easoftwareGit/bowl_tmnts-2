// test/app/(private)/dataEntry/playersForm/extractData.test.tsx
// tests for src/app/(private)/dataEntry/playersForm/extractData.tsx

import type {
  dataOneTmntType,
  gridTmntEntryDataType,
  tmntMoneyType,
} from "@/lib/types/types";
import type { playerEntryRow } from "@/app/(private)/dataEntry/playersForm/populatePlayerRows";
import {
  brkt1NumColName,
  brkt2NumColName,
  mockDataOneTmnt,
  mockPlayerRows,
} from "../../../../mocks/tmnts/playerEntries/mockPlayerEntries";
import {
  brktId1,
  brktId2,
  divId1,
  divId2,
  elimId1,
  elimId2,
  mockByePlayer,
  playerId1,
  playerId2,
  playerId3,
  playerId4,
  playerId5,
  playerId6,
  playerId7,
  playerId8,
  playerId10,
  potId1,
  potId2,
  squadId1,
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
  timeStampColName,
} from "@/app/(private)/dataEntry/playersForm/sfCreatePlayerColumns";
import { defaultBrktPlayers } from "@/lib/db/initVals";
import { minSortOrder } from "@/lib/validation/constants";
import { MoneyDescrip, MoneyFlow } from "@prisma/client";
import { cloneDeep } from "lodash";

const mockBtDbUuid = btDbUuid as unknown as jest.Mock;

// ---------------------------------------------------------------------------
// shared mock data + helpers
// ---------------------------------------------------------------------------

const AMY = 0;
const BETTY = 1;
const CAROL = 2;

const tmnt = mockDataOneTmnt;
const evt = tmnt.events[0];
const lineage = Number(evt.lineage);
const other = Number(evt.other);
const expenses = Number(evt.expenses);
const eventExpenses = lineage + other + expenses;

const mockBracketLists: BracketList[] = [];
const mockBracketList1 = new BracketList(
  brktId1, 2, 3, defaultSquadGameNums, mockByePlayer,
);
mockBracketList1.calcTotalBrkts(mockPlayerRows);
const gameNums4To6 = [4, 5, 6];
const mockBracketList2 = new BracketList(
  brktId2, 2, 3, gameNums4To6, mockByePlayer,
);
mockBracketList2.calcTotalBrkts(mockPlayerRows);
mockBracketLists.push(mockBracketList1, mockBracketList2);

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

const rowCopy = (index: number): playerEntryRow =>
  cloneDeep(mockPlayerRows[index]);

const withTmnt = (
  mutate: (data: dataOneTmntType) => void,
): dataOneTmntType => {
  const data = cloneDeep(tmnt);
  mutate(data);
  return data;
};

// $0 division fee rule:
// a $0 division fee is an entry only when the tournament has exactly one
// event and that event's entry fee is $0 (league night). Otherwise $0 is blank.
type EntryFee = dataOneTmntType["events"][number]["entry_fee"];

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

const brktNumCol = (brktId: string) => `${brktId}${brktsColNameEnd}`;

const brktFee = (brktId: string): number =>
  Number(tmnt.brkts.find((brkt) => brkt.id === brktId)?.fee);

type MoneyMatch = {
  descrip: MoneyDescrip;
  flow: MoneyFlow;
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
      m.descrip === match.descrip &&
      m.flow === match.flow &&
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

    it.each<[string, playerEntryRow[], dataOneTmntType, BracketList[]]>([
      ["rows is empty", [], tmnt, []],
      ["rows is null", null as unknown as playerEntryRow[], tmnt, []],
      ["oneTmntData is an empty object", mockPlayerRows, {} as dataOneTmntType, []],
      ["oneTmntData is null", mockPlayerRows, null as unknown as dataOneTmntType, []],
      ["brktLists is null", mockPlayerRows, tmnt, null as unknown as BracketList[]],
      ["there are 0 events", mockPlayerRows, withTmnt((d) => { d.events = []; }), []],
      ["there are 0 squads", mockPlayerRows, withTmnt((d) => { d.squads = []; }), []],
      ["there are 0 divisions", mockPlayerRows, withTmnt((d) => { d.divs = []; }), []],
      [
        "pots is missing",
        mockPlayerRows,
        withTmnt((d) => { d.pots = undefined as unknown as typeof d.pots; }),
        [],
      ],
      [
        "brkts is missing",
        mockPlayerRows,
        withTmnt((d) => { d.brkts = undefined as unknown as typeof d.brkts; }),
        [],
      ],
      [
        "elims is missing",
        mockPlayerRows,
        withTmnt((d) => { d.elims = undefined as unknown as typeof d.elims; }),
        [],
      ],
      ["event id is invalid", mockPlayerRows, withTmnt((d) => { d.events[0].id = "bad_event_id"; }), []],
      ["squad id is invalid", mockPlayerRows, withTmnt((d) => { d.squads[0].id = "bad_squad_id"; }), []],
      ["division id is invalid", mockPlayerRows, withTmnt((d) => { d.divs[0].id = "bad_div_id"; }), []],
    ])("returns an empty result when %s", (_label, rows, data, lists) => {
      expect(extractDataFromRows(rows, data, lists)).toEqual(emptyResult);
    });

    it.each<[string, (d: dataOneTmntType) => void]>([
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
        mockBracketLists,
      );

      expect(result.players).toHaveLength(mockPlayerRows.length);
    });

    it("passes validation with an empty brktLists array", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, []);
      expect(result.players).toHaveLength(mockPlayerRows.length);
    });

    it("does not mutate the input rows or tournament data", () => {
      const rows = cloneDeep(mockPlayerRows);
      const data = cloneDeep(tmnt);

      extractDataFromRows(rows, data, mockBracketLists);

      expect(rows).toEqual(mockPlayerRows);
      expect(data).toEqual(tmnt);
    });
  });

  describe("players", () => {

    it("creates one player per row, in row order", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, []);

      expect(result.players.map((p) => p.id)).toEqual(
        mockPlayerRows.map((r) => r.id),
      );
    });

    it("copies player fields correctly", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, []);
      const player = result.players.find((p) => p.id === playerId1);

      expect(player).toMatchObject({
        id: playerId1,
        squad_id: squadId1,
        first_name: "Amy",
        last_name: "Davis",
        average: 212,
        lane: 29,
        position: "X",
      });
    });

    it("assigns every player to the first squad", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, []);
      expect(result.players.every((p) => p.squad_id === squadId1)).toBe(true);
    });

    it("creates a player even when the row has no entries", () => {
      const result = extractDataFromRows([rowCopy(BETTY)], tmnt, []);
      expect(result.players).toHaveLength(1);
      expect(result.players[0].id).toBe(playerId2);
    });
  });

  describe("division entries", () => {

    const div1FeeCol = entryFeeColName(divId1);
    const div2FeeCol = entryFeeColName(divId2);

    const getEventPrizeFund = (result: gridTmntEntryDataType) =>
      getMoney(result, { descrip: MoneyDescrip.PRIZEFUND, flow: MoneyFlow.OUT });

    it("creates no division entry when player has no division fees", () => {
      const result = extractDataFromRows([rowCopy(BETTY)], tmnt, []);
      expect(result.divEntries).toHaveLength(0);
    });

    it("creates one division entry when player enters one division", () => {
      const result = extractDataFromRows([rowCopy(AMY)], tmnt, []);

      expect(result.divEntries).toHaveLength(1);
      expect(result.divEntries[0]).toMatchObject({
        player_id: playerId1,
        div_id: divId1,
        squad_id: squadId1,
        fee: "85",
        hdcp: 0,
      });
      expect(result.divEntries[0].id).toMatch(/^den_/);
    });

    it("creates a division entry when only the second division has data", () => {
      const row = rowCopy(CAROL);
      row[div1FeeCol] = "";
      row[div2FeeCol] = 85;

      const result = extractDataFromRows([row], tmnt, []);

      expect(result.divEntries).toHaveLength(1);
      expect(result.divEntries[0]).toMatchObject({
        div_id: divId2,
        hdcp: row[divEntryHdcpColName(divId2)],
      });
    });

    it("creates two division entries when both division fees are entered", () => {
      const result = extractDataFromRows([rowCopy(CAROL)], tmnt, []);

      expect(result.divEntries).toHaveLength(2);
      expect(result.divEntries.every((d) => d.player_id === playerId3)).toBe(true);
      expect(result.divEntries.map((d) => d.div_id).sort()).toEqual(
        [divId1, divId2].sort(),
      );
    });

    it("stores the handicap value for the handicap division", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, []);
      const hdcpEntry = result.divEntries.find(
        (d) => d.player_id === playerId3 && d.div_id === divId2,
      );

      expect(hdcpEntry?.hdcp).toBe(18);
    });

    it("gives every division entry a unique id", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, []);
      const ids = result.divEntries.map((d) => d.id);

      expect(new Set(ids).size).toBe(ids.length);
    });

    it("ignores fee columns for divisions not in the tournament", () => {
      const oneTmntData = withTmnt((d) => { d.divs = [d.divs[0]]; });

      const result = extractDataFromRows([rowCopy(CAROL)], oneTmntData, []);

      expect(result.divEntries).toHaveLength(1);
      expect(result.divEntries[0].div_id).toBe(divId1);
    });

    it("leaves lineage, other and expenses at 0 when no division fees exist", () => {
      const result = extractDataFromRows([rowCopy(BETTY)], tmnt, []);

      expect(getMoney(result, { descrip: MoneyDescrip.LINEAGE, flow: MoneyFlow.OUT }).amount).toBe(0);
      expect(getMoney(result, { descrip: MoneyDescrip.OTHER, flow: MoneyFlow.OUT }).amount).toBe(0);
      expect(getMoney(result, { descrip: MoneyDescrip.EXPENSES, flow: MoneyFlow.OUT }).amount).toBe(0);
      expect(getEventPrizeFund(result).amount).toBe(0);
    });

    it("allocates one division fee to lineage, other, expenses and prize fund", () => {
      const result = extractDataFromRows([rowCopy(AMY)], tmnt, []);

      // 85 - lineage 21 - other 2 - expenses 5 = 57
      expect(getEventPrizeFund(result).amount).toBe(57);
    });

    it("only charges lineage, other and expenses once when player enters two divisions", () => {
      const result = extractDataFromRows([rowCopy(CAROL)], tmnt, []);

      expect(getMoney(result, { descrip: MoneyDescrip.LINEAGE, flow: MoneyFlow.OUT }).amount).toBe(lineage);
      expect(getMoney(result, { descrip: MoneyDescrip.OTHER, flow: MoneyFlow.OUT }).amount).toBe(other);
      expect(getMoney(result, { descrip: MoneyDescrip.EXPENSES, flow: MoneyFlow.OUT }).amount).toBe(expenses);

      // Div 1: 85 - 21 - 2 - 5 = 57, Div 2: 85 full amount -> 142
      expect(getEventPrizeFund(result).amount).toBe(142);
    });

    it("deducts event expenses once when the two division fees differ", () => {
      const row = rowCopy(CAROL);
      row[div1FeeCol] = 40;
      row[div2FeeCol] = 85;

      const result = extractDataFromRows([row], tmnt, []);

      expect(getEventPrizeFund(result).amount).toBe(40 + 85 - eventExpenses);
    });

    it("treats a negative division fee as not entered", () => {
      const row = rowCopy(AMY);
      row[div1FeeCol] = -5;

      const result = extractDataFromRows([row], leagueNightTmnt, []);

      expect(result.divEntries).toHaveLength(0);
    });

    it("takes event expenses from the highest fee when the second division costs more", () => {
      const row = rowCopy(CAROL);
      row[div1FeeCol] = 0;
      row[div2FeeCol] = 85;

      const result = extractDataFromRows([row], tmnt, []);

      // expenses come out of div2 (85), div1 (0) adds nothing
      expect(getMoney(result, { descrip: MoneyDescrip.LINEAGE, flow: MoneyFlow.OUT }).amount).toBe(lineage);
      expect(getEventPrizeFund(result).amount).toBe(85 - eventExpenses);
    });

    it("accumulates event out flows across all players", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, []);

      // players charged event expenses: highest division fee > 0
      const highestFeeByPlayer = new Map<string, number>();
      result.divEntries.forEach((d) => {
        highestFeeByPlayer.set(
          d.player_id,
          Math.max(highestFeeByPlayer.get(d.player_id) ?? 0, Number(d.fee)),
        );
      });
      const playersWithDivEntry = [...highestFeeByPlayer.values()]
        .filter((fee) => fee > 0).length;
      const totalDivFees = sumCol(mockPlayerRows, div1FeeCol) +
        sumCol(mockPlayerRows, div2FeeCol);

      expect(getMoney(result, { descrip: MoneyDescrip.LINEAGE, flow: MoneyFlow.OUT }).amount)
        .toBe(playersWithDivEntry * lineage);
      expect(getMoney(result, { descrip: MoneyDescrip.OTHER, flow: MoneyFlow.OUT }).amount)
        .toBe(playersWithDivEntry * other);
      expect(getMoney(result, { descrip: MoneyDescrip.EXPENSES, flow: MoneyFlow.OUT }).amount)
        .toBe(playersWithDivEntry * expenses);
      expect(getEventPrizeFund(result).amount)
        .toBe(totalDivFees - playersWithDivEntry * eventExpenses);
    });
  });

  describe("division $0 rule", () => {

    const div1FeeCol = entryFeeColName(divId1);
    const div2FeeCol = entryFeeColName(divId2);

    const getEventMoney = (result: gridTmntEntryDataType, descrip: MoneyDescrip) =>
      getMoney(result, { descrip, flow: MoneyFlow.OUT }).amount;

    const getDivEntriesIn = (result: gridTmntEntryDataType, divId: string) =>
      result.moneys.find(
        (m) => m.descrip === MoneyDescrip.ENTRIES && m.flow === MoneyFlow.IN &&
          isEventLevel(m) && m.div_id === divId,
      )?.amount;

    // league night: in the division, paid nothing
    it.each<[string, unknown]>([
      ["the number 0", 0],
      ["the text 0", "0"],
      ["the text 0.00", "0.00"],
      ["the text $0.00", "$0.00"],
    ])("creates a $0 division entry on league night for %s", (_label, fee) => {
      const row = rowCopy(AMY);
      row[div1FeeCol] = fee;

      const result = extractDataFromRows([row], leagueNightTmnt, []);

      expect(result.divEntries).toHaveLength(1);
      expect(result.divEntries[0]).toMatchObject({ div_id: divId1, fee: "0" });
    });

    it.each<[string, dataOneTmntType]>([
      ["the event has an entry fee", paidTmnt],
      ["there are two events", twoEventTmnt],
    ])("creates no division entry for a $0 fee when %s", (_label, oneTmntData) => {
      const row = rowCopy(AMY);
      row[div1FeeCol] = 0;

      const result = extractDataFromRows([row], oneTmntData, []);

      expect(result.divEntries).toHaveLength(0);
      // the player is still created
      expect(result.players).toHaveLength(1);
    });

    it("keeps the paid division and drops the $0 one when $0 is not allowed", () => {
      const row = rowCopy(CAROL);
      row[div1FeeCol] = 0;
      row[div2FeeCol] = 85;

      const result = extractDataFromRows([row], paidTmnt, []);

      expect(result.divEntries).toHaveLength(1);
      expect(result.divEntries[0]).toMatchObject({ div_id: divId2, fee: "85" });
    });

    it("keeps both divisions on league night when one is $0 and one is paid", () => {
      const row = rowCopy(CAROL);
      row[div1FeeCol] = 0;
      row[div2FeeCol] = 85;

      const result = extractDataFromRows([row], leagueNightTmnt, []);

      const entries = result.divEntries.map((d) => [d.div_id, d.fee]);
      expect(entries).toHaveLength(2);
      expect(entries).toEqual(expect.arrayContaining([
        [divId1, "0"],
        [divId2, "85"],
      ]));
      // the paid division still pays the event expenses, once
      expect(getEventMoney(result, MoneyDescrip.LINEAGE)).toBe(lineage);
      expect(getEventMoney(result, MoneyDescrip.PRIZEFUND)).toBe(85 - eventExpenses);
    });

    it("charges no event expenses when the player's only division is $0 on league night", () => {
      const row = rowCopy(AMY);
      row[div1FeeCol] = 0;

      const result = extractDataFromRows([row], leagueNightTmnt, []);

      expect(result.divEntries).toHaveLength(1);
      expect(getEventMoney(result, MoneyDescrip.LINEAGE)).toBe(0);
      expect(getEventMoney(result, MoneyDescrip.OTHER)).toBe(0);
      expect(getEventMoney(result, MoneyDescrip.EXPENSES)).toBe(0);
      expect(getEventMoney(result, MoneyDescrip.PRIZEFUND)).toBe(0);
    });

    it("charges no event expenses and adds no division money for a $0 fee when $0 is not allowed", () => {
      const row = rowCopy(AMY);
      row[div1FeeCol] = 0;

      const result = extractDataFromRows([row], paidTmnt, []);

      expect(getEventMoney(result, MoneyDescrip.LINEAGE)).toBe(0);
      expect(getEventMoney(result, MoneyDescrip.PRIZEFUND)).toBe(0);
      expect(getDivEntriesIn(result, divId1)).toBe(0);
    });

    // pots, brackets and eliminators: 0 is never an entry, even on league night
    it("still skips a $0 pot and eliminator on league night", () => {
      const row = rowCopy(AMY);
      row[entryFeeColName(potId1)] = 0;
      row[entryFeeColName(elimId1)] = 0;

      const result = extractDataFromRows([row], leagueNightTmnt, []);

      expect(result.potEntries.some((p) => p.pot_id === potId1)).toBe(false);
      expect(result.elimEntries.some((e) => e.elim_id === elimId1)).toBe(false);
    });

    it("still skips a bracket count of 0 on league night", () => {
      const row = rowCopy(AMY);
      row[brkt1NumColName] = 0;
      row[brkt2NumColName] = "";

      const result = extractDataFromRows([row], leagueNightTmnt, mockBracketLists);

      expect(result.brktEntries).toHaveLength(0);
    });

    it("handles a league night with no tournament fees but brackets, pots and eliminators", () => {
      const leagueNight = withTmnt((d) => {
        d.events[0].entry_fee = "0" as EntryFee;
        d.events[0].lineage = 0 as unknown as typeof d.events[0]["lineage"];
        d.events[0].other = 0 as unknown as typeof d.events[0]["other"];
        d.events[0].expenses = 0 as unknown as typeof d.events[0]["expenses"];
        d.events[0].added_money = 0 as unknown as typeof d.events[0]["added_money"];
      });
      const rows = mockPlayerRows.map((r) => {
        const row = cloneDeep(r);
        if (row[div1FeeCol] !== "" && row[div1FeeCol] != null) row[div1FeeCol] = 0;
        if (row[div2FeeCol] !== "" && row[div2FeeCol] != null) row[div2FeeCol] = 0;
        return row;
      });

      const result = extractDataFromRows(rows, leagueNight, mockBracketLists);

      // players are still in their divisions
      expect(result.divEntries.length).toBeGreaterThan(0);
      expect(result.divEntries.every((d) => d.fee === "0")).toBe(true);

      // no event money in or out
      result.moneys.filter(isEventLevel).forEach((m) => expect(m.amount).toBe(0));

      // side games still work
      expect(result.potEntries.length).toBeGreaterThan(0);
      expect(result.brktEntries.length).toBeGreaterThan(0);
      expect(result.elimEntries.length).toBeGreaterThan(0);
      expect(getMoney(result, { descrip: MoneyDescrip.PRIZEFUND, flow: MoneyFlow.OUT, potId: potId1 }).amount)
        .toBe(sumCol(rows, entryFeeColName(potId1)));
    });
  });

  describe("pot entries", () => {

    const pot1FeeCol = entryFeeColName(potId1);
    const pot2FeeCol = entryFeeColName(potId2);

    const getPotPrizeFund = (result: gridTmntEntryDataType, potId: string) =>
      getMoney(result, { descrip: MoneyDescrip.PRIZEFUND, flow: MoneyFlow.OUT, potId });

    it("creates no pot entries when tournament has 0 pots", () => {
      const oneTmntData = withTmnt((d) => { d.pots = []; });
      const result = extractDataFromRows(mockPlayerRows, oneTmntData, []);

      expect(result.potEntries).toHaveLength(0);
    });

    it("creates no pot entries when player has no pot fees", () => {
      const result = extractDataFromRows([rowCopy(BETTY)], tmnt, []);
      expect(result.potEntries).toHaveLength(0);
    });

    it("creates one pot entry when player enters one pot", () => {
      const result = extractDataFromRows([rowCopy(AMY)], tmnt, []);

      expect(result.potEntries).toHaveLength(1);
      expect(result.potEntries[0]).toMatchObject({
        player_id: playerId1,
        pot_id: potId1,
        fee: "20",
      });
      expect(result.potEntries[0].id).toMatch(/^pen_/);
    });

    it("creates one pot entry when only the second pot has data", () => {
      const row = rowCopy(CAROL);
      row[pot1FeeCol] = "";
      row[pot2FeeCol] = 20;

      const result = extractDataFromRows([row], tmnt, []);

      expect(result.potEntries).toHaveLength(1);
      expect(result.potEntries[0].pot_id).toBe(potId2);
    });

    it("creates two pot entries when both pot fees are entered", () => {
      const result = extractDataFromRows([rowCopy(CAROL)], tmnt, []);

      expect(result.potEntries).toHaveLength(2);
      expect(result.potEntries.every((p) => p.player_id === playerId3)).toBe(true);
    });

    it.each<[string, string | number]>([
      ["0", 0],
      ["'0'", "0"],
      ["blank", ""],
      ["text", "abc"],
    ])("skips a pot fee of %s", (_label, value) => {
      const row = rowCopy(AMY);
      row[pot1FeeCol] = value;

      const result = extractDataFromRows([row], tmnt, []);

      expect(result.potEntries.some((p) => p.pot_id === potId1)).toBe(false);
      expect(getPotPrizeFund(result, potId1).amount).toBe(0);
    });

    it("stores the pot fee as a plain number string", () => {
      const row = rowCopy(AMY);
      row[pot1FeeCol] = "20.00";

      const result = extractDataFromRows([row], tmnt, []);

      expect(result.potEntries[0].fee).toBe("20");
    });

    it("updates each pot prize fund independently", () => {
      const result = extractDataFromRows([rowCopy(CAROL)], tmnt, []);

      expect(getPotPrizeFund(result, potId1).amount).toBe(20);
      expect(getPotPrizeFund(result, potId2).amount).toBe(20);
    });

    it("accumulates pot prize fund totals across players", () => {
      const rows = [rowCopy(AMY), rowCopy(CAROL), rowCopy(3)];
      const result = extractDataFromRows(rows, tmnt, []);

      expect(getPotPrizeFund(result, potId1).amount).toBe(60);
    });

    it("pays the whole pot fee to the prize fund and nothing to pot expenses", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, []);

      [potId1, potId2].forEach((potId) => {
        expect(getPotPrizeFund(result, potId).amount)
          .toBe(sumCol(mockPlayerRows, entryFeeColName(potId)));
        expect(getMoney(result, { descrip: MoneyDescrip.EXPENSES, flow: MoneyFlow.OUT, potId }).amount)
          .toBe(0);
      });
    });

    it("assigns pot money rows to the pot's division", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, []);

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
      descrip: MoneyDescrip,
      brktId: string,
    ) => getMoney(result, { descrip, flow: MoneyFlow.OUT, brktId });

    it("creates no bracket entries when tournament has 0 brackets", () => {
      const oneTmntData = withTmnt((d) => { d.brkts = []; });
      const result = extractDataFromRows(mockPlayerRows, oneTmntData, []);

      expect(result.brktEntries).toHaveLength(0);
      expect(result.moneys.some((m) => m.brkt_id !== null)).toBe(false);
    });

    it("creates no bracket entries when player has no bracket data", () => {
      const result = extractDataFromRows([rowCopy(BETTY)], tmnt, mockBracketLists);
      expect(result.brktEntries).toHaveLength(0);
    });

    it("creates one bracket entry with all fields when player enters one bracket", () => {
      const row = rowCopy(AMY);
      row[brkt2NumColName] = "";

      const result = extractDataFromRows([row], tmnt, mockBracketLists);

      expect(result.brktEntries).toHaveLength(1);
      expect(result.brktEntries[0]).toMatchObject({
        player_id: playerId1,
        brkt_id: brktId1,
        num_brackets: Number(row[brkt1NumColName]),
        fee: String(Number(row[brkt1NumColName]) * brktFee(brktId1)),
        time_stamp: row[timeStampColName(brktId1)],
      });
      expect(result.brktEntries[0].id).toMatch(/^ben_/);
    });

    it("calculates the bracket entry fee as number of brackets times bracket fee", () => {
      const row = rowCopy(AMY);
      row[brkt2NumColName] = "";
      row[brkt1NumColName] = 10;
      delete row[entryFeeColName(brktId1)]; // fee column is not used

      const result = extractDataFromRows([row], tmnt, []);

      expect(result.brktEntries[0].fee).toBe(String(10 * brktFee(brktId1)));
    });

    it("matches the grid's calculated fee column for every bracket entry", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);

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
      const row = rowCopy(AMY);
      row[brkt1NumColName] = value;
      row[brkt2NumColName] = "";

      const result = extractDataFromRows([row], tmnt, mockBracketLists);

      expect(result.brktEntries).toHaveLength(0);
    });

    it("creates one bracket entry when only the second bracket has data", () => {
      const row = rowCopy(CAROL);
      row[brkt1NumColName] = "";
      row[brkt2NumColName] = 2;

      const result = extractDataFromRows([row], tmnt, mockBracketLists);

      expect(result.brktEntries).toHaveLength(1);
      expect(result.brktEntries[0].brkt_id).toBe(brktId2);
    });

    it("creates two bracket entries when both bracket columns have data", () => {
      const result = extractDataFromRows([rowCopy(AMY)], tmnt, mockBracketLists);
      expect(result.brktEntries).toHaveLength(2);
    });

    it("splits bracket money between prize fund and expenses", () => {
      const row = rowCopy(AMY);
      row[brkt2NumColName] = "";
      const numBrkts = Number(row[brkt1NumColName]);
      const fee = brktFee(brktId1);

      // no bracket lists -> no refunds
      const result = extractDataFromRows([row], tmnt, []);

      expect(getBrktMoney(result, MoneyDescrip.PRIZEFUND, brktId1).amount)
        .toBeCloseTo(numBrkts * fee * (defaultBrktPlayers - 1) / defaultBrktPlayers);
      expect(getBrktMoney(result, MoneyDescrip.EXPENSES, brktId1).amount)
        .toBeCloseTo(numBrkts * fee / defaultBrktPlayers);
      expect(getBrktMoney(result, MoneyDescrip.REFUNDS, brktId1).amount).toBe(0);
    });

    it("calculates refunds for brackets beyond the total number of brackets", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);
      const entry = result.brktEntries.find(
        (b) => b.player_id === playerId10 && b.brkt_id === brktId1,
      );

      expect(entry).toBeDefined();
      expect(entry!.num_refunds).toBeGreaterThan(0);
      expect(entry!.num_refunds).toBe(
        entry!.num_brackets - mockBracketList1.totalBrackets,
      );
    });

    it("calculates no refunds when there is no bracket list for the bracket", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, []);

      expect(result.brktEntries.every((b) => b.num_refunds === 0)).toBe(true);
      expect(getBrktMoney(result, MoneyDescrip.REFUNDS, brktId1).amount).toBe(0);
    });

    it("sets the refunds money row to total refunds times the bracket fee", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);
      const totalRefunds = result.brktEntries
        .filter((b) => b.brkt_id === brktId1)
        .reduce((total, b) => total + b.num_refunds, 0);

      expect(totalRefunds).toBeGreaterThan(0);
      expect(getBrktMoney(result, MoneyDescrip.REFUNDS, brktId1).amount)
        .toBeCloseTo(totalRefunds * brktFee(brktId1));
    });

    it.each([brktId1, brktId2])(
      "pays out every bracket dollar taken in for %s",
      (brktId) => {
        const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);
        const totalBrkts = sumCol(mockPlayerRows, brktNumCol(brktId));

        const paidOut =
          (getBrktMoney(result, MoneyDescrip.PRIZEFUND, brktId).amount ?? 0) +
          (getBrktMoney(result, MoneyDescrip.EXPENSES, brktId).amount ?? 0) +
          (getBrktMoney(result, MoneyDescrip.REFUNDS, brktId).amount ?? 0);

        expect(paidOut).toBeCloseTo(totalBrkts * brktFee(brktId));
      },
    );

    it("keeps prize fund at (players - 1) times expenses", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);

      expect(getBrktMoney(result, MoneyDescrip.PRIZEFUND, brktId1).amount).toBeCloseTo(
        (defaultBrktPlayers - 1) *
          (getBrktMoney(result, MoneyDescrip.EXPENSES, brktId1).amount ?? 0),
      );
    });

    it("assigns bracket money rows to the bracket's division", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);

      tmnt.brkts.forEach((brkt) => {
        result.moneys
          .filter((m) => m.brkt_id === brkt.id)
          .forEach((m) => expect(m.div_id).toBe(brkt.div_id));
      });
    });
  });

  describe("eliminator entries", () => {

    const elim1FeeCol = entryFeeColName(elimId1);
    const elim2FeeCol = entryFeeColName(elimId2);

    const getElimPrizeFund = (result: gridTmntEntryDataType, elimId: string) =>
      getMoney(result, { descrip: MoneyDescrip.PRIZEFUND, flow: MoneyFlow.OUT, elimId });

    it("creates no eliminator entries when tournament has 0 eliminators", () => {
      const oneTmntData = withTmnt((d) => { d.elims = []; });
      const result = extractDataFromRows(mockPlayerRows, oneTmntData, []);

      expect(result.elimEntries).toHaveLength(0);
      expect(result.moneys.some((m) => m.elim_id !== null)).toBe(false);
    });

    it("creates no eliminator entries when player has no eliminator fees", () => {
      const result = extractDataFromRows([rowCopy(BETTY)], tmnt, []);
      expect(result.elimEntries).toHaveLength(0);
    });

    it("creates one eliminator entry when the second eliminator is blank", () => {
      const row = rowCopy(AMY);
      row[elim2FeeCol] = "";

      const result = extractDataFromRows([row], tmnt, []);

      expect(result.elimEntries).toHaveLength(1);
      expect(result.elimEntries[0]).toMatchObject({
        player_id: playerId1,
        elim_id: elimId1,
        fee: String(row[elim1FeeCol]),
      });
      expect(result.elimEntries[0].id).toMatch(/^een_/);
    });

    it("creates one eliminator entry when only the second eliminator has data", () => {
      const row = rowCopy(AMY);
      row[elim1FeeCol] = "";
      row[elim2FeeCol] = 20;

      const result = extractDataFromRows([row], tmnt, []);

      expect(result.elimEntries).toHaveLength(1);
      expect(result.elimEntries[0].elim_id).toBe(elimId2);
    });

    it.each<[string, string | number]>([
      ["0", 0],
      ["'0'", "0"],
      ["text", "abc"],
    ])("skips an eliminator fee of %s", (_label, value) => {
      const row = rowCopy(AMY);
      row[elim1FeeCol] = value;

      const result = extractDataFromRows([row], tmnt, []);

      expect(result.elimEntries.some((e) => e.elim_id === elimId1)).toBe(false);
      expect(getElimPrizeFund(result, elimId1).amount).toBe(0);
    });

    it("creates two eliminator entries when both eliminator columns have data", () => {
      const result = extractDataFromRows([rowCopy(AMY)], tmnt, []);
      expect(result.elimEntries).toHaveLength(2);
    });

    it("updates each eliminator prize fund independently", () => {
      const row = rowCopy(AMY);
      const result = extractDataFromRows([row], tmnt, []);

      expect(getElimPrizeFund(result, elimId1).amount).toBe(toNum(row[elim1FeeCol]));
      expect(getElimPrizeFund(result, elimId2).amount).toBe(toNum(row[elim2FeeCol]));
    });

    it("accumulates eliminator prize fund totals across players", () => {
      const rows = [rowCopy(AMY), rowCopy(3), rowCopy(4)];
      const result = extractDataFromRows(rows, tmnt, []);

      expect(getElimPrizeFund(result, elimId1).amount).toBe(10);
    });

    it("assigns eliminator money rows to the eliminator's division", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, []);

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
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);

      // ADDED + one ENTRIES row per div, pot, bracket and eliminator
      expect(inRows(result)).toHaveLength(
        1 + tmnt.divs.length + tmnt.pots.length + tmnt.brkts.length + tmnt.elims.length,
      );
      // 4 event rows + pot (2), bracket (3) and eliminator (2) rows
      expect(outRows(result)).toHaveLength(
        4 + 2 * tmnt.pots.length + 3 * tmnt.brkts.length + 2 * tmnt.elims.length,
      );
    });

    it("creates exactly one ADDED row in the first division with the added money", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);
      const added = getMoney(result, { descrip: MoneyDescrip.ADDED, flow: MoneyFlow.IN });

      expect(added.div_id).toBe(divId1);
      expect(added.amount).toBe(Number(evt.added_money));
    });

    it.each([
      MoneyDescrip.LINEAGE,
      MoneyDescrip.OTHER,
      MoneyDescrip.EXPENSES,
      MoneyDescrip.PRIZEFUND,
    ])("creates exactly one event level %s OUT row in the first division", (descrip) => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);
      const row = getMoney(result, { descrip, flow: MoneyFlow.OUT });

      expect(row.div_id).toBe(divId1);
    });

    it("sets ENTRIES IN amounts to the fee column totals", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);

      tmnt.divs.forEach((div) => {
        const row = result.moneys.find(
          (m) => m.descrip === MoneyDescrip.ENTRIES && m.flow === MoneyFlow.IN &&
            isEventLevel(m) && m.div_id === div.id,
        );
        expect(row?.amount).toBe(sumCol(mockPlayerRows, entryFeeColName(div.id)));
      });
      tmnt.pots.forEach((pot) => {
        expect(getMoney(result, { descrip: MoneyDescrip.ENTRIES, flow: MoneyFlow.IN, potId: pot.id }).amount)
          .toBe(sumCol(mockPlayerRows, entryFeeColName(pot.id)));
      });
      tmnt.brkts.forEach((brkt) => {
        expect(getMoney(result, { descrip: MoneyDescrip.ENTRIES, flow: MoneyFlow.IN, brktId: brkt.id }).amount)
          .toBe(sumCol(mockPlayerRows, entryFeeColName(brkt.id)));
      });
      tmnt.elims.forEach((elim) => {
        expect(getMoney(result, { descrip: MoneyDescrip.ENTRIES, flow: MoneyFlow.IN, elimId: elim.id }).amount)
          .toBe(sumCol(mockPlayerRows, entryFeeColName(elim.id)));
      });
    });

    it("balances division money in and out", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, []);

      const divIn = result.moneys.filter(
        (m) => m.descrip === MoneyDescrip.ENTRIES && m.flow === MoneyFlow.IN && isEventLevel(m),
      );
      const eventOut = result.moneys.filter(
        (m) => m.flow === MoneyFlow.OUT && isEventLevel(m),
      );

      expect(sumAmounts(eventOut)).toBeCloseTo(sumAmounts(divIn));
    });

    it("balances pot and eliminator money in and out", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, []);

      [...tmnt.pots.map((p) => ({ potId: p.id })), ...tmnt.elims.map((e) => ({ elimId: e.id }))]
        .forEach((ids) => {
          const inAmt = getMoney(result, { descrip: MoneyDescrip.ENTRIES, flow: MoneyFlow.IN, ...ids }).amount;
          const outAmt = sumAmounts([
            getMoney(result, { descrip: MoneyDescrip.PRIZEFUND, flow: MoneyFlow.OUT, ...ids }),
            getMoney(result, { descrip: MoneyDescrip.EXPENSES, flow: MoneyFlow.OUT, ...ids }),
          ]);
          expect(outAmt).toBeCloseTo(inAmt ?? 0);
        });
    });

    it("lists all IN rows before all OUT rows", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);
      const firstOut = result.moneys.findIndex((m) => m.flow === MoneyFlow.OUT);

      expect(firstOut).toBe(inRows(result).length);
    });

    it("assigns sequential sort order values starting at minSortOrder", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);

      result.moneys.forEach((money, index) => {
        expect(money.sort_order).toBe(index + minSortOrder);
      });
    });

    it("gives every money row a unique id and the event and squad ids", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);
      const ids = result.moneys.map((m) => m.id);

      expect(new Set(ids).size).toBe(ids.length);
      result.moneys.forEach((m) => {
        expect(m.id).toMatch(/^mon_/);
        expect(m.event_id).toBe(evt.id);
        expect(m.squad_id).toBe(squadId1);
      });
    });

    it("creates only division money rows when no pots, brackets or eliminators exist", () => {
      const oneTmntData = withTmnt((d) => {
        d.pots = [];
        d.brkts = [];
        d.elims = [];
      });

      const result = extractDataFromRows(mockPlayerRows, oneTmntData, []);

      expect(result.moneys.length).toBeGreaterThan(0);
      expect(result.moneys.every(isEventLevel)).toBe(true);
    });

    // needs the parseFee fix (strip $ and ,) - see the review notes
    it("balances division money in and out for a formatted division fee", () => {
      const row = rowCopy(AMY);
      row[entryFeeColName(divId1)] = "$1,085.00";

      const result = extractDataFromRows([row], paidTmnt, []);

      const divIn = result.moneys.filter(
        (m) => m.descrip === MoneyDescrip.ENTRIES && m.flow === MoneyFlow.IN && isEventLevel(m),
      );
      const eventOut = result.moneys.filter(
        (m) => m.flow === MoneyFlow.OUT && isEventLevel(m),
      );

      expect(result.divEntries[0].fee).toBe("1085");
      expect(sumAmounts(divIn)).toBe(1085);
      expect(sumAmounts(eventOut)).toBeCloseTo(sumAmounts(divIn));
    });

    it("only creates division ENTRIES IN rows for divisions in the tournament", () => {
      const oneTmntData = withTmnt((d) => { d.divs = [d.divs[0]]; });

      const result = extractDataFromRows(mockPlayerRows, oneTmntData, []);
      const divIn = result.moneys.filter(
        (m) => m.descrip === MoneyDescrip.ENTRIES && m.flow === MoneyFlow.IN && isEventLevel(m),
      );

      expect(divIn).toHaveLength(1);
      expect(divIn[0].div_id).toBe(divId1);
    });
  });

  describe("integration", () => {

    it("extracts all data structures when everything is configured", () => {
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);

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
      const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);
      const playerIds = new Set(mockPlayerRows.map((r) => r.id));

      [
        ...result.divEntries,
        ...result.potEntries,
        ...result.brktEntries,
        ...result.elimEntries,
      ].forEach((entry) => expect(playerIds.has(entry.player_id)).toBe(true));
    });

    it("extracts correctly with only one division configured", () => {
      const oneTmntData = withTmnt((d) => { d.divs = [d.divs[0]]; });

      const result = extractDataFromRows(mockPlayerRows, oneTmntData, mockBracketLists);

      expect(result.players).toHaveLength(mockPlayerRows.length);
      expect(result.divEntries.length).toBeGreaterThan(0);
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
      ["an empty array", []],
      ["a non-array", {}],
    ])("returns empty arrays for %s", (_label, input) => {
      expect(extractFullBrktsData(input as BracketList[])).toEqual(emptyBrkts);
    });
  });

  describe("one bracket list", () => {

    it("creates a oneBrkt row and linked seed rows for a single bracket", () => {
      const brktLists = [
        {
          brktId: brktId1,
          brackets: [{ players: [playerId1, playerId2, playerId3, playerId4] }],
        },
      ] as unknown as BracketList[];

      const result = extractFullBrktsData(brktLists);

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
      const brktLists = [
        { brktId: brktId1, brackets: [] },
      ] as unknown as BracketList[];

      expect(extractFullBrktsData(brktLists)).toEqual(emptyBrkts);
    });
  });

  describe("multiple bracket lists", () => {

    const brktLists = [
      {
        brktId: brktId1,
        brackets: [
          { players: [playerId1, playerId2] },
          { players: [playerId3, playerId4] },
        ],
      },
      {
        brktId: brktId2,
        brackets: [
          { players: [playerId5, playerId6] },
          { players: [playerId7, playerId8] },
        ],
      },
    ] as unknown as BracketList[];

    it("creates oneBrkts with the correct bracket id and index", () => {
      const result = extractFullBrktsData(brktLists);

      expect(result.oneBrkts.map(({ brkt_id, bindex }) => ({ brkt_id, bindex })))
        .toEqual([
          { brkt_id: brktId1, bindex: 0 },
          { brkt_id: brktId1, bindex: 1 },
          { brkt_id: brktId2, bindex: 0 },
          { brkt_id: brktId2, bindex: 1 },
        ]);
    });

    it("gives every oneBrkt a unique id", () => {
      const result = extractFullBrktsData(brktLists);
      const ids = result.oneBrkts.map((b) => b.id);

      expect(new Set(ids).size).toBe(4);
    });

    it("links each seed to the oneBrkt it belongs to", () => {
      const result = extractFullBrktsData(brktLists);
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
      const brktLists = [
        {
          brktId: brktId1,
          brackets: [{ players: [playerId8, playerId4, playerId2, playerId6] }],
        },
      ] as unknown as BracketList[];

      const result = extractFullBrktsData(brktLists);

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
      const brktLists = [
        { brktId: brktId1, brackets: null },
      ] as unknown as BracketList[];

      expect(extractFullBrktsData(brktLists)).toEqual(emptyBrkts);
    });

    it("discards partial results when a later bracket list throws", () => {
      const brktLists = [
        { brktId: brktId1, brackets: [{ players: [playerId1, playerId2] }] },
        { brktId: brktId2, brackets: [null] },
      ] as unknown as BracketList[];

      expect(extractFullBrktsData(brktLists)).toEqual(emptyBrkts);
    });
  });
});


// // test/app/(private)/dataEntry/playersForm/extractData.test.tsx
// // tests for src/app/(private)/dataEntry/playersForm/extractData.tsx

// import type {
//   dataOneTmntType,
//   gridTmntEntryDataType,
//   tmntMoneyType,
// } from "@/lib/types/types";
// import type { playerEntryRow } from "@/app/(private)/dataEntry/playersForm/populatePlayerRows";
// import {
//   brkt1NumColName,
//   brkt2NumColName,
//   mockDataOneTmnt,
//   mockPlayerRows,
// } from "../../../../mocks/tmnts/playerEntries/mockPlayerEntries";
// import {
//   brktId1,
//   brktId2,
//   divId1,
//   divId2,
//   elimId1,
//   elimId2,
//   mockByePlayer,
//   playerId1,
//   playerId2,
//   playerId3,
//   playerId4,
//   playerId5,
//   playerId6,
//   playerId7,
//   playerId8,
//   playerId10,
//   potId1,
//   potId2,
//   squadId1,
// } from "../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

// // The factory must not reference outer variables (jest.mock is hoisted).
// // A constant default is used while modules load; each test gets a
// // counter-based implementation in beforeEach so generated ids are unique.
// jest.mock("@/lib/uuid", () => ({
//   btDbUuid: jest.fn(
//     (prefix: string) => `${prefix}_00000000000000000000000000000000`,
//   ),
// }));

// import { btDbUuid } from "@/lib/uuid";
// import {
//   extractDataFromRows,
//   extractFullBrktsData,
// } from "@/app/(private)/dataEntry/playersForm/extractData";
// import {
//   BracketList,
//   defaultSquadGameNums,
// } from "@/components/brackets/bracketListClass";
// import {
//   brktsColNameEnd,
//   divEntryHdcpColName,
//   entryFeeColName,
//   timeStampColName,
// } from "@/app/(private)/dataEntry/playersForm/sfCreatePlayerColumns";
// import { defaultBrktPlayers } from "@/lib/db/initVals";
// import { minSortOrder } from "@/lib/validation/constants";
// import { MoneyDescrip, MoneyFlow } from "@prisma/client";
// import { cloneDeep } from "lodash";

// const mockBtDbUuid = btDbUuid as unknown as jest.Mock;

// // ---------------------------------------------------------------------------
// // shared mock data + helpers
// // ---------------------------------------------------------------------------

// const AMY = 0;
// const BETTY = 1;
// const CAROL = 2;

// const tmnt = mockDataOneTmnt;
// const evt = tmnt.events[0];
// const lineage = Number(evt.lineage);
// const other = Number(evt.other);
// const expenses = Number(evt.expenses);
// const eventExpenses = lineage + other + expenses;

// const mockBracketLists: BracketList[] = [];
// const mockBracketList1 = new BracketList(
//   brktId1, 2, 3, defaultSquadGameNums, mockByePlayer,
// );
// mockBracketList1.calcTotalBrkts(mockPlayerRows);
// const gameNums4To6 = [4, 5, 6];
// const mockBracketList2 = new BracketList(
//   brktId2, 2, 3, gameNums4To6, mockByePlayer,
// );
// mockBracketList2.calcTotalBrkts(mockPlayerRows);
// mockBracketLists.push(mockBracketList1, mockBracketList2);

// const emptyResult: gridTmntEntryDataType = {
//   players: [],
//   divEntries: [],
//   potEntries: [],
//   brktEntries: [],
//   elimEntries: [],
//   moneys: [],
// };

// const toNum = (value: unknown): number => {
//   const n = Number(value);
//   return Number.isFinite(n) ? n : 0;
// };

// const sumCol = (rows: playerEntryRow[], colName: string): number =>
//   rows.reduce((total, row) => total + toNum(row[colName]), 0);

// const sumAmounts = (rows: tmntMoneyType[]): number =>
//   rows.reduce((total, row) => total + (row.amount ?? 0), 0);

// const rowCopy = (index: number): playerEntryRow =>
//   cloneDeep(mockPlayerRows[index]);

// const withTmnt = (
//   mutate: (data: dataOneTmntType) => void,
// ): dataOneTmntType => {
//   const data = cloneDeep(tmnt);
//   mutate(data);
//   return data;
// };

// const brktNumCol = (brktId: string) => `${brktId}${brktsColNameEnd}`;

// const brktFee = (brktId: string): number =>
//   Number(tmnt.brkts.find((brkt) => brkt.id === brktId)?.fee);

// type MoneyMatch = {
//   descrip: MoneyDescrip;
//   flow: MoneyFlow;
//   potId?: string;
//   brktId?: string;
//   elimId?: string;
// };

// const findMoneys = (
//   result: gridTmntEntryDataType,
//   match: MoneyMatch,
// ): tmntMoneyType[] =>
//   result.moneys.filter(
//     (m) =>
//       m.descrip === match.descrip &&
//       m.flow === match.flow &&
//       m.pot_id === (match.potId ?? null) &&
//       m.brkt_id === (match.brktId ?? null) &&
//       m.elim_id === (match.elimId ?? null),
//   );

// // returns the single matching money row (fails the test if not exactly one)
// const getMoney = (
//   result: gridTmntEntryDataType,
//   match: MoneyMatch,
// ): tmntMoneyType => {
//   const rows = findMoneys(result, match);
//   expect(rows).toHaveLength(1);
//   return rows[0];
// };

// const isEventLevel = (m: tmntMoneyType) =>
//   m.pot_id === null && m.brkt_id === null && m.elim_id === null;

// beforeEach(() => {
//   let counter = 0;
//   mockBtDbUuid.mockImplementation((prefix: string) => {
//     counter++;
//     return `${prefix}_${counter.toString().padStart(32, "0")}`;
//   });
// });

// // ---------------------------------------------------------------------------
// // extractDataFromRows
// // ---------------------------------------------------------------------------

// describe("extractDataFromRows()", () => {

//   describe("validation", () => {

//     it.each<[string, playerEntryRow[], dataOneTmntType, BracketList[]]>([
//       ["rows is empty", [], tmnt, []],
//       ["rows is null", null as unknown as playerEntryRow[], tmnt, []],
//       ["oneTmntData is an empty object", mockPlayerRows, {} as dataOneTmntType, []],
//       ["oneTmntData is null", mockPlayerRows, null as unknown as dataOneTmntType, []],
//       ["brktLists is null", mockPlayerRows, tmnt, null as unknown as BracketList[]],
//       ["there are 0 events", mockPlayerRows, withTmnt((d) => { d.events = []; }), []],
//       ["there are 0 squads", mockPlayerRows, withTmnt((d) => { d.squads = []; }), []],
//       ["there are 0 divisions", mockPlayerRows, withTmnt((d) => { d.divs = []; }), []],
//       [
//         "pots is missing",
//         mockPlayerRows,
//         withTmnt((d) => { d.pots = undefined as unknown as typeof d.pots; }),
//         [],
//       ],
//       [
//         "brkts is missing",
//         mockPlayerRows,
//         withTmnt((d) => { d.brkts = undefined as unknown as typeof d.brkts; }),
//         [],
//       ],
//       [
//         "elims is missing",
//         mockPlayerRows,
//         withTmnt((d) => { d.elims = undefined as unknown as typeof d.elims; }),
//         [],
//       ],
//       ["event id is invalid", mockPlayerRows, withTmnt((d) => { d.events[0].id = "bad_event_id"; }), []],
//       ["squad id is invalid", mockPlayerRows, withTmnt((d) => { d.squads[0].id = "bad_squad_id"; }), []],
//       ["division id is invalid", mockPlayerRows, withTmnt((d) => { d.divs[0].id = "bad_div_id"; }), []],
//     ])("returns an empty result when %s", (_label, rows, data, lists) => {
//       expect(extractDataFromRows(rows, data, lists)).toEqual(emptyResult);
//     });

//     it.each<[string, (d: dataOneTmntType) => void]>([
//       ["1 division", (d) => { d.divs = [d.divs[0]]; }],
//       ["0 pots", (d) => { d.pots = []; }],
//       ["1 pot", (d) => { d.pots = [d.pots[0]]; }],
//       ["0 brackets", (d) => { d.brkts = []; }],
//       ["1 bracket", (d) => { d.brkts = [d.brkts[0]]; }],
//       ["0 eliminators", (d) => { d.elims = []; }],
//       ["1 eliminator", (d) => { d.elims = [d.elims[0]]; }],
//       ["2 divisions, 2 pots, 2 brackets and 2 eliminators", () => {}],
//     ])("passes validation with %s", (_label, mutate) => {
//       const result = extractDataFromRows(
//         mockPlayerRows,
//         withTmnt(mutate),
//         mockBracketLists,
//       );

//       expect(result.players).toHaveLength(mockPlayerRows.length);
//     });

//     it("passes validation with an empty brktLists array", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, []);
//       expect(result.players).toHaveLength(mockPlayerRows.length);
//     });

//     it("does not mutate the input rows or tournament data", () => {
//       const rows = cloneDeep(mockPlayerRows);
//       const data = cloneDeep(tmnt);

//       extractDataFromRows(rows, data, mockBracketLists);

//       expect(rows).toEqual(mockPlayerRows);
//       expect(data).toEqual(tmnt);
//     });
//   });

//   describe("players", () => {

//     it("creates one player per row, in row order", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, []);

//       expect(result.players.map((p) => p.id)).toEqual(
//         mockPlayerRows.map((r) => r.id),
//       );
//     });

//     it("copies player fields correctly", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, []);
//       const player = result.players.find((p) => p.id === playerId1);

//       expect(player).toMatchObject({
//         id: playerId1,
//         squad_id: squadId1,
//         first_name: "Amy",
//         last_name: "Davis",
//         average: 212,
//         lane: 29,
//         position: "X",
//       });
//     });

//     it("assigns every player to the first squad", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, []);
//       expect(result.players.every((p) => p.squad_id === squadId1)).toBe(true);
//     });

//     it("creates a player even when the row has no entries", () => {
//       const result = extractDataFromRows([rowCopy(BETTY)], tmnt, []);
//       expect(result.players).toHaveLength(1);
//       expect(result.players[0].id).toBe(playerId2);
//     });
//   });

//   describe("division entries", () => {

//     const div1FeeCol = entryFeeColName(divId1);
//     const div2FeeCol = entryFeeColName(divId2);

//     const getEventPrizeFund = (result: gridTmntEntryDataType) =>
//       getMoney(result, { descrip: MoneyDescrip.PRIZEFUND, flow: MoneyFlow.OUT });

//     it("creates no division entry when player has no division fees", () => {
//       const result = extractDataFromRows([rowCopy(BETTY)], tmnt, []);
//       expect(result.divEntries).toHaveLength(0);
//     });

//     it("creates one division entry when player enters one division", () => {
//       const result = extractDataFromRows([rowCopy(AMY)], tmnt, []);

//       expect(result.divEntries).toHaveLength(1);
//       expect(result.divEntries[0]).toMatchObject({
//         player_id: playerId1,
//         div_id: divId1,
//         squad_id: squadId1,
//         fee: "85",
//         hdcp: 0,
//       });
//       expect(result.divEntries[0].id).toMatch(/^den_/);
//     });

//     it("creates a division entry when only the second division has data", () => {
//       const row = rowCopy(CAROL);
//       row[div1FeeCol] = "";
//       row[div2FeeCol] = 85;

//       const result = extractDataFromRows([row], tmnt, []);

//       expect(result.divEntries).toHaveLength(1);
//       expect(result.divEntries[0]).toMatchObject({
//         div_id: divId2,
//         hdcp: row[divEntryHdcpColName(divId2)],
//       });
//     });

//     it("creates two division entries when both division fees are entered", () => {
//       const result = extractDataFromRows([rowCopy(CAROL)], tmnt, []);

//       expect(result.divEntries).toHaveLength(2);
//       expect(result.divEntries.every((d) => d.player_id === playerId3)).toBe(true);
//       expect(result.divEntries.map((d) => d.div_id).sort()).toEqual(
//         [divId1, divId2].sort(),
//       );
//     });

//     it("stores the handicap value for the handicap division", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, []);
//       const hdcpEntry = result.divEntries.find(
//         (d) => d.player_id === playerId3 && d.div_id === divId2,
//       );

//       expect(hdcpEntry?.hdcp).toBe(18);
//     });

//     it("gives every division entry a unique id", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, []);
//       const ids = result.divEntries.map((d) => d.id);

//       expect(new Set(ids).size).toBe(ids.length);
//     });

//     it("ignores fee columns for divisions not in the tournament", () => {
//       const oneTmntData = withTmnt((d) => { d.divs = [d.divs[0]]; });

//       const result = extractDataFromRows([rowCopy(CAROL)], oneTmntData, []);

//       expect(result.divEntries).toHaveLength(1);
//       expect(result.divEntries[0].div_id).toBe(divId1);
//     });

//     it("leaves lineage, other and expenses at 0 when no division fees exist", () => {
//       const result = extractDataFromRows([rowCopy(BETTY)], tmnt, []);

//       expect(getMoney(result, { descrip: MoneyDescrip.LINEAGE, flow: MoneyFlow.OUT }).amount).toBe(0);
//       expect(getMoney(result, { descrip: MoneyDescrip.OTHER, flow: MoneyFlow.OUT }).amount).toBe(0);
//       expect(getMoney(result, { descrip: MoneyDescrip.EXPENSES, flow: MoneyFlow.OUT }).amount).toBe(0);
//       expect(getEventPrizeFund(result).amount).toBe(0);
//     });

//     it("allocates one division fee to lineage, other, expenses and prize fund", () => {
//       const result = extractDataFromRows([rowCopy(AMY)], tmnt, []);

//       // 85 - lineage 21 - other 2 - expenses 5 = 57
//       expect(getEventPrizeFund(result).amount).toBe(57);
//     });

//     it("only charges lineage, other and expenses once when player enters two divisions", () => {
//       const result = extractDataFromRows([rowCopy(CAROL)], tmnt, []);

//       expect(getMoney(result, { descrip: MoneyDescrip.LINEAGE, flow: MoneyFlow.OUT }).amount).toBe(lineage);
//       expect(getMoney(result, { descrip: MoneyDescrip.OTHER, flow: MoneyFlow.OUT }).amount).toBe(other);
//       expect(getMoney(result, { descrip: MoneyDescrip.EXPENSES, flow: MoneyFlow.OUT }).amount).toBe(expenses);

//       // Div 1: 85 - 21 - 2 - 5 = 57, Div 2: 85 full amount -> 142
//       expect(getEventPrizeFund(result).amount).toBe(142);
//     });

//     it("deducts event expenses once when the two division fees differ", () => {
//       const row = rowCopy(CAROL);
//       row[div1FeeCol] = 40;
//       row[div2FeeCol] = 85;

//       const result = extractDataFromRows([row], tmnt, []);

//       expect(getEventPrizeFund(result).amount).toBe(40 + 85 - eventExpenses);
//     });

//     it("creates a division entry when the division fee is 0", () => {
//       const row = rowCopy(AMY);
//       row[div1FeeCol] = 0;

//       const result = extractDataFromRows([row], tmnt, []);

//       expect(result.divEntries).toHaveLength(1);
//       expect(result.divEntries[0]).toMatchObject({ div_id: divId1, fee: "0" });
//     });

//     it("charges no event expenses when the player's highest division fee is 0", () => {
//       const row = rowCopy(AMY);
//       row[div1FeeCol] = 0;

//       const result = extractDataFromRows([row], tmnt, []);

//       expect(getMoney(result, { descrip: MoneyDescrip.LINEAGE, flow: MoneyFlow.OUT }).amount).toBe(0);
//       expect(getMoney(result, { descrip: MoneyDescrip.OTHER, flow: MoneyFlow.OUT }).amount).toBe(0);
//       expect(getMoney(result, { descrip: MoneyDescrip.EXPENSES, flow: MoneyFlow.OUT }).amount).toBe(0);
//       expect(getEventPrizeFund(result).amount).toBe(0);
//     });

//     it("handles a league night with no tournament fees but brackets, pots and eliminators", () => {
//       const leagueNight = withTmnt((d) => {
//         d.events[0].lineage = 0 as unknown as typeof d.events[0]["lineage"];
//         d.events[0].other = 0 as unknown as typeof d.events[0]["other"];
//         d.events[0].expenses = 0 as unknown as typeof d.events[0]["expenses"];
//         d.events[0].added_money = 0 as unknown as typeof d.events[0]["added_money"];
//       });
//       const rows = mockPlayerRows.map((r) => {
//         const row = cloneDeep(r);
//         if (row[div1FeeCol] !== "" && row[div1FeeCol] != null) row[div1FeeCol] = 0;
//         if (row[div2FeeCol] !== "" && row[div2FeeCol] != null) row[div2FeeCol] = 0;
//         return row;
//       });

//       const result = extractDataFromRows(rows, leagueNight, mockBracketLists);

//       // players are still in their divisions
//       expect(result.divEntries.length).toBeGreaterThan(0);
//       expect(result.divEntries.every((d) => d.fee === "0")).toBe(true);

//       // no event money in or out
//       result.moneys.filter(isEventLevel).forEach((m) => expect(m.amount).toBe(0));

//       // side games still work
//       expect(result.potEntries.length).toBeGreaterThan(0);
//       expect(result.brktEntries.length).toBeGreaterThan(0);
//       expect(result.elimEntries.length).toBeGreaterThan(0);
//       expect(getMoney(result, { descrip: MoneyDescrip.PRIZEFUND, flow: MoneyFlow.OUT, potId: potId1 }).amount)
//         .toBe(sumCol(rows, entryFeeColName(potId1)));
//     });

//     it("takes event expenses from the highest fee when the second division costs more", () => {
//       const row = rowCopy(CAROL);
//       row[div1FeeCol] = 0;
//       row[div2FeeCol] = 85;

//       const result = extractDataFromRows([row], tmnt, []);

//       // expenses come out of div2 (85), div1 (0) adds nothing
//       expect(getMoney(result, { descrip: MoneyDescrip.LINEAGE, flow: MoneyFlow.OUT }).amount).toBe(lineage);
//       expect(getEventPrizeFund(result).amount).toBe(85 - eventExpenses);
//     });

//     it("accumulates event out flows across all players", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, []);

//       // players charged event expenses: highest division fee > 0
//       const highestFeeByPlayer = new Map<string, number>();
//       result.divEntries.forEach((d) => {
//         highestFeeByPlayer.set(
//           d.player_id,
//           Math.max(highestFeeByPlayer.get(d.player_id) ?? 0, Number(d.fee)),
//         );
//       });
//       const playersWithDivEntry = [...highestFeeByPlayer.values()]
//         .filter((fee) => fee > 0).length;
//       const totalDivFees = sumCol(mockPlayerRows, div1FeeCol) +
//         sumCol(mockPlayerRows, div2FeeCol);

//       expect(getMoney(result, { descrip: MoneyDescrip.LINEAGE, flow: MoneyFlow.OUT }).amount)
//         .toBe(playersWithDivEntry * lineage);
//       expect(getMoney(result, { descrip: MoneyDescrip.OTHER, flow: MoneyFlow.OUT }).amount)
//         .toBe(playersWithDivEntry * other);
//       expect(getMoney(result, { descrip: MoneyDescrip.EXPENSES, flow: MoneyFlow.OUT }).amount)
//         .toBe(playersWithDivEntry * expenses);
//       expect(getEventPrizeFund(result).amount)
//         .toBe(totalDivFees - playersWithDivEntry * eventExpenses);
//     });
//   });

//   describe("pot entries", () => {

//     const pot1FeeCol = entryFeeColName(potId1);
//     const pot2FeeCol = entryFeeColName(potId2);

//     const getPotPrizeFund = (result: gridTmntEntryDataType, potId: string) =>
//       getMoney(result, { descrip: MoneyDescrip.PRIZEFUND, flow: MoneyFlow.OUT, potId });

//     it("creates no pot entries when tournament has 0 pots", () => {
//       const oneTmntData = withTmnt((d) => { d.pots = []; });
//       const result = extractDataFromRows(mockPlayerRows, oneTmntData, []);

//       expect(result.potEntries).toHaveLength(0);
//     });

//     it("creates no pot entries when player has no pot fees", () => {
//       const result = extractDataFromRows([rowCopy(BETTY)], tmnt, []);
//       expect(result.potEntries).toHaveLength(0);
//     });

//     it("creates one pot entry when player enters one pot", () => {
//       const result = extractDataFromRows([rowCopy(AMY)], tmnt, []);

//       expect(result.potEntries).toHaveLength(1);
//       expect(result.potEntries[0]).toMatchObject({
//         player_id: playerId1,
//         pot_id: potId1,
//         fee: "20",
//       });
//       expect(result.potEntries[0].id).toMatch(/^pen_/);
//     });

//     it("creates one pot entry when only the second pot has data", () => {
//       const row = rowCopy(CAROL);
//       row[pot1FeeCol] = "";
//       row[pot2FeeCol] = 20;

//       const result = extractDataFromRows([row], tmnt, []);

//       expect(result.potEntries).toHaveLength(1);
//       expect(result.potEntries[0].pot_id).toBe(potId2);
//     });

//     it("creates two pot entries when both pot fees are entered", () => {
//       const result = extractDataFromRows([rowCopy(CAROL)], tmnt, []);

//       expect(result.potEntries).toHaveLength(2);
//       expect(result.potEntries.every((p) => p.player_id === playerId3)).toBe(true);
//     });

//     it.each<[string, string | number]>([
//       ["0", 0],
//       ["'0'", "0"],
//       ["blank", ""],
//       ["text", "abc"],
//     ])("skips a pot fee of %s", (_label, value) => {
//       const row = rowCopy(AMY);
//       row[pot1FeeCol] = value;

//       const result = extractDataFromRows([row], tmnt, []);

//       expect(result.potEntries.some((p) => p.pot_id === potId1)).toBe(false);
//       expect(getPotPrizeFund(result, potId1).amount).toBe(0);
//     });

//     it("stores the pot fee as a plain number string", () => {
//       const row = rowCopy(AMY);
//       row[pot1FeeCol] = "20.00";

//       const result = extractDataFromRows([row], tmnt, []);

//       expect(result.potEntries[0].fee).toBe("20");
//     });

//     it("updates each pot prize fund independently", () => {
//       const result = extractDataFromRows([rowCopy(CAROL)], tmnt, []);

//       expect(getPotPrizeFund(result, potId1).amount).toBe(20);
//       expect(getPotPrizeFund(result, potId2).amount).toBe(20);
//     });

//     it("accumulates pot prize fund totals across players", () => {
//       const rows = [rowCopy(AMY), rowCopy(CAROL), rowCopy(3)];
//       const result = extractDataFromRows(rows, tmnt, []);

//       expect(getPotPrizeFund(result, potId1).amount).toBe(60);
//     });

//     it("pays the whole pot fee to the prize fund and nothing to pot expenses", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, []);

//       [potId1, potId2].forEach((potId) => {
//         expect(getPotPrizeFund(result, potId).amount)
//           .toBe(sumCol(mockPlayerRows, entryFeeColName(potId)));
//         expect(getMoney(result, { descrip: MoneyDescrip.EXPENSES, flow: MoneyFlow.OUT, potId }).amount)
//           .toBe(0);
//       });
//     });

//     it("assigns pot money rows to the pot's division", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, []);

//       tmnt.pots.forEach((pot) => {
//         result.moneys
//           .filter((m) => m.pot_id === pot.id)
//           .forEach((m) => expect(m.div_id).toBe(pot.div_id));
//       });
//     });
//   });

//   describe("bracket entries", () => {

//     const getBrktMoney = (
//       result: gridTmntEntryDataType,
//       descrip: MoneyDescrip,
//       brktId: string,
//     ) => getMoney(result, { descrip, flow: MoneyFlow.OUT, brktId });

//     it("creates no bracket entries when tournament has 0 brackets", () => {
//       const oneTmntData = withTmnt((d) => { d.brkts = []; });
//       const result = extractDataFromRows(mockPlayerRows, oneTmntData, []);

//       expect(result.brktEntries).toHaveLength(0);
//       expect(result.moneys.some((m) => m.brkt_id !== null)).toBe(false);
//     });

//     it("creates no bracket entries when player has no bracket data", () => {
//       const result = extractDataFromRows([rowCopy(BETTY)], tmnt, mockBracketLists);
//       expect(result.brktEntries).toHaveLength(0);
//     });

//     it("creates one bracket entry with all fields when player enters one bracket", () => {
//       const row = rowCopy(AMY);
//       row[brkt2NumColName] = "";

//       const result = extractDataFromRows([row], tmnt, mockBracketLists);

//       expect(result.brktEntries).toHaveLength(1);
//       expect(result.brktEntries[0]).toMatchObject({
//         player_id: playerId1,
//         brkt_id: brktId1,
//         num_brackets: Number(row[brkt1NumColName]),
//         fee: String(Number(row[brkt1NumColName]) * brktFee(brktId1)),
//         time_stamp: row[timeStampColName(brktId1)],
//       });
//       expect(result.brktEntries[0].id).toMatch(/^ben_/);
//     });

//     it("calculates the bracket entry fee as number of brackets times bracket fee", () => {
//       const row = rowCopy(AMY);
//       row[brkt2NumColName] = "";
//       row[brkt1NumColName] = 10;
//       delete row[entryFeeColName(brktId1)]; // fee column is not used

//       const result = extractDataFromRows([row], tmnt, []);

//       expect(result.brktEntries[0].fee).toBe(String(10 * brktFee(brktId1)));
//     });

//     it("matches the grid's calculated fee column for every bracket entry", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);

//       result.brktEntries.forEach((entry) => {
//         const row = mockPlayerRows.find((r) => r.id === entry.player_id)!;
//         expect(Number(entry.fee)).toBe(toNum(row[entryFeeColName(entry.brkt_id)]));
//       });
//     });

//     it.each<[string, string | number]>([
//       ["0", 0],
//       ["'0'", "0"],
//       ["text", "abc"],
//     ])("creates no bracket entry for a bracket count of %s", (_label, value) => {
//       const row = rowCopy(AMY);
//       row[brkt1NumColName] = value;
//       row[brkt2NumColName] = "";

//       const result = extractDataFromRows([row], tmnt, mockBracketLists);

//       expect(result.brktEntries).toHaveLength(0);
//     });

//     it("creates one bracket entry when only the second bracket has data", () => {
//       const row = rowCopy(CAROL);
//       row[brkt1NumColName] = "";
//       row[brkt2NumColName] = 2;

//       const result = extractDataFromRows([row], tmnt, mockBracketLists);

//       expect(result.brktEntries).toHaveLength(1);
//       expect(result.brktEntries[0].brkt_id).toBe(brktId2);
//     });

//     it("creates two bracket entries when both bracket columns have data", () => {
//       const result = extractDataFromRows([rowCopy(AMY)], tmnt, mockBracketLists);
//       expect(result.brktEntries).toHaveLength(2);
//     });

//     it("splits bracket money between prize fund and expenses", () => {
//       const row = rowCopy(AMY);
//       row[brkt2NumColName] = "";
//       const numBrkts = Number(row[brkt1NumColName]);
//       const fee = brktFee(brktId1);

//       // no bracket lists -> no refunds
//       const result = extractDataFromRows([row], tmnt, []);

//       expect(getBrktMoney(result, MoneyDescrip.PRIZEFUND, brktId1).amount)
//         .toBeCloseTo(numBrkts * fee * (defaultBrktPlayers - 1) / defaultBrktPlayers);
//       expect(getBrktMoney(result, MoneyDescrip.EXPENSES, brktId1).amount)
//         .toBeCloseTo(numBrkts * fee / defaultBrktPlayers);
//       expect(getBrktMoney(result, MoneyDescrip.REFUNDS, brktId1).amount).toBe(0);
//     });

//     it("calculates refunds for brackets beyond the total number of brackets", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);
//       const entry = result.brktEntries.find(
//         (b) => b.player_id === playerId10 && b.brkt_id === brktId1,
//       );

//       expect(entry).toBeDefined();
//       expect(entry!.num_refunds).toBeGreaterThan(0);
//       expect(entry!.num_refunds).toBe(
//         entry!.num_brackets - mockBracketList1.totalBrackets,
//       );
//     });

//     it("calculates no refunds when there is no bracket list for the bracket", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, []);

//       expect(result.brktEntries.every((b) => b.num_refunds === 0)).toBe(true);
//       expect(getBrktMoney(result, MoneyDescrip.REFUNDS, brktId1).amount).toBe(0);
//     });

//     it("sets the refunds money row to total refunds times the bracket fee", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);
//       const totalRefunds = result.brktEntries
//         .filter((b) => b.brkt_id === brktId1)
//         .reduce((total, b) => total + b.num_refunds, 0);

//       expect(totalRefunds).toBeGreaterThan(0);
//       expect(getBrktMoney(result, MoneyDescrip.REFUNDS, brktId1).amount)
//         .toBeCloseTo(totalRefunds * brktFee(brktId1));
//     });

//     it.each([brktId1, brktId2])(
//       "pays out every bracket dollar taken in for %s",
//       (brktId) => {
//         const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);
//         const totalBrkts = sumCol(mockPlayerRows, brktNumCol(brktId));

//         const paidOut =
//           (getBrktMoney(result, MoneyDescrip.PRIZEFUND, brktId).amount ?? 0) +
//           (getBrktMoney(result, MoneyDescrip.EXPENSES, brktId).amount ?? 0) +
//           (getBrktMoney(result, MoneyDescrip.REFUNDS, brktId).amount ?? 0);

//         expect(paidOut).toBeCloseTo(totalBrkts * brktFee(brktId));
//       },
//     );

//     it("keeps prize fund at (players - 1) times expenses", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);

//       expect(getBrktMoney(result, MoneyDescrip.PRIZEFUND, brktId1).amount).toBeCloseTo(
//         (defaultBrktPlayers - 1) *
//           (getBrktMoney(result, MoneyDescrip.EXPENSES, brktId1).amount ?? 0),
//       );
//     });

//     it("assigns bracket money rows to the bracket's division", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);

//       tmnt.brkts.forEach((brkt) => {
//         result.moneys
//           .filter((m) => m.brkt_id === brkt.id)
//           .forEach((m) => expect(m.div_id).toBe(brkt.div_id));
//       });
//     });
//   });

//   describe("eliminator entries", () => {

//     const elim1FeeCol = entryFeeColName(elimId1);
//     const elim2FeeCol = entryFeeColName(elimId2);

//     const getElimPrizeFund = (result: gridTmntEntryDataType, elimId: string) =>
//       getMoney(result, { descrip: MoneyDescrip.PRIZEFUND, flow: MoneyFlow.OUT, elimId });

//     it("creates no eliminator entries when tournament has 0 eliminators", () => {
//       const oneTmntData = withTmnt((d) => { d.elims = []; });
//       const result = extractDataFromRows(mockPlayerRows, oneTmntData, []);

//       expect(result.elimEntries).toHaveLength(0);
//       expect(result.moneys.some((m) => m.elim_id !== null)).toBe(false);
//     });

//     it("creates no eliminator entries when player has no eliminator fees", () => {
//       const result = extractDataFromRows([rowCopy(BETTY)], tmnt, []);
//       expect(result.elimEntries).toHaveLength(0);
//     });

//     it("creates one eliminator entry when the second eliminator is blank", () => {
//       const row = rowCopy(AMY);
//       row[elim2FeeCol] = "";

//       const result = extractDataFromRows([row], tmnt, []);

//       expect(result.elimEntries).toHaveLength(1);
//       expect(result.elimEntries[0]).toMatchObject({
//         player_id: playerId1,
//         elim_id: elimId1,
//         fee: String(row[elim1FeeCol]),
//       });
//       expect(result.elimEntries[0].id).toMatch(/^een_/);
//     });

//     it("creates one eliminator entry when only the second eliminator has data", () => {
//       const row = rowCopy(AMY);
//       row[elim1FeeCol] = "";
//       row[elim2FeeCol] = 20;

//       const result = extractDataFromRows([row], tmnt, []);

//       expect(result.elimEntries).toHaveLength(1);
//       expect(result.elimEntries[0].elim_id).toBe(elimId2);
//     });

//     it.each<[string, string | number]>([
//       ["0", 0],
//       ["'0'", "0"],
//       ["text", "abc"],
//     ])("skips an eliminator fee of %s", (_label, value) => {
//       const row = rowCopy(AMY);
//       row[elim1FeeCol] = value;

//       const result = extractDataFromRows([row], tmnt, []);

//       expect(result.elimEntries.some((e) => e.elim_id === elimId1)).toBe(false);
//       expect(getElimPrizeFund(result, elimId1).amount).toBe(0);
//     });

//     it("creates two eliminator entries when both eliminator columns have data", () => {
//       const result = extractDataFromRows([rowCopy(AMY)], tmnt, []);
//       expect(result.elimEntries).toHaveLength(2);
//     });

//     it("updates each eliminator prize fund independently", () => {
//       const row = rowCopy(AMY);
//       const result = extractDataFromRows([row], tmnt, []);

//       expect(getElimPrizeFund(result, elimId1).amount).toBe(toNum(row[elim1FeeCol]));
//       expect(getElimPrizeFund(result, elimId2).amount).toBe(toNum(row[elim2FeeCol]));
//     });

//     it("accumulates eliminator prize fund totals across players", () => {
//       const rows = [rowCopy(AMY), rowCopy(3), rowCopy(4)];
//       const result = extractDataFromRows(rows, tmnt, []);

//       expect(getElimPrizeFund(result, elimId1).amount).toBe(10);
//     });

//     it("assigns eliminator money rows to the eliminator's division", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, []);

//       tmnt.elims.forEach((elim) => {
//         result.moneys
//           .filter((m) => m.elim_id === elim.id)
//           .forEach((m) => expect(m.div_id).toBe(elim.div_id));
//       });
//     });
//   });

//   describe("money rows", () => {

//     const inRows = (result: gridTmntEntryDataType) =>
//       result.moneys.filter((m) => m.flow === MoneyFlow.IN);
//     const outRows = (result: gridTmntEntryDataType) =>
//       result.moneys.filter((m) => m.flow === MoneyFlow.OUT);

//     it("creates the expected number of IN and OUT rows", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);

//       // ADDED + one ENTRIES row per div, pot, bracket and eliminator
//       expect(inRows(result)).toHaveLength(
//         1 + tmnt.divs.length + tmnt.pots.length + tmnt.brkts.length + tmnt.elims.length,
//       );
//       // 4 event rows + pot (2), bracket (3) and eliminator (2) rows
//       expect(outRows(result)).toHaveLength(
//         4 + 2 * tmnt.pots.length + 3 * tmnt.brkts.length + 2 * tmnt.elims.length,
//       );
//     });

//     it("creates exactly one ADDED row in the first division with the added money", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);
//       const added = getMoney(result, { descrip: MoneyDescrip.ADDED, flow: MoneyFlow.IN });

//       expect(added.div_id).toBe(divId1);
//       expect(added.amount).toBe(Number(evt.added_money));
//     });

//     it.each([
//       MoneyDescrip.LINEAGE,
//       MoneyDescrip.OTHER,
//       MoneyDescrip.EXPENSES,
//       MoneyDescrip.PRIZEFUND,
//     ])("creates exactly one event level %s OUT row in the first division", (descrip) => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);
//       const row = getMoney(result, { descrip, flow: MoneyFlow.OUT });

//       expect(row.div_id).toBe(divId1);
//     });

//     it("sets ENTRIES IN amounts to the fee column totals", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);

//       tmnt.divs.forEach((div) => {
//         const row = result.moneys.find(
//           (m) => m.descrip === MoneyDescrip.ENTRIES && m.flow === MoneyFlow.IN &&
//             isEventLevel(m) && m.div_id === div.id,
//         );
//         expect(row?.amount).toBe(sumCol(mockPlayerRows, entryFeeColName(div.id)));
//       });
//       tmnt.pots.forEach((pot) => {
//         expect(getMoney(result, { descrip: MoneyDescrip.ENTRIES, flow: MoneyFlow.IN, potId: pot.id }).amount)
//           .toBe(sumCol(mockPlayerRows, entryFeeColName(pot.id)));
//       });
//       tmnt.brkts.forEach((brkt) => {
//         expect(getMoney(result, { descrip: MoneyDescrip.ENTRIES, flow: MoneyFlow.IN, brktId: brkt.id }).amount)
//           .toBe(sumCol(mockPlayerRows, entryFeeColName(brkt.id)));
//       });
//       tmnt.elims.forEach((elim) => {
//         expect(getMoney(result, { descrip: MoneyDescrip.ENTRIES, flow: MoneyFlow.IN, elimId: elim.id }).amount)
//           .toBe(sumCol(mockPlayerRows, entryFeeColName(elim.id)));
//       });
//     });

//     it("balances division money in and out", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, []);

//       const divIn = result.moneys.filter(
//         (m) => m.descrip === MoneyDescrip.ENTRIES && m.flow === MoneyFlow.IN && isEventLevel(m),
//       );
//       const eventOut = result.moneys.filter(
//         (m) => m.flow === MoneyFlow.OUT && isEventLevel(m),
//       );

//       expect(sumAmounts(eventOut)).toBeCloseTo(sumAmounts(divIn));
//     });

//     it("balances pot and eliminator money in and out", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, []);

//       [...tmnt.pots.map((p) => ({ potId: p.id })), ...tmnt.elims.map((e) => ({ elimId: e.id }))]
//         .forEach((ids) => {
//           const inAmt = getMoney(result, { descrip: MoneyDescrip.ENTRIES, flow: MoneyFlow.IN, ...ids }).amount;
//           const outAmt = sumAmounts([
//             getMoney(result, { descrip: MoneyDescrip.PRIZEFUND, flow: MoneyFlow.OUT, ...ids }),
//             getMoney(result, { descrip: MoneyDescrip.EXPENSES, flow: MoneyFlow.OUT, ...ids }),
//           ]);
//           expect(outAmt).toBeCloseTo(inAmt ?? 0);
//         });
//     });

//     it("lists all IN rows before all OUT rows", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);
//       const firstOut = result.moneys.findIndex((m) => m.flow === MoneyFlow.OUT);

//       expect(firstOut).toBe(inRows(result).length);
//     });

//     it("assigns sequential sort order values starting at minSortOrder", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);

//       result.moneys.forEach((money, index) => {
//         expect(money.sort_order).toBe(index + minSortOrder);
//       });
//     });

//     it("gives every money row a unique id and the event and squad ids", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);
//       const ids = result.moneys.map((m) => m.id);

//       expect(new Set(ids).size).toBe(ids.length);
//       result.moneys.forEach((m) => {
//         expect(m.id).toMatch(/^mon_/);
//         expect(m.event_id).toBe(evt.id);
//         expect(m.squad_id).toBe(squadId1);
//       });
//     });

//     it("creates only division money rows when no pots, brackets or eliminators exist", () => {
//       const oneTmntData = withTmnt((d) => {
//         d.pots = [];
//         d.brkts = [];
//         d.elims = [];
//       });

//       const result = extractDataFromRows(mockPlayerRows, oneTmntData, []);

//       expect(result.moneys.length).toBeGreaterThan(0);
//       expect(result.moneys.every(isEventLevel)).toBe(true);
//     });

//     // Fails against the current source: getMoneyInFlows() builds division
//     // ENTRIES IN rows from every "div..._fee" grid column, not only the
//     // divisions in oneTmntData.divs. See the review notes.
//     it("only creates division ENTRIES IN rows for divisions in the tournament", () => {
//       const oneTmntData = withTmnt((d) => { d.divs = [d.divs[0]]; });

//       const result = extractDataFromRows(mockPlayerRows, oneTmntData, []);
//       const divIn = result.moneys.filter(
//         (m) => m.descrip === MoneyDescrip.ENTRIES && m.flow === MoneyFlow.IN && isEventLevel(m),
//       );

//       expect(divIn).toHaveLength(1);
//       expect(divIn[0].div_id).toBe(divId1);
//     });
//   });

//   describe("integration", () => {

//     it("extracts all data structures when everything is configured", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);

//       expect(result.players).toHaveLength(mockPlayerRows.length);
//       expect(result.divEntries.length).toBeGreaterThan(0);
//       expect(result.potEntries.length).toBeGreaterThan(0);
//       expect(result.brktEntries.length).toBeGreaterThan(0);
//       expect(result.elimEntries.length).toBeGreaterThan(0);

//       expect(result.moneys.some((m) => m.pot_id !== null)).toBe(true);
//       expect(result.moneys.some((m) => m.brkt_id !== null)).toBe(true);
//       expect(result.moneys.some((m) => m.elim_id !== null)).toBe(true);
//     });

//     it("only references players from the rows", () => {
//       const result = extractDataFromRows(mockPlayerRows, tmnt, mockBracketLists);
//       const playerIds = new Set(mockPlayerRows.map((r) => r.id));

//       [
//         ...result.divEntries,
//         ...result.potEntries,
//         ...result.brktEntries,
//         ...result.elimEntries,
//       ].forEach((entry) => expect(playerIds.has(entry.player_id)).toBe(true));
//     });

//     it("extracts correctly with only one division configured", () => {
//       const oneTmntData = withTmnt((d) => { d.divs = [d.divs[0]]; });

//       const result = extractDataFromRows(mockPlayerRows, oneTmntData, mockBracketLists);

//       expect(result.players).toHaveLength(mockPlayerRows.length);
//       expect(result.divEntries.length).toBeGreaterThan(0);
//       expect(result.divEntries.every((entry) => entry.div_id === divId1)).toBe(true);
//       result.moneys.forEach((money, index) => {
//         expect(money.sort_order).toBe(index + minSortOrder);
//       });
//     });
//   });
// });

// // ---------------------------------------------------------------------------
// // extractFullBrktsData
// // ---------------------------------------------------------------------------

// describe("extractFullBrktsData()", () => {

//   const emptyBrkts = { oneBrkts: [], brktSeeds: [] };

//   describe("validation", () => {

//     it.each<[string, unknown]>([
//       ["undefined", undefined],
//       ["an empty array", []],
//       ["a non-array", {}],
//     ])("returns empty arrays for %s", (_label, input) => {
//       expect(extractFullBrktsData(input as BracketList[])).toEqual(emptyBrkts);
//     });
//   });

//   describe("one bracket list", () => {

//     it("creates a oneBrkt row and linked seed rows for a single bracket", () => {
//       const brktLists = [
//         {
//           brktId: brktId1,
//           brackets: [{ players: [playerId1, playerId2, playerId3, playerId4] }],
//         },
//       ] as unknown as BracketList[];

//       const result = extractFullBrktsData(brktLists);

//       expect(result.oneBrkts).toHaveLength(1);
//       expect(result.oneBrkts[0]).toEqual({
//         id: expect.stringMatching(/^obk_/),
//         brkt_id: brktId1,
//         bindex: 0,
//       });

//       const oneBrktId = result.oneBrkts[0].id;
//       expect(result.brktSeeds).toEqual([
//         { one_brkt_id: oneBrktId, seed: 0, player_id: playerId1 },
//         { one_brkt_id: oneBrktId, seed: 1, player_id: playerId2 },
//         { one_brkt_id: oneBrktId, seed: 2, player_id: playerId3 },
//         { one_brkt_id: oneBrktId, seed: 3, player_id: playerId4 },
//       ]);
//     });

//     it("creates no rows when the bracket list has no brackets", () => {
//       const brktLists = [
//         { brktId: brktId1, brackets: [] },
//       ] as unknown as BracketList[];

//       expect(extractFullBrktsData(brktLists)).toEqual(emptyBrkts);
//     });
//   });

//   describe("multiple bracket lists", () => {

//     const brktLists = [
//       {
//         brktId: brktId1,
//         brackets: [
//           { players: [playerId1, playerId2] },
//           { players: [playerId3, playerId4] },
//         ],
//       },
//       {
//         brktId: brktId2,
//         brackets: [
//           { players: [playerId5, playerId6] },
//           { players: [playerId7, playerId8] },
//         ],
//       },
//     ] as unknown as BracketList[];

//     it("creates oneBrkts with the correct bracket id and index", () => {
//       const result = extractFullBrktsData(brktLists);

//       expect(result.oneBrkts.map(({ brkt_id, bindex }) => ({ brkt_id, bindex })))
//         .toEqual([
//           { brkt_id: brktId1, bindex: 0 },
//           { brkt_id: brktId1, bindex: 1 },
//           { brkt_id: brktId2, bindex: 0 },
//           { brkt_id: brktId2, bindex: 1 },
//         ]);
//     });

//     it("gives every oneBrkt a unique id", () => {
//       const result = extractFullBrktsData(brktLists);
//       const ids = result.oneBrkts.map((b) => b.id);

//       expect(new Set(ids).size).toBe(4);
//     });

//     it("links each seed to the oneBrkt it belongs to", () => {
//       const result = extractFullBrktsData(brktLists);
//       const [b0, b1, b2, b3] = result.oneBrkts.map((b) => b.id);

//       expect(result.brktSeeds).toEqual([
//         { one_brkt_id: b0, seed: 0, player_id: playerId1 },
//         { one_brkt_id: b0, seed: 1, player_id: playerId2 },
//         { one_brkt_id: b1, seed: 0, player_id: playerId3 },
//         { one_brkt_id: b1, seed: 1, player_id: playerId4 },
//         { one_brkt_id: b2, seed: 0, player_id: playerId5 },
//         { one_brkt_id: b2, seed: 1, player_id: playerId6 },
//         { one_brkt_id: b3, seed: 0, player_id: playerId7 },
//         { one_brkt_id: b3, seed: 1, player_id: playerId8 },
//       ]);
//     });
//   });

//   describe("seed generation", () => {

//     it("keeps seeds in the order of the bracket's players", () => {
//       const brktLists = [
//         {
//           brktId: brktId1,
//           brackets: [{ players: [playerId8, playerId4, playerId2, playerId6] }],
//         },
//       ] as unknown as BracketList[];

//       const result = extractFullBrktsData(brktLists);

//       expect(result.brktSeeds.map((s) => [s.seed, s.player_id])).toEqual([
//         [0, playerId8],
//         [1, playerId4],
//         [2, playerId2],
//         [3, playerId6],
//       ]);
//     });
//   });

//   describe("error handling", () => {

//     it("returns empty arrays when an exception is thrown", () => {
//       const brktLists = [
//         { brktId: brktId1, brackets: null },
//       ] as unknown as BracketList[];

//       expect(extractFullBrktsData(brktLists)).toEqual(emptyBrkts);
//     });

//     it("discards partial results when a later bracket list throws", () => {
//       const brktLists = [
//         { brktId: brktId1, brackets: [{ players: [playerId1, playerId2] }] },
//         { brktId: brktId2, brackets: [null] },
//       ] as unknown as BracketList[];

//       expect(extractFullBrktsData(brktLists)).toEqual(emptyBrkts);
//     });
//   });
// });


