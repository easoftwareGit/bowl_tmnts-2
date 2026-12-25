// test/app/(private)/reports/[tmntId]/components/balanceSheetTools.test.tsx
// tests for src/app/(private)/reports/[tmntId]/components/BalanceSheetTools.tsx
import React from "react";
import "@testing-library/jest-dom";
import { render, screen, within } from "@testing-library/react";
import { cloneDeep, escapeRegExp } from "lodash";
import {
  createEmptyRow,
  createFlowRow,
  createGroupHeaderRow,
  createNoDataDocument,
  createReportDocument,
  createTotalRow,
  getAmount,
  getReportFlows,
  hasMoneyData,
  isSameSubGroup,
  maxRowsPerPage,
  sumAmounts,
  type reportGroupType,
} from "@/app/(private)/reports/[tmntId]/components/BalanceSheetTools";
import { localConfig } from "@/lib/currency/const";
import { formatValueSymbSep2Dec } from "@/lib/currency/formatValue";
import { dateTo_MMddyyyy } from "@/lib/dateTools";
import { getBrktOrElimName, getDivName, getPotName } from "@/lib/getName";
import type {
  elimPfType,
  potPfType,
  tmntFullType,
  tmntMoneyType,
} from "@/lib/types/types";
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
  mockElimPfs,
  mockPotPfs,
  mockTmntFullData,
  moneyId1,
  moneyId2,
  moneyId3,
  moneyId4,
  moneyId7,
  moneyId8,
  moneyId12,
  moneyId16,
  moneyId17,
  moneyId18,
  moneyId19,
  moneyId22,
  moneyId23,
  moneyId24,
  moneyId27,
  moneyId28,
  moneyId33,
  moneyId34,
  moneyId35,
  moneyId36,
  moneyId45,
  moneyId46,
  moneyId47,
  potId1,
  potId2,
  potId3,
  potId4,
  potId5,
} from "../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

// react-pdf does not render in jsdom, so show its components as html:
//   row      - a table row
//   titleRow - the tournament name and page number at the top of a page
//   cell     - any other View
jest.mock("@react-pdf/renderer", () => {
  const { createElement } = jest.requireActual<typeof import("react")>("react");

  type mockStyle = Record<string, string | number>;
  type mockProps = {
    children?: React.ReactNode;
    style?: mockStyle | mockStyle[];
    title?: string;
    render?: (info: { pageNumber: number; totalPages: number }) => string;
  };

  const getViewType = (style: mockStyle): string => {
    if (style.flexDirection !== "row") return "cell";
    return style.justifyContent === "space-between" ? "titleRow" : "row";
  };

  return {
    StyleSheet: { create: (styles: unknown) => styles },
    Document: ({ children, title }: mockProps) =>
      createElement("div", { "data-testid": "document", "data-title": title }, children),
    Page: ({ children }: mockProps) =>
      createElement("div", { "data-testid": "page" }, children),
    View: ({ children, style }: mockProps) => {
      const flatStyle: mockStyle = Object.assign({}, ...[style ?? {}].flat());
      return createElement(
        "div",
        {
          "data-testid": getViewType(flatStyle),
          "data-border-bottom": flatStyle.borderBottomWidth,
        },
        children,
      );
    },
    Text: ({ children, render: renderText }: mockProps) =>
      createElement(
        "span",
        null,
        renderText ? renderText({ pageNumber: 2, totalPages: 3 }) : children,
      ),
  };
});

/***********
 * helpers *
 ***********/

const reportTitle = "Balance Sheet";

/** bottom border widths of the cells */
const noBorder = "0";
const thinBorder = "1";
const thickBorder = "2";

const formatMoney = (amount: number): string =>
  formatValueSymbSep2Dec(amount.toString(), localConfig);

/** matches the whole text, not just a part of it */
const exactly = (text: string): RegExp => new RegExp(`^${escapeRegExp(text)}$`);

