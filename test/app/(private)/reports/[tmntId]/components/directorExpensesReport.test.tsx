// test/app/(private)/reports/[tmntId]/components/directorExpensesReport.test.tsx
// tests for src/app/(private)/reports/[tmntId]/components/DirectorExpensesReport.tsx

import React from "react";
import type { CSSProperties, ReactNode } from "react";
import { render, screen, within, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { cloneDeep } from "lodash";
import { MoneyCategory, MoneyFlow } from "@prisma/client";
import BalanceSheetReport from "@/app/(private)/reports/[tmntId]/components/BalanceSheetReport";
import DirectorExpensesReport, {
  maxRowsPerPage,
} from "@/app/(private)/reports/[tmntId]/components/DirectorExpensesReport";
import {
  mockElimPfs,
  mockPotPfs,
  mockTmntFullData,
  divId1,
  divId2,
  potId1,
  potId2,
  potId3,
  potId4,
  potId5,
  brktId1,
  brktId2,
  brktId3,
  brktId4,
  elimId1,
  elimId2,
  elimId3,
  elimId4,
} from "../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import type {
  elimPfType,
  potPfType,
  tmntFullType,
  tmntMoneyType,
} from "@/lib/types/types";
import { dateTo_MMddyyyy } from "@/lib/dateTools";
import { getBrktOrElimName, getDivName, getPotName } from "@/lib/getName";
import { localConfig } from "@/lib/currency/const";
import { formatValueSymbSep2Dec } from "@/lib/currency/formatValue";

/*****************************
 * @react-pdf/renderer mock  *
 *****************************/
// Primitives become plain DOM elements. Style arrays are flattened so
// toHaveStyle works. A View with flexDirection "row" gets role="row"; every
// other View gets role="cell", so rows and cells can be reached with
// getAllByRole/within instead of direct node access.
jest.mock("@react-pdf/renderer", () => {
  const mockReact = jest.requireActual<typeof import("react")>("react");

  type StyleProp = CSSProperties | CSSProperties[] | undefined;
  const flatten = (style: StyleProp): CSSProperties =>
    Array.isArray(style) ? Object.assign({}, ...style) : (style ?? {});

  type MockProps = {
    children?: ReactNode;
    title?: string;
    size?: string;
    style?: StyleProp;
    fixed?: boolean;
    onRender?: () => void;
    render?: (args: { pageNumber: number; totalPages: number }) => string;
  };

  return {
    Document: ({ children, title, onRender }: MockProps) =>
      mockReact.createElement(
        "div",
        { "data-testid": "pdf-document", "data-title": title },
        children,
        mockReact.createElement(
          "button",
          { type: "button", onClick: () => onRender?.() },
          "mock document rendered",
        ),
      ),
    Page: ({ children, size, style }: MockProps) =>
      mockReact.createElement(
        "div",
        { "data-testid": "pdf-page", "data-size": size, style: flatten(style) },
        children,
      ),
    View: ({ children, style }: MockProps) => {
      const flat = flatten(style);
      return mockReact.createElement(
        "div",
        { role: flat.flexDirection === "row" ? "row" : "cell", style: flat },
        children,
      );
    },
    // the real render prop gets page numbers at layout time; call it with
    // fixed values so the output format can be checked
    Text: ({ children, style, render, fixed }: MockProps) =>
      mockReact.createElement(
        "span",
        { style: flatten(style), "data-fixed": fixed ? "true" : undefined },
        render ? render({ pageNumber: 1, totalPages: 1 }) : children,
      ),
    StyleSheet: {
      create: <T,>(styles: T): T => styles,
    },
  };
});

/*************
 * Test data *
 *************/

/**
 * The mock data, with the Series pot's moneys corrected. In mockTmntFullData
 * the pot has no entry fees, and its moneys are in the wrong division. A pot's
 * expenses are its entry fees less its prizes, so the entry fees are needed.
 */
const withSeriesPotMoneys = (): tmntFullType => {
  const data = cloneDeep(mockTmntFullData);
  const pot1Entries = data.moneys.find(
    (m) => m.pot_id === potId1 && m.flow === MoneyFlow.IN,
  )!;
  data.moneys = data.moneys
    .filter((m) => !(m.pot_id === potId5 && m.flow === MoneyFlow.IN))
    .map((m) => (m.pot_id === potId5 ? { ...m, div_id: divId1 } : m));
  data.moneys.push({
    ...pot1Entries,
    id: "mon_00000000000000000000000000000099",
    pot_id: potId5,
    amount: 30, // 6 entries * 5
    sort_order: 99,
  });
  return data;
};

