// test/app/(private)/reports/[tmntId]/components/balanceSheetReport.test.tsx
// tests for src/app/(private)/reports/[tmntId]/components/BalanceSheetReport.tsx

import React from "react";
import type { CSSProperties, ReactNode } from "react";
import { render, screen, within, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { cloneDeep } from "lodash";
import { MoneyCategory, MoneyFlow } from "@prisma/client";
import BalanceSheetReport, {
  maxRowsPerPage,
} from "@/app/(private)/reports/[tmntId]/components/BalanceSheetReport";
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

const { divs, pots, elims, moneys } = mockTmntFullData;

/** money formatted the same way the report formats it */
const fmt = (amount: number) =>
  formatValueSymbSep2Dec(amount.toString(), localConfig);

const sumOf = (list: tmntMoneyType[]) =>
  list.reduce((total, m) => total + (m.amount ?? 0), 0);

// expected "Description" column text, built with the app's own name helpers
const divName = (divId: string) => getDivName(divId, divs);
/** a division's entries, in the in flows */
const divSource = (divId: string) => "Division: " + divName(divId);
/**
 * A division's out flow, which shows how the amount was worked out:
 * "Scratch: 9 * $5.00"
 */
const divCalc = (divId: string, numEntries: number, perEntry: number) =>
  `${divName(divId)}: ${numEntries} * ${fmt(perEntry)}`;
/** division 1's prize fund, which includes the added money */
const div1PrizeFundCalc = (numEntries: number, perEntry: number, added: number) =>
  `${divName(divId1)}: (${numEntries} * ${fmt(perEntry)}) + ${fmt(added)}`;
const potSource = (potId: string) =>
  "Pot: " + getPotName(pots.find((p) => p.id === potId)!, divs);
const brktSource = (brktId: string, data: tmntFullType = mockTmntFullData) =>
  "Bracket: " + getBrktOrElimName(data.brkts.find((b) => b.id === brktId)!, divs);
const elimSource = (elimId: string) =>
  "Eliminator: " + getBrktOrElimName(elims.find((e) => e.id === elimId)!, divs);
const lineageSource =
  `Lineage: ${mockTmntFullData.players.length} * ` +
  formatValueSymbSep2Dec(mockTmntFullData.events[0].lineage, localConfig);

const totalInFlows = sumOf(moneys.filter((m) => m.flow === MoneyFlow.IN));
const totalOutFlows = sumOf(moneys.filter((m) => m.flow === MoneyFlow.OUT));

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
  const data = cloneDeep(mockTmntFullData);
  data.moneys = newMoneys;
  return data;
};

/**
 * The mock data, with the entry fees for the Series pot. mockTmntFullData has
 * out flows for this pot (25 + 5), but no in flow, so without the entry fees
 * the in and out flows do not have the same total.
 */
const makeTmntWithSeriesEntries = (): tmntFullType => {
  const isSeriesInFlow = (m: tmntMoneyType) =>
    m.pot_id === potId5 && m.flow === MoneyFlow.IN;
  return makeTmnt([
    ...moneys.filter((m) => !isSeriesInFlow(m)),
    makeMoney(99, {
      category: MoneyCategory.ENTRIES,
      flow: MoneyFlow.IN,
      amount: 30, // 6 entries * 5
      pot_id: potId5,
    }),
  ]);
};

/**
 * The saved prize funds without the Series pot's, so that pot's amounts come
 * from its moneys. Its expenses can't be worked out without its entry fees.
 */
const potPfsNoSeries = mockPotPfs.filter((pf) => pf.pot_id !== potId5);

/** saved prize funds for one pot, one per amount */
const makePotPfs = (potId: string, amounts: (number | null)[]): potPfType[] =>
  amounts.map((amount, i) => ({
    ...mockPotPfs[0],
    id: `ppf_${potId.slice(4, 20)}${String(i + 1).padStart(16, "0")}`,
    pot_id: potId,
    position: i + 1,
    amount: amount as number,
  }));

/** saved prize funds for one eliminator, one per amount */
const makeElimPfs = (elimId: string, amounts: (number | null)[]): elimPfType[] =>
  amounts.map((amount, i) => ({
    ...mockElimPfs[0],
    id: `epf_${elimId.slice(4, 20)}${String(i + 1).padStart(16, "0")}`,
    elim_id: elimId,
    position: i + 1,
    amount: amount as number,
  }));

/*
 * mockTmntFullData plus 4 more brackets in division 1. Each bracket adds an
 * entries in flow and prize fund, expenses and refunds out flows. That is 6
 * more report rows per bracket: the in flow, the 3 out flows, the sub total
 * and the empty row.
 *
 * The moneys are added at the end (sort_order 53 and up), after the
 * eliminators, but the report must still list them with the other brackets.
 */
const extraBrktDefs = [
  { id: "brk_00000000000000000000000000000001", start: 2 },
  { id: "brk_00000000000000000000000000000002", start: 3 },
  { id: "brk_00000000000000000000000000000003", start: 1 },
  { id: "brk_00000000000000000000000000000004", start: 4 },
];

const makeExtendedTmnt = (): tmntFullType => {
  const data = cloneDeep(mockTmntFullData);
  extraBrktDefs.forEach((def, k) => {
    data.brkts.push({
      ...data.brkts[0],
      id: def.id,
      sort_order: 5 + k,
      start: def.start,
      games: 3,
    });
    const base = 53 + k * 4;
    data.moneys.push(
      makeMoney(base, { category: MoneyCategory.ENTRIES, flow: MoneyFlow.IN, amount: 325, brkt_id: def.id }),
      makeMoney(base + 1, { category: MoneyCategory.PRIZEFUND, flow: MoneyFlow.OUT, amount: 200, brkt_id: def.id }),
      makeMoney(base + 2, { category: MoneyCategory.EXPENSES, flow: MoneyFlow.OUT, amount: 105, brkt_id: def.id }),
      makeMoney(base + 3, { category: MoneyCategory.REFUNDS, flow: MoneyFlow.OUT, amount: 20, brkt_id: def.id }),
    );
  });
  return data;
};

