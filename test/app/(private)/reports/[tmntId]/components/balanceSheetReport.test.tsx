// test/app/(private)/reports/[tmntId]/components/balanceSheetReport.test.tsx
// tests for src/app/(private)/reports/[tmntId]/components/BalanceSheetReport.tsx

import React from "react";
import type { CSSProperties, ReactNode } from "react";
import { render, screen, within, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { cloneDeep } from "lodash";
import { MoneyDescrip, MoneyFlow } from "@prisma/client";
import BalanceSheetReport, {
  maxRowsPerPage,
} from "@/app/(private)/reports/[tmntId]/components/BalanceSheetReport";
import {
  mockTmntFullData,
  divId1,
  potId1,
  potId2,
  brktId1,
  brktId2,
  elimId1,
  elimId2,
} from "../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import type { brktType, tmntFullType, tmntMoneyType } from "@/lib/types/types";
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

const { divs, pots, brkts, elims, moneys } = mockTmntFullData;

/** money formatted the same way the report formats it */
const fmt = (amount: number) =>
  formatValueSymbSep2Dec(amount.toString(), localConfig);

/** the mock money row with this sort_order */
const money = (sortOrder: number): tmntMoneyType =>
  moneys.find((m) => m.sort_order === sortOrder)!;

const sumOf = (list: tmntMoneyType[]) =>
  list.reduce((total, m) => total + (m.amount ?? 0), 0);

const sumSortOrders = (...sortOrders: number[]) =>
  sumOf(sortOrders.map(money));

const brktSourceFor = (brkt: brktType) =>
  "Bracket: " + getBrktOrElimName(brkt, divs);

// expected "source" column text, built with the app's own name helpers
const divSource = "Division: " + getDivName(divId1, divs);
const pot1Source = "Pot: " + getPotName(pots.find((p) => p.id === potId1)!, divs);
const pot2Source = "Pot: " + getPotName(pots.find((p) => p.id === potId2)!, divs);
const brkt1Source = brktSourceFor(brkts.find((b) => b.id === brktId1)!);
const brkt2Source = brktSourceFor(brkts.find((b) => b.id === brktId2)!);
const elim1Source =
  "Eliminator: " + getBrktOrElimName(elims.find((e) => e.id === elimId1)!, divs);
const elim2Source =
  "Eliminator: " + getBrktOrElimName(elims.find((e) => e.id === elimId2)!, divs);

const totalInFlows = sumOf(moneys.filter((m) => m.flow === MoneyFlow.IN));
const totalOutFlows = sumOf(moneys.filter((m) => m.flow === MoneyFlow.OUT));
const expenseMoneys = moneys
  .filter((m) => m.descrip === MoneyDescrip.EXPENSES)
  .sort((a, b) => a.sort_order - b.sort_order);
const totalExpenses = sumOf(expenseMoneys);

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

/** the smallest valid report: one in flow and one out flow */
const minimalMoneys = (): tmntMoneyType[] => [
  makeMoney(1, { descrip: MoneyDescrip.ENTRIES, flow: MoneyFlow.IN, amount: 100 }),
  makeMoney(2, { descrip: MoneyDescrip.PRIZEFUND, flow: MoneyFlow.OUT, amount: 100 }),
];

/*
 * mockTmntFullData plus 4 more brackets in division 1, games 2-4, 3-5, 1-3
 * and 4-6. Each bracket adds an entries in flow and prize fund, expenses and
 * refunds out flows. That is 7 more report rows per bracket: the in flow,
 * the 3 out flows, the sub total, the spacer row and the expense row in
 * "Expenses excluding Lineage and Other".
 */
const extraBrktDefs = [
  { id: "brk_0123f51cc1ca4748ad5e8abab88277ec", start: 2 },
  { id: "brk_0123f51cc1ca4748ad5e8abab88277ed", start: 3 },
  { id: "brk_0123f51cc1ca4748ad5e8abab88277ee", start: 1 },
  { id: "brk_0123f51cc1ca4748ad5e8abab88277ef", start: 4 },
];

const makeExtendedTmnt = (): tmntFullType => {
  const data = cloneDeep(mockTmntFullData);
  extraBrktDefs.forEach((def, k) => {
    data.brkts.push({
      ...data.brkts[0],
      id: def.id,
      sort_order: 3 + k,
      start: def.start,
      games: 3,
    });
    const base = 34 + k * 4;
    data.moneys.push(
      makeMoney(base, { descrip: MoneyDescrip.ENTRIES, flow: MoneyFlow.IN, amount: 90, brkt_id: def.id }),
      makeMoney(base + 1, { descrip: MoneyDescrip.PRIZEFUND, flow: MoneyFlow.OUT, amount: 200, brkt_id: def.id }),
      makeMoney(base + 2, { descrip: MoneyDescrip.EXPENSES, flow: MoneyFlow.OUT, amount: 105, brkt_id: def.id }),
      makeMoney(base + 3, { descrip: MoneyDescrip.REFUNDS, flow: MoneyFlow.OUT, amount: 20, brkt_id: def.id }),
    );
  });
  return data;
};

const extendedTmnt = makeExtendedTmnt();
const extraBrktSources = extraBrktDefs.map((def) =>
  brktSourceFor(extendedTmnt.brkts.find((b) => b.id === def.id)!),
);

/***********
 * Helpers *
 ***********/

const renderReport = (data: tmntFullType = mockTmntFullData) =>
  render(<BalanceSheetReport tmntFullData={data} />);

const getPages = () => screen.getAllByTestId("pdf-page");

/** rows in a page: [0] = title row, [1] = column header row, [2..] = report rows */
const getPageRows = (page: HTMLElement) => within(page).getAllByRole("row");

/** number of report rows on a page, not counting the title and column header rows */
const reportRowCount = (page: HTMLElement) => getPageRows(page).length - 2;

const getCells = (row: HTMLElement) => within(row).queryAllByRole("cell");

/** checks a description / source / amount row */
const expectFlowRow = (
  row: HTMLElement,
  descrip: string,
  source: string,
  amount: number,
) => {
  const cells = getCells(row);
  expect(cells).toHaveLength(3);
  expect(cells[0]).toHaveTextContent(descrip);
  if (source === "") {
    expect(cells[1]).toHaveTextContent(/^$/);
  } else {
    expect(cells[1]).toHaveTextContent(source);
  }
  expect(cells[2]).toHaveTextContent(fmt(amount));
};

/** checks a group header row: one bold text, no cells */
const expectGroupHeader = (row: HTMLElement, text: string) => {
  expect(getCells(row)).toHaveLength(0);
  expect(row).toHaveTextContent(text);
  expect(within(row).getByText(text)).toHaveStyle({ fontWeight: "bold" });
};

/** sub group total: amount in the Amount column */
const expectSubTotalRow = (row: HTMLElement, amount: number) => {
  const cells = getCells(row);
  expect(cells).toHaveLength(3);
  expect(cells[0]).toHaveTextContent(/^$/);
  expect(cells[1]).toHaveTextContent(/^$/);
  expect(cells[2]).toHaveTextContent(fmt(amount));
  expect(cells[2]).toHaveStyle({ borderBottomWidth: "1px" });
};

/** main group total: amount in the last (total) column */
const expectTotalRow = (row: HTMLElement, amount: number) => {
  const cells = getCells(row);
  expect(cells).toHaveLength(4);
  expect(cells[2]).toHaveTextContent(/^$/);
  expect(cells[3]).toHaveTextContent(fmt(amount));
  expect(cells[3]).toHaveStyle({ borderBottomWidth: "2px" });
};

/** blank spacer row between out flow sub groups */
const expectEmptyRow = (row: HTMLElement) => {
  const cells = getCells(row);
  expect(cells).toHaveLength(1);
  expect(cells[0]).toHaveTextContent(/^$/);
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
        <BalanceSheetReport tmntFullData={value as unknown as tmntFullType} />,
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
        <BalanceSheetReport tmntFullData={makeTmnt([])} onRender={onRender} />,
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
        makeMoney(1, { descrip: MoneyDescrip.PRIZEFUND, flow: MoneyFlow.OUT, amount: 50 }),
      ]);
      expect(() => renderReport(outOnly)).toThrow(
        "Balance Sheet: no in flows found for this tournament.",
      );
    });

    it("throws when there are no out flows", () => {
      const inOnly = makeTmnt([
        makeMoney(1, { descrip: MoneyDescrip.ENTRIES, flow: MoneyFlow.IN, amount: 50 }),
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
      expect(screen.getAllByText("Mock Tournament").length).toBeGreaterThan(0);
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
    it("has Description, blank, Amount and blank columns", () => {
      renderReport();
      const cells = getCells(getPageRows(getPages()[0])[1]);
      expect(cells).toHaveLength(4);
      expect(cells[0]).toHaveTextContent("Description");
      expect(cells[1]).toHaveTextContent(/^$/);
      expect(cells[2]).toHaveTextContent("Amount");
      expect(cells[3]).toHaveTextContent(/^$/);
    });

    it("uses column widths 80, 130, 60 and 70 with a thick bottom border", () => {
      renderReport();
      const cells = getCells(getPageRows(getPages()[0])[1]);
      [80, 130, 60, 70].forEach((width, i) => {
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

    it("repeats the column header row on every page", () => {
      renderReport(extendedTmnt);
      getPages().forEach((page) => {
        expect(getCells(getPageRows(page)[1])[0]).toHaveTextContent("Description");
      });
    });
  });

  // mockTmntFullData has 81 report rows. With 38 rows per page:
  // page 1: in flows + out flows up to bracket 2 (35 rows)
  // page 2: "continued" + out flows from eliminator 1 (31 rows)
  // page 3: expenses (16 rows)
  describe("paging with mockTmntFullData", () => {
    it("splits the report into 3 pages", () => {
      renderReport();
      const pages = getPages();
      expect(pages).toHaveLength(3);
      expect(reportRowCount(pages[0])).toBe(35);
      expect(reportRowCount(pages[1])).toBe(31);
      expect(reportRowCount(pages[2])).toBe(16);
    });

    it("starts page 2 with an 'Out Flows - continued' header", () => {
      renderReport();
      expectGroupHeader(getPageRows(getPages()[1])[2], "Out Flows - continued");
    });

    it("moves a sub group that does not fit to the next page as a whole", () => {
      renderReport();
      const [page1, page2] = getPages();
      // eliminator 1's prize fund and expenses rows both moved to page 2;
      // the only eliminator 1 row on page 1 is its in flow entry
      expect(within(page1).getAllByText(elim1Source)).toHaveLength(1);
      const rows = getPageRows(page2);
      expectFlowRow(rows[3], "Prize Fund", elim1Source, money(23).amount!);
      expectFlowRow(rows[4], "Expenses", elim1Source, money(24).amount!);
    });

    it("starts page 3 with the expenses header and no 'continued' header", () => {
      renderReport();
      expectGroupHeader(
        getPageRows(getPages()[2])[2],
        "Expenses excluding Lineage and Other",
      );
      expect(screen.queryByText(/Expenses .* - continued/)).not.toBeInTheDocument();
    });

    it("shows the In Flows header only on page 1", () => {
      renderReport();
      expect(screen.getAllByText("In Flows")).toHaveLength(1);
      expect(within(getPages()[0]).getByText("In Flows")).toBeInTheDocument();
    });
  });

  // the extended data has 109 report rows. With 38 rows per page:
  // page 1: in flows + out flows up to bracket 1 (34 rows)
  // page 2: "continued" + out flows from bracket 2 to eliminator 2 (35 rows)
  // page 3: "continued" + the 4 extra brackets and the out flows total (22 rows)
  // page 4: expenses (20 rows)
  describe("paging with 4 extra brackets", () => {
    it("adds 28 rows to the report (7 per bracket)", () => {
      // report rows, not counting "continued" headers, which depend on paging
      const countRows = () =>
        getPages().reduce((n, p) => n + reportRowCount(p), 0) -
        screen.queryAllByText(/ - continued$/).length;

      const { unmount } = renderReport(mockTmntFullData);
      const baseRows = countRows();
      unmount();

      renderReport(extendedTmnt);
      expect(baseRows).toBe(81);
      expect(countRows()).toBe(81 + 28);
    });

    it("splits the report into 4 pages", () => {
      renderReport(extendedTmnt);
      const pages = getPages();
      expect(pages).toHaveLength(4);
      expect(reportRowCount(pages[0])).toBe(34);
      expect(reportRowCount(pages[1])).toBe(35);
      expect(reportRowCount(pages[2])).toBe(22);
      expect(reportRowCount(pages[3])).toBe(20);
    });

    it("never puts more than 38 report rows on a page", () => {
      renderReport(extendedTmnt);
      getPages().forEach((page) => {
        expect(reportRowCount(page)).toBeLessThanOrEqual(maxRowsPerPage);
      });
    });

    it("lists the 4 extra bracket entries at the end of the in flows", () => {
      renderReport(extendedTmnt);
      const rows = getPageRows(getPages()[0]);
      extraBrktSources.forEach((source, k) => {
        expectFlowRow(rows[11 + k], "Entries", source, 90);
      });
      expectTotalRow(rows[15], totalInFlows + 4 * 90);
    });

    it("starts pages 2 and 3 with an 'Out Flows - continued' header", () => {
      renderReport(extendedTmnt);
      const pages = getPages();
      expectGroupHeader(getPageRows(pages[1])[2], "Out Flows - continued");
      expectGroupHeader(getPageRows(pages[2])[2], "Out Flows - continued");
      expect(screen.getAllByText("Out Flows - continued")).toHaveLength(2);
    });

    it("shows each extra bracket as its own out flows sub group on page 3", () => {
      renderReport(extendedTmnt);
      const rows = getPageRows(getPages()[2]);
      extraBrktSources.forEach((source, k) => {
        const first = 3 + k * 5;
        expectFlowRow(rows[first], "Prize Fund", source, 200);
        expectFlowRow(rows[first + 1], "Expenses", source, 105);
        expectFlowRow(rows[first + 2], "Refunds", source, 20);
        expectSubTotalRow(rows[first + 3], 325);
      });
    });

    it("ends the out flows on page 3 with the out flows total", () => {
      renderReport(extendedTmnt);
      const rows = getPageRows(getPages()[2]);
      expectTotalRow(rows[22], totalOutFlows + 4 * 325);
      expectEmptyRow(rows[23]);
    });

    it("puts the expenses, including the extra brackets, on page 4", () => {
      renderReport(extendedTmnt);
      const rows = getPageRows(getPages()[3]);
      expectGroupHeader(rows[2], "Expenses excluding Lineage and Other");
      expect(rows).toHaveLength(2 + 1 + 18 + 1);
      expectSubTotalRow(rows[21], totalExpenses + 4 * 105);
    });
  });

  describe("paging a group bigger than a page", () => {
    // 45 in flows: the In Flows group has 47 rows, more than a page
    const bigTmnt = () =>
      makeTmnt([
        ...Array.from({ length: 45 }, (_, i) =>
          makeMoney(i + 1, {
            descrip: MoneyDescrip.ENTRIES,
            flow: MoneyFlow.IN,
            amount: i + 1,
          }),
        ),
        makeMoney(46, { descrip: MoneyDescrip.PRIZEFUND, flow: MoneyFlow.OUT, amount: 10 }),
      ]);

    it("fills page 1 to the limit and continues the group on page 2", () => {
      renderReport(bigTmnt());
      const [page1, page2] = getPages();
      expect(reportRowCount(page1)).toBe(maxRowsPerPage);

      const page1Rows = getPageRows(page1);
      expectGroupHeader(page1Rows[2], "In Flows");
      // header + 37 in flows fill page 1
      expectFlowRow(page1Rows[39], "Entries", divSource, 37);

      const page2Rows = getPageRows(page2);
      expectGroupHeader(page2Rows[2], "In Flows - continued");
      expectFlowRow(page2Rows[3], "Entries", divSource, 38);
    });

    it("keeps every row of the split group", () => {
      renderReport(bigTmnt());
      const page2Rows = getPageRows(getPages()[1]);
      // in flows 38 to 45, then the in flows total
      expectFlowRow(page2Rows[10], "Entries", divSource, 45);
      expectTotalRow(page2Rows[11], (45 * 46) / 2);
    });

    it("draws the last in flow border only after the very last in flow", () => {
      renderReport(bigTmnt());
      const [page1, page2] = getPages();
      expectNoBottomBorder(getPageRows(page1)[39]);
      expectThinBottomBorder(getPageRows(page2)[10]);
    });

    it("counts the 'continued' header as one of the page's rows", () => {
      // 82 in flows: 84 row group = 38 on page 1, then
      // "continued" + 37 rows = 38 on page 2, then "continued" + the rest
      renderReport(
        makeTmnt([
          ...Array.from({ length: 82 }, (_, i) =>
            makeMoney(i + 1, {
              descrip: MoneyDescrip.ENTRIES,
              flow: MoneyFlow.IN,
              amount: 1,
            }),
          ),
          makeMoney(83, { descrip: MoneyDescrip.PRIZEFUND, flow: MoneyFlow.OUT, amount: 10 }),
        ]),
      );
      const pages = getPages();
      expect(reportRowCount(pages[0])).toBe(maxRowsPerPage);
      expect(reportRowCount(pages[1])).toBe(maxRowsPerPage);
      expectGroupHeader(getPageRows(pages[1])[2], "In Flows - continued");
      expectGroupHeader(getPageRows(pages[2])[2], "In Flows - continued");
      pages.forEach((page) => {
        expect(reportRowCount(page)).toBeLessThanOrEqual(maxRowsPerPage);
      });
    });
  });

  describe("in flows", () => {
    it("lists every in flow in sort order with description, source and amount", () => {
      renderReport();
      const rows = getPageRows(getPages()[0]);

      expectGroupHeader(rows[2], "In Flows");
      expectFlowRow(rows[3], "Added Money", "", money(1).amount!);
      expectFlowRow(rows[4], "Entries", divSource, money(2).amount!);
      expectFlowRow(rows[5], "Entries", pot1Source, money(3).amount!);
      expectFlowRow(rows[6], "Entries", pot2Source, money(4).amount!);
      expectFlowRow(rows[7], "Entries", brkt1Source, money(5).amount!);
      expectFlowRow(rows[8], "Entries", brkt2Source, money(6).amount!);
      expectFlowRow(rows[9], "Entries", elim1Source, money(7).amount!);
      expectFlowRow(rows[10], "Entries", elim2Source, money(8).amount!);
    });

    it("shows the in flows total in the total column", () => {
      renderReport();
      expect(totalInFlows).toBe(890);
      expectTotalRow(getPageRows(getPages()[0])[11], totalInFlows);
    });

    it("draws a thin bottom border only under the last in flow", () => {
      renderReport();
      const rows = getPageRows(getPages()[0]);
      expectThinBottomBorder(rows[10]);
      expectNoBottomBorder(rows[9]);
    });

    it("right aligns amounts and left aligns text", () => {
      renderReport();
      const cells = getCells(getPageRows(getPages()[0])[4]);
      expect(within(cells[0]).getByText("Entries")).toHaveStyle({ textAlign: "left" });
      expect(within(cells[2]).getByText(fmt(money(2).amount!))).toHaveStyle({
        textAlign: "right",
      });
    });

    it("sorts in flows by sort_order, not by array order", () => {
      const data = cloneDeep(mockTmntFullData);
      data.moneys = [...data.moneys].reverse();
      renderReport(data);
      const rows = getPageRows(getPages()[0]);
      expectFlowRow(rows[3], "Added Money", "", money(1).amount!);
      expectFlowRow(rows[10], "Entries", elim2Source, money(8).amount!);
    });
  });

  describe("out flows", () => {
    it("lists the division out flows as the first sub group", () => {
      renderReport();
      const rows = getPageRows(getPages()[0]);

      expectGroupHeader(rows[12], "Out Flows");
      expectFlowRow(rows[13], "Lineage", "", money(9).amount!);
      expectFlowRow(rows[14], "Other", "", money(10).amount!);
      expectFlowRow(rows[15], "Expenses", "Divisions", money(11).amount!);
      expectFlowRow(rows[16], "Prize Fund", divSource, money(12).amount!);
      expectSubTotalRow(rows[17], sumSortOrders(9, 10, 11, 12));
      expectEmptyRow(rows[18]);
    });

    it("draws a thin bottom border only under the last row of each sub group", () => {
      renderReport();
      const rows = getPageRows(getPages()[0]);
      expectThinBottomBorder(rows[16]);
      expectNoBottomBorder(rows[15]);
    });

    it("groups pot and bracket out flows with a sub total each on page 1", () => {
      renderReport();
      const rows = getPageRows(getPages()[0]);

      // pot 1
      expectFlowRow(rows[19], "Prize Fund", pot1Source, money(13).amount!);
      expectFlowRow(rows[20], "Expenses", pot1Source, money(14).amount!);
      expectSubTotalRow(rows[21], sumSortOrders(13, 14));
      expectEmptyRow(rows[22]);

      // pot 2
      expectFlowRow(rows[23], "Prize Fund", pot2Source, money(15).amount!);
      expectFlowRow(rows[24], "Expenses", pot2Source, money(16).amount!);
      expectSubTotalRow(rows[25], sumSortOrders(15, 16));
      expectEmptyRow(rows[26]);

      // bracket 1, including refunds
      expectFlowRow(rows[27], "Prize Fund", brkt1Source, money(17).amount!);
      expectFlowRow(rows[28], "Expenses", brkt1Source, money(18).amount!);
      expectFlowRow(rows[29], "Refunds", brkt1Source, money(19).amount!);
      expectSubTotalRow(rows[30], sumSortOrders(17, 18, 19));
      expectEmptyRow(rows[31]);

      // bracket 2
      expectFlowRow(rows[32], "Prize Fund", brkt2Source, money(20).amount!);
      expectFlowRow(rows[33], "Expenses", brkt2Source, money(21).amount!);
      expectFlowRow(rows[34], "Refunds", brkt2Source, money(22).amount!);
      expectSubTotalRow(rows[35], sumSortOrders(20, 21, 22));
      expectEmptyRow(rows[36]);
    });

    it("continues the out flows on page 2", () => {
      renderReport();
      const rows = getPageRows(getPages()[1]);

      // eliminator 1
      expectFlowRow(rows[3], "Prize Fund", elim1Source, money(23).amount!);
      expectFlowRow(rows[4], "Expenses", elim1Source, money(24).amount!);
      expectSubTotalRow(rows[5], sumSortOrders(23, 24));
      expectEmptyRow(rows[6]);

      // eliminator 2
      expectFlowRow(rows[7], "Prize Fund", elim2Source, money(25).amount!);
      expectFlowRow(rows[8], "Expenses", elim2Source, money(26).amount!);
      expectSubTotalRow(rows[9], sumSortOrders(25, 26));
      expectEmptyRow(rows[10]);

      // moneys 27 to 33 each start a new one row sub group
      expectFlowRow(rows[11], "Expenses", "Divisions", money(27).amount!);
      expectSubTotalRow(rows[12], money(27).amount!);
      expectFlowRow(rows[14], "Expenses", pot1Source, money(28).amount!);
      expectFlowRow(rows[29], "Expenses", elim2Source, money(33).amount!);
    });

    it("ends the out flows with the last sub total, the out flows total and an empty row", () => {
      renderReport();
      const rows = getPageRows(getPages()[1]);
      expectSubTotalRow(rows[30], money(33).amount!);
      expectTotalRow(rows[31], totalOutFlows);
      expectEmptyRow(rows[32]);
    });

    it("treats a null and an undefined id as the same sub group", () => {
      renderReport(
        makeTmnt([
          makeMoney(1, { descrip: MoneyDescrip.ENTRIES, flow: MoneyFlow.IN, amount: 100 }),
          makeMoney(2, {
            descrip: MoneyDescrip.PRIZEFUND,
            flow: MoneyFlow.OUT,
            amount: 60,
            pot_id: null,
          }),
          makeMoney(3, {
            descrip: MoneyDescrip.EXPENSES,
            flow: MoneyFlow.OUT,
            amount: 40,
            pot_id: undefined as unknown as string,
          }),
        ]),
      );
      const rows = getPageRows(getPages()[0]);
      // [5] Out Flows, [6] prize fund, [7] expenses, [8] one sub total
      expectFlowRow(rows[6], "Prize Fund", divSource, 60);
      expectFlowRow(rows[7], "Expenses", "Divisions", 40);
      expectSubTotalRow(rows[8], 100);
      expectTotalRow(rows[9], 100);
    });
  });

  describe("expenses excluding lineage and other", () => {
    it("lists every EXPENSES money in sort order", () => {
      renderReport();
      const rows = getPageRows(getPages()[2]);
      expect(expenseMoneys).toHaveLength(14);
      expenseMoneys.forEach((expense, i) => {
        const cells = getCells(rows[3 + i]);
        expect(cells[0]).toHaveTextContent("Expenses");
        expect(cells[2]).toHaveTextContent(fmt(expense.amount!));
      });
    });

    it("draws a thin bottom border only under the last expense", () => {
      renderReport();
      const rows = getPageRows(getPages()[2]);
      for (let i = 3; i < 16; i++) {
        expectNoBottomBorder(rows[i]);
      }
      expectThinBottomBorder(rows[16]);
    });

    it("does not list lineage or other", () => {
      renderReport();
      const page3 = getPages()[2];
      expect(within(page3).queryByText("Lineage")).not.toBeInTheDocument();
      expect(within(page3).queryByText("Other")).not.toBeInTheDocument();
    });

    it("shows the expenses total in the Amount column", () => {
      renderReport();
      expectSubTotalRow(getPageRows(getPages()[2])[17], totalExpenses);
    });

    it("shows a zero total when there are no expenses", () => {
      renderReport(makeTmnt(minimalMoneys()));
      const rows = getPageRows(getPages()[0]);
      // [2..4] in flows, [5..9] out flows, [10] expenses header, [11] total
      expectGroupHeader(rows[10], "Expenses excluding Lineage and Other");
      expectSubTotalRow(rows[11], 0);
      expect(rows).toHaveLength(12);
    });
  });

  describe("source column", () => {
    const renderOutFlow = (outFlow: Partial<tmntMoneyType>) =>
      renderReport(
        makeTmnt([
          makeMoney(1, { descrip: MoneyDescrip.ADDED, flow: MoneyFlow.IN, amount: 0 }),
          makeMoney(2, { flow: MoneyFlow.OUT, amount: 15, ...outFlow }),
        ]),
      );

    // rows: [2] In Flows, [3] added, [4] total, [5] Out Flows, [6] the out flow
    const outFlowRow = () => getPageRows(getPages()[0])[6];

    it("shows an empty source for refunds without a bracket", () => {
      renderOutFlow({ descrip: MoneyDescrip.REFUNDS });
      expectFlowRow(outFlowRow(), "Refunds", "", 15);
    });

    it("shows an empty source for refunds with a pot", () => {
      renderOutFlow({ descrip: MoneyDescrip.REFUNDS, pot_id: potId1 });
      expectFlowRow(outFlowRow(), "Refunds", "", 15);
    });

    it.each([
      ["pot", { pot_id: "pot_00000000000000000000000000000000" }],
      ["bracket", { brkt_id: "brk_00000000000000000000000000000000" }],
      ["eliminator", { elim_id: "elm_00000000000000000000000000000000" }],
    ])("shows an empty source when the %s is not found", (_, ids) => {
      renderOutFlow({ descrip: MoneyDescrip.PRIZEFUND, ...ids });
      expectFlowRow(outFlowRow(), "Prize Fund", "", 15);
    });

    it("shows empty description and source for an unknown descrip", () => {
      renderOutFlow({ descrip: "UNKNOWN" as MoneyDescrip });
      expectFlowRow(outFlowRow(), "", "", 15);
    });
  });

  describe("amounts", () => {
    it("shows a missing amount as 0 and leaves it out of the totals", () => {
      renderReport(
        makeTmnt([
          makeMoney(1, { descrip: MoneyDescrip.ENTRIES, flow: MoneyFlow.IN, amount: 100 }),
          makeMoney(2, {
            descrip: MoneyDescrip.ADDED,
            flow: MoneyFlow.IN,
            amount: null as unknown as number,
          }),
          makeMoney(3, { descrip: MoneyDescrip.PRIZEFUND, flow: MoneyFlow.OUT, amount: 100 }),
        ]),
      );
      const rows = getPageRows(getPages()[0]);
      expectFlowRow(rows[4], "Added Money", "", 0);
      expectTotalRow(rows[5], 100);
    });
  });

  describe("small report", () => {
    const smallTmnt = () =>
      makeTmnt([
        makeMoney(1, { descrip: MoneyDescrip.ENTRIES, flow: MoneyFlow.IN, amount: 100 }),
        makeMoney(2, { descrip: MoneyDescrip.PRIZEFUND, flow: MoneyFlow.OUT, amount: 80 }),
        makeMoney(3, { descrip: MoneyDescrip.EXPENSES, flow: MoneyFlow.OUT, amount: 20 }),
      ]);

    it("fits on one page", () => {
      renderReport(smallTmnt());
      expect(getPages()).toHaveLength(1);
      expect(screen.queryByText(/continued/)).not.toBeInTheDocument();
    });

    it("shows every group in order with its totals", () => {
      renderReport(smallTmnt());
      const rows = getPageRows(getPages()[0]);

      expectGroupHeader(rows[2], "In Flows");
      expectFlowRow(rows[3], "Entries", divSource, 100);
      expectTotalRow(rows[4], 100);

      expectGroupHeader(rows[5], "Out Flows");
      expectFlowRow(rows[6], "Prize Fund", divSource, 80);
      expectFlowRow(rows[7], "Expenses", "Divisions", 20);
      expectSubTotalRow(rows[8], 100);
      expectTotalRow(rows[9], 100);
      expectEmptyRow(rows[10]);

      expectGroupHeader(rows[11], "Expenses excluding Lineage and Other");
      expectFlowRow(rows[12], "Expenses", "Divisions", 20);
      expectSubTotalRow(rows[13], 20);
      expect(rows).toHaveLength(14);
    });
  });
});