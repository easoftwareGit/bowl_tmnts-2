// test/app/(private)/reports/[tmntId]/components/recapsPerPairReport.test.tsx
// tests for src/app/(private)/reports/[tmntId]/components/RecapsPerPairReport.tsx

import React from "react";
import type { CSSProperties, ReactNode } from "react";
import { render, screen, within, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { cloneDeep } from "lodash";
import RecapsPerPairReport from "@/app/(private)/reports/[tmntId]/components/RecapsPerPairReport";
import {
  mockTmntFullData,
  mockByePlayer,
  divId1,
  divId2,
  playerId1,
  playerId4,
  playerId9,
  playerId10,
} from "../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import type { divEntryType, playerType, tmntFullType } from "@/lib/types/types";
import { dateTo_MMddyyyy } from "@/lib/dateTools";
import { calcHandicap } from "@/lib/db/helpers";
import { clipText } from "@/lib/reportTools";
import { fullName } from "@/lib/getName";
import { getStandingsUrl } from "@/app/(private)/reports/getStandingsUrl";

/*****************************
 * @react-pdf/renderer mock  *
 *****************************/
// Primitives become plain DOM elements and style arrays are flattened so
// toHaveStyle works. Views are given roles so tests can reach them without
// direct node access:
// - a View with flexDirection "row" -> role="row"
// - a View with a width (a grid cell) -> role="cell"
// - a View with wrap={false} (the QR code and its text) -> data-testid="pdf-qr-block"
// - a View with no style (a scratch or handicap block) -> data-testid="pdf-block"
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
    wrap?: boolean;
    src?: string;
    onRender?: () => void;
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
    View: ({ children, style, wrap }: MockProps) => {
      if (wrap === false) {
        return mockReact.createElement(
          "div",
          { "data-testid": "pdf-qr-block", style: flatten(style) },
          children,
        );
      }
      if (!style) {
        return mockReact.createElement(
          "div",
          { "data-testid": "pdf-block" },
          children,
        );
      }
      const flat = flatten(style);
      const role =
        flat.flexDirection === "row"
          ? "row"
          : flat.width !== undefined
            ? "cell"
            : undefined;
      return mockReact.createElement("div", { role, style: flat }, children);
    },
    Link: ({ children, src }: MockProps) =>
      mockReact.createElement("a", { href: src }, children),
    Text: ({ children, style }: MockProps) =>
      mockReact.createElement("span", { style: flatten(style) }, children),
    StyleSheet: {
      create: <T,>(styles: T): T => styles,
    },
  };
});

/***************
 * QrCode mock *
 ***************/
// QrCode has its own tests, here only the props it is given matter
jest.mock("@/app/(private)/reports/QrCode", () => {
  const mockReact = jest.requireActual<typeof import("react")>("react");
  return {
    __esModule: true,
    default: ({ value, size }: { value: string; size?: number }) =>
      mockReact.createElement("span", {
        "data-testid": "qr-code",
        "data-value": value,
        "data-size": size,
      }),
  };
});

/*************
 * Test data *
 *************/

const { players, divs, divEntries } = mockTmntFullData;
const games = mockTmntFullData.events[0].games; // 6

const player1 = players.find((p) => p.id === playerId1)!;
const player10 = players.find((p) => p.id === playerId10)!;
const hdcpDiv = divs.find((d) => d.id === divId2)!;

// mockTmntFullData division entries:
// players 1-8 in Scratch and HDCP, player 9 (Dave Johnson, 29 C) in Scratch
// only, player 10 (Dana Williams, 31 C) in HDCP only
const scratchEntries = divEntries.filter((de) => de.div_id === divId1);
const hdcpEntries = divEntries.filter((de) => de.div_id === divId2);

// the players on each page of the mock data report, in order. A player is on
// the report once: handicap (H) if any division entered has a handicap,
// scratch (S) if not
const MOCK_PAGE1: [string, "S" | "H"][] = [
  ["John Doe", "H"],     // 29 A
  ["Jane Doe", "H"],     // 29 B
  ["Dave Johnson", "S"], // 29 C, Scratch only
  ["Joe Doe", "H"],      // 30 A
  ["Jill Doe", "H"],     // 30 B
];
const MOCK_PAGE2: [string, "S" | "H"][] = [
  ["Tom Smith", "H"],     // 31 A
  ["Tony Smith", "H"],    // 31 B
  ["Dana Williams", "H"], // 31 C, HDCP only
  ["Tina Smith", "H"],    // 32 A
  ["Terri Smith", "H"],   // 32 B
];

const standingsUrl = getStandingsUrl(mockTmntFullData.tmnt.id);

const tmntTitle = `Mock Tournament ${dateTo_MMddyyyy("2025-09-01")}`;