const extendedTmnt = makeExtendedTmnt();

/***********
 * Helpers *
 ***********/

const renderReport = (
  data: tmntFullType = mockTmntFullData,
  potPfs: potPfType[] = mockPotPfs,
  elimPfs: elimPfType[] = mockElimPfs,
) =>
  render(
    <BalanceSheetReport tmntFullData={data} potPfs={potPfs} elimPfs={elimPfs} />,
  );

const getPages = () => screen.getAllByTestId("pdf-page");

/** rows in a page: [0] = title row, [1] = column header row, [2..] = report rows */
const getPageRows = (page: HTMLElement) => within(page).getAllByRole("row");

/** number of report rows on a page, not counting the title and column header rows */
const reportRowCount = (page: HTMLElement) => getPageRows(page).length - 2;

const getCells = (row: HTMLElement) => within(row).queryAllByRole("cell");

const textOf = (element: HTMLElement) => (element.textContent ?? "").trim();

/** checks a category / description / amount row */
const expectFlowRow = (
  row: HTMLElement,
  category: string,
  descrip: string,
  amount: number,
) => {
  expect(getCells(row).map(textOf)).toEqual([category, descrip, fmt(amount)]);
};

/** checks a group header row: one bold text, no cells */
const expectGroupHeader = (row: HTMLElement, text: string) => {
  expect(getCells(row)).toHaveLength(0);
  expect(textOf(row)).toBe(text);
  expect(within(row).getByText(text)).toHaveStyle({ fontWeight: "bold" });
};

/** sub group total: amount in the last column, with a thin bottom border */
const expectSubTotalRow = (row: HTMLElement, amount: number) => {
  const cells = getCells(row);
  expect(cells.map(textOf)).toEqual(["", "", "", fmt(amount)]);
  expect(cells[3]).toHaveStyle({ borderBottomWidth: "1px" });
};

/** main group total: amount in the last column, with a thick bottom border */
const expectTotalRow = (row: HTMLElement, amount: number) => {
  const cells = getCells(row);
  expect(cells.map(textOf)).toEqual(["", "", "", fmt(amount)]);
  expect(cells[3]).toHaveStyle({ borderBottomWidth: "2px" });
};

