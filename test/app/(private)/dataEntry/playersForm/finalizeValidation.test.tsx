// test/app/(private)/dataEntry/playersForm/finalizeValidation.test.tsx
// tests for src/app/(private)/dataEntry/playersForm/finalizeValidation.ts

import type { playerEntryRow } from "@/app/(private)/dataEntry/playersForm/populatePlayerRows";
import type { tmntFullType } from "@/lib/types/types";
import {
  entryFeeColName,
  entryNumBrktsColName,
} from "@/app/(private)/dataEntry/playersForm/sfCreatePlayerColumns";
import { validateFinalizeRows } from "@/app/(private)/dataEntry/playersForm/finalizeValidation";
import {
  brktId1,
  divId1,
  divId2,
  elimId1,
  potId2,
  mockTmntFullData,
} from "../../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import { mockPlayerRows } from "../../../../mocks/tmnts/playerEntries/mockPlayerEntries";
import { cloneDeep } from "lodash";

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

// rows for players who paid something (all valid in the mock data)
const cloneRows = (): playerEntryRow[] =>
  cloneDeep(mockPlayerRows.filter((row) => row.feeTotal > 0)) as playerEntryRow[];

// div1 = scratch, div2 = handicap, set explicitly so the tests don't depend
// on the mock's hdcp_per values or division names
const cloneTmntData = (): tmntFullType => {
  const tmntData = cloneDeep(mockTmntFullData) as tmntFullType;
  tmntData.divs = tmntData.divs.map((div) => {
    if (div.id === divId1) return { ...div, hdcp_per: 0 };
    if (div.id === divId2) {
      return {
        ...div,
        div_name: "HDCP", // used in the error messages
        hdcp_per: div.hdcp_per > 0 ? div.hdcp_per : 1,
      };
    }
    return div;
  });
  return tmntData;
};

// $0 division fee rule:
// a $0 division fee is an entry only when the tournament has exactly one
// event and that event's entry fee is $0 (league night). Otherwise $0 is blank.
// cloneTmntData() keeps the mock's one $85 event, so $0 is blank there.

// one event with a $0 entry fee -> $0 is an entry
const cloneLeagueNightTmnt = (): tmntFullType => {
  const tmntData = cloneTmntData();
  tmntData.events = [{ ...tmntData.events[0], entry_fee: "0" }];
  return tmntData;
};

// two events with $0 entry fees -> $0 is blank
const cloneTwoEventTmnt = (): tmntFullType => {
  const tmntData = cloneTmntData();
  tmntData.events = [
    { ...tmntData.events[0], entry_fee: "0" },
    { ...tmntData.events[0], id: "evt_second_event_mock", entry_fee: "0" },
  ];
  return tmntData;
};

// moves a pot, bracket or eliminator into the handicap division (div2)
const moveToDiv2 = <T extends { id: string; div_id: string }>(
  items: T[],
  id: string,
): T[] => items.map((item) => (item.id === id ? { ...item, div_id: divId2 } : item));

const div1Fee = entryFeeColName(divId1);
const div2Fee = entryFeeColName(divId2);

// Amy (rows[0]) entered in div1 (scratch) only
const amyScratchOnly = (rows: playerEntryRow[]): playerEntryRow => ({
  ...rows[0],
  [div1Fee]: 85,
  [div2Fee]: "",
});

type OptionalKey = "pots" | "brkts" | "elims";

// blanks every entry in the given pots, brackets or eliminators, for all rows
const blankEntries = (
  rows: playerEntryRow[],
  tmntData: tmntFullType,
  keys: OptionalKey[],
  blank: "" | undefined,
): playerEntryRow[] =>
  rows.map((row) => {
    const copy = { ...row };
    keys.forEach((key) => {
      tmntData[key].forEach(({ id }) => {
        copy[entryFeeColName(id)] = blank;
        if (key === "brkts") copy[entryNumBrktsColName(id)] = blank;
      });
    });
    return copy;
  });

const nameOf = (row: playerEntryRow) => `${row.first_name} ${row.last_name}`;

// ---------------------------------------------------------------------------
// tests
// ---------------------------------------------------------------------------

