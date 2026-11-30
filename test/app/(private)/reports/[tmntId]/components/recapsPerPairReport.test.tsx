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
} from "../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import type { divEntryType, tmntFullType } from "@/lib/types/types";
import { dateTo_MMddyyyy } from "@/lib/dateTools";
import { calcHandicap } from "@/lib/db/helpers";
import { clipText } from "@/lib/reportTools";
import { fullName } from "@/lib/getName";

/*****************************
 * @react-pdf/renderer mock  *
 *****************************/
// Primitives become plain DOM elements and style arrays are flattened so
// toHaveStyle works. Views are given roles so tests can reach them without
// direct node access:
// - a View with flexDirection "row" -> role="row"
// - a View with a width (a grid cell) -> role="cell"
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
    View: ({ children, style }: MockProps) => {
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
    Text: ({ children, style }: MockProps) =>
      mockReact.createElement("span", { style: flatten(style) }, children),
    StyleSheet: {
      create: <T,>(styles: T): T => styles,
    },
  };
});

/*************
 * Test data *
 *************/

const { players, divs, divEntries } = mockTmntFullData;
const games = mockTmntFullData.events[0].games; // 6

const player1 = players.find((p) => p.id === playerId1)!;
const hdcpDiv = divs.find((d) => d.id === divId2)!;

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

/** player 1 in both divisions, everyone else in Scratch only */
const mixedTmnt = () => withDivEntries([makeDivEntry(100, playerId1, divId2)]);

/** every player in the HDCP division only */
const allHdcpTmnt = () =>
  withDivEntries(
    players.map((p, i) => makeDivEntry(100 + i, p.id, divId2)),
    true,
  );

/***********
 * Helpers *
 ***********/

const renderReport = (data: tmntFullType = mockTmntFullData) =>
  render(<RecapsPerPairReport tmntFullData={data} />);

const getPages = () => screen.getAllByTestId("pdf-page");

/** rows in a page: [0] = header row, then the players' rows */
const getPageRows = (page: HTMLElement) => within(page).getAllByRole("row");

const getCells = (row: HTMLElement) => within(row).getAllByRole("cell");

/** checks the text of each cell in a row */
const expectCellTexts = (row: HTMLElement, texts: string[]) => {
  const cells = getCells(row);
  expect(cells).toHaveLength(texts.length);
  texts.forEach((text, i) => {
    if (text === "") {
      expect(cells[i]).toHaveTextContent(/^$/);
    } else {
      expect(cells[i]).toHaveTextContent(text);
    }
  });
};