/** blank row after each out flow sub group */
const expectEmptyRow = (row: HTMLElement) => {
  expect(getCells(row).map(textOf)).toEqual([""]);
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

/** the text of every report row's cells, on all pages, without the headings */
const getAllRowTexts = (): string[][] =>
  getPages()
    .flatMap((page) => getPageRows(page).slice(2))
    .map((row) => getCells(row).map(textOf));

/**
 * The out flow rows, as [category, description, amount]. They follow the only
 * in flows total, which is the first row with 4 cells.
 */
const getOutFlowTexts = (): string[][] => {
  const rows = getAllRowTexts();
  const inFlowsTotal = rows.findIndex((cells) => cells.length === 4);
  return rows.slice(inFlowsTotal + 1).filter((cells) => cells.length === 3);
};

/** the out flow rows for one pot, bracket, eliminator or division */
const outFlowsFor = (descrip: string): string[][] =>
  getOutFlowTexts().filter((cells) => cells[1] === descrip);

/** the out flows total: the last row with 4 cells */
const getOutFlowsTotal = (): string =>
  getAllRowTexts().filter((cells) => cells.length === 4).at(-1)![3];

/*********
 * Tests *
 *********/

describe("BalanceSheetReport", () => {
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
    ])("renders the No Data document when %s", (_, value) => {
      // render directly: renderReport's default parameter would turn
      // undefined into mockTmntFullData
      render(
        <BalanceSheetReport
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

    it("renders the No Data document when there are no moneys", () => {
      renderReport(makeTmnt([]));
      expect(screen.getByTestId("pdf-document")).toHaveAttribute(
        "data-title",
        "No Data",
      );
    });

    it("renders the No Data document when moneys is missing", () => {
      const data = cloneDeep(mockTmntFullData);
      data.moneys = undefined as unknown as tmntMoneyType[];
      renderReport(data);
      expect(screen.getByText("No tournament data found.")).toBeInTheDocument();
    });

    it("passes onRender to the No Data document", () => {
      const onRender = jest.fn();
      render(
        <BalanceSheetReport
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
      const outOnly = makeTmnt([
        makeMoney(1, { category: MoneyCategory.PRIZEFUND, flow: MoneyFlow.OUT, amount: 50 }),
      ]);
      expect(() => renderReport(outOnly)).toThrow(
        "Balance Sheet: no in flows found for this tournament.",
      );
    });

    it("throws when there are no out flows", () => {
      const inOnly = makeTmnt([
        makeMoney(1, { category: MoneyCategory.ENTRIES, flow: MoneyFlow.IN, amount: 50 }),
      ]);
      expect(() => renderReport(inOnly)).toThrow(
        "Balance Sheet: no out flows found for this tournament.",
      );
    });
  });

  describe("document", () => {
    it("renders a document titled 'Balance Sheet'", () => {
      renderReport();
      expect(screen.getByTestId("pdf-document")).toHaveAttribute(
        "data-title",
        "Balance Sheet",
      );
    });

    it("passes onRender to the document", () => {
      const onRender = jest.fn();
      render(
        <BalanceSheetReport
          tmntFullData={mockTmntFullData}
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

    it("renders LETTER size pages with 36 padding", () => {
      renderReport();
      getPages().forEach((page) => {
        expect(page).toHaveAttribute("data-size", "LETTER");
        expect(page).toHaveStyle({ padding: "36px" });
      });
    });

    it.each([
      ["mockTmntFullData", mockTmntFullData],
      ["the extended data", extendedTmnt],
    ])("renders %s without React key warnings", (_, data) => {
      renderReport(data);
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });

    it("does not change the tournament data or the prize funds", () => {
      // they are redux state, which must not be modified
      const data = cloneDeep(mockTmntFullData);
      const potPfs = makePotPfs(potId1, [10]);
      const elimPfs = makeElimPfs(elimId1, [10]);
      const before = cloneDeep({ data, potPfs, elimPfs });

      renderReport(data, potPfs, elimPfs);

      expect({ data, potPfs, elimPfs }).toEqual(before);
    });

    // that section is moving to its own report
    it("does not include 'Expenses excluding Lineage and Other'", () => {
      renderReport();
      expect(screen.queryByText(/Expenses excluding/)).not.toBeInTheDocument();
    });
  });

  describe("page heading", () => {
    it("shows the tournament name and start date on every page", () => {
      renderReport();
      const title = `Mock Tournament ${dateTo_MMddyyyy("2025-09-01")}`;
      getPages().forEach((page) => {
        expect(within(page).getByText(title)).toBeInTheDocument();
      });
    });

    it("shows only the name when there is no start date", () => {
      const data = cloneDeep(mockTmntFullData);
      data.tmnt.start_date_str = "";
      renderReport(data);
      expect(screen.getAllByText("Mock Tournament")).toHaveLength(
        getPages().length,
      );
    });

    it("shows the 'Balance Sheet' sub heading on every page", () => {
      renderReport();
      getPages().forEach((page) => {
        expect(within(page).getByText("Balance Sheet")).toBeInTheDocument();
      });
    });

    it("shows a fixed page number in 'Page n of total' format", () => {
      renderReport();
      const pageNumbers = screen.getAllByText("Page 1 of 1");
      expect(pageNumbers).toHaveLength(getPages().length);
      expect(pageNumbers[0]).toHaveAttribute("data-fixed", "true");
    });
  });

  describe("column header row", () => {
    it("has blank, Description, Amount and blank columns on every page", () => {
      renderReport();
      getPages().forEach((page) => {
        expect(getCells(getPageRows(page)[1]).map(textOf)).toEqual([
          "",
          "Description",
          "Amount",
          "",
        ]);
      });
    });

    it("uses column widths 80, 170, 60 and 70 with a thick bottom border", () => {
      renderReport();
      const cells = getCells(getPageRows(getPages()[0])[1]);
      [80, 170, 60, 70].forEach((width, i) => {
        expect(cells[i]).toHaveStyle({
          width: `${width}px`,
          borderBottomWidth: "2px",
        });
      });
    });

    it("right aligns the Amount label and left aligns Description", () => {
      renderReport();
      const page1 = getPages()[0];
      expect(within(page1).getByText("Amount")).toHaveStyle({ textAlign: "right" });
      expect(within(page1).getByText("Description")).toHaveStyle({ textAlign: "left" });
    });
  });

  // mockTmntFullData has 84 report rows. With 38 rows per page:
  // page 1: in flows + out flows up to pot 2 (35 rows)
  // page 2: "continued" + out flows from pot 3 to eliminator 1 (37 rows)
  // page 3: "continued" + eliminators 2 to 4, and the out flows total (14 rows)
  describe("paging with mockTmntFullData", () => {
    it("splits the report into 3 pages", () => {
      renderReport();
      expect(getPages().map(reportRowCount)).toEqual([35, 37, 14]);
    });

    it("starts pages 2 and 3 with an 'Out Flows - continued' header", () => {
      renderReport();
      const [, page2, page3] = getPages();
      expectGroupHeader(getPageRows(page2)[2], "Out Flows - continued");
      expectGroupHeader(getPageRows(page3)[2], "Out Flows - continued");
    });

    it("moves a sub group that does not fit to the next page as a whole", () => {
      renderReport();
      const [page1, page2] = getPages();
      // 3 rows are left on page 1, and pot 3 needs 4. The only pot 3 row on
      // page 1 is its in flow.
      expect(within(page1).getAllByText(potSource(potId3))).toHaveLength(1);
      const rows = getPageRows(page2);
      expectFlowRow(rows[3], "Prize Fund", potSource(potId3), 87);
      expectFlowRow(rows[4], "Expenses", potSource(potId3), 33);
    });

    it("shows the In Flows header only on page 1", () => {
      renderReport();
      expect(screen.getAllByText("In Flows")).toHaveLength(1);
      expect(within(getPages()[0]).getByText("In Flows")).toBeInTheDocument();
      expect(screen.queryByText("In Flows - continued")).not.toBeInTheDocument();
    });
  });

  // the extended data has 108 report rows. With 38 rows per page:
  // page 1: in flows + out flows up to pot 1 (35 rows)
  // page 2: "continued" + pot 2 to bracket 4 (37 rows)
  // page 3: "continued" + the extra brackets and the eliminators (38 rows, full)
  describe("paging with 4 extra brackets", () => {
    it("fills a page to exactly 38 rows, and never more", () => {
      renderReport(extendedTmnt);
      expect(getPages().map(reportRowCount)).toEqual([35, 37, maxRowsPerPage]);
    });

    it("lists the extra bracket entries at the end of the in flows", () => {
      renderReport(extendedTmnt);
      const rows = getPageRows(getPages()[0]);
      extraBrktDefs.forEach(({ id }, k) => {
        expectFlowRow(rows[18 + k], "Entries", brktSource(id, extendedTmnt), 325);
      });
      expectTotalRow(rows[22], totalInFlows + 4 * 325);
    });

    it("lists the extra brackets after the other brackets and before the eliminators", () => {
      renderReport(extendedTmnt);
      const outFlows = getOutFlowTexts();
      const firstElim = outFlows.findIndex(
        (cells) => cells[1] === elimSource(elimId1),
      );

      // the 12 rows before the eliminators: 4 brackets with 3 out flows each
      const amounts = outFlows
        .slice(firstElim - 12, firstElim)
        .map((cells) => cells[2]);
      expect(amounts).toEqual(
        extraBrktDefs.flatMap(() => [fmt(200), fmt(105), fmt(20)]),
      );
      expect(outFlows.at(-1)![1]).toBe(elimSource(elimId4));
    });

    it("ends with the out flows total, including the extra brackets", () => {
      renderReport(extendedTmnt, potPfsNoSeries);
      const rows = getPageRows(getPages()[2]);
      expectTotalRow(rows[rows.length - 2], totalOutFlows + 4 * 325);
      expectEmptyRow(rows[rows.length - 1]);
    });
  });

  describe("paging a group bigger than a page", () => {
    const manyInFlows = (count: number) =>
      makeTmnt([
        ...Array.from({ length: count }, (_, i) =>
          makeMoney(i + 1, {
            category: MoneyCategory.ENTRIES,
            flow: MoneyFlow.IN,
            amount: i + 1,
          }),
        ),
        makeMoney(count + 1, {
          category: MoneyCategory.PRIZEFUND,
          flow: MoneyFlow.OUT,
          amount: 10,
        }),
      ]);

    it("fills page 1 to the limit and continues the group on page 2", () => {
      // 45 in flows: the In Flows group has 47 rows, more than a page
      renderReport(manyInFlows(45));
      const [page1, page2] = getPages();
      expect(reportRowCount(page1)).toBe(maxRowsPerPage);

      const page1Rows = getPageRows(page1);
      expectGroupHeader(page1Rows[2], "In Flows");
      // header + 37 in flows fill page 1
      expectFlowRow(page1Rows[39], "Entries", divSource(divId1), 37);

      const page2Rows = getPageRows(page2);
      expectGroupHeader(page2Rows[2], "In Flows - continued");
      expectFlowRow(page2Rows[3], "Entries", divSource(divId1), 38);
    });

    it("keeps every row of the split group", () => {
      renderReport(manyInFlows(45));
      const page2Rows = getPageRows(getPages()[1]);
      // in flows 38 to 45, then the in flows total
      expectFlowRow(page2Rows[10], "Entries", divSource(divId1), 45);
      expectTotalRow(page2Rows[11], (45 * 46) / 2);
    });

    it("draws the last in flow border only after the very last in flow", () => {
      renderReport(manyInFlows(45));
      const [page1, page2] = getPages();
      expectNoBottomBorder(getPageRows(page1)[39]);
      expectThinBottomBorder(getPageRows(page2)[10]);
    });

    it("counts the 'continued' header as one of the page's rows", () => {
      // 82 in flows: 84 row group = 38 on page 1, then
      // "continued" + 37 rows = 38 on page 2, then "continued" + the rest
      renderReport(manyInFlows(82));
      const pages = getPages();
      expect(reportRowCount(pages[0])).toBe(maxRowsPerPage);
      expect(reportRowCount(pages[1])).toBe(maxRowsPerPage);
      expectGroupHeader(getPageRows(pages[1])[2], "In Flows - continued");
      expectGroupHeader(getPageRows(pages[2])[2], "In Flows - continued");
    });
  });

  describe("in flows", () => {
    it("lists every in flow in sort order with category, description and amount", () => {
      renderReport();
      const rows = getPageRows(getPages()[0]);

      expectGroupHeader(rows[2], "In Flows");
      expectFlowRow(rows[3], "Added", "Added Money", 0);
      const entries: [string, number][] = [
        [divSource(divId1), 765],
        [divSource(divId2), 597],
        [potSource(potId1), 120],
        [potSource(potId2), 60],
        [potSource(potId3), 120],
        [potSource(potId4), 60],
        [brktSource(brktId1), 330],
        [brktSource(brktId2), 330],
        [brktSource(brktId3), 320],
        [brktSource(brktId4), 320],
        [elimSource(elimId1), 40],
        [elimSource(elimId2), 40],
        [elimSource(elimId3), 40],
        [elimSource(elimId4), 40],
      ];
      entries.forEach(([descrip, amount], i) => {
        expectFlowRow(rows[4 + i], "Entries", descrip, amount);
      });
    });

    it("shows the in flows total in the last column", () => {
      renderReport();
      expect(totalInFlows).toBe(3182);
      expectTotalRow(getPageRows(getPages()[0])[18], totalInFlows);
    });

    it("draws a thin bottom border only under the last in flow", () => {
      renderReport();
      const rows = getPageRows(getPages()[0]);
      expectThinBottomBorder(rows[17]);
      expectNoBottomBorder(rows[16]);
    });

    it("right aligns amounts and left aligns text", () => {
      renderReport();
      const cells = getCells(getPageRows(getPages()[0])[4]);
      expect(within(cells[0]).getByText("Entries")).toHaveStyle({ textAlign: "left" });
      expect(within(cells[2]).getByText(fmt(765))).toHaveStyle({
        textAlign: "right",
      });
    });

    it("sorts in flows by sort_order, not by array order", () => {
      const data = cloneDeep(mockTmntFullData);
      data.moneys.reverse();
      renderReport(data);
      const rows = getPageRows(getPages()[0]);
      expectFlowRow(rows[3], "Added", "Added Money", 0);
      expectFlowRow(rows[17], "Entries", elimSource(elimId4), 40);
    });
  });

  describe("out flows", () => {
    it("lists the division out flows as the first sub group", () => {
      renderReport();
      const rows = getPageRows(getPages()[0]);

      expectGroupHeader(rows[19], "Out Flows");
      expectFlowRow(rows[20], "Lineage", lineageSource, 210);
      expectFlowRow(rows[21], "Other", divCalc(divId1, 9, 2), 18);
      expectFlowRow(rows[22], "Expenses", divCalc(divId1, 9, 5), 45);
      expectFlowRow(rows[23], "Prize Fund", div1PrizeFundCalc(9, 57, 0), 513);
      expectFlowRow(rows[24], "Other", divCalc(divId2, 9, 2), 18);
      expectFlowRow(rows[25], "Expenses", divCalc(divId2, 9, 5), 45);
      expectFlowRow(rows[26], "Prize Fund", divCalc(divId2, 9, 57), 513);
      expectSubTotalRow(rows[27], 1362);
      expectEmptyRow(rows[28]);
    });

    it("shows each pot as its own sub group", () => {
      renderReport();
      const rows = getPageRows(getPages()[0]);

      expectFlowRow(rows[29], "Prize Fund", potSource(potId1), 90);
      expectFlowRow(rows[30], "Expenses", potSource(potId1), 30);
      expectSubTotalRow(rows[31], 120);
      expectEmptyRow(rows[32]);

      expectFlowRow(rows[33], "Prize Fund", potSource(potId2), 55);
      expectFlowRow(rows[34], "Expenses", potSource(potId2), 5);
      expectSubTotalRow(rows[35], 60);
      expectEmptyRow(rows[36]);
    });

    it("shows the Series pot after the other pots and before the brackets", () => {
      renderReport(mockTmntFullData, potPfsNoSeries);
      const rows = getPageRows(getPages()[1]);

      expectFlowRow(rows[11], "Prize Fund", potSource(potId5), 25);
      expectFlowRow(rows[12], "Expenses", potSource(potId5), 5);
      expectSubTotalRow(rows[13], 30);
      expectEmptyRow(rows[14]);
    });

    it("shows each bracket as its own sub group, with refunds in the sub total", () => {
      renderReport();
      const rows = getPageRows(getPages()[1]);

      expectFlowRow(rows[15], "Prize Fund", brktSource(brktId1), 280);
      expectFlowRow(rows[16], "Expenses", brktSource(brktId1), 45);
      expectFlowRow(rows[17], "Refunds", brktSource(brktId1), 5);
      expectSubTotalRow(rows[18], 330);
      expectEmptyRow(rows[19]);
    });

    it("draws a thin bottom border only under the last row of each sub group", () => {
      renderReport();
      const rows = getPageRows(getPages()[0]);
      expectNoBottomBorder(rows[25]);
      expectThinBottomBorder(rows[26]);
      expectNoBottomBorder(rows[29]);
      expectThinBottomBorder(rows[30]);
    });

    it("ends with the last eliminator, the out flows total and an empty row", () => {
      renderReport(mockTmntFullData, potPfsNoSeries);
      const rows = getPageRows(getPages()[2]);

      expectFlowRow(rows[11], "Prize Fund", elimSource(elimId4), 35);
      expectFlowRow(rows[12], "Expenses", elimSource(elimId4), 5);
      expectSubTotalRow(rows[13], 40);
      expect(totalOutFlows).toBe(3212);
      expectTotalRow(rows[14], totalOutFlows);
      expectEmptyRow(rows[15]);
      expect(rows).toHaveLength(16);
    });

    it("lists divisions, pots, brackets and eliminators in that order, whatever the money sort order", () => {
      const data = cloneDeep(mockTmntFullData);
      // reverse the sort order of all the moneys
      data.moneys.forEach((m) => {
        m.sort_order = 100 - m.sort_order;
      });
      renderReport(data);

      const groups = getOutFlowTexts()
        .map((cells) => cells[1].split(":")[0])
        // lineage and division rows start with "Lineage" or a division name
        .map((group) =>
          ["Pot", "Bracket", "Eliminator"].includes(group) ? group : "Division")
        // keep the first of each run, so a group that is split up shows twice
        .filter((group, i, all) => group !== all[i - 1]);

      expect(groups).toEqual([
        "Division",
        "Pot",
        "Bracket",
        "Eliminator",
      ]);
    });

    it("lists pots and eliminators in their own sort order", () => {
      const data = cloneDeep(mockTmntFullData);
      // reverse the order of the pots and eliminators, but not their moneys
      data.pots.forEach((pot) => {
        pot.sort_order = 10 - pot.sort_order;
      });
      data.elims.forEach((elim) => {
        elim.sort_order = 10 - elim.sort_order;
      });
      renderReport(data);

      const prizeFundOrder = (prefix: string) =>
        getOutFlowTexts()
          .filter(([category, descrip]) =>
            category === "Prize Fund" && descrip.startsWith(prefix))
          .map((cells) => cells[1]);

      expect(prizeFundOrder("Pot:")).toEqual(
        [potId5, potId4, potId3, potId2, potId1].map(potSource),
      );
      expect(prizeFundOrder("Eliminator:")).toEqual(
        [elimId4, elimId3, elimId2, elimId1].map(elimSource),
      );
    });

    it("treats a null and an undefined id as the same sub group", () => {
      renderReport(
        makeTmnt([
          makeMoney(1, { category: MoneyCategory.ENTRIES, flow: MoneyFlow.IN, amount: 100 }),
          makeMoney(2, {
            category: MoneyCategory.PRIZEFUND,
            flow: MoneyFlow.OUT,
            amount: 60,
            pot_id: null,
          }),
          makeMoney(3, {
            category: MoneyCategory.EXPENSES,
            flow: MoneyFlow.OUT,
            amount: 40,
            pot_id: undefined as unknown as string,
          }),
        ]),
      );
      const rows = getPageRows(getPages()[0]);
      // [5] Out Flows, [6] prize fund, [7] expenses, [8] one sub total
      expectFlowRow(rows[6], "Prize Fund", div1PrizeFundCalc(9, 57, 0), 60);
      expectFlowRow(rows[7], "Expenses", divCalc(divId1, 9, 5), 40);
      expectSubTotalRow(rows[8], 100);
      expectTotalRow(rows[9], 100);
    });
  });

  /*
   * Saved prize funds replace the pot's Prize Fund and Expenses amounts:
   *   prize fund = saved prizes (times the number of games, for a Game pot)
   *   expenses   = entry fees - prize fund
   *
   * mock data: 6 games. Pot 1 is a Game pot with fees of 120, and pot 2 is a
   * Last Game pot with fees of 60. The saved amounts below differ from the
   * amounts in moneys, so a report that used moneys would fail.
   */
  describe("pots with saved prize funds", () => {
    it("multiplies a Game pot's saved prizes by the number of games", () => {
      renderReport(mockTmntFullData, makePotPfs(potId1, [8, 4]));
      // 8 + 4 = 12 per game; 12 * 6 = 72; 120 - 72 = 48
      expect(outFlowsFor(potSource(potId1))).toEqual([
        ["Prize Fund", potSource(potId1), fmt(72)],
        ["Expenses", potSource(potId1), fmt(48)],
      ]);
    });

    it("uses the plain sum of the saved prizes for a pot that is not a Game pot", () => {
      renderReport(mockTmntFullData, makePotPfs(potId2, [30, 12]));
      // 30 + 12 = 42; 60 - 42 = 18
      expect(outFlowsFor(potSource(potId2))).toEqual([
        ["Prize Fund", potSource(potId2), fmt(42)],
        ["Expenses", potSource(potId2), fmt(18)],
      ]);
    });

    it("does not multiply a Series pot's saved prizes by the number of games", () => {
      renderReport(makeTmntWithSeriesEntries(), makePotPfs(potId5, [12, 6]));
      // 12 + 6 = 18; 30 - 18 = 12
      expect(outFlowsFor(potSource(potId5))).toEqual([
        ["Prize Fund", potSource(potId5), fmt(18)],
        ["Expenses", potSource(potId5), fmt(12)],
      ]);
    });

    it("uses each pot's own saved prizes", () => {
      renderReport(mockTmntFullData, [
        ...makePotPfs(potId1, [10]),
        ...makePotPfs(potId2, [20]),
      ]);
      expect(outFlowsFor(potSource(potId1))[0][2]).toBe(fmt(60));
      expect(outFlowsFor(potSource(potId2))[0][2]).toBe(fmt(20));
    });

    it("puts the cents lost when splitting across games in expenses", () => {
      const data = cloneDeep(mockTmntFullData);
      data.events[0].games = 3;
      data.moneys.find(
        (m) => m.pot_id === potId1 && m.category === MoneyCategory.ENTRIES,
      )!.amount = 100;
      renderReport(data, makePotPfs(potId1, [33.33]));
      // 33.33 * 3 = 99.99; 100 - 99.99 = 0.01
      expect(outFlowsFor(potSource(potId1))).toEqual([
        ["Prize Fund", potSource(potId1), fmt(99.99)],
        ["Expenses", potSource(potId1), fmt(0.01)],
      ]);
    });
  });

  describe("eliminators with saved prize funds", () => {
    it("uses the sum of the saved prizes", () => {
      renderReport(mockTmntFullData, [], makeElimPfs(elimId1, [20, 7.5]));
      // 20 + 7.5 = 27.5; 40 - 27.5 = 12.5
      expect(outFlowsFor(elimSource(elimId1))).toEqual([
        ["Prize Fund", elimSource(elimId1), fmt(27.5)],
        ["Expenses", elimSource(elimId1), fmt(12.5)],
      ]);
    });

    it("uses each eliminator's own saved prizes", () => {
      renderReport(mockTmntFullData, [], [
        ...makeElimPfs(elimId1, [10]),
        ...makeElimPfs(elimId2, [20]),
      ]);
      expect(outFlowsFor(elimSource(elimId1))[0][2]).toBe(fmt(10));
      expect(outFlowsFor(elimSource(elimId2))[0][2]).toBe(fmt(20));
    });
  });

  describe("pots and eliminators with no saved prize funds", () => {
    /** the mock data, with moneys that differ from the saved prize funds */
    const tmntWithOtherMoneys = () => {
      const data = cloneDeep(mockTmntFullData);
      const setAmount = (
        idKey: "pot_id" | "elim_id",
        id: string,
        category: MoneyCategory,
        amount: number,
      ) => {
        data.moneys.find(
          (m) =>
            m[idKey] === id &&
            m.flow === MoneyFlow.OUT &&
            m.category === category,
        )!.amount = amount;
      };
      setAmount("pot_id", potId1, MoneyCategory.PRIZEFUND, 99);
      setAmount("pot_id", potId1, MoneyCategory.EXPENSES, 21);
      setAmount("elim_id", elimId1, MoneyCategory.PRIZEFUND, 33);
      setAmount("elim_id", elimId1, MoneyCategory.EXPENSES, 7);
      return data;
    };

    it("uses the pot's money records, even when other pots have saved prizes", () => {
      renderReport(tmntWithOtherMoneys(), makePotPfs(potId2, [30]));
      expect(outFlowsFor(potSource(potId1))).toEqual([
        ["Prize Fund", potSource(potId1), fmt(99)],
        ["Expenses", potSource(potId1), fmt(21)],
      ]);
      expect(outFlowsFor(potSource(potId2))[0][2]).toBe(fmt(30));
    });

    it("uses the eliminator's money records, even when other eliminators have saved prizes", () => {
      renderReport(tmntWithOtherMoneys(), [], makeElimPfs(elimId2, [30]));
      expect(outFlowsFor(elimSource(elimId1))).toEqual([
        ["Prize Fund", elimSource(elimId1), fmt(33)],
        ["Expenses", elimSource(elimId1), fmt(7)],
      ]);
      expect(outFlowsFor(elimSource(elimId2))[0][2]).toBe(fmt(30));
    });

    it.each([
      ["0", 0],
      ["missing", null],
    ])("does not treat a saved amount that is %s as nothing saved", (_, amount) => {
      renderReport(
        mockTmntFullData,
        makePotPfs(potId1, [amount]),
        makeElimPfs(elimId1, [amount]),
      );
      expect(outFlowsFor(potSource(potId1)).map((cells) => cells[2])).toEqual([
        fmt(0),
        fmt(120),
      ]);
      expect(outFlowsFor(elimSource(elimId1)).map((cells) => cells[2])).toEqual([
        fmt(0),
        fmt(40),
      ]);
    });
  });

  describe("totals with saved prize funds", () => {
    it("keeps the out flows total equal to the in flows total", () => {
      // saved prizes only move money between Prize Fund and Expenses
      const data = makeTmntWithSeriesEntries();
      const inFlowsTotal = sumOf(data.moneys.filter((m) => m.flow === MoneyFlow.IN));
      expect(inFlowsTotal).toBe(totalOutFlows); // mock data precondition

      renderReport(
        data,
        [
          ...makePotPfs(potId1, [8, 4]),
          ...makePotPfs(potId2, [42]),
          ...makePotPfs(potId5, [18]),
        ],
        makeElimPfs(elimId1, [27.5]),
      );
      expect(getOutFlowsTotal()).toBe(fmt(inFlowsTotal));
    });

    it("shows negative expenses when the saved prizes are more than the fees", () => {
      renderReport(mockTmntFullData, [], makeElimPfs(elimId1, [50]));
      expect(outFlowsFor(elimSource(elimId1))).toEqual([
        ["Prize Fund", elimSource(elimId1), fmt(50)],
        ["Expenses", elimSource(elimId1), fmt(-10)],
      ]);
      expect(getOutFlowsTotal()).toBe(fmt(totalOutFlows));
    });

    it("does not change a pot's other out flows", () => {
      const data = cloneDeep(mockTmntFullData);
      data.moneys.push(
        makeMoney(60, {
          category: MoneyCategory.OTHER,
          flow: MoneyFlow.OUT,
          amount: 3,
          pot_id: potId2,
        }),
      );
      renderReport(data, makePotPfs(potId2, [42]));
      expect(getOutFlowTexts()).toContainEqual([
        "Other",
        divCalc(divId1, 9, 2),
        fmt(3),
      ]);
      expect(getOutFlowsTotal()).toBe(fmt(totalOutFlows + 3));
    });

    describe("when a money record is missing", () => {
      const withoutPot1 = (...categories: MoneyCategory[]) => {
        const data = cloneDeep(mockTmntFullData);
        data.moneys = data.moneys.filter(
          (m) =>
            !(
              m.pot_id === potId1 &&
              m.flow === MoneyFlow.OUT &&
              categories.includes(m.category as MoneyCategory)
            ),
        );
        return data;
      };

      it.each([
        ["Expenses", MoneyCategory.EXPENSES, 48],
        ["Prize Fund", MoneyCategory.PRIZEFUND, 72],
      ])("adds a pot's missing %s row", (label, category, amount) => {
        renderReport(withoutPot1(category), makePotPfs(potId1, [12]));
        const rows = outFlowsFor(potSource(potId1));
        expect(rows).toHaveLength(2);
        expect(rows).toContainEqual([label, potSource(potId1), fmt(amount)]);
        expect(getOutFlowsTotal()).toBe(fmt(totalOutFlows));
      });

      it("adds both rows, with different React keys, when both are missing", () => {
        renderReport(
          withoutPot1(MoneyCategory.EXPENSES, MoneyCategory.PRIZEFUND),
          makePotPfs(potId1, [12]),
        );
        expect(outFlowsFor(potSource(potId1))).toEqual([
          ["Prize Fund", potSource(potId1), fmt(72)],
          ["Expenses", potSource(potId1), fmt(48)],
        ]);
        expect(consoleErrorSpy).not.toHaveBeenCalled();
      });

      it("does not add an Expenses row of 0", () => {
        // 20 per game * 6 = 120, all of the fees
        renderReport(
          withoutPot1(MoneyCategory.EXPENSES),
          makePotPfs(potId1, [20]),
        );
        expect(outFlowsFor(potSource(potId1))).toEqual([
          ["Prize Fund", potSource(potId1), fmt(120)],
        ]);
      });
    });
  });

  // division expenses, other and prize fund show how the amount was worked
  // out: number of entries * amount per entry. The mock data has 9 entries in
  // each division, so these tests use data in which the divisions differ.
  describe("division out flow descriptions", () => {
    /** the mock data with 7 entries in division 2 and added money of 100 */
    const unevenTmnt = () => {
      const data = cloneDeep(mockTmntFullData);
      const div2Entries = data.divEntries.filter((e) => e.div_id === divId2);
      data.divEntries = data.divEntries.filter(
        (e) => !div2Entries.slice(0, 2).includes(e),
      );
      data.events[0].added_money = "100";
      return data;
    };

    const descripsFor = (data: tmntFullType, category: string) => {
      renderReport(data);
      return getOutFlowTexts()
        .filter((cells) => cells[0] === category)
        .map((cells) => cells[1])
        .filter((descrip) => !/^(Pot|Bracket|Eliminator):/.test(descrip));
    };

    it("uses each division's own number of entries for expenses", () => {
      expect(descripsFor(unevenTmnt(), "Expenses")).toEqual([
        divCalc(divId1, 9, 5),
        divCalc(divId2, 7, 5),
      ]);
    });

    it("uses each division's own number of entries for other", () => {
      expect(descripsFor(unevenTmnt(), "Other")).toEqual([
        divCalc(divId1, 9, 2),
        divCalc(divId2, 7, 2),
      ]);
    });

    it("shows the added money only in the first division's prize fund", () => {
      expect(descripsFor(unevenTmnt(), "Prize Fund")).toEqual([
        div1PrizeFundCalc(9, 57, 100),
        divCalc(divId2, 7, 57),
      ]);
    });

    it("finds the first division by its sort order, not by its place in the array", () => {
      const data = unevenTmnt();
      data.divs.reverse();
      expect(descripsFor(data, "Prize Fund")).toEqual([
        div1PrizeFundCalc(9, 57, 100),
        divCalc(divId2, 7, 57),
      ]);
    });

    it("shows a missing amount per entry as 0", () => {
      const data = cloneDeep(mockTmntFullData);
      const missing = null as unknown as string;
      Object.assign(data.events[0], {
        expenses: missing,
        other: missing,
        prize_fund: missing,
        added_money: missing,
      });
      renderReport(data);
      const descrips = getOutFlowTexts().map((cells) => cells[1]);
      expect(descrips).toContain(divCalc(divId1, 9, 0));
      expect(descrips).toContain(div1PrizeFundCalc(9, 0, 0));
      expect(descrips).toContain(divCalc(divId2, 9, 0));
    });
  });

  describe("description column", () => {
    const renderOutFlow = (outFlow: Partial<tmntMoneyType>) =>
      renderReport(
        makeTmnt([
          makeMoney(1, { category: MoneyCategory.ADDED, flow: MoneyFlow.IN, amount: 0 }),
          makeMoney(2, { flow: MoneyFlow.OUT, amount: 15, ...outFlow }),
        ]),
        [],
        [],
      );

    // rows: [2] In Flows, [3] added, [4] total, [5] Out Flows, [6] the out
    // flow, [7] sub total, [8] out flows total
    const getRows = () => getPageRows(getPages()[0]);

    // the money must still be in the report, or the total would be wrong
    it.each([
      ["pot", { pot_id: "pot_00000000000000000000000000000000" }],
      ["bracket", { brkt_id: "brk_00000000000000000000000000000000" }],
      ["eliminator", { elim_id: "elm_00000000000000000000000000000000" }],
    ])("is empty when the %s is not found, and the amount is still counted", (_, ids) => {
      renderOutFlow({ category: MoneyCategory.PRIZEFUND, ...ids });
      expectFlowRow(getRows()[6], "Prize Fund", "", 15);
      expectTotalRow(getRows()[8], 15);
    });

    it.each([
      ["no bracket", {}],
      ["a pot", { pot_id: potId1 }],
    ])("is empty for refunds with %s", (_, ids) => {
      renderOutFlow({ category: MoneyCategory.REFUNDS, ...ids });
      expectFlowRow(getRows()[6], "Refunds", "", 15);
    });

    it("is empty, with no category, for an unknown category", () => {
      renderOutFlow({ category: "UNKNOWN" as MoneyCategory });
      expectFlowRow(getRows()[6], "", "", 15);
    });
  });

  describe("amounts", () => {
    it("shows a missing amount as 0 and leaves it out of the totals", () => {
      renderReport(
        makeTmnt([
          makeMoney(1, { category: MoneyCategory.ENTRIES, flow: MoneyFlow.IN, amount: 100 }),
          makeMoney(2, {
            category: MoneyCategory.ADDED,
            flow: MoneyFlow.IN,
            amount: null as unknown as number,
          }),
          makeMoney(3, { category: MoneyCategory.PRIZEFUND, flow: MoneyFlow.OUT, amount: 100 }),
        ]),
      );
      const rows = getPageRows(getPages()[0]);
      expectFlowRow(rows[4], "Added", "Added Money", 0);
      expectTotalRow(rows[5], 100);
    });
  });

  describe("small report", () => {
    it("shows both groups in order, with their totals, on one page", () => {
      renderReport(
        makeTmnt([
          makeMoney(1, { category: MoneyCategory.ENTRIES, flow: MoneyFlow.IN, amount: 100 }),
          makeMoney(2, { category: MoneyCategory.PRIZEFUND, flow: MoneyFlow.OUT, amount: 80 }),
          makeMoney(3, { category: MoneyCategory.EXPENSES, flow: MoneyFlow.OUT, amount: 20 }),
        ]),
        [],
        [],
      );
      expect(getPages()).toHaveLength(1);
      expect(screen.queryByText(/continued/)).not.toBeInTheDocument();

      const rows = getPageRows(getPages()[0]);
      expectGroupHeader(rows[2], "In Flows");
      expectFlowRow(rows[3], "Entries", divSource(divId1), 100);
      expectTotalRow(rows[4], 100);

      expectGroupHeader(rows[5], "Out Flows");
      expectFlowRow(rows[6], "Prize Fund", div1PrizeFundCalc(9, 57, 0), 80);
      expectFlowRow(rows[7], "Expenses", divCalc(divId1, 9, 5), 20);
      expectSubTotalRow(rows[8], 100);
      expectTotalRow(rows[9], 100);
      expectEmptyRow(rows[10]);
      expect(rows).toHaveLength(11);
    });
  });
});