describe("validateFinalizeRows", () => {

  describe("input rows", () => {

    it.each<[string, playerEntryRow[]]>([
      ["empty", []],
      ["null", null as unknown as playerEntryRow[]],
      ["not an array", {} as unknown as playerEntryRow[]],
    ])("returns an error when rows is %s", (_label, rows) => {
      const result = validateFinalizeRows({ rows, tmntData: cloneTmntData() });

      expect(result).toEqual({
        id: "",
        column: "",
        msg: "Can't finalize. No player entry rows to validate.",
      });
    });
  });

  describe("valid data", () => {

    it("returns null when all rows are valid", () => {
      const result = validateFinalizeRows({ rows: cloneRows(), tmntData: cloneTmntData() });
      expect(result).toBeNull();
    });

    it("returns null when the tournament has no pots, brackets or eliminators", () => {
      const tmntData = cloneTmntData();
      tmntData.pots = [];
      tmntData.brkts = [];
      tmntData.elims = [];

      const result = validateFinalizeRows({ rows: cloneRows(), tmntData });

      expect(result).toBeNull();
    });
  });

  // Validate & Save must work when pots, brackets or eliminators are not used
  describe("optional pots, brackets and eliminators", () => {

    const optionalKeys: [string, OptionalKey[]][] = [
      ["pots", ["pots"]],
      ["brackets", ["brkts"]],
      ["eliminators", ["elims"]],
      ["pots, brackets or eliminators", ["pots", "brkts", "elims"]],
    ];

    it.each(optionalKeys)("returns null when the tournament has no %s", (_label, keys) => {
      const tmntData = cloneTmntData();
      const rows = blankEntries(cloneRows(), tmntData, keys, undefined);
      keys.forEach((key) => {
        tmntData[key] = [];
      });

      expect(validateFinalizeRows({ rows, tmntData })).toBeNull();
    });

    // the grid's rows use undefined for a blank cell after a row is committed
    describe.each<[string, "" | undefined]>([
      ["undefined", undefined],
      ["an empty string", ""],
    ])("blank cells are %s", (_blankLabel, blank) => {

      it.each(optionalKeys)("returns null when no player entered any %s", (_label, keys) => {
        const tmntData = cloneTmntData();
        const rows = blankEntries(cloneRows(), tmntData, keys, blank);

        expect(validateFinalizeRows({ rows, tmntData })).toBeNull();
      });
    });
  });

  describe("player information", () => {

    it("returns an error when first name is missing", () => {
      const rows = cloneRows();
      rows[0] = { ...rows[0], first_name: "" };

      const result = validateFinalizeRows({ rows, tmntData: cloneTmntData() });

      expect(result).toEqual({
        id: rows[0].id,
        column: "first_name",
        msg: "Can't finalize. Player Davis is missing First Name.",
      });
    });

    it("treats a first name of only spaces as missing", () => {
      const rows = cloneRows();
      rows[0] = { ...rows[0], first_name: "   " };

      const result = validateFinalizeRows({ rows, tmntData: cloneTmntData() });

      expect(result).toMatchObject({
        column: "first_name",
        msg: "Can't finalize. Player Davis is missing First Name.",
      });
    });

    it("returns an error when last name is missing", () => {
      const rows = cloneRows();
      rows[0] = { ...rows[0], last_name: "" };

      const result = validateFinalizeRows({ rows, tmntData: cloneTmntData() });

      expect(result).toEqual({
        id: rows[0].id,
        column: "last_name",
        msg: "Can't finalize. Player Amy is missing Last Name.",
      });
    });

    it("uses the row number when both names are missing", () => {
      const rows = cloneRows();
      rows[2] = { ...rows[2], first_name: "", last_name: "" };

      const result = validateFinalizeRows({ rows, tmntData: cloneTmntData() });

      expect(result).toEqual({
        id: rows[2].id,
        column: "first_name",
        msg: "Can't finalize. Player in row 3 is missing First Name.",
      });
    });

    it("treats a null last name as missing", () => {
      const rows = cloneRows();
      rows[1] = {
        ...rows[1],
        first_name: "Ann",
        last_name: null as unknown as string,
      };

      const result = validateFinalizeRows({ rows, tmntData: cloneTmntData() });

      expect(result).toEqual({
        id: rows[1].id,
        column: "last_name",
        msg: "Can't finalize. Player Ann is missing Last Name.",
      });
    });

    it("returns an error when lane is missing", () => {
      const rows = cloneRows();
      rows[0] = { ...rows[0], lane: null as unknown as number };

      const result = validateFinalizeRows({ rows, tmntData: cloneTmntData() });

      expect(result).toEqual({
        id: rows[0].id,
        column: "lane",
        msg: "Can't finalize. Player Amy Davis is missing Lane.",
      });
    });

    it("returns an error when position is missing", () => {
      const rows = cloneRows();
      rows[0] = { ...rows[0], position: "" };

      const result = validateFinalizeRows({ rows, tmntData: cloneTmntData() });

      expect(result).toEqual({
        id: rows[0].id,
        column: "position",
        msg: "Can't finalize. Player Amy Davis is missing Position.",
      });
    });

    it("checks fields in order: first name before last name before lane before position", () => {
      const rows = cloneRows();
      rows[0] = {
        ...rows[0],
        last_name: "",
        lane: null as unknown as number,
        position: "",
      };

      const result = validateFinalizeRows({ rows, tmntData: cloneTmntData() });

      expect(result?.column).toBe("last_name");
    });
  });

  describe("row order", () => {

    it("returns the error for the first invalid row", () => {
      const rows = cloneRows();
      rows[1] = { ...rows[1], lane: null as unknown as number };
      rows[2] = { ...rows[2], position: "" };

      const result = validateFinalizeRows({ rows, tmntData: cloneTmntData() });

      expect(result).toEqual({
        id: rows[1].id,
        column: "lane",
        msg: `Can't finalize. Player ${nameOf(rows[1])} is missing Lane.`,
      });
    });

    it("returns an error for a later row when earlier rows are valid", () => {
      const rows = cloneRows();
      const last = rows.length - 1;
      rows[last] = { ...rows[last], position: "" };

      const result = validateFinalizeRows({ rows, tmntData: cloneTmntData() });

      expect(result).toMatchObject({ id: rows[last].id, column: "position" });
    });
  });

  describe("division entries", () => {

    it("returns an error when player is not entered in any divisions", () => {
      const tmntData = cloneTmntData();
      const rows = cloneRows();
      for (const div of tmntData.divs) {
        rows[0][entryFeeColName(div.id)] = "";
      }

      const result = validateFinalizeRows({ rows, tmntData });

      expect(result).toEqual({
        id: rows[0].id,
        column: entryFeeColName(tmntData.divs[0].id),
        msg: "Can't finalize. Player Amy Davis is not entered in any divisions.",
      });
    });

    it("treats null and undefined division fees as not entered", () => {
      const tmntData = cloneTmntData();
      const rows = cloneRows();
      rows[0][div1Fee] = null as unknown as string;
      delete rows[0][div2Fee];

      const result = validateFinalizeRows({ rows, tmntData });

      expect(result?.msg).toBe(
        "Can't finalize. Player Amy Davis is not entered in any divisions.",
      );
    });

    it("returns an error when a handicap division is entered but average is missing", () => {
      const rows = cloneRows();
      rows[0] = {
        ...rows[0],
        average: null as unknown as number,
        [div1Fee]: "",
        [div2Fee]: 85,
      };

      const result = validateFinalizeRows({ rows, tmntData: cloneTmntData() });

      expect(result).toEqual({
        id: rows[0].id,
        column: "average",
        msg: "Can't finalize. Player Amy Davis needs an Average because one entered division uses handicap.",
      });
    });

    it("returns an error when a handicap division is entered and average is 0", () => {
      const rows = cloneRows();
      rows[0] = { ...rows[0], average: 0, [div2Fee]: 85 };

      const result = validateFinalizeRows({ rows, tmntData: cloneTmntData() });

      expect(result?.column).toBe("average");
    });

    it("does not require an average for scratch-only players", () => {
      const rows = cloneRows();
      rows[0] = { ...amyScratchOnly(rows), average: null as unknown as number };

      const result = validateFinalizeRows({ rows, tmntData: cloneTmntData() });

      expect(result).toBeNull();
    });
  });

  describe("division $0 rule", () => {

    // league night: division entry with no fee
    it.each<[string, unknown]>([
      ["the number 0", 0],
      ["the text 0", "0"],
      ["the text $0.00", "$0.00"],
    ])("accepts a division fee of %s as an entry on league night", (_label, fee) => {
      const rows = cloneRows();
      rows[0] = { ...rows[0], [div1Fee]: fee, [div2Fee]: "" };

      const result = validateFinalizeRows({ rows: [rows[0]], tmntData: cloneLeagueNightTmnt() });

      expect(result).toBeNull();
    });

    it.each<[string, () => tmntFullType]>([
      ["the event has an entry fee", cloneTmntData],
      ["there are two events", cloneTwoEventTmnt],
    ])("treats a division fee of 0 as not entered when %s", (_label, makeTmnt) => {
      const tmntData = makeTmnt();
      const rows = cloneRows();
      rows[0] = { ...rows[0], [div1Fee]: 0, [div2Fee]: "" };

      const result = validateFinalizeRows({ rows, tmntData });

      expect(result).toEqual({
        id: rows[0].id,
        column: entryFeeColName(tmntData.divs[0].id),
        msg: "Can't finalize. Player Amy Davis is not entered in any divisions.",
      });
    });

    it("accepts a paid division entry on league night", () => {
      const rows = cloneRows();

      const result = validateFinalizeRows({ rows, tmntData: cloneLeagueNightTmnt() });

      expect(result).toBeNull();
    });

    it("treats a negative division fee as not entered, even on league night", () => {
      const rows = cloneRows();
      rows[0] = { ...rows[0], [div1Fee]: -5, [div2Fee]: "" };

      const result = validateFinalizeRows({ rows, tmntData: cloneLeagueNightTmnt() });

      expect(result?.msg).toBe(
        "Can't finalize. Player Amy Davis is not entered in any divisions.",
      );
    });

    it("accepts a league night where every division fee is 0", () => {
      const tmntData = cloneLeagueNightTmnt();
      const rows = cloneRows().map((row) => {
        const copy = { ...row };
        tmntData.divs.forEach((div) => {
          const col = entryFeeColName(div.id);
          if (copy[col] !== "" && copy[col] != null) copy[col] = 0;
        });
        return copy;
      });

      const result = validateFinalizeRows({ rows, tmntData });

      expect(result).toBeNull();
    });

    it("requires an average for a $0 handicap division entry on league night", () => {
      const rows = cloneRows();
      rows[0] = {
        ...rows[0],
        average: null as unknown as number,
        [div1Fee]: "",
        [div2Fee]: 0,
      };

      const result = validateFinalizeRows({ rows: [rows[0]], tmntData: cloneLeagueNightTmnt() });

      expect(result?.column).toBe("average");
    });

    it("does not require an average for a $0 handicap division when $0 is not allowed", () => {
      const rows = cloneRows();
      rows[0] = {
        ...rows[0],
        average: null as unknown as number,
        [div1Fee]: 85,
        [div2Fee]: 0,
      };

      // $0 in div2 is blank, so Amy is scratch only
      const result = validateFinalizeRows({ rows: [rows[0]], tmntData: cloneTmntData() });

      expect(result).toBeNull();
    });
  });

  describe("pots", () => {

    it("returns an error when player enters a pot without entering the pot division", () => {
      const tmntData = cloneTmntData();
      tmntData.pots = moveToDiv2(tmntData.pots, potId2);
      const rows = cloneRows();
      rows[0] = { ...amyScratchOnly(rows), [entryFeeColName(potId2)]: 20 };

      const result = validateFinalizeRows({ rows, tmntData });

      expect(result).toEqual({
        id: rows[0].id,
        column: entryFeeColName(potId2),
        msg: "Can't finalize. Player Amy Davis must be entered in division HDCP to enter pot HDCP: LG.",
      });
    });

    it("returns null when player enters the pot's division", () => {
      const tmntData = cloneTmntData();
      tmntData.pots = moveToDiv2(tmntData.pots, potId2);
      const rows = cloneRows();
      rows[0] = { ...rows[0], [div2Fee]: 85, [entryFeeColName(potId2)]: 20 };

      // only Amy: moving the item to div2 would make other players invalid
      const result = validateFinalizeRows({ rows: [rows[0]], tmntData });

      expect(result).toBeNull();
    });

    it("allows a pot on league night when the pot's division was entered for $0", () => {
      const tmntData = cloneLeagueNightTmnt();
      tmntData.pots = moveToDiv2(tmntData.pots, potId2);
      const rows = cloneRows();
      rows[0] = { ...rows[0], [div2Fee]: 0, [entryFeeColName(potId2)]: 20 };

      // only Amy: moving the item to div2 would make other players invalid
      const result = validateFinalizeRows({ rows: [rows[0]], tmntData });

      expect(result).toBeNull();
    });

    it("returns an error for a pot when its division is $0 and $0 is not allowed", () => {
      const tmntData = cloneTmntData();
      tmntData.pots = moveToDiv2(tmntData.pots, potId2);
      const rows = cloneRows();
      rows[0] = { ...rows[0], [div2Fee]: 0, [entryFeeColName(potId2)]: 20 };

      const result = validateFinalizeRows({ rows: [rows[0]], tmntData });

      expect(result).toEqual({
        id: rows[0].id,
        column: entryFeeColName(potId2),
        msg: "Can't finalize. Player Amy Davis must be entered in division HDCP to enter pot HDCP: LG.",
      });
    });

    it("names the division as (not found) when the pot's division is not in the tournament", () => {
      const tmntData = cloneTmntData();
      tmntData.pots = tmntData.pots.map((pot) =>
        pot.id === potId2 ? { ...pot, div_id: "div_00000000000000000000000000000099" } : pot,
      );
      const rows = cloneRows();
      rows[0] = { ...amyScratchOnly(rows), [entryFeeColName(potId2)]: 20 };

      const result = validateFinalizeRows({ rows, tmntData });

      expect(result?.column).toBe(entryFeeColName(potId2));
      expect(result?.msg).toContain("Can't finalize. Player Amy Davis must be entered in division  to enter pot .");
    });

    it.each<[string, string | number | null | undefined]>([
      ["0", 0],
      ["blank", ""],
      ["null", null],
      ["undefined", undefined],
    ])("ignores a pot fee of %s", (_label, value) => {
      const tmntData = cloneTmntData();
      tmntData.pots = moveToDiv2(tmntData.pots, potId2);
      const rows = cloneRows();
      rows[0] = { ...amyScratchOnly(rows), [entryFeeColName(potId2)]: value };

      // only Amy: moving the item to div2 would make other players invalid
      const result = validateFinalizeRows({ rows: [rows[0]], tmntData });

      expect(result).toBeNull();
    });
  });

  describe("brackets", () => {

    it("returns an error when player enters a bracket without entering the bracket division", () => {
      const tmntData = cloneTmntData();
      tmntData.brkts = moveToDiv2(tmntData.brkts, brktId1);
      const rows = cloneRows();
      rows[0] = { ...amyScratchOnly(rows), [entryNumBrktsColName(brktId1)]: 4 };

      const result = validateFinalizeRows({ rows, tmntData });

      expect(result).toEqual({
        id: rows[0].id,
        column: entryNumBrktsColName(brktId1),
        msg: "Can't finalize. Player Amy Davis must be entered in division HDCP to enter bracket HDCP: 1-3.",
      });
    });

    it("returns null when player enters the bracket's division", () => {
      const tmntData = cloneTmntData();
      tmntData.brkts = moveToDiv2(tmntData.brkts, brktId1);
      const rows = cloneRows();
      rows[0] = { ...rows[0], [div2Fee]: 85, [entryNumBrktsColName(brktId1)]: 4 };

      // only Amy: moving the item to div2 would make other players invalid
      const result = validateFinalizeRows({ rows: [rows[0]], tmntData });

      expect(result).toBeNull();
    });

    it("allows brackets on a league night ($0 division entry)", () => {
      const tmntData = cloneLeagueNightTmnt();
      tmntData.brkts = moveToDiv2(tmntData.brkts, brktId1);
      const rows = cloneRows();
      rows[0] = { ...rows[0], [div2Fee]: 0, [entryNumBrktsColName(brktId1)]: 4 };

      // only Amy: moving the item to div2 would make other players invalid
      const result = validateFinalizeRows({ rows: [rows[0]], tmntData });

      expect(result).toBeNull();
    });

    it("returns an error for brackets when their division is $0 and $0 is not allowed", () => {
      const tmntData = cloneTmntData();
      tmntData.brkts = moveToDiv2(tmntData.brkts, brktId1);
      const rows = cloneRows();
      rows[0] = { ...rows[0], [div2Fee]: 0, [entryNumBrktsColName(brktId1)]: 4 };

      const result = validateFinalizeRows({ rows: [rows[0]], tmntData });

      expect(result).toEqual({
        id: rows[0].id,
        column: entryNumBrktsColName(brktId1),
        msg: "Can't finalize. Player Amy Davis must be entered in division HDCP to enter bracket HDCP: 1-3.",
      });
    });

    it.each<[string, string | number | null | undefined]>([
      ["0", 0],
      ["blank", ""],
      ["null", null],
      ["undefined", undefined],
    ])("ignores a bracket count of %s", (_label, value) => {
      const tmntData = cloneTmntData();
      tmntData.brkts = moveToDiv2(tmntData.brkts, brktId1);
      const rows = cloneRows();
      rows[0] = { ...amyScratchOnly(rows), [entryNumBrktsColName(brktId1)]: value };

      // only Amy: moving the item to div2 would make other players invalid
      const result = validateFinalizeRows({ rows: [rows[0]], tmntData });

      expect(result).toBeNull();
    });
  });

  describe("eliminators", () => {

    it("returns an error when player enters an eliminator without entering the eliminator division", () => {
      const tmntData = cloneTmntData();
      tmntData.elims = moveToDiv2(tmntData.elims, elimId1);
      const rows = cloneRows();
      rows[0] = { ...amyScratchOnly(rows), [entryFeeColName(elimId1)]: 5 };

      const result = validateFinalizeRows({ rows, tmntData });

      expect(result).toEqual({
        id: rows[0].id,
        column: entryFeeColName(elimId1),
        msg: "Can't finalize. Player Amy Davis must be entered in division HDCP to enter eliminator HDCP: 1-3.",
      });
    });

    it("returns null when player enters the eliminator's division", () => {
      const tmntData = cloneTmntData();
      tmntData.elims = moveToDiv2(tmntData.elims, elimId1);
      const rows = cloneRows();
      rows[0] = { ...rows[0], [div2Fee]: 85, [entryFeeColName(elimId1)]: 5 };

      // only Amy: moving the item to div2 would make other players invalid
      const result = validateFinalizeRows({ rows: [rows[0]], tmntData });

      expect(result).toBeNull();
    });

    it("allows an eliminator on league night when its division was entered for $0", () => {
      const tmntData = cloneLeagueNightTmnt();
      tmntData.elims = moveToDiv2(tmntData.elims, elimId1);
      const rows = cloneRows();
      rows[0] = { ...rows[0], [div2Fee]: 0, [entryFeeColName(elimId1)]: 5 };

      // only Amy: moving the item to div2 would make other players invalid
      const result = validateFinalizeRows({ rows: [rows[0]], tmntData });

      expect(result).toBeNull();
    });

    it("returns an error for an eliminator when its division is $0 and $0 is not allowed", () => {
      const tmntData = cloneTmntData();
      tmntData.elims = moveToDiv2(tmntData.elims, elimId1);
      const rows = cloneRows();
      rows[0] = { ...rows[0], [div2Fee]: 0, [entryFeeColName(elimId1)]: 5 };

      const result = validateFinalizeRows({ rows: [rows[0]], tmntData });

      expect(result).toEqual({
        id: rows[0].id,
        column: entryFeeColName(elimId1),
        msg: "Can't finalize. Player Amy Davis must be entered in division HDCP to enter eliminator HDCP: 1-3.",
      });
    });

    it.each<[string, string | number | null | undefined]>([
      ["0", 0],
      ["blank", ""],
      ["null", null],
      ["undefined", undefined],
    ])("ignores an eliminator fee of %s", (_label, value) => {
      const tmntData = cloneTmntData();
      tmntData.elims = moveToDiv2(tmntData.elims, elimId1);
      const rows = cloneRows();
      rows[0] = { ...amyScratchOnly(rows), [entryFeeColName(elimId1)]: value };

      // only Amy: moving the item to div2 would make other players invalid
      const result = validateFinalizeRows({ rows: [rows[0]], tmntData });

      expect(result).toBeNull();
    });
  });

  describe("check order", () => {

    it("checks pots before brackets before eliminators", () => {
      const tmntData = cloneTmntData();
      tmntData.pots = moveToDiv2(tmntData.pots, potId2);
      tmntData.brkts = moveToDiv2(tmntData.brkts, brktId1);
      tmntData.elims = moveToDiv2(tmntData.elims, elimId1);
      const rows = cloneRows();
      rows[0] = {
        ...amyScratchOnly(rows),
        [entryFeeColName(potId2)]: 20,
        [entryNumBrktsColName(brktId1)]: 4,
        [entryFeeColName(elimId1)]: 5,
      };

      const result = validateFinalizeRows({ rows, tmntData });

      expect(result?.column).toBe(entryFeeColName(potId2));
    });

    it("checks the average before pots", () => {
      const tmntData = cloneTmntData();
      tmntData.pots = moveToDiv2(tmntData.pots, potId2);
      const rows = cloneRows();
      rows[0] = {
        ...rows[0],
        average: null as unknown as number,
        [div1Fee]: "",
        [div2Fee]: 85,
        [entryFeeColName(potId2)]: 20,
      };

      const result = validateFinalizeRows({ rows, tmntData });

      expect(result?.column).toBe("average");
    });
  });
});
