// test/app/(private)/dataEntry/prizeFunds/prizeFundGrid/convertPfTypes.test.tsx
// tests for src/app/(private)/dataEntry/prizeFunds/prizeFundGrid/convertPfTypes.ts

import type {
  divPfEntryRow,
  divPfType,
  elimPfEntryRow,
  elimPfType,
  potPfEntryRow,
  potPfType,
  prizeFundEntryRow,
  prizeFundType,
} from "@/lib/types/types";
import {
  divPfEntryRowToPrizeFundEntryRow,
  divPfEntryRowsToPrizeFundEntryRows,
  divPfToPrizeFund,
  divPfsToPrizeFunds,
  elimPfEntryRowToPrizeFundEntryRow,
  elimPfEntryRowsToPrizeFundEntryRows,
  elimPfToPrizeFund,
  elimPfsToPrizeFunds,
  pfEntryRowToDivPfEntryRow,
  pfEntryRowToElimPfEntryRow,
  pfEntryRowToPotPfEntryRow,
  pfEntryRowsToDivPfEntryRows,
  pfEntryRowsToElimPfEntryRows,
  pfEntryRowsToPotPfEntryRows,
  potPfEntryRowToPrizeFundEntryRow,
  potPfEntryRowsToPrizeFundEntryRows,
  potPfToPrizeFund,
  potPfsToPrizeFunds,
} from "@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/convertPfTypes";
import { cloneDeep } from "lodash";

/************
 * fixtures *
 ************/

// factories return fresh objects so no test can leak mutations into another

const makeGenericPfs = (idPrefix: string, parentId: string): prizeFundType[] => [
  { id: `${idPrefix}_1`, parent_id: parentId, position: 1, amount: 500 },
  { id: `${idPrefix}_2`, parent_id: parentId, position: 2, amount: 300 },
];

const makeGenericRows = (
  idPrefix: string,
  parentId: string,
): prizeFundEntryRow[] => [
  {
    id: `${idPrefix}_1`,
    parent_id: parentId,
    position: 1,
    amount: 500,
    percentage: 0.625,
  },
  {
    id: `${idPrefix}_2`,
    parent_id: parentId,
    position: 2,
    amount: 300,
    percentage: 0.375,
  },
];

// divisions
const makeDivPfs = (): divPfType[] => [
  { id: "dpf_1", div_id: "div_1", position: 1, amount: 500 },
  { id: "dpf_2", div_id: "div_1", position: 2, amount: 300 },
];
const makeDivRows = (): divPfEntryRow[] => [
  { id: "dpf_1", div_id: "div_1", position: 1, amount: 500, percentage: 0.625 },
  { id: "dpf_2", div_id: "div_1", position: 2, amount: 300, percentage: 0.375 },
];

// pots
const makePotPfs = (): potPfType[] => [
  { id: "ppf_1", pot_id: "pot_1", position: 1, amount: 500 },
  { id: "ppf_2", pot_id: "pot_1", position: 2, amount: 300 },
];
const makePotRows = (): potPfEntryRow[] => [
  { id: "ppf_1", pot_id: "pot_1", position: 1, amount: 500, percentage: 0.625 },
  { id: "ppf_2", pot_id: "pot_1", position: 2, amount: 300, percentage: 0.375 },
];

// eliminators
const makeElimPfs = (): elimPfType[] => [
  { id: "epf_1", elim_id: "elm_1", position: 1, amount: 500 },
  { id: "epf_2", elim_id: "elm_1", position: 2, amount: 300 },
];
const makeElimRows = (): elimPfEntryRow[] => [
  { id: "epf_1", elim_id: "elm_1", position: 1, amount: 500, percentage: 0.625 },
  { id: "epf_2", elim_id: "elm_1", position: 2, amount: 300, percentage: 0.375 },
];