const makeDivEntry = (
  num: number,
  playerId: string,
  divId: string,
): divEntryType => ({
  ...divEntries[0],
  id: `den_${String(num).padStart(32, "0")}`,
  player_id: playerId,
  div_id: divId,
});

const withDivEntries = (
  extra: divEntryType[],
  replace = false,
): tmntFullType => {
  const data = cloneDeep(mockTmntFullData);
  data.divEntries = replace ? extra : [...data.divEntries, ...extra];
  return data;
};

/**
 * only the mock's Scratch entries: players 1-9, one +/- row set each.
 * Page 1 (lanes 29 & 30): John, Jane, Dave, Joe, Jill
 * Page 2 (lanes 31 & 32): Tom, Tony, Tina, Terri
 */
const scratchOnlyTmnt = () => withDivEntries(scratchEntries, true);

/**
 * player 1 in both divisions, players 2-9 in Scratch only.
 * page 1: [0] header, [1] John, [2] Hdcp, [3] Total, [4] Jane, [5] +/- ...
 */
const mixedTmnt = () =>
  withDivEntries(
    [...scratchEntries, makeDivEntry(100, playerId1, divId2)],
    true,
  );

/** every player in the HDCP division only */
const allHdcpTmnt = () =>
  withDivEntries(
    players.map((p, i) => makeDivEntry(100 + i, p.id, divId2)),
    true,
  );

/**
 * players on lanes 29 & 30 only, all copies of player 1.
 *
 * @param hdcpCount - number of players in the HDCP division
 * @param scratchCount - number of players in the Scratch division
 */
const onePairTmnt = (hdcpCount: number, scratchCount: number): tmntFullType => {
  const data = cloneDeep(mockTmntFullData);
  data.players = Array.from(
    { length: hdcpCount + scratchCount },
    (_, i): playerType => ({
      ...player1,
      id: `ply_${String(i + 1).padStart(32, "0")}`,
      position: String.fromCharCode("A".charCodeAt(0) + i),
    }),
  );
  data.divEntries = data.players.map((p, i) =>
    makeDivEntry(i + 1, p.id, i < hdcpCount ? divId2 : divId1),
  );
  return data;
};

/***********
 * Helpers *
 ***********/

const renderReport = (data: tmntFullType = mockTmntFullData) =>
  render(<RecapsPerPairReport tmntFullData={data} />);

const getPages = () => screen.getAllByTestId("pdf-page");

/** rows in a page: [0] = header row, then the players' rows */
const getPageRows = (page: HTMLElement) => within(page).getAllByRole("row");

const getCells = (row: HTMLElement) => within(row).getAllByRole("cell");

/** checks the exact text of each cell in a row */
const expectCellTexts = (row: HTMLElement, texts: string[]) => {
  const cells = getCells(row);
  expect(cells).toHaveLength(texts.length);
  texts.forEach((text, i) => {
    if (text === "") {
      expect(cells[i]).toHaveTextContent(/^$/);
    } else {
      // getByText matches the whole text, so "G1" does not match "G10"
      expect(within(cells[i]).getByText(text)).toBeInTheDocument();
    }
  });
};

const blanks = (count: number) => Array.from({ length: count }, () => "");

/**
 * the name in a row's first cell, with whitespace normalized the way
 * toHaveTextContent and getByText do (non-breaking spaces become spaces,
 * runs of spaces collapse, the ends are trimmed), so a name cell can be
 * compared with === and toEqual
 */
const nameCellText = (row: HTMLElement): string =>
  (getCells(row)[0].textContent ?? "").replace(/\s+/g, " ").trim();

/** checks the players on a page, in order, and the format of each one */
const expectPlayers = (page: HTMLElement, expected: [string, "S" | "H"][]) => {
  expect(getPlayerRows(page).map(nameCellText)).toEqual(
    expected.map(([name]) => name),
  );
  const rows = getPageRows(page);
  expected.forEach(([name, format]) => {
    // the row after the player row is +/- or Hdcp
    const nextRow = rows[playerRowIndex(rows, name) + 1];
    const label = format === "S" ? "+/-" : "Hdcp";
    expect(within(nextRow).getByText(label)).toBeInTheDocument();
  });
};

/** index of a player's row in a page's rows; throws if the player is not there */
const playerRowIndex = (rows: HTMLElement[], name: string): number => {
  const i = rows.findIndex((row) => nameCellText(row) === name);
  if (i < 0) throw new Error(`no row for ${name}`);
  return i;
};

/** player rows are the rows whose second cell says "Score" */
const getPlayerRows = (page: HTMLElement) =>
  getPageRows(page).filter((row) => {
    const cells = getCells(row);
    return cells.length > 1 && within(cells[1]).queryByText("Score") !== null;
  });

/*********
 * Tests *
 *********/