const blanks = (count: number) => Array.from({ length: count }, () => "");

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
      expect(getPlayerRows(pages[0])).toHaveLength(4);
      expect(getPlayerRows(pages[1])).toHaveLength(4);
      expect(screen.queryByText(/^Bye/)).not.toBeInTheDocument();
    });

    it("still closes the last pair's grid when a bye player is in the data", () => {
      const data = cloneDeep(mockTmntFullData);
      data.players.push(mockByePlayer);
      renderReport(data);
      const rows = getPageRows(getPages()[1]);
      getCells(rows[8]).forEach((cell) => {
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
      renderReport();
      const [page1, page2] = getPages();

      const page1Rows = getPlayerRows(page1);
      expect(page1Rows).toHaveLength(4);
      expect(page1Rows[0]).toHaveTextContent("John Doe"); // 29 A
      expect(page1Rows[1]).toHaveTextContent("Jane Doe"); // 29 B
      expect(page1Rows[2]).toHaveTextContent("Joe Doe"); // 30 A
      expect(page1Rows[3]).toHaveTextContent("Jill Doe"); // 30 B

      const page2Rows = getPlayerRows(page2);
      expect(page2Rows).toHaveLength(4);
      expect(page2Rows[0]).toHaveTextContent("Tom Smith"); // 31 A
      expect(page2Rows[1]).toHaveTextContent("Tony Smith"); // 31 B
      expect(page2Rows[2]).toHaveTextContent("Tina Smith"); // 32 A
      expect(page2Rows[3]).toHaveTextContent("Terri Smith"); // 32 B
    });

    it("pairs an even lane with the odd lane before it", () => {
      const data = cloneDeep(mockTmntFullData);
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
      renderReport();
      const rows = getPageRows(getPages()[0]);
      // [0] header, [1] John, [2] John +/-, [3] Jane, [4] Jane +/- ...
      expect(rows).toHaveLength(1 + 4 * 2);
      expectCellTexts(rows[2], ["", "+/-", ...blanks(games + 1)]);
      expectCellTexts(rows[8], ["", "+/-", ...blanks(games + 1)]);
    });

    it("does not show handicap rows", () => {
      renderReport();
      expect(screen.queryByText("Hdcp")).not.toBeInTheDocument();
      expect(screen.queryByText(/^Average: /)).not.toBeInTheDocument();
    });

    it("draws a thick bottom border only under the last +/- row of the pair", () => {
      renderReport();
      getPages().forEach((page) => {
        const rows = getPageRows(page);
        // +/- rows are rows 2, 4, 6 and 8; row 8 is the last player
        [2, 4, 6].forEach((i) => {
          getCells(rows[i]).forEach((cell) => {
            expect(cell).not.toHaveStyle({ borderBottomWidth: "2px" });
          });
        });
        getCells(rows[8]).forEach((cell) => {
          expect(cell).toHaveStyle({ borderBottomWidth: "2px" });
        });
      });
    });

    it("keeps the thick left and right outer borders on the +/- row", () => {
      renderReport();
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
    // [0] header, [1] John (Scratch), [2] +/-, [3] John (HDCP), [4] Hdcp,
    // [5] total, [6] Jane, [7] +/- ...

    it("gives a player in two divisions a row set for each, in division order", () => {
      renderReport(mixedTmnt());
      const rows = getPageRows(getPages()[0]);
      expect(getPlayerRows(getPages()[0])).toHaveLength(5);
      expectCellTexts(rows[1], ["John Doe", "Score", ...blanks(games + 1)]);
      expect(rows[2]).toHaveTextContent("+/-");
      expectCellTexts(rows[3], ["John Doe", "Score", ...blanks(games + 1)]);
      expect(rows[4]).toHaveTextContent("Hdcp");
    });

    it("shows the average and the handicap per game and in total", () => {
      renderReport(mixedTmnt());
      const hdcpRow = getPageRows(getPages()[0])[4];
      expectCellTexts(hdcpRow, [
        `Average: ${player1.average}`,
        "Hdcp",
        ...Array.from({ length: games }, () => hdcp1.toFixed(0)),
        (hdcp1 * games).toFixed(0),
      ]);
    });

    it("right aligns the handicap values", () => {
      renderReport(mixedTmnt());
      const cells = getCells(getPageRows(getPages()[0])[4]);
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
      const cells = getCells(getPageRows(getPages()[0])[4]);
      expect(cells[2]).toHaveTextContent(hdcp.toFixed(1));
      expect(cells[games + 2]).toHaveTextContent((hdcp * games).toFixed(1));
    });

    it("follows the handicap row with a Total row", () => {
      renderReport(mixedTmnt());
      const totalsRow = getPageRows(getPages()[0])[5];
      expectCellTexts(totalsRow, ["", "Total", ...blanks(games + 1)]);
    });

    it("groups the handicap and total rows in one block", () => {
      renderReport(mixedTmnt());
      // block 0 = John's scratch block, block 1 = John's handicap block
      const hdcpBlock = screen.getAllByTestId("pdf-block")[1];
      expect(within(hdcpBlock).getAllByRole("row")).toHaveLength(2);
      expect(within(hdcpBlock).getByText("Hdcp")).toBeInTheDocument();
      expect(within(hdcpBlock).getByText("Total")).toBeInTheDocument();
    });

    it("draws a thick bottom border under the last total row of the pair", () => {
      renderReport(allHdcpTmnt());
      const rows = getPageRows(getPages()[0]);
      // [0] header, then 3 rows per player: player, Hdcp, total
      expect(rows).toHaveLength(1 + 4 * 3);
      getCells(rows[12]).forEach((cell) => {
        expect(cell).toHaveStyle({ borderBottomWidth: "2px" });
      });
      getCells(rows[3]).forEach((cell) => {
        expect(cell).not.toHaveStyle({ borderBottomWidth: "2px" });
      });
    });

    it("does not show a +/- row for a handicap only player", () => {
      renderReport(allHdcpTmnt());
      expect(screen.queryByText("+/-")).not.toBeInTheDocument();
    });

    it("orders a player's divisions by sort order, not array order", () => {
      const data = mixedTmnt();
      data.divs.find((d) => d.id === divId1)!.sort_order = 2;
      data.divs.find((d) => d.id === divId2)!.sort_order = 1;
      renderReport(data);
      const rows = getPageRows(getPages()[0]);
      expect(rows[2]).toHaveTextContent("Hdcp");
      expect(rows[5]).toHaveTextContent("+/-");
    });
  });

  describe("thick bottom line under the last row set of the pair", () => {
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
      const data = cloneDeep(mockTmntFullData);
      data.players = data.players.filter((p) => p.lane !== 30);
      renderReport(data);
      const rows = getPageRows(getPages()[0]);
      // [0] header, [1] John, [2] +/-, [3] Jane, [4] +/-
      expect(rows).toHaveLength(5);
      expectNotThick(rows[2]);
      expectThick(rows[4]);
    });

    it("closes the grid only after the last division when the last player is in two divisions", () => {
      // Jill (30 B) is in Scratch and HDCP
      renderReport(withDivEntries([makeDivEntry(100, playerId4, divId2)]));
      const rows = getPageRows(getPages()[0]);
      // [7] Jill (Scratch), [8] +/-, [9] Jill (HDCP), [10] Hdcp, [11] Total
      expect(rows).toHaveLength(12);
      expect(rows[8]).toHaveTextContent("+/-");
      expectNotThick(rows[8]);
      expect(rows[11]).toHaveTextContent("Total");
      expectThick(rows[11]);
    });

    it("closes the grid on the previous player when the last player has no entries", () => {
      renderReport(
        withDivEntries(
          divEntries.filter((de) => de.player_id !== playerId4),
          true,
        ),
      );
      const rows = getPageRows(getPages()[0]);
      // [1..6] John, Jane and Joe; Jill has no rows
      expect(rows).toHaveLength(7);
      expectThick(rows[6]);
      expectNotThick(rows[4]);
    });
  });

  describe("players without entries", () => {
    it("leaves out a player with no division entries", () => {
      const data = withDivEntries(
        divEntries.filter((de) => de.player_id !== playerId1),
        true,
      );
      renderReport(data);
      const playerRows = getPlayerRows(getPages()[0]);
      expect(playerRows).toHaveLength(3);
      expect(screen.queryByText("John Doe")).not.toBeInTheDocument();
    });

    it("ignores a division entry for a division that does not exist", () => {
      renderReport(
        withDivEntries([
          makeDivEntry(100, playerId1, "div_00000000000000000000000000000000"),
        ]),
      );
      expect(getPlayerRows(getPages()[0])).toHaveLength(4);
    });
  });
});