describe("convertPfTypes", () => {
  /*************
   * divisions *
   *************/

  describe("divisions", () => {
    describe("divPfToPrizeFund", () => {
      it("maps div_id to parent_id and copies the other fields", () => {
        const [divPf] = makeDivPfs();
        const [expected] = makeGenericPfs("dpf", "div_1");

        expect(divPfToPrizeFund(divPf)).toStrictEqual(expected);
      });

      it("does not carry div_id into the result", () => {
        const [divPf] = makeDivPfs();

        expect(divPfToPrizeFund(divPf)).not.toHaveProperty("div_id");
      });

      it("preserves null position and amount values", () => {
        const divPf: divPfType = {
          id: "dpf_1",
          div_id: "div_1",
          position: null,
          amount: null,
        };

        expect(divPfToPrizeFund(divPf)).toStrictEqual({
          id: "dpf_1",
          parent_id: "div_1",
          position: null,
          amount: null,
        });
      });

      it("returns a new object", () => {
        const [divPf] = makeDivPfs();

        expect(divPfToPrizeFund(divPf)).not.toBe(divPf);
      });
    });

    describe("divPfsToPrizeFunds", () => {
      it("converts every item and preserves order", () => {
        expect(divPfsToPrizeFunds(makeDivPfs())).toStrictEqual(
          makeGenericPfs("dpf", "div_1"),
        );
      });

      it("returns an empty array when given an empty array", () => {
        expect(divPfsToPrizeFunds([])).toStrictEqual([]);
      });

      it("does not modify the input array", () => {
        const divPfs = makeDivPfs();
        const original = cloneDeep(divPfs);

        divPfsToPrizeFunds(divPfs);

        expect(divPfs).toStrictEqual(original);
      });
    });

    describe("pfEntryRowToDivPfEntryRow", () => {
      it("maps parent_id to div_id and copies the other fields", () => {
        const [pfRow] = makeGenericRows("dpf", "div_1");
        const [expected] = makeDivRows();

        expect(pfEntryRowToDivPfEntryRow(pfRow)).toStrictEqual(expected);
      });

      it("does not carry parent_id into the result", () => {
        const [pfRow] = makeGenericRows("dpf", "div_1");

        expect(pfEntryRowToDivPfEntryRow(pfRow)).not.toHaveProperty(
          "parent_id",
        );
      });
    });

    describe("pfEntryRowsToDivPfEntryRows", () => {
      it("converts every row and preserves order", () => {
        expect(
          pfEntryRowsToDivPfEntryRows(makeGenericRows("dpf", "div_1")),
        ).toStrictEqual(makeDivRows());
      });

      it("returns an empty array when given an empty array", () => {
        expect(pfEntryRowsToDivPfEntryRows([])).toStrictEqual([]);
      });

      it("does not modify the input array", () => {
        const pfRows = makeGenericRows("dpf", "div_1");
        const original = cloneDeep(pfRows);

        pfEntryRowsToDivPfEntryRows(pfRows);

        expect(pfRows).toStrictEqual(original);
      });
    });

    describe("divPfEntryRowToPrizeFundEntryRow", () => {
      it("maps div_id to parent_id and copies the other fields", () => {
        const [divRow] = makeDivRows();
        const [expected] = makeGenericRows("dpf", "div_1");

        expect(divPfEntryRowToPrizeFundEntryRow(divRow)).toStrictEqual(expected);
      });

      it("does not carry div_id into the result", () => {
        const [divRow] = makeDivRows();

        expect(divPfEntryRowToPrizeFundEntryRow(divRow)).not.toHaveProperty(
          "div_id",
        );
      });
    });

    describe("divPfEntryRowsToPrizeFundEntryRows", () => {
      it("converts every row and preserves order", () => {
        expect(divPfEntryRowsToPrizeFundEntryRows(makeDivRows())).toStrictEqual(
          makeGenericRows("dpf", "div_1"),
        );
      });

      it("returns an empty array when given an empty array", () => {
        expect(divPfEntryRowsToPrizeFundEntryRows([])).toStrictEqual([]);
      });

      it("does not modify the input array", () => {
        const divRows = makeDivRows();
        const original = cloneDeep(divRows);

        divPfEntryRowsToPrizeFundEntryRows(divRows);

        expect(divRows).toStrictEqual(original);
      });
    });
  });

  /********
   * pots *
   ********/

  describe("pots", () => {
    describe("potPfToPrizeFund", () => {
      it("maps pot_id to parent_id and copies the other fields", () => {
        const [potPf] = makePotPfs();
        const [expected] = makeGenericPfs("ppf", "pot_1");

        expect(potPfToPrizeFund(potPf)).toStrictEqual(expected);
      });

      it("does not carry pot_id into the result", () => {
        const [potPf] = makePotPfs();

        expect(potPfToPrizeFund(potPf)).not.toHaveProperty("pot_id");
      });

      it("preserves null position and amount values", () => {
        const potPf: potPfType = {
          id: "ppf_1",
          pot_id: "pot_1",
          position: null,
          amount: null,
        };

        expect(potPfToPrizeFund(potPf)).toStrictEqual({
          id: "ppf_1",
          parent_id: "pot_1",
          position: null,
          amount: null,
        });
      });

      it("returns a new object", () => {
        const [potPf] = makePotPfs();

        expect(potPfToPrizeFund(potPf)).not.toBe(potPf);
      });
    });

    describe("potPfsToPrizeFunds", () => {
      it("converts every item and preserves order", () => {
        expect(potPfsToPrizeFunds(makePotPfs())).toStrictEqual(
          makeGenericPfs("ppf", "pot_1"),
        );
      });

      it("returns an empty array when given an empty array", () => {
        expect(potPfsToPrizeFunds([])).toStrictEqual([]);
      });

      it("does not modify the input array", () => {
        const potPfs = makePotPfs();
        const original = cloneDeep(potPfs);

        potPfsToPrizeFunds(potPfs);

        expect(potPfs).toStrictEqual(original);
      });
    });

    describe("pfEntryRowToPotPfEntryRow", () => {
      it("maps parent_id to pot_id and copies the other fields", () => {
        const [pfRow] = makeGenericRows("ppf", "pot_1");
        const [expected] = makePotRows();

        expect(pfEntryRowToPotPfEntryRow(pfRow)).toStrictEqual(expected);
      });

      it("does not carry parent_id into the result", () => {
        const [pfRow] = makeGenericRows("ppf", "pot_1");

        expect(pfEntryRowToPotPfEntryRow(pfRow)).not.toHaveProperty(
          "parent_id",
        );
      });
    });

    describe("pfEntryRowsToPotPfEntryRows", () => {
      it("converts every row and preserves order", () => {
        expect(
          pfEntryRowsToPotPfEntryRows(makeGenericRows("ppf", "pot_1")),
        ).toStrictEqual(makePotRows());
      });

      it("returns an empty array when given an empty array", () => {
        expect(pfEntryRowsToPotPfEntryRows([])).toStrictEqual([]);
      });

      it("does not modify the input array", () => {
        const pfRows = makeGenericRows("ppf", "pot_1");
        const original = cloneDeep(pfRows);

        pfEntryRowsToPotPfEntryRows(pfRows);

        expect(pfRows).toStrictEqual(original);
      });
    });

    describe("potPfEntryRowToPrizeFundEntryRow", () => {
      it("maps pot_id to parent_id and copies the other fields", () => {
        const [potRow] = makePotRows();
        const [expected] = makeGenericRows("ppf", "pot_1");

        expect(potPfEntryRowToPrizeFundEntryRow(potRow)).toStrictEqual(expected);
      });

      it("does not carry pot_id into the result", () => {
        const [potRow] = makePotRows();

        expect(potPfEntryRowToPrizeFundEntryRow(potRow)).not.toHaveProperty(
          "pot_id",
        );
      });
    });

    describe("potPfEntryRowsToPrizeFundEntryRows", () => {
      it("converts every row and preserves order", () => {
        expect(potPfEntryRowsToPrizeFundEntryRows(makePotRows())).toStrictEqual(
          makeGenericRows("ppf", "pot_1"),
        );
      });

      it("returns an empty array when given an empty array", () => {
        expect(potPfEntryRowsToPrizeFundEntryRows([])).toStrictEqual([]);
      });

      it("does not modify the input array", () => {
        const potRows = makePotRows();
        const original = cloneDeep(potRows);

        potPfEntryRowsToPrizeFundEntryRows(potRows);

        expect(potRows).toStrictEqual(original);
      });
    });
  });

  /***************
   * eliminators *
   ***************/

  describe("eliminators", () => {
    describe("elimPfToPrizeFund", () => {
      it("maps elim_id to parent_id and copies the other fields", () => {
        const [elimPf] = makeElimPfs();
        const [expected] = makeGenericPfs("epf", "elm_1");

        expect(elimPfToPrizeFund(elimPf)).toStrictEqual(expected);
      });

      it("does not carry elim_id into the result", () => {
        const [elimPf] = makeElimPfs();

        expect(elimPfToPrizeFund(elimPf)).not.toHaveProperty("elim_id");
      });

      it("preserves null position and amount values", () => {
        const elimPf: elimPfType = {
          id: "epf_1",
          elim_id: "elm_1",
          position: null,
          amount: null,
        };

        expect(elimPfToPrizeFund(elimPf)).toStrictEqual({
          id: "epf_1",
          parent_id: "elm_1",
          position: null,
          amount: null,
        });
      });

      it("returns a new object", () => {
        const [elimPf] = makeElimPfs();

        expect(elimPfToPrizeFund(elimPf)).not.toBe(elimPf);
      });
    });

    describe("elimPfsToPrizeFunds", () => {
      it("converts every item and preserves order", () => {
        expect(elimPfsToPrizeFunds(makeElimPfs())).toStrictEqual(
          makeGenericPfs("epf", "elm_1"),
        );
      });

      it("returns an empty array when given an empty array", () => {
        expect(elimPfsToPrizeFunds([])).toStrictEqual([]);
      });

      it("does not modify the input array", () => {
        const elimPfs = makeElimPfs();
        const original = cloneDeep(elimPfs);

        elimPfsToPrizeFunds(elimPfs);

        expect(elimPfs).toStrictEqual(original);
      });
    });

    describe("pfEntryRowToElimPfEntryRow", () => {
      it("maps parent_id to elim_id and copies the other fields", () => {
        const [pfRow] = makeGenericRows("epf", "elm_1");
        const [expected] = makeElimRows();

        expect(pfEntryRowToElimPfEntryRow(pfRow)).toStrictEqual(expected);
      });

      it("does not carry parent_id into the result", () => {
        const [pfRow] = makeGenericRows("epf", "elm_1");

        expect(pfEntryRowToElimPfEntryRow(pfRow)).not.toHaveProperty(
          "parent_id",
        );
      });
    });

    describe("pfEntryRowsToElimPfEntryRows", () => {
      it("converts every row and preserves order", () => {
        expect(
          pfEntryRowsToElimPfEntryRows(makeGenericRows("epf", "elm_1")),
        ).toStrictEqual(makeElimRows());
      });

      it("returns an empty array when given an empty array", () => {
        expect(pfEntryRowsToElimPfEntryRows([])).toStrictEqual([]);
      });

      it("does not modify the input array", () => {
        const pfRows = makeGenericRows("epf", "elm_1");
        const original = cloneDeep(pfRows);

        pfEntryRowsToElimPfEntryRows(pfRows);

        expect(pfRows).toStrictEqual(original);
      });
    });

    describe("elimPfEntryRowToPrizeFundEntryRow", () => {
      it("maps elim_id to parent_id and copies the other fields", () => {
        const [elimRow] = makeElimRows();
        const [expected] = makeGenericRows("epf", "elm_1");

        expect(elimPfEntryRowToPrizeFundEntryRow(elimRow)).toStrictEqual(
          expected,
        );
      });

      it("does not carry elim_id into the result", () => {
        const [elimRow] = makeElimRows();

        expect(elimPfEntryRowToPrizeFundEntryRow(elimRow)).not.toHaveProperty(
          "elim_id",
        );
      });
    });

    describe("elimPfEntryRowsToPrizeFundEntryRows", () => {
      it("converts every row and preserves order", () => {
        expect(
          elimPfEntryRowsToPrizeFundEntryRows(makeElimRows()),
        ).toStrictEqual(makeGenericRows("epf", "elm_1"));
      });

      it("returns an empty array when given an empty array", () => {
        expect(elimPfEntryRowsToPrizeFundEntryRows([])).toStrictEqual([]);
      });

      it("does not modify the input array", () => {
        const elimRows = makeElimRows();
        const original = cloneDeep(elimRows);

        elimPfEntryRowsToPrizeFundEntryRows(elimRows);

        expect(elimRows).toStrictEqual(original);
      });
    });
  });

  /*********************
   * round-trip checks *
   *********************/

  describe("round-trip conversions", () => {
    it("division rows -> generic -> division rows is lossless", () => {
      const original = makeDivRows();

      expect(
        pfEntryRowsToDivPfEntryRows(divPfEntryRowsToPrizeFundEntryRows(original)),
      ).toStrictEqual(original);
    });

    it("generic rows -> division rows -> generic is lossless", () => {
      const original = makeGenericRows("dpf", "div_1");

      expect(
        divPfEntryRowsToPrizeFundEntryRows(pfEntryRowsToDivPfEntryRows(original)),
      ).toStrictEqual(original);
    });

    it("pot rows -> generic -> pot rows is lossless", () => {
      const original = makePotRows();

      expect(
        pfEntryRowsToPotPfEntryRows(potPfEntryRowsToPrizeFundEntryRows(original)),
      ).toStrictEqual(original);
    });

    it("generic rows -> pot rows -> generic is lossless", () => {
      const original = makeGenericRows("ppf", "pot_1");

      expect(
        potPfEntryRowsToPrizeFundEntryRows(pfEntryRowsToPotPfEntryRows(original)),
      ).toStrictEqual(original);
    });

    it("eliminator rows -> generic -> eliminator rows is lossless", () => {
      const original = makeElimRows();

      expect(
        pfEntryRowsToElimPfEntryRows(
          elimPfEntryRowsToPrizeFundEntryRows(original),
        ),
      ).toStrictEqual(original);
    });

    it("generic rows -> eliminator rows -> generic is lossless", () => {
      const original = makeGenericRows("epf", "elm_1");

      expect(
        elimPfEntryRowsToPrizeFundEntryRows(
          pfEntryRowsToElimPfEntryRows(original),
        ),
      ).toStrictEqual(original);
    });
  });
});