const tmntData = withSeriesPotMoneys();
const { divs, pots, brkts, elims, moneys } = tmntData;

const expensesTitle = "Expenses excluding Lineage and Other";

/** money formatted the same way the report formats it */
const fmt = (amount: number) =>
  formatValueSymbSep2Dec(amount.toString(), localConfig);

// expected "Description" column text, built with the app's own name helpers
/** a division's expenses: "Scratch: 9 * $5.00" */
const divCalc = (divId: string, numEntries: number, perEntry: number) =>
  `${getDivName(divId, divs)}: ${numEntries} * ${fmt(perEntry)}`;
const potSource = (potId: string) =>
  "Pot: " + getPotName(pots.find((p) => p.id === potId)!, divs);
const brktSource = (brktId: string) =>
  "Bracket: " + getBrktOrElimName(brkts.find((b) => b.id === brktId)!, divs);
const elimSource = (elimId: string) =>
  "Eliminator: " + getBrktOrElimName(elims.find((e) => e.id === elimId)!, divs);

/**
 * Every expense in the mock data, in report order. All of them match the
 * money records except pot 3: its money record is 30, but its saved prize
 * fund is 14.50 * 6 games = 87, and 120 - 87 = 33.
 */
const mockExpenses: [string, number][] = [
  [divCalc(divId1, 9, 5), 45],
  [divCalc(divId2, 9, 5), 45],
  [potSource(potId1), 30],
  [potSource(potId2), 5],
  [potSource(potId3), 33],
  [potSource(potId4), 5],
  [potSource(potId5), 5],
  [brktSource(brktId1), 45],
  [brktSource(brktId2), 45],
  [brktSource(brktId3), 40],
  [brktSource(brktId4), 40],
  [elimSource(elimId1), 5],
  [elimSource(elimId2), 5],
  [elimSource(elimId3), 5],
  [elimSource(elimId4), 5],
];
const mockExpensesTotal = 358;

const makeMoney = (
  num: number,
  overrides: Partial<tmntMoneyType>,
): tmntMoneyType => ({
  ...moneys[0],
  id: `mon_${String(num).padStart(32, "0")}`,
  pot_id: null,
  brkt_id: null,
  elim_id: null,
  sort_order: num,
  ...overrides,
} as tmntMoneyType);

const makeTmnt = (newMoneys: tmntMoneyType[]): tmntFullType => {
  const data = cloneDeep(tmntData);
  data.moneys = newMoneys;
  return data;
};

/** one entries in flow, and division expenses of 1, 2, 3... */
const manyExpenses = (count: number): tmntFullType =>
  makeTmnt([
    makeMoney(1, {
      category: MoneyCategory.ENTRIES,
      flow: MoneyFlow.IN,
      amount: 5000,
    }),
    ...Array.from({ length: count }, (_, i) =>
      makeMoney(i + 2, {
        category: MoneyCategory.EXPENSES,
        flow: MoneyFlow.OUT,
        amount: i + 1,
      }),
    ),
  ]);

/***********
 * Helpers *
 ***********/

const renderReport = (
  data: tmntFullType = tmntData,
  potPfs: potPfType[] = mockPotPfs,
  elimPfs: elimPfType[] = mockElimPfs,
) =>
  render(
    <DirectorExpensesReport tmntFullData={data} potPfs={potPfs} elimPfs={elimPfs} />,
  );

const getPages = () => screen.getAllByTestId("pdf-page");

/** rows in a page: [0] = title row, [1] = column header row, [2..] = report rows */
const getPageRows = (page: HTMLElement) => within(page).getAllByRole("row");

/** number of report rows on a page, not counting the title and column header rows */
const reportRowCount = (page: HTMLElement) => getPageRows(page).length - 2;

const getCells = (row: HTMLElement) => within(row).queryAllByRole("cell");

const textOf = (element: HTMLElement) => (element.textContent ?? "").trim();

/** the text of every report row's cells, on all pages, without the headings */
const getAllRowTexts = (): string[][] =>
  getPages()
    .flatMap((page) => getPageRows(page).slice(2))
    .map((row) => getCells(row).map(textOf));

/** the expense rows, as [category, description, amount] */
const getExpenseTexts = (): string[][] =>
  getAllRowTexts().filter(
    (cells) => cells.length === 3 && cells[0] === "Expenses",
  );

/** the amounts shown for one pot, bracket, eliminator or division */
const amountsFor = (descrip: string): string[] =>
  getExpenseTexts()
    .filter((cells) => cells[1] === descrip)
    .map((cells) => cells[2]);