const itemWithId = <T extends { id: string }>(items: T[], id: string): T => {
  const found = items.find((item) => item.id === id);
  if (!found) throw new Error(`${id} not found in the mock data`);
  return found;
};

const moneyWithId = (id: string): tmntMoneyType =>
  itemWithId(mockTmntFullData.moneys, id);

const potText = (id: string): string =>
  "Pot: " + getPotName(itemWithId(mockTmntFullData.pots, id), mockTmntFullData.divs);

const brktText = (id: string): string =>
  "Bracket: " +
  getBrktOrElimName(itemWithId(mockTmntFullData.brkts, id), mockTmntFullData.divs);

const elimText = (id: string): string =>
  "Eliminator: " +
  getBrktOrElimName(itemWithId(mockTmntFullData.elims, id), mockTmntFullData.divs);

const getFlows = (
  tmntFullData: tmntFullType = mockTmntFullData,
  potPfs: potPfType[] = mockPotPfs,
  elimPfs: elimPfType[] = mockElimPfs,
) => getReportFlows({ tmntFullData, potPfs, elimPfs }, reportTitle);

/** gets the category and amount of each money for one pot or eliminator */
const getAmounts = (
  moneys: tmntMoneyType[],
  idKey: "pot_id" | "elim_id",
  id: string,
) =>
  moneys
    .filter((money) => money[idKey] === id)
    .map(({ category, amount }) => ({ category, amount }));

/** creates a copy of the mock data, with only some of its moneys */
const withMoneys = (
  keepMoney: (money: tmntMoneyType) => boolean,
): tmntFullType => {
  const tmntFullData = cloneDeep(mockTmntFullData);
  tmntFullData.moneys = tmntFullData.moneys.filter(keepMoney);
  return tmntFullData;
};

/**
 * creates a copy of the mock data, with the entry fees for the Series pot.
 * The mock data has out flows for this pot (25 + 5), but no in flow, so
 * without the entry fees the in and out flows do not have the same total.
 */
const withSeriesPotEntries = (): tmntFullType => {
  const tmntFullData = withMoneys(
    (money) => !(money.pot_id === potId5 && money.flow === "IN"),
  );
  tmntFullData.moneys.push({
    ...moneyWithId(moneyId7),
    id: "mon_0123e6fcaa8343d0b18b56a71e8c16ff",
    div_id: divId1,
    pot_id: potId5,
    amount: 30, // 6 entries * 5
  });
  return tmntFullData;
};

const createGroup = (
  groupId: string,
  mainGroup: string,
  rowCount: number,
): reportGroupType => ({
  groupId,
  mainGroup,
  rows: Array.from({ length: rowCount }, (_, i) =>
    createGroupHeaderRow(`${groupId}_${i}`, `${groupId} row ${i + 1}`),
  ),
});

/** shows the report, and checks the number of table rows on each page */
const expectRowsPerPage = (
  reportGroups: reportGroupType[],
  expectedRows: number[],
) => {
  render(createReportDocument(reportGroups, mockTmntFullData, reportTitle));
  const rowCounts = screen
    .getAllByTestId("page")
    // do not count the column header row
    .map((page) => within(page).getAllByTestId("row").length - 1);
  expect(rowCounts).toEqual(expectedRows);
};