describe("RecapsPerPairReport", () => {
  describe("no data", () => {
    it.each([
      ["tmntFullData is null", null],
      ["tmntFullData is undefined", undefined],
    ])("renders the No Data document when %s", (_, value) => {
      // render directly: renderReport's default parameter would turn
      // undefined into mockTmntFullData
      render(
        <RecapsPerPairReport tmntFullData={value as unknown as tmntFullType} />,
      );
      expect(screen.getByTestId("pdf-document")).toHaveAttribute(
        "data-title",
        "No Data",
      );
      expect(screen.getByText("No tournament data found.")).toBeInTheDocument();
      expect(getPages()).toHaveLength(1);
      expect(screen.queryByTestId("qr-code")).not.toBeInTheDocument();
    });

    it("passes onRender to the No Data document", () => {
      const onRender = jest.fn();
      render(
        <RecapsPerPairReport
          tmntFullData={null as unknown as tmntFullType}
          onRender={onRender}
        />,
      );
      fireEvent.click(
        screen.getByRole("button", { name: "mock document rendered" }),
      );
      expect(onRender).toHaveBeenCalledTimes(1);
    });
  });

  describe("no entries", () => {
    it("shows 'No entries yet' when there are no players", () => {
      const data = cloneDeep(mockTmntFullData);
      data.players = [];
      data.divEntries = [];
      renderReport(data);
      expect(screen.getByTestId("pdf-document")).toHaveAttribute(
        "data-title",
        "Recaps per Pair",
      );
      expect(screen.getByText("No entries yet")).toBeInTheDocument();
      expect(getPages()).toHaveLength(1);
      expect(screen.queryByTestId("qr-code")).not.toBeInTheDocument();
    });

    it("shows 'No entries yet' when the only player is a bye", () => {
      const data = cloneDeep(mockTmntFullData);
      data.players = [mockByePlayer];
      data.divEntries = [];
      renderReport(data);
      expect(screen.getByText("No entries yet")).toBeInTheDocument();
    });

    it("passes onRender to the 'No entries yet' document", () => {
      const data = cloneDeep(mockTmntFullData);
      data.players = [];
      const onRender = jest.fn();
      render(<RecapsPerPairReport tmntFullData={data} onRender={onRender} />);
      fireEvent.click(
        screen.getByRole("button", { name: "mock document rendered" }),
      );
      expect(onRender).toHaveBeenCalledTimes(1);
    });
  });

  describe("broken tournament data", () => {
    let consoleErrorSpy: jest.SpyInstance;

    beforeEach(() => {
      // React logs the thrown error; keep the test output clean
      consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    });

    afterEach(() => {
      consoleErrorSpy.mockRestore();
    });

    it("throws when there are no events", () => {
      const data = cloneDeep(mockTmntFullData);
      data.events = [];
      expect(() => renderReport(data)).toThrow(
        "Recaps per Pair: no events found for this tournament.",
      );
    });

    it("throws when there are no divisions", () => {
      const data = cloneDeep(mockTmntFullData);
      data.divs = [];
      expect(() => renderReport(data)).toThrow(
        "Recaps per Pair: no divisions found for this tournament.",
      );
    });

    it("throws when there are players but no division entries", () => {
      expect(() => renderReport(withDivEntries([], true))).toThrow(
        "Recaps per Pair: no division entries found for this tournament.",
      );
    });

    it.each([
      ["lane", { lane: null }],
      ["position", { position: null }],
      ["position (empty)", { position: "" }],
    ])("throws when a player has no starting %s", (_, missing) => {
      const data = cloneDeep(mockTmntFullData);
      Object.assign(data.players[1], missing);
      expect(() => renderReport(data)).toThrow(
        "Recaps per Pair: no starting lane for Jane Doe.",
      );
    });
  });

  describe("bye players", () => {
    it("leaves out bye players without affecting the pages", () => {
      const data = cloneDeep(mockTmntFullData);
      data.players.push(mockByePlayer);
      renderReport(data);
      const pages = getPages();
      expect(pages).toHaveLength(2);
      expectPlayers(pages[0], MOCK_PAGE1);
      expectPlayers(pages[1], MOCK_PAGE2);
      expect(screen.queryByText(/^Bye/)).not.toBeInTheDocument();
    });

    it("still closes the last pair's grid when a bye player is in the data", () => {
      const data = cloneDeep(mockTmntFullData);
      data.players.push(mockByePlayer);
      renderReport(data);
      const rows = getPageRows(getPages()[1]);
      // the last row is Terri Smith's HDCP Total row
      const lastRow = rows[rows.length - 1];
      expect(lastRow).toHaveTextContent("Total");
      getCells(lastRow).forEach((cell) => {
        expect(cell).toHaveStyle({ borderBottomWidth: "2px" });
      });
    });
  });

  describe("document", () => {
    it("renders a document titled 'Recaps per Pair'", () => {
      renderReport();
      expect(screen.getByTestId("pdf-document")).toHaveAttribute(
        "data-title",
        "Recaps per Pair",
      );
    });

    it("passes onRender to the document", () => {
      const onRender = jest.fn();
      render(
        <RecapsPerPairReport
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
  });

  describe("one page per pair of lanes", () => {
    it("makes a page for lanes 29 & 30 and a page for lanes 31 & 32", () => {
      renderReport();
      const pages = getPages();
      expect(pages).toHaveLength(2);
      expect(within(pages[0]).getByText("Lanes 29 & 30")).toBeInTheDocument();
      expect(within(pages[1]).getByText("Lanes 31 & 32")).toBeInTheDocument();
    });

    it("shows the tournament name and date at the top of every page", () => {
      renderReport();
      getPages().forEach((page) => {
        expect(within(page).getByText(tmntTitle)).toHaveStyle({
          fontSize: "16px",
        });
      });
    });

    it("puts the players of each pair on their page, in lane and position order", () => {
      renderReport(scratchOnlyTmnt());
      const [page1, page2] = getPages();

      const page1Rows = getPlayerRows(page1);
      expect(page1Rows).toHaveLength(5);
      expect(page1Rows[0]).toHaveTextContent("John Doe"); // 29 A
      expect(page1Rows[1]).toHaveTextContent("Jane Doe"); // 29 B
      expect(page1Rows[2]).toHaveTextContent("Dave Johnson"); // 29 C
      expect(page1Rows[3]).toHaveTextContent("Joe Doe"); // 30 A
      expect(page1Rows[4]).toHaveTextContent("Jill Doe"); // 30 B

      // Dana Williams (31 C) is in HDCP only, so she has no Scratch row set
      const page2Rows = getPlayerRows(page2);
      expect(page2Rows).toHaveLength(4);
      expect(page2Rows[0]).toHaveTextContent("Tom Smith"); // 31 A
      expect(page2Rows[1]).toHaveTextContent("Tony Smith"); // 31 B
      expect(page2Rows[2]).toHaveTextContent("Tina Smith"); // 32 A
      expect(page2Rows[3]).toHaveTextContent("Terri Smith"); // 32 B
    });

    it("pairs an even lane with the odd lane before it", () => {
      const data = scratchOnlyTmnt();
      data.players = data.players.filter((p) => p.lane === 30);
      renderReport(data);
      const pages = getPages();
      expect(pages).toHaveLength(1);
      expect(within(pages[0]).getByText("Lanes 29 & 30")).toBeInTheDocument();
      expect(getPlayerRows(pages[0])).toHaveLength(2);
    });

    it("leaves out a pair of lanes with no division entries", () => {
      const lane31And32 = new Set(
        players.filter((p) => p.lane === 31 || p.lane === 32).map((p) => p.id),
      );
      renderReport(
        withDivEntries(
          divEntries.filter((de) => !lane31And32.has(de.player_id)),
          true,
        ),
      );
      const pages = getPages();
      expect(pages).toHaveLength(1);
      expect(within(pages[0]).getByText("Lanes 29 & 30")).toBeInTheDocument();
    });

    it("makes a single page when every player is on one pair of lanes", () => {
      const data = cloneDeep(mockTmntFullData);
      data.players = data.players.filter((p) => p.lane === 31 || p.lane === 32);
      renderReport(data);
      const pages = getPages();
      expect(pages).toHaveLength(1);
      expect(within(pages[0]).getByText("Lanes 31 & 32")).toBeInTheDocument();
    });
  });

  describe("a player is on the report once", () => {
    // which division is used has its own tests, in getRecapDiv.test.tsx

    it("uses the handicap format for a player in Scratch and HDCP", () => {
      renderReport(mixedTmnt());
      expect(screen.getAllByText("John Doe")).toHaveLength(1);
      expectPlayers(getPages()[0], [
        ["John Doe", "H"],
        ["Jane Doe", "S"],
        ["Dave Johnson", "S"],
        ["Joe Doe", "S"],
        ["Jill Doe", "S"],
      ]);
    });

    it("uses the handicap format when HDCP is sorted before Scratch", () => {
      const data = mixedTmnt();
      data.divs.find((d) => d.id === divId1)!.sort_order = 2;
      data.divs.find((d) => d.id === divId2)!.sort_order = 1;
      renderReport(data);
      const rows = getPageRows(getPages()[0]);
      expect(screen.getAllByText("John Doe")).toHaveLength(1);
      expect(within(rows[2]).getByText("Hdcp")).toBeInTheDocument();
    });

    it.each([
      ["Scratch", divId1, "+/-"],
      ["HDCP", divId2, "Hdcp"],
    ])("lists a player in two %s divisions once", (_, divId, label) => {
      const divId3 = "div_00000000000000000000000000000003";
      const data = withDivEntries(
        [makeDivEntry(1, playerId1, divId), makeDivEntry(2, playerId1, divId3)],
        true,
      );
      const div = data.divs.find((d) => d.id === divId)!;
      data.divs.push({ ...div, id: divId3, sort_order: 3 });
      renderReport(data);
      expect(screen.getAllByText("John Doe")).toHaveLength(1);
      expect(screen.getAllByText(label)).toHaveLength(1);
    });
  });

  describe("header row", () => {
    it("has Name, a blank title column, one column per game and Total", () => {
      renderReport();
      const [headerRow] = getPageRows(getPages()[0]);
      expectCellTexts(headerRow, [
        "Name",
        "",
        ...Array.from({ length: games }, (_, i) => `Gm ${i + 1}`),
        "Total",
      ]);
    });

    it("uses column widths 110, 37, 40 per game and 40", () => {
      renderReport();
      const cells = getCells(getPageRows(getPages()[0])[0]);
      expect(cells[0]).toHaveStyle({ width: "110px" });
      expect(cells[1]).toHaveStyle({ width: "37px" });
      expect(cells[2]).toHaveStyle({ width: "40px" });
      expect(cells[games + 2]).toHaveStyle({ width: "40px" });
    });

    it("draws thick top, bottom and outer borders", () => {
      renderReport();
      const cells = getCells(getPageRows(getPages()[0])[0]);
      expect(cells[0]).toHaveStyle({
        borderTopWidth: "2px",
        borderBottomWidth: "2px",
        borderLeftWidth: "2px",
      });
      expect(cells[1]).toHaveStyle({ borderLeftWidth: "1px" });
      expect(cells[games + 2]).toHaveStyle({ borderRightWidth: "2px" });
    });

    it("repeats the header row on every page", () => {
      renderReport();
      getPages().forEach((page) => {
        expect(getCells(getPageRows(page)[0])[0]).toHaveTextContent("Name");
      });
    });

    it("uses the number of games in the first event", () => {
      const data = cloneDeep(mockTmntFullData);
      data.events[0].games = 3;
      renderReport(data);
      expectCellTexts(getPageRows(getPages()[0])[0], [
        "Name",
        "",
        "Gm 1",
        "Gm 2",
        "Gm 3",
        "Total",
      ]);
    });

    // the columns are narrower with more than 8 games
    it.each([
      [7, "Gm "],
      [8, "Gm "],
      [9, "G"],
      [10, "G"],
      [12, "G"],
    ])("with %i games the game columns start with '%s'", (numGames, prefix) => {
      const data = cloneDeep(mockTmntFullData);
      data.events[0].games = numGames;
      renderReport(data);
      getPages().forEach((page) => {
        expectCellTexts(getPageRows(page)[0], [
          "Name",
          "",
          ...Array.from({ length: numGames }, (_, i) => `${prefix}${i + 1}`),
          "Total",
        ]);
      });
    });
  });

  describe("player row", () => {
    it("has the name, a 'Score' label and blank cells to write in", () => {
      renderReport();
      const [playerRow] = getPlayerRows(getPages()[0]);
      expectCellTexts(playerRow, ["John Doe", "Score", ...blanks(games + 1)]);
      expect(within(playerRow).getByText("Score")).toHaveStyle({
        textAlign: "right",
      });
    });

    it("uses a 16pt tall name cell with a thick left border", () => {
      renderReport();
      const cells = getCells(getPlayerRows(getPages()[0])[0]);
      expect(cells[0]).toHaveStyle({
        height: "16px",
        borderLeftWidth: "2px",
        borderTopWidth: "1px",
      });
      expect(cells[games + 2]).toHaveStyle({ borderRightWidth: "2px" });
    });

    it("clips names to 20 characters with clipText from reportTools", () => {
      const data = cloneDeep(mockTmntFullData);
      data.players[0].first_name = "Christopher";
      data.players[0].last_name = "Montgomery-Whitfield";
      renderReport(data);
      const [playerRow] = getPlayerRows(getPages()[0]);
      const clipped = clipText(
        fullName("Christopher", "Montgomery-Whitfield"),
        20,
      );
      expect(getCells(playerRow)[0]).toHaveTextContent(clipped);
      expect(
        screen.queryByText(/Montgomery-Whitfield/),
      ).not.toBeInTheDocument();
    });
  });

  describe("scratch division", () => {
    it("follows each player row with a +/- row", () => {
      renderReport(scratchOnlyTmnt());
      const rows = getPageRows(getPages()[0]);
      // [0] header, [1] John, [2] John +/-, [3] Jane, [4] Jane +/- ...
      // 5 players on lanes 29 & 30
      expect(rows).toHaveLength(1 + 5 * 2);
      expectCellTexts(rows[2], ["", "+/-", ...blanks(games + 1)]);
      expectCellTexts(rows[10], ["", "+/-", ...blanks(games + 1)]);
    });

    it("does not show handicap rows", () => {
      renderReport(scratchOnlyTmnt());
      expect(screen.queryByText("Hdcp")).not.toBeInTheDocument();
      expect(screen.queryByText(/^Average: /)).not.toBeInTheDocument();
    });

    it("draws a thick bottom border only under the last +/- row of the pair", () => {
      renderReport(scratchOnlyTmnt());
      getPages().forEach((page) => {
        const rows = getPageRows(page);
        // +/- rows are the even rows; the last row is the last player's
        const last = rows.length - 1;
        for (let i = 2; i < last; i += 2) {
          getCells(rows[i]).forEach((cell) => {
            expect(cell).not.toHaveStyle({ borderBottomWidth: "2px" });
          });
        }
        expect(rows[last]).toHaveTextContent("+/-");
        getCells(rows[last]).forEach((cell) => {
          expect(cell).toHaveStyle({ borderBottomWidth: "2px" });
        });
      });
    });

    it("keeps the thick left and right outer borders on the +/- row", () => {
      renderReport(scratchOnlyTmnt());
      const cells = getCells(getPageRows(getPages()[0])[2]);
      expect(cells[0]).toHaveStyle({ borderLeftWidth: "2px" });
      expect(cells[0]).not.toHaveStyle({ borderTopWidth: "1px" });
      expect(cells[games + 2]).toHaveStyle({ borderRightWidth: "2px" });
    });
  });

  describe("handicap division", () => {
    const hdcp1 = calcHandicap(
      player1.average,
      hdcpDiv.hdcp_from,
      hdcpDiv.hdcp_per,
      hdcpDiv.int_hdcp,
    );

    // page 1 with mixedTmnt:
    // [0] header, [1] John, [2] Hdcp, [3] Total, [4] Jane, [5] +/- ...

    it("has a player row, an Hdcp row and a Total row", () => {
      renderReport(mixedTmnt());
      const rows = getPageRows(getPages()[0]);
      expectCellTexts(rows[1], ["John Doe", "Score", ...blanks(games + 1)]);
      expect(within(rows[2]).getByText("Hdcp")).toBeInTheDocument();
      expectCellTexts(rows[3], ["", "Total", ...blanks(games + 1)]);
      expectCellTexts(rows[4], ["Jane Doe", "Score", ...blanks(games + 1)]);
    });

    it("shows the average and the handicap per game and in total", () => {
      renderReport(mixedTmnt());
      const hdcpRow = getPageRows(getPages()[0])[2];
      expectCellTexts(hdcpRow, [
        `Average: ${player1.average}`,
        "Hdcp",
        ...Array.from({ length: games }, () => hdcp1.toFixed(0)),
        (hdcp1 * games).toFixed(0),
      ]);
    });

    it("right aligns the handicap values", () => {
      renderReport(mixedTmnt());
      const cells = getCells(getPageRows(getPages()[0])[2]);
      expect(within(cells[2]).getByText(hdcp1.toFixed(0))).toHaveStyle({
        textAlign: "right",
      });
    });

    it("shows the handicap with 1 decimal when the division does not use whole numbers", () => {
      const data = mixedTmnt();
      const div = data.divs.find((d) => d.id === divId2)!;
      div.int_hdcp = false;
      const hdcp = calcHandicap(player1.average, div.hdcp_from, div.hdcp_per, false);
      renderReport(data);
      const cells = getCells(getPageRows(getPages()[0])[2]);
      expect(cells[2]).toHaveTextContent(hdcp.toFixed(1));
      expect(cells[games + 2]).toHaveTextContent((hdcp * games).toFixed(1));
    });

    it("groups the handicap and total rows in one block", () => {
      renderReport(mixedTmnt());
      // block 0 = John's handicap block, block 1 = Jane's scratch block
      const [hdcpBlock] = screen.getAllByTestId("pdf-block");
      expect(within(hdcpBlock).getAllByRole("row")).toHaveLength(2);
      expect(within(hdcpBlock).getByText("Hdcp")).toBeInTheDocument();
      expect(within(hdcpBlock).getByText("Total")).toBeInTheDocument();
    });

    it("draws a thick bottom border under the last total row of the pair", () => {
      renderReport(allHdcpTmnt());
      const rows = getPageRows(getPages()[0]);
      // [0] header, then 3 rows per player: player, Hdcp, Total
      // 5 players on lanes 29 & 30
      expect(rows).toHaveLength(1 + 5 * 3);
      getCells(rows[15]).forEach((cell) => {
        expect(cell).toHaveStyle({ borderBottomWidth: "2px" });
      });
      getCells(rows[3]).forEach((cell) => {
        expect(cell).not.toHaveStyle({ borderBottomWidth: "2px" });
      });
    });

    it("does not show +/- rows when every player has a handicap", () => {
      renderReport(allHdcpTmnt());
      expect(screen.queryByText("+/-")).not.toBeInTheDocument();
    });
  });

  describe("thick line between players", () => {
    it("draws a thick line across the top of every player's row but the first", () => {
      renderReport();
      getPages().forEach((page) => {
        const [firstRow, ...otherRows] = getPlayerRows(page);
        // the first player is under the thick line of the header
        getCells(firstRow).forEach((cell) => {
          expect(cell).toHaveStyle({ borderTopWidth: "1px" });
        });
        expect(otherRows).toHaveLength(4);
        otherRows.forEach((row) => {
          const cells = getCells(row);
          expect(cells).toHaveLength(games + 3);
          cells.forEach((cell) => {
            // 1 taller than the first row, for the thicker line
            expect(cell).toHaveStyle({ borderTopWidth: "2px", height: "17px" });
          });
        });
      });
    });

    it("does not draw thick lines between the rows of one player", () => {
      renderReport();
      // Hdcp, Total and +/- rows
      screen.getAllByTestId("pdf-block").forEach((block) => {
        within(block).getAllByRole("row").forEach((row) => {
          getCells(row).forEach((cell) => {
            expect(cell).not.toHaveStyle({ borderTopWidth: "2px" });
          });
        });
      });
    });
  });

  describe("thick bottom line under the last player of the pair", () => {
    const expectThick = (row: HTMLElement) => {
      getCells(row).forEach((cell) => {
        expect(cell).toHaveStyle({ borderBottomWidth: "2px" });
      });
    };
    const expectNotThick = (row: HTMLElement) => {
      getCells(row).forEach((cell) => {
        expect(cell).not.toHaveStyle({ borderBottomWidth: "2px" });
      });
    };

    it("closes the grid when only the odd lane of a pair has players", () => {
      const data = scratchOnlyTmnt();
      data.players = data.players.filter((p) => p.lane !== 30);
      renderReport(data);
      const rows = getPageRows(getPages()[0]);
      // [0] header, [1] John, [2] +/-, [3] Jane, [4] +/-, [5] Dave, [6] +/-
      expect(rows).toHaveLength(7);
      expectNotThick(rows[2]);
      expectNotThick(rows[4]);
      expectThick(rows[6]);
    });

    it("closes the grid when the last player is scratch and the others handicap", () => {
      // Jill (30 B) in Scratch only, everyone else HDCP
      renderReport(
        withDivEntries(
          [
            ...hdcpEntries.filter((de) => de.player_id !== playerId4),
            makeDivEntry(100, playerId4, divId1),
          ],
          true,
        ),
      );
      const rows = getPageRows(getPages()[0]);
      // [1..3] John, [4..6] Jane, [7..9] Joe, [10] Jill, [11] +/-
      // Dave is in Scratch only, so he has no entry here
      expect(rows).toHaveLength(12);
      expect(within(rows[9]).getByText("Total")).toBeInTheDocument();
      expectNotThick(rows[9]);
      expect(within(rows[11]).getByText("+/-")).toBeInTheDocument();
      expectThick(rows[11]);
    });

    it("closes the grid when the last player is handicap and the others scratch", () => {
      // Jill (30 B) is in Scratch and HDCP, everyone else Scratch only
      renderReport(
        withDivEntries(
          [...scratchEntries, makeDivEntry(100, playerId4, divId2)],
          true,
        ),
      );
      const rows = getPageRows(getPages()[0]);
      // [1..8] John, Jane, Dave and Joe, [9] Jill, [10] Hdcp, [11] Total
      expect(rows).toHaveLength(12);
      expectNotThick(rows[8]);
      expectNotThick(rows[10]);
      expect(within(rows[11]).getByText("Total")).toBeInTheDocument();
      expectThick(rows[11]);
    });

    it("closes the grid on the previous player when the last player has no entries", () => {
      renderReport(
        withDivEntries(
          scratchEntries.filter((de) => de.player_id !== playerId4),
          true,
        ),
      );
      const rows = getPageRows(getPages()[0]);
      // [1..8] John, Jane, Dave and Joe; Jill has no rows
      expect(rows).toHaveLength(9);
      expectThick(rows[8]);
      expectNotThick(rows[6]);
    });

    it("closes each page of the mock data under the last player's HDCP Total row", () => {
      renderReport();
      getPages().forEach((page) => {
        const rows = getPageRows(page);
        const lastRow = rows[rows.length - 1];
        expect(lastRow).toHaveTextContent("Total");
        expectThick(lastRow);
        // the row before it is the Hdcp row, not thick
        expectNotThick(rows[rows.length - 2]);
      });
    });
  });

  describe("QR code", () => {
    it("puts one QR code for the standings page on every page", () => {
      renderReport();
      const pages = getPages();
      expect(pages).toHaveLength(2);
      pages.forEach((page) => {
        // getByTestId throws if there is more than one
        expect(within(page).getByTestId("qr-code")).toHaveAttribute(
          "data-value",
          standingsUrl,
        );
      });
    });

    it("uses the id of the tournament in the report", () => {
      const data = cloneDeep(mockTmntFullData);
      data.tmnt.id = "tmt_other";
      renderReport(data);
      expect(within(getPages()[0]).getByTestId("qr-code")).toHaveAttribute(
        "data-value",
        getStandingsUrl("tmt_other"),
      );
    });

    it("links to the standings page when clicked in the PDF viewer", () => {
      renderReport();
      const link = within(getPages()[0]).getByRole("link");
      expect(link).toHaveAttribute("href", standingsUrl);
      expect(within(link).getByTestId("qr-code")).toBeInTheDocument();
    });

    it("is at the bottom of the page, with the text to the right of it", () => {
      renderReport();
      const qrBlock = within(getPages()[0]).getByTestId("pdf-qr-block");
      expect(qrBlock).toHaveStyle({
        marginTop: "auto",
        paddingTop: "10px",
        flexDirection: "row",
      });
      expect(within(qrBlock).getByTestId("qr-code")).toBeInTheDocument();
      expect(within(qrBlock).getByText("Scan for standings")).toHaveStyle({
        marginLeft: "8px",
      });
    });

    // a handicap player uses 3 rows and a scratch player 2. More than 33 rows
    // leave no room for the large QR code (72)
    it.each([
      [1, 0, 72],
      [10, 0, 72],
      [11, 0, 72], // 33 rows
      [12, 0, 49], // 36 rows
      [0, 16, 72], // 32 rows
      [0, 17, 49], // 34 rows
      [9, 3, 72], // 33 rows
      [10, 2, 49], // 34 rows
    ])(
      "with %i handicap and %i scratch players the QR code is %i",
      (hdcpCount, scratchCount, size) => {
        renderReport(onePairTmnt(hdcpCount, scratchCount));
        const [page] = getPages();
        expect(getPageRows(page)).toHaveLength(
          1 + hdcpCount * 3 + scratchCount * 2,
        );
        expect(within(page).getByTestId("qr-code")).toHaveAttribute(
          "data-size",
          String(size),
        );
      },
    );

    it("sets the size for each page on its own", () => {
      // 12 handicap players on lanes 29 & 30, 1 on lanes 31 & 32
      const data = onePairTmnt(13, 0);
      data.players[12].lane = 31;
      renderReport(data);
      const [page1, page2] = getPages();
      expect(within(page1).getByTestId("qr-code")).toHaveAttribute(
        "data-size",
        "49",
      );
      expect(within(page2).getByTestId("qr-code")).toHaveAttribute(
        "data-size",
        "72",
      );
    });
  });

  describe("players without entries", () => {
    it("leaves out a player with no division entries", () => {
      const data = withDivEntries(
        divEntries.filter((de) => de.player_id !== playerId1),
        true,
      );
      renderReport(data);
      expectPlayers(getPages()[0], MOCK_PAGE1.slice(1));
      expect(screen.queryByText("John Doe")).not.toBeInTheDocument();
    });

    it("ignores a division entry for a division that does not exist", () => {
      renderReport(
        withDivEntries([
          makeDivEntry(100, playerId1, "div_00000000000000000000000000000000"),
        ]),
      );
      expectPlayers(getPages()[0], MOCK_PAGE1);
    });
  });

  describe("mockTmntFullData", () => {
    it("has 9 Scratch and 9 HDCP division entries", () => {
      expect(scratchEntries).toHaveLength(9);
      expect(hdcpEntries).toHaveLength(9);
      expect(scratchEntries.some((de) => de.player_id === playerId10)).toBe(false);
      expect(hdcpEntries.some((de) => de.player_id === playerId9)).toBe(false);
    });

    it("lists every player once, in lane and position order", () => {
      renderReport();
      const [page1, page2] = getPages();
      expectPlayers(page1, MOCK_PAGE1);
      expectPlayers(page2, MOCK_PAGE2);
      expect(screen.getAllByText("+/-")).toHaveLength(1);
      expect(screen.getAllByText("Hdcp")).toHaveLength(9);
    });

    it("shows the average and handicap of player 10, who is in HDCP only", () => {
      const hdcp10 = calcHandicap(
        player10.average,
        hdcpDiv.hdcp_from,
        hdcpDiv.hdcp_per,
        hdcpDiv.int_hdcp,
      );
      renderReport();
      const rows = getPageRows(getPages()[1]);
      const i = playerRowIndex(rows, "Dana Williams");
      expect(screen.getAllByText("Dana Williams")).toHaveLength(1);
      expectCellTexts(rows[i + 1], [
        `Average: ${player10.average}`,
        "Hdcp",
        ...Array.from({ length: games }, () => hdcp10.toFixed(0)),
        (hdcp10 * games).toFixed(0),
      ]);
      expectCellTexts(rows[i + 2], ["", "Total", ...blanks(games + 1)]);
    });
  });
});