/** the report total: the last row with 4 cells */
const getTotal = (): string =>
  getAllRowTexts().filter((cells) => cells.length === 4).at(-1)![3];

const expectExpenseRow = (row: HTMLElement, descrip: string, amount: number) => {
  expect(getCells(row).map(textOf)).toEqual(["Expenses", descrip, fmt(amount)]);
};

/** checks a group header row: one bold text, no cells */
const expectGroupHeader = (row: HTMLElement, text: string) => {
  expect(getCells(row)).toHaveLength(0);
  expect(textOf(row)).toBe(text);
  expect(within(row).getByText(text)).toHaveStyle({ fontWeight: "bold" });
};

/** total: amount in the last column, with a thin bottom border */
const expectTotalRow = (row: HTMLElement, amount: number) => {
  const cells = getCells(row);
  expect(cells.map(textOf)).toEqual(["", "", "", fmt(amount)]);
  expect(cells[3]).toHaveStyle({ borderBottomWidth: "1px" });
};

const expectThinBottomBorder = (row: HTMLElement) => {
  getCells(row).forEach((cell) => {
    expect(cell).toHaveStyle({ borderBottomWidth: "1px" });
  });
};

const expectNoBottomBorder = (row: HTMLElement) => {
  getCells(row).forEach((cell) => {
    expect(cell).not.toHaveStyle({ borderBottomWidth: "1px" });
  });
};

/*********
 * Tests *
 *********/