describe("BalanceSheetTools", () => {
  describe("getAmount", () => {
    it("should return the amount", () => {
      expect(getAmount(moneyWithId(moneyId2))).toBe(765);
    });

    it("should return 0 when the amount is missing", () => {
      const money = {
        ...moneyWithId(moneyId2),
        amount: null as unknown as tmntMoneyType["amount"],
      };
      expect(getAmount(money)).toBe(0);
    });
  });

  describe("sumAmounts", () => {
    it("should add up the amounts", () => {
      // 765 + 597 + 120
      const moneys = [moneyId2, moneyId3, moneyId4].map(moneyWithId);
      expect(sumAmounts(moneys)).toBe(1482);
    });

    it("should count a missing amount as 0", () => {
      const missing = {
        ...moneyWithId(moneyId3),
        amount: null as unknown as tmntMoneyType["amount"],
      };
      expect(sumAmounts([moneyWithId(moneyId2), missing])).toBe(765);
    });

    it("should return 0 when there are no moneys", () => {
      expect(sumAmounts([])).toBe(0);
    });
  });

  describe("isSameSubGroup", () => {
    it.each([
      ["pot", moneyId23, moneyId24],
      ["bracket", moneyId33, moneyId34],
      ["eliminator", moneyId45, moneyId46],
      ["division", moneyId16, moneyId17],
    ])("should return true for the same %s", (_, idA, idB) => {
      expect(isSameSubGroup(moneyWithId(idA), moneyWithId(idB))).toBe(true);
    });

    it.each([
      ["two pots", moneyId23, moneyId27],
      ["two brackets", moneyId33, moneyId36],
      ["two eliminators", moneyId45, moneyId47],
      ["a division and a pot", moneyId22, moneyId23],
      ["a pot and a bracket", moneyId28, moneyId33],
      ["a bracket and an eliminator", moneyId35, moneyId45],
    ])("should return false for %s", (_, idA, idB) => {
      expect(isSameSubGroup(moneyWithId(idA), moneyWithId(idB))).toBe(false);
    });

    // the report shows all of the divisions in one sub group
    it("should return true for two divisions", () => {
      expect(isSameSubGroup(moneyWithId(moneyId19), moneyWithId(moneyId22))).toBe(true);
    });
  });

  describe("hasMoneyData", () => {
    it("should return true when there are moneys", () => {
      expect(hasMoneyData(mockTmntFullData)).toBe(true);
    });

    it("should return false when moneys is empty", () => {
      expect(hasMoneyData({ ...mockTmntFullData, moneys: [] })).toBe(false);
    });

    it("should return false when moneys is missing", () => {
      const noMoneys = {
        ...mockTmntFullData,
        moneys: undefined as unknown as tmntMoneyType[],
      };
      expect(hasMoneyData(noMoneys)).toBe(false);
    });

    it.each([null, undefined])("should return false when the data is %s", (noData) => {
      expect(hasMoneyData(noData as unknown as tmntFullType)).toBe(false);
    });
  });

  describe("getReportFlows", () => {
    describe("in flows", () => {
      it("should return only in flows, in sort order", () => {
        const reversed = cloneDeep(mockTmntFullData);
        reversed.moneys.reverse();

        const { inFlows } = getFlows(reversed);

        expect(inFlows).toHaveLength(15);
        expect(inFlows.every((money) => money.flow === "IN")).toBe(true);
        expect(inFlows.map((money) => money.sort_order)).toEqual([
          1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
        ]);
      });
    });

    describe("out flows", () => {
      it("should return only out flows", () => {
        const { outFlows } = getFlows();
        expect(outFlows).toHaveLength(37);
        expect(outFlows.every((money) => money.flow === "OUT")).toBe(true);
      });

      it("should have the same total as the in flows", () => {
        const { inFlows, outFlows } = getFlows(withSeriesPotEntries());
        expect(sumAmounts(inFlows)).toBe(3212);
        expect(sumAmounts(outFlows)).toBe(3212);
      });

      it("should be in order: divisions, pots, brackets, eliminators", () => {
        const reversed = cloneDeep(mockTmntFullData);
        reversed.moneys.reverse();

        const { outFlows } = getFlows(reversed);
        const subGroups = outFlows.map(
          (money) => money.pot_id ?? money.brkt_id ?? money.elim_id ?? "division",
        );

        expect([...new Set(subGroups)]).toEqual([
          "division",
          potId1, potId2, potId3, potId4, potId5,
          brktId1, brktId2, brktId3, brktId4,
          elimId1, elimId2, elimId3, elimId4,
        ]);
      });

      it("should use the sort order of the pots and eliminators", () => {
        const tmntFullData = cloneDeep(mockTmntFullData);
        itemWithId(tmntFullData.pots, potId4).sort_order = 0;
        itemWithId(tmntFullData.elims, elimId4).sort_order = 0;

        const { outFlows } = getFlows(tmntFullData);
        const potIds = outFlows.flatMap((money) => money.pot_id ?? []);
        const elimIds = outFlows.flatMap((money) => money.elim_id ?? []);

        expect([...new Set(potIds)]).toEqual([potId4, potId1, potId2, potId3, potId5]);
        expect([...new Set(elimIds)]).toEqual([elimId4, elimId1, elimId2, elimId3]);
      });

      it("should work for a tournament with one division", () => {
        const oneDiv = withMoneys((money) => money.div_id === divId1);
        oneDiv.divs = oneDiv.divs.filter((div) => div.id === divId1);
        oneDiv.pots = oneDiv.pots.filter((pot) => pot.div_id === divId1);
        oneDiv.brkts = oneDiv.brkts.filter((brkt) => brkt.div_id === divId1);
        oneDiv.elims = oneDiv.elims.filter((elim) => elim.div_id === divId1);

        const { inFlows, outFlows } = getFlows(oneDiv);

        expect(inFlows).toHaveLength(8);
        expect(outFlows).toHaveLength(18);
        expect(outFlows.every((money) => money.div_id === divId1)).toBe(true);
      });

      it("should not change the tournament data", () => {
        const tmntFullData = cloneDeep(mockTmntFullData);
        getFlows(tmntFullData);
        expect(tmntFullData).toEqual(mockTmntFullData);
      });
    });

    describe("saved pot prize funds", () => {
      it("should multiply the saved prizes of a Game pot by the number of games", () => {
        const { outFlows } = getFlows();
        // 14.50 * 6 games = 87; 120 entry fees - 87 = 33. The money records
        // have 90 and 30, so this fails if the saved prizes are not used
        expect(getAmounts(outFlows, "pot_id", potId3)).toEqual([
          { category: "PRIZEFUND", amount: 87 },
          { category: "EXPENSES", amount: 33 },
        ]);
      });

      it("should add up the saved prizes of a Last Game pot, for one game", () => {
        const potPfs = cloneDeep(mockPotPfs);
        // 1st place 45 to 40; 2nd place stays at 10
        potPfs
          .filter((pf) => pf.pot_id === potId2 && pf.position === 1)
          .forEach((pf) => { pf.amount = 40; });

        const { outFlows } = getFlows(mockTmntFullData, potPfs);

        expect(getAmounts(outFlows, "pot_id", potId2)).toEqual([
          { category: "PRIZEFUND", amount: 50 },
          { category: "EXPENSES", amount: 10 },
        ]);
      });

      it("should use the saved prize of a Series pot, for one series", () => {
        // 1st place 25 to 20; 30 entry fees - 20 = 10
        const potPfs = mockPotPfs.map((pf) =>
          pf.pot_id === potId5 ? { ...pf, amount: 20 } : pf,
        );
        const { outFlows } = getFlows(withSeriesPotEntries(), potPfs);
        expect(getAmounts(outFlows, "pot_id", potId5)).toEqual([
          { category: "PRIZEFUND", amount: 20 },
          { category: "EXPENSES", amount: 10 },
        ]);
      });

      it("should use the money records when no prizes are saved for a pot", () => {
        const potPfs = mockPotPfs.filter((pf) => pf.pot_id !== potId3);
        const { outFlows } = getFlows(mockTmntFullData, potPfs);
        expect(getAmounts(outFlows, "pot_id", potId3)).toEqual([
          { category: "PRIZEFUND", amount: 90 },
          { category: "EXPENSES", amount: 30 },
        ]);
      });

      it.each([
        ["0", 0],
        ["missing", null],
      ])("should use a saved prize that is %s, not the money records", (_, amount) => {
        const potPfs = mockPotPfs.map((pf) =>
          pf.pot_id === potId3
            ? { ...pf, amount: amount as unknown as potPfType["amount"] }
            : pf,
        );
        const { outFlows } = getFlows(mockTmntFullData, potPfs);
        expect(getAmounts(outFlows, "pot_id", potId3)).toEqual([
          { category: "PRIZEFUND", amount: 0 },
          { category: "EXPENSES", amount: 120 },
        ]);
      });

      it("should round to whole cents", () => {
        // without rounding, 14.1 * 6 is 84.6 but 120 - 84.6 has floating-point noise
        const potPfs = mockPotPfs.map((pf) =>
          pf.pot_id === potId3 ? { ...pf, amount: 14.1 } : pf,
        );
        const { outFlows } = getFlows(mockTmntFullData, potPfs);
        expect(getAmounts(outFlows, "pot_id", potId3)).toEqual([
          { category: "PRIZEFUND", amount: 84.6 },
          { category: "EXPENSES", amount: 35.4 },
        ]);
      });

      it("should add rows when the pot has no out flow money records", () => {
        const tmntFullData = withSeriesPotEntries();
        tmntFullData.moneys = tmntFullData.moneys.filter(
          (money) => !(money.pot_id === potId3 && money.flow === "OUT"),
        );

        const { inFlows, outFlows } = getFlows(tmntFullData);
        const potFlows = outFlows.filter((money) => money.pot_id === potId3);

        expect(potFlows).toEqual([
          expect.objectContaining({
            category: "PRIZEFUND", flow: "OUT", amount: 87, div_id: divId2,
          }),
          expect.objectContaining({
            category: "EXPENSES", flow: "OUT", amount: 33, div_id: divId2,
          }),
        ]);
        // the ids are used as react keys, so they must be unique
        expect(new Set(outFlows.map((money) => money.id)).size).toBe(outFlows.length);
        expect(sumAmounts(outFlows)).toBe(sumAmounts(inFlows));
      });

      it("should not add a row with an amount of 0", () => {
        const tmntFullData = withMoneys((money) => money.id !== moneyId28);
        // 20 * 6 games = 120, the same as the entry fees, so expenses are 0
        const potPfs = mockPotPfs.map((pf) =>
          pf.pot_id === potId3 ? { ...pf, amount: 20 } : pf,
        );
        const { outFlows } = getFlows(tmntFullData, potPfs);
        expect(getAmounts(outFlows, "pot_id", potId3)).toEqual([
          { category: "PRIZEFUND", amount: 120 },
        ]);
      });

      it("should not add rows when the pot has no moneys", () => {
        const tmntFullData = withMoneys((money) => money.pot_id !== potId3);
        const { outFlows } = getFlows(tmntFullData);
        expect(getAmounts(outFlows, "pot_id", potId3)).toEqual([]);
      });

      it("should keep the money of a pot that is not in the tournament", () => {
        const tmntFullData = withSeriesPotEntries();
        tmntFullData.pots = tmntFullData.pots.filter((pot) => pot.id !== potId3);

        const { inFlows, outFlows } = getFlows(tmntFullData);

        expect(getAmounts(outFlows, "pot_id", potId3)).toEqual([
          { category: "PRIZEFUND", amount: 90 },
          { category: "EXPENSES", amount: 30 },
        ]);
        expect(sumAmounts(outFlows)).toBe(sumAmounts(inFlows));
      });
    });

    describe("saved eliminator prize funds", () => {
      // 1st place 25 to 20; 2nd place stays at 10
      const changedElimPfs = mockElimPfs.map((pf) =>
        pf.elim_id === elimId1 && pf.position === 1 ? { ...pf, amount: 20 } : pf,
      );

      it("should use the saved prizes, and change only that eliminator", () => {
        const { outFlows } = getFlows(mockTmntFullData, mockPotPfs, changedElimPfs);
        expect(getAmounts(outFlows, "elim_id", elimId1)).toEqual([
          { category: "PRIZEFUND", amount: 30 },
          { category: "EXPENSES", amount: 10 },
        ]);
        expect(getAmounts(outFlows, "elim_id", elimId2)).toEqual([
          { category: "PRIZEFUND", amount: 35 },
          { category: "EXPENSES", amount: 5 },
        ]);
      });

      it("should use the money records when no prizes are saved", () => {
        const { outFlows } = getFlows(mockTmntFullData, mockPotPfs, []);
        expect(getAmounts(outFlows, "elim_id", elimId1)).toEqual([
          { category: "PRIZEFUND", amount: 35 },
          { category: "EXPENSES", amount: 5 },
        ]);
      });
    });

    describe("missing flows", () => {
      it("should throw when there are no in flows", () => {
        const tmntFullData = withMoneys((money) => money.flow === "OUT");
        expect(() => getFlows(tmntFullData)).toThrow(
          "Balance Sheet: no in flows found for this tournament.",
        );
      });

      it("should throw when there are no out flows", () => {
        const tmntFullData = withMoneys((money) => money.flow === "IN");
        expect(() => getFlows(tmntFullData, [], [])).toThrow(
          "Balance Sheet: no out flows found for this tournament.",
        );
      });
    });
  });

  describe("createGroupHeaderRow", () => {
    it("should show the text", () => {
      render(createGroupHeaderRow("key", "In Flows"));
      expect(screen.getByTestId("row")).toHaveTextContent(exactly("In Flows"));
    });
  });

  describe("createFlowRow", () => {
    const renderFlowRow = (
      money: tmntMoneyType,
      tmntFullData: tmntFullType = mockTmntFullData,
      lastRow: boolean = false,
    ) => render(createFlowRow(money, tmntFullData, "outFlows", lastRow));

    const expectFlowRow = (category: string, descrip: string, amount: number) => {
      const cells = screen.getAllByTestId("cell");
      expect(cells).toHaveLength(3);
      expect(cells[0]).toHaveTextContent(exactly(category));
      expect(cells[1]).toHaveTextContent(exactly(descrip));
      expect(cells[2]).toHaveTextContent(exactly(formatMoney(amount)));
    };

    const div1Name = getDivName(divId1, mockTmntFullData.divs);
    const div2Name = getDivName(divId2, mockTmntFullData.divs);

    it.each([
      ["added money", moneyId1, "Added", "Added Money", 0],
      ["division entries", moneyId2, "Entries", `Division: ${div1Name}`, 765],
      ["pot entries", moneyId4, "Entries", potText(potId1), 120],
      ["bracket entries", moneyId8, "Entries", brktText(brktId1), 330],
      ["eliminator entries", moneyId12, "Entries", elimText(elimId1), 40],
      ["lineage", moneyId16, "Lineage", `Lineage: 10 * ${formatMoney(21)}`, 210],
      ["other", moneyId17, "Other", `${div1Name}: 9 * ${formatMoney(2)}`, 18],
      ["division expenses", moneyId18, "Expenses", `${div1Name}: 9 * ${formatMoney(5)}`, 45],
      ["pot expenses", moneyId24, "Expenses", potText(potId1), 30],
      ["bracket expenses", moneyId34, "Expenses", brktText(brktId1), 45],
      ["eliminator expenses", moneyId46, "Expenses", elimText(elimId1), 5],
      ["pot prize fund", moneyId23, "Prize Fund", potText(potId1), 90],
      ["bracket prize fund", moneyId33, "Prize Fund", brktText(brktId1), 280],
      ["eliminator prize fund", moneyId45, "Prize Fund", elimText(elimId1), 35],
      ["bracket refunds", moneyId35, "Refunds", brktText(brktId1), 5],
    ])("should show %s", (_, moneyId, category, descrip, amount) => {
      renderFlowRow(moneyWithId(moneyId));
      expectFlowRow(category, descrip, amount);
    });

    it("should show added money in the prize fund of the first division", () => {
      const tmntFullData = cloneDeep(mockTmntFullData);
      tmntFullData.events[0].added_money = "100";
      renderFlowRow(moneyWithId(moneyId19), tmntFullData);
      expectFlowRow(
        "Prize Fund",
        `${div1Name}: (9 * ${formatMoney(57)}) + ${formatMoney(100)}`,
        513,
      );
    });

    it("should not show added money in the prize fund of the second division", () => {
      const tmntFullData = cloneDeep(mockTmntFullData);
      tmntFullData.events[0].added_money = "100";
      renderFlowRow(moneyWithId(moneyId22), tmntFullData);
      expectFlowRow("Prize Fund", `${div2Name}: 9 * ${formatMoney(57)}`, 513);
    });

    it.each([
      ["pot", moneyId24, 30],
      ["bracket", moneyId34, 45],
      ["eliminator", moneyId46, 5],
    ])("should show no description when the %s is not found", (_, moneyId, amount) => {
      const tmntFullData = { ...mockTmntFullData, pots: [], brkts: [], elims: [] };
      renderFlowRow(moneyWithId(moneyId), tmntFullData);
      expectFlowRow("Expenses", "", amount);
    });

    it.each([
      ["no line under a row", false, noBorder],
      ["a line under the last row", true, thinBorder],
    ])("should have %s", (_, lastRow, border) => {
      renderFlowRow(moneyWithId(moneyId18), mockTmntFullData, lastRow);
      screen.getAllByTestId("cell").forEach((cell) => {
        expect(cell).toHaveAttribute("data-border-bottom", border);
      });
    });
  });

  describe("createTotalRow", () => {
    it.each([
      ["a total, with a thick line", undefined, thickBorder],
      ["a sub group total, with a thin line", true, thinBorder],
    ])("should show %s", (_, subGroup, border) => {
      render(createTotalRow("key", 353, subGroup));

      const cells = screen.getAllByTestId("cell");
      expect(cells).toHaveLength(4);
      cells.slice(0, 3).forEach((cell) => {
        expect(cell).toHaveTextContent(/^$/);
        expect(cell).toHaveAttribute("data-border-bottom", noBorder);
      });
      expect(cells[3]).toHaveTextContent(exactly(formatMoney(353)));
      expect(cells[3]).toHaveAttribute("data-border-bottom", border);
    });
  });

  describe("createEmptyRow", () => {
    it("should show a row with no text", () => {
      render(createEmptyRow("key"));
      expect(screen.getByTestId("row")).toHaveTextContent(/^$/);
    });
  });

  describe("createNoDataDocument", () => {
    it("should show the no data message", () => {
      render(createNoDataDocument());
      expect(screen.getByTestId("document")).toHaveAttribute("data-title", "No Data");
      expect(screen.getByTestId("page")).toHaveTextContent(
        exactly("No tournament data found."),
      );
    });

    it("should pass onRender to the document", () => {
      const onRender = jest.fn();
      expect(createNoDataDocument(onRender).props.onRender).toBe(onRender);
    });
  });

  describe("createReportDocument", () => {
    describe("page headings", () => {
      it("should show the headings on every page", () => {
        render(
          createReportDocument(
            [createGroup("in", "In Flows", 30), createGroup("out", "Out Flows", 30)],
            mockTmntFullData,
            reportTitle,
          ),
        );

        expect(screen.getByTestId("document")).toHaveAttribute("data-title", reportTitle);
        const pages = screen.getAllByTestId("page");
        expect(pages).toHaveLength(2);
        pages.forEach((page) => {
          const titleRow = within(page).getByTestId("titleRow");
          expect(titleRow).toHaveTextContent(
            `Mock Tournament ${dateTo_MMddyyyy("2025-09-01")}`,
          );
          // the react-pdf mock always passes page 2 of 3
          expect(titleRow).toHaveTextContent("Page 2 of 3");
          expect(within(page).getByText(reportTitle)).toBeInTheDocument();

          const headerCells = within(within(page).getAllByTestId("row")[0])
            .getAllByTestId("cell");
          expect(headerCells).toHaveLength(4);
          expect(headerCells[1]).toHaveTextContent(exactly("Description"));
          expect(headerCells[2]).toHaveTextContent(exactly("Amount"));
        });
      });

      it("should show only the tournament name when there is no start date", () => {
        const tmntFullData = cloneDeep(mockTmntFullData);
        tmntFullData.tmnt.start_date_str = "";
        render(
          createReportDocument(
            [createGroup("in", "In Flows", 1)],
            tmntFullData,
            reportTitle,
          ),
        );
        expect(screen.getByText("Mock Tournament")).toBeInTheDocument();
      });

      it("should pass onRender to the document", () => {
        const onRender = jest.fn();
        const reportDocument = createReportDocument(
          [],
          mockTmntFullData,
          reportTitle,
          onRender,
        );
        expect(reportDocument.props.onRender).toBe(onRender);
      });
    });

    describe("page breaks", () => {
      const inContinued = "In Flows - continued";

      it("should have no pages when there are no groups", () => {
        render(createReportDocument([], mockTmntFullData, reportTitle));
        expect(screen.getByTestId("document")).toBeInTheDocument();
        expect(screen.queryByTestId("page")).not.toBeInTheDocument();
      });

      it("should put groups on one page when they just fit", () => {
        expectRowsPerPage(
          [
            createGroup("in", "In Flows", 10),
            createGroup("out", "Out Flows", maxRowsPerPage - 10),
          ],
          [maxRowsPerPage],
        );
      });

      it("should move a group to a new page when it does not fit", () => {
        expectRowsPerPage(
          [
            createGroup("in", "In Flows", 10),
            createGroup("out", "Out Flows", maxRowsPerPage - 9),
          ],
          [10, maxRowsPerPage - 9],
        );
        // a new main group is not continued from the page before
        expect(screen.queryByText(/continued/)).not.toBeInTheDocument();
      });

      it("should start a new page with a continued row for the same main group", () => {
        expectRowsPerPage(
          [createGroup("in1", "In Flows", 30), createGroup("in2", "In Flows", 10)],
          [30, 11],
        );
        const page2 = screen.getAllByTestId("page")[1];
        const rows = within(page2).getAllByTestId("row");
        expect(rows[1]).toHaveTextContent(exactly(inContinued));
        expect(rows[2]).toHaveTextContent(exactly("in2 row 1"));
        expect(screen.getAllByText(inContinued)).toHaveLength(1);
      });

      it("should split a group that is too big for one page", () => {
        expectRowsPerPage(
          [createGroup("in", "In Flows", maxRowsPerPage + 1)],
          // the last row, and the continued row
          [maxRowsPerPage, 2],
        );
        const [page1, page2] = screen.getAllByTestId("page");
        expect(within(page1).getByText(`in row ${maxRowsPerPage}`)).toBeInTheDocument();
        expect(within(page2).getByText(inContinued)).toBeInTheDocument();
        expect(within(page2).getByText(`in row ${maxRowsPerPage + 1}`)).toBeInTheDocument();
      });

      it("should split a group that does not fit on a new page with its continued row", () => {
        // the group fits on a page by itself, but not with the continued row
        expectRowsPerPage(
          [
            createGroup("in1", "In Flows", 10),
            createGroup("in2", "In Flows", maxRowsPerPage),
          ],
          [maxRowsPerPage, 11],
        );
      });
    });
  });
});