describe("DirectorExpensesReport", () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it("allows at most 38 report rows on a page", () => {
    expect(maxRowsPerPage).toBe(38);
  });

  describe("no data", () => {
    it.each([
      ["tmntFullData is null", null],
      ["tmntFullData is undefined", undefined],
      ["there are no moneys", makeTmnt([])],
      ["moneys is missing", makeTmnt(undefined as unknown as tmntMoneyType[])],
    ])("renders the No Data document when %s", (_, value) => {
      // render directly: renderReport's default parameter would turn
      // undefined into tmntData
      render(
        <DirectorExpensesReport
          tmntFullData={value as unknown as tmntFullType}
          potPfs={[]}
          elimPfs={[]}
        />,
      );
      expect(screen.getByTestId("pdf-document")).toHaveAttribute(
        "data-title",
        "No Data",
      );
      expect(screen.getByText("No tournament data found.")).toBeInTheDocument();
      expect(getPages()).toHaveLength(1);
    });

    it("passes onRender to the No Data document", () => {
      const onRender = jest.fn();
      render(
        <DirectorExpensesReport
          tmntFullData={makeTmnt([])}
          potPfs={[]}
          elimPfs={[]}
          onRender={onRender}
        />,
      );
      fireEvent.click(
        screen.getByRole("button", { name: "mock document rendered" }),
      );
      expect(onRender).toHaveBeenCalledTimes(1);
    });
  });

  describe("broken money data", () => {
    it("throws when there are no in flows", () => {
      const outOnly = makeTmnt(moneys.filter((m) => m.flow === MoneyFlow.OUT));
      expect(() => renderReport(outOnly)).toThrow(
        "Director Expenses: no in flows found for this tournament.",
      );
    });

    it("throws when there are no out flows", () => {
      const inOnly = makeTmnt(moneys.filter((m) => m.flow === MoneyFlow.IN));
      expect(() => renderReport(inOnly, [], [])).toThrow(
        "Director Expenses: no out flows found for this tournament.",
      );
    });
  });

  describe("document", () => {
    it("renders a document titled 'Director Expenses'", () => {
      renderReport();
      expect(screen.getByTestId("pdf-document")).toHaveAttribute(
        "data-title",
        "Director Expenses",
      );
    });

    it("passes onRender to the document", () => {
      const onRender = jest.fn();
      render(
        <DirectorExpensesReport
          tmntFullData={tmntData}
          potPfs={mockPotPfs}
          elimPfs={mockElimPfs}
          onRender={onRender}
        />,
      );
      expect(onRender).not.toHaveBeenCalled();
      fireEvent.click(
        screen.getByRole("button", { name: "mock document rendered" }),
      );
      expect(onRender).toHaveBeenCalledTimes(1);
    });

    it("renders without React key warnings", () => {
      renderReport();
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });

    it("does not change the tournament data or the prize funds", () => {
      // they are redux state, which must not be modified
      const data = cloneDeep(tmntData);
      const potPfs = cloneDeep(mockPotPfs);
      const elimPfs = cloneDeep(mockElimPfs);

      renderReport(data, potPfs, elimPfs);

      expect(data).toEqual(tmntData);
      expect(potPfs).toEqual(mockPotPfs);
      expect(elimPfs).toEqual(mockElimPfs);
    });
  });

  describe("headings", () => {
    it("shows the tournament name, date, page number and report name", () => {
      renderReport();
      const title = `Mock Tournament ${dateTo_MMddyyyy("2025-09-01")}`;
      expect(screen.getByText(title)).toBeInTheDocument();
      expect(screen.getByText("Page 1 of 1")).toBeInTheDocument();
      expect(screen.getByText("Director Expenses")).toBeInTheDocument();
    });

    it("has blank, Description, Amount and blank columns", () => {
      renderReport();
      expect(getCells(getPageRows(getPages()[0])[1]).map(textOf)).toEqual([
        "",
        "Description",
        "Amount",
        "",
      ]);
    });
  });

  describe("expenses", () => {
    it("shows the header, every expense in order, and the total, on one page", () => {
      renderReport();
      expect(getPages()).toHaveLength(1);
      const rows = getPageRows(getPages()[0]);

      expectGroupHeader(rows[2], expensesTitle);
      mockExpenses.forEach(([descrip, amount], i) => {
        expectExpenseRow(rows[3 + i], descrip, amount);
      });
      expectTotalRow(rows[18], mockExpensesTotal);
      expect(rows).toHaveLength(19);
    });

    it("shows only expenses, not the other in flows and out flows", () => {
      renderReport();
      const categories = getAllRowTexts()
        .filter((cells) => cells.length === 3)
        .map((cells) => cells[0]);
      expect(new Set(categories)).toEqual(new Set(["Expenses"]));
    });

    it("draws a thin bottom border only under the last expense", () => {
      renderReport();
      const rows = getPageRows(getPages()[0]);
      rows.slice(3, 17).forEach(expectNoBottomBorder);
      expectThinBottomBorder(rows[17]);
    });

    it("has the same order when the moneys are in a different order", () => {
      const data = cloneDeep(tmntData);
      data.moneys.reverse();
      renderReport(data);
      expect(getExpenseTexts().map((cells) => cells[1])).toEqual(
        mockExpenses.map(([descrip]) => descrip),
      );
    });

    it("shows a missing amount as 0 and leaves it out of the total", () => {
      const data = cloneDeep(tmntData);
      data.moneys.find(
        (m) => m.brkt_id === brktId1 && m.category === MoneyCategory.EXPENSES,
      )!.amount = null as unknown as number;
      renderReport(data);
      expect(amountsFor(brktSource(brktId1))).toEqual([fmt(0)]);
      expect(getTotal()).toBe(fmt(mockExpensesTotal - 45));
    });

    it("shows a total of 0 when there are no expenses", () => {
      const noExpenses = makeTmnt(
        moneys.filter((m) => m.category !== MoneyCategory.EXPENSES),
      );
      renderReport(noExpenses, [], []);
      const rows = getPageRows(getPages()[0]);
      expectGroupHeader(rows[2], expensesTitle);
      expectTotalRow(rows[3], 0);
      expect(rows).toHaveLength(4);
    });

    it("shows only one division's expenses for a one division tournament", () => {
      const data = makeTmnt(moneys.filter((m) => m.div_id === divId1));
      data.divs = data.divs.filter((d) => d.id === divId1);
      data.divEntries = data.divEntries.filter((e) => e.div_id === divId1);
      data.pots = data.pots.filter((p) => p.div_id === divId1);
      data.brkts = data.brkts.filter((b) => b.div_id === divId1);
      data.elims = data.elims.filter((e) => e.div_id === divId1);
      renderReport(data);

      expect(getExpenseTexts()).toEqual([
        ["Expenses", divCalc(divId1, 9, 5), fmt(45)],
        ["Expenses", potSource(potId1), fmt(30)],
        ["Expenses", potSource(potId2), fmt(5)],
        ["Expenses", potSource(potId5), fmt(5)],
        ["Expenses", brktSource(brktId1), fmt(45)],
        ["Expenses", brktSource(brktId2), fmt(45)],
        ["Expenses", elimSource(elimId1), fmt(5)],
        ["Expenses", elimSource(elimId2), fmt(5)],
      ]);
      expect(getTotal()).toBe(fmt(185));
    });
  });

  // the report once used the expenses in moneys, and ignored the saved prize
  // funds, so it did not match the balance sheet
  describe("saved prize funds", () => {
    it("uses a pot's saved prizes, not its money record", () => {
      // mock data precondition: the money record is different
      const pot3Money = moneys.find(
        (m) => m.pot_id === potId3 && m.category === MoneyCategory.EXPENSES,
      )!;
      expect(pot3Money.amount).toBe(30);

      renderReport();
      // 14.50 * 6 games = 87; 120 - 87 = 33
      expect(amountsFor(potSource(potId3))).toEqual([fmt(33)]);
    });

    it("does not multiply a Series pot's saved prizes by the number of games", () => {
      const potPfs = mockPotPfs.map((pf) =>
        pf.pot_id === potId5 ? { ...pf, amount: 18 } : pf,
      );
      renderReport(tmntData, potPfs);
      // 30 - 18 = 12
      expect(amountsFor(potSource(potId5))).toEqual([fmt(12)]);
      expect(getTotal()).toBe(fmt(mockExpensesTotal + 7));
    });

    it("uses an eliminator's saved prizes, not its money record", () => {
      // 1st place 25 to 20, and 2nd place 10; 40 - 30 = 10
      const elimPfs = mockElimPfs.map((pf) =>
        pf.elim_id === elimId1 && pf.position === 1 ? { ...pf, amount: 20 } : pf,
      );
      renderReport(tmntData, mockPotPfs, elimPfs);
      expect(amountsFor(elimSource(elimId1))).toEqual([fmt(10)]);
      expect(getTotal()).toBe(fmt(mockExpensesTotal + 5));
    });

    it("uses the money records when no prize funds are saved", () => {
      renderReport(tmntData, [], []);
      expect(amountsFor(potSource(potId3))).toEqual([fmt(30)]);
      expect(getTotal()).toBe(fmt(355));
    });

    it("shows a pot's missing expenses in the pot's usual place", () => {
      const data = makeTmnt(
        moneys.filter(
          (m) => !(m.pot_id === potId3 && m.category === MoneyCategory.EXPENSES),
        ),
      );
      renderReport(data);
      expect(getExpenseTexts()).toEqual(
        mockExpenses.map(([descrip, amount]) => ["Expenses", descrip, fmt(amount)]),
      );
      expect(getTotal()).toBe(fmt(mockExpensesTotal));
    });
  });

  describe("compared to the balance sheet", () => {
    it.each([
      ["saved prize funds", mockPotPfs, mockElimPfs],
      ["no saved prize funds", [], []],
    ])("shows the same expenses with %s", (_, potPfs, elimPfs) => {
      const { unmount } = render(
        <BalanceSheetReport
          tmntFullData={tmntData}
          potPfs={potPfs}
          elimPfs={elimPfs}
        />,
      );
      const balanceSheetExpenses = getExpenseTexts();
      unmount();

      renderReport(tmntData, potPfs, elimPfs);

      expect(balanceSheetExpenses).toHaveLength(mockExpenses.length);
      expect(getExpenseTexts()).toEqual(balanceSheetExpenses);
    });
  });

  describe("paging", () => {
    it("fits 36 expenses, with the header and total, on one page", () => {
      renderReport(manyExpenses(36));
      expect(getPages().map(reportRowCount)).toEqual([maxRowsPerPage]);
      expect(screen.queryByText(/continued/)).not.toBeInTheDocument();
    });

    it("continues the expenses on page 2 when they do not fit", () => {
      renderReport(manyExpenses(40));
      const [page1, page2] = getPages();
      // page 1: the header and 37 expenses
      // page 2: the "continued" header, 3 expenses and the total
      expect(getPages().map(reportRowCount)).toEqual([maxRowsPerPage, 5]);

      const page1Rows = getPageRows(page1);
      expectGroupHeader(page1Rows[2], expensesTitle);
      expectExpenseRow(page1Rows[39], divCalc(divId1, 9, 5), 37);
      expectNoBottomBorder(page1Rows[39]);

      const page2Rows = getPageRows(page2);
      expectGroupHeader(page2Rows[2], `${expensesTitle} - continued`);
      expectExpenseRow(page2Rows[3], divCalc(divId1, 9, 5), 38);
      expectThinBottomBorder(page2Rows[5]);
      expectTotalRow(page2Rows[6], (40 * 41) / 2);
    });

    it("shows the report name on every page", () => {
      renderReport(manyExpenses(40));
      getPages().forEach((page) => {
        expect(within(page).getByText("Director Expenses")).toBeInTheDocument();
      });
    });
  });
});
