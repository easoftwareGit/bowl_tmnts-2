// test/app/(private)/reports/[tmntId]/components/recapsPerTeamReport.test.tsx
// tests for src/app/(private)/reports/[tmntId]/components/RecapsPerTeamReport.tsx

import React from "react";
import type { CSSProperties, ReactNode } from "react";
import { render, screen, within, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { cloneDeep } from "lodash";
import RecapsPerTeamReport, {
  hdcpRecapLines,
  maxLineCount,
  scratchRecapLines,
} from "@/app/(private)/reports/[tmntId]/components/RecapsPerTeamReport";
import {
  mockTmntFullData,
  mockByePlayer,
  divId1,
  divId2,
  playerId1,
  playerId2,
  playerId9,
  playerId10,
} from "../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import type { divEntryType, playerType, tmntFullType } from "@/lib/types/types";
import { dateTo_MMddyyyy } from "@/lib/dateTools";
import { fullName } from "@/lib/getName";
import { calcHandicap } from "@/lib/db/helpers";

/*****************************
 * @react-pdf/renderer mock  *
 *****************************/
// Primitives become plain DOM elements and style arrays are flattened so
// toHaveStyle works. Views are given roles so tests can reach them without
// direct node access:
// - a View with flexDirection "row" -> role="row"
// - a View with a width (a grid cell) -> role="cell"
// - a View with wrap={false} (a whole recap) -> data-testid="pdf-recap"
// - any other View with no style (a block in a recap) -> data-testid="pdf-block"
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
          { "data-testid": "pdf-recap", "data-wrap": "false" },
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
const player2 = players.find((p) => p.id === playerId2)!;
const player9 = players.find((p) => p.id === playerId9)!;
const player10 = players.find((p) => p.id === playerId10)!;
const hdcpDiv = divs.find((d) => d.id === divId2)!;

// mockTmntFullData division entries:
// players 1-8 in Scratch and HDCP, player 9 in Scratch only,
// player 10 in HDCP only: 9 Scratch + 9 HDCP = 18 recaps
const scratchEntries = divEntries.filter((de) => de.div_id === divId1);
const hdcpEntries = divEntries.filter((de) => de.div_id === divId2);

// recaps in mockTmntFullData order: by lane and position, then division
// sort order (S = Scratch, H = HDCP)
const MOCK_RECAPS: [string, "S" | "H"][] = [
  ["John Doe", "S"], ["John Doe", "H"],       // 29 A
  ["Jane Doe", "S"], ["Jane Doe", "H"],       // 29 B
  ["Dave Johnson", "S"],                      // 29 C
  ["Joe Doe", "S"], ["Joe Doe", "H"],         // 30 A
  ["Jill Doe", "S"], ["Jill Doe", "H"],       // 30 B
  ["Tom Smith", "S"], ["Tom Smith", "H"],     // 31 A
  ["Tony Smith", "S"], ["Tony Smith", "H"],   // 31 B
  ["Dana Williams", "H"],                     // 31 C
  ["Tina Smith", "S"], ["Tina Smith", "H"],   // 32 A
  ["Terri Smith", "S"], ["Terri Smith", "H"], // 32 B
];

const tmntTitle = `Mock Tournament ${dateTo_MMddyyyy("2025-09-01")}`;

/** a division entry for a player in a division */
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

/** mock data with extra division entries */
const withDivEntries = (
  extra: divEntryType[],
  replace = false,
): tmntFullType => {
  const data = cloneDeep(mockTmntFullData);
  data.divEntries = replace ? extra : [...data.divEntries, ...extra];
  return data;
};

/** every player in the HDCP division only (10 recaps) */
const allHdcpTmnt = () =>
  withDivEntries(
    players.map((p, i) => makeDivEntry(100 + i, p.id, divId2)),
    true,
  );

/** only the mock's Scratch entries: players 1-9 (9 recaps) */
const scratchOnlyTmnt = () => withDivEntries(scratchEntries, true);

/**
 * player 1 in both divisions, players 2-9 in Scratch only (10 recaps).
 * Recap 0 is player 1 Scratch, recap 1 is player 1 HDCP.
 */
const mixedTmnt = () =>
  withDivEntries(
    [...scratchEntries, makeDivEntry(100, playerId1, divId2)],
    true,
  );

const nameText = (player: playerType) =>
  `Name: ${fullName(player.first_name, player.last_name)}`;

/***********
 * Helpers *
 ***********/

const renderReport = (data: tmntFullType = mockTmntFullData) =>
  render(<RecapsPerTeamReport tmntFullData={data} />);

const getPages = () => screen.getAllByTestId("pdf-page");

const getRecaps = () => screen.getAllByTestId("pdf-recap");

/** number of recaps on a page */
const recapCount = (page: HTMLElement) =>
  within(page).getAllByTestId("pdf-recap").length;

/**
 * The 3 blocks of the nth recap (0 based) in the document:
 * heading: title, name, (ave), lane, header row, score row
 * middle: scratch block (+/- row) or handicap block (Hdcp and Total rows)
 * blankCut: blank and cut line rows
 */
const getRecap = (n: number) => {
  const recap = getRecaps()[n];
  const [heading, middle, blankCut] = within(recap).getAllByTestId("pdf-block");
  return { recap, heading, middle, blankCut };
};

const getRows = (block: HTMLElement) => within(block).getAllByRole("row");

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

/*********
 * Tests *
 *********/

describe("RecapsPerTeamReport", () => {
  describe("no data", () => {
    it.each([
      ["tmntFullData is null", null],
      ["tmntFullData is undefined", undefined],
    ])("renders the No Data document when %s", (_, value) => {
      // render directly: renderReport's default parameter would turn
      // undefined into mockTmntFullData
      render(
        <RecapsPerTeamReport tmntFullData={value as unknown as tmntFullType} />,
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
        <RecapsPerTeamReport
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

  it("exports the paging line counts", () => {
    expect(maxLineCount).toBe(32);
    expect(scratchRecapLines).toBe(8);
    expect(hdcpRecapLines).toBe(10);
  });

  describe("no entries", () => {
    it("shows 'No entries yet' when there are no players", () => {
      const data = cloneDeep(mockTmntFullData);
      data.players = [];
      data.divEntries = [];
      renderReport(data);
      expect(screen.getByTestId("pdf-document")).toHaveAttribute(
        "data-title",
        "Recaps per Team",
      );
      expect(screen.getByText("No entries yet")).toBeInTheDocument();
      expect(getPages()).toHaveLength(1);
      expect(screen.queryAllByTestId("pdf-recap")).toHaveLength(0);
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
      render(<RecapsPerTeamReport tmntFullData={data} onRender={onRender} />);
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
        "Recaps per Team: no events found for this tournament.",
      );
    });

    it("throws when there are no divisions", () => {
      const data = cloneDeep(mockTmntFullData);
      data.divs = [];
      expect(() => renderReport(data)).toThrow(
        "Recaps per Team: no divisions found for this tournament.",
      );
    });

    it("throws when there are players but no division entries", () => {
      expect(() => renderReport(withDivEntries([], true))).toThrow(
        "Recaps per Team: no division entries found for this tournament.",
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
        "Recaps per Team: no starting lane for Jane Doe.",
      );
    });

    it("does not throw for a bye player without a lane", () => {
      const data = cloneDeep(mockTmntFullData);
      data.players.push(mockByePlayer);
      expect(() => renderReport(data)).not.toThrow();
      expect(getRecaps()).toHaveLength(MOCK_RECAPS.length);
    });
  });

  describe("document", () => {
    it("renders a document titled 'Recaps per Team'", () => {
      renderReport();
      expect(screen.getByTestId("pdf-document")).toHaveAttribute(
        "data-title",
        "Recaps per Team",
      );
    });

    it("passes onRender to the document", () => {
      const onRender = jest.fn();
      render(
        <RecapsPerTeamReport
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

  describe("recaps with mockTmntFullData", () => {
    it("the mock has 9 Scratch and 9 HDCP division entries", () => {
      expect(divEntries).toHaveLength(18);
      expect(scratchEntries).toHaveLength(9);
      expect(hdcpEntries).toHaveLength(9);
      expect(scratchEntries.some((de) => de.player_id === playerId10)).toBe(false);
      expect(hdcpEntries.some((de) => de.player_id === playerId9)).toBe(false);
    });

    it("makes one recap per division entry", () => {
      renderReport();
      expect(screen.getAllByText(/^Name: /)).toHaveLength(MOCK_RECAPS.length);
      expect(screen.getAllByText("+/-")).toHaveLength(9);
      expect(screen.getAllByText("Hdcp")).toHaveLength(9);
    });

    it("orders the recaps by lane and position, then division", () => {
      renderReport();
      const recaps = getRecaps();
      expect(recaps).toHaveLength(MOCK_RECAPS.length);
      MOCK_RECAPS.forEach(([name, div], i) => {
        const { heading, middle } = getRecap(i);
        expect(within(heading).getByText(`Name: ${name}`)).toBeInTheDocument();
        expect(
          within(middle).getByText(div === "S" ? "+/-" : "Hdcp"),
        ).toBeInTheDocument();
      });
    });

    it("makes only a Scratch recap for player 9 and only an HDCP recap for player 10", () => {
      renderReport();
      expect(screen.getAllByText(nameText(player9))).toHaveLength(1);
      expect(screen.getAllByText(nameText(player10))).toHaveLength(1);
      // Dave Johnson is recap 4 (Scratch), Dana Williams is recap 13 (HDCP)
      expect(within(getRecap(4).middle).getByText("+/-")).toBeInTheDocument();
      expect(within(getRecap(13).middle).getByText("Hdcp")).toBeInTheDocument();
    });

    it("shows the tournament name and date at the top of every recap", () => {
      renderReport();
      expect(screen.getAllByText(tmntTitle)).toHaveLength(MOCK_RECAPS.length);
      expect(within(getRecap(0).heading).getByText(tmntTitle)).toHaveStyle({
        fontSize: "16px",
      });
    });

    it("shows the player's name and starting lane", () => {
      renderReport();
      const { heading } = getRecap(0);
      expect(within(heading).getByText(nameText(player1))).toBeInTheDocument();
      expect(
        within(heading).getByText(
          `Starting Lane: ${player1.lane} - ${player1.position}`,
        ),
      ).toBeInTheDocument();
    });

    it("does not show the average for a scratch division", () => {
      renderReport(scratchOnlyTmnt());
      expect(screen.queryByText(/^Ave: /)).not.toBeInTheDocument();
    });

    it("shows the average only on the HDCP recaps", () => {
      renderReport();
      expect(screen.getAllByText(/^Ave: /)).toHaveLength(9);
      expect(within(getRecap(0).heading).queryByText(/^Ave: /)).not.toBeInTheDocument();
      expect(
        within(getRecap(1).heading).getByText(`Ave: ${player1.average}`),
      ).toBeInTheDocument();
    });
  });

  describe("header row", () => {
    it("has a blank title column, one column per game and Total", () => {
      renderReport();
      const [headerRow] = getRows(getRecap(0).heading);
      expectCellTexts(headerRow, [
        "",
        ...Array.from({ length: games }, (_, i) => `Gm ${i + 1}`),
        "Total",
      ]);
    });

    it("uses column widths 45, 50 per game and 55", () => {
      renderReport();
      const cells = getCells(getRows(getRecap(0).heading)[0]);
      expect(cells[0]).toHaveStyle({ width: "45px" });
      expect(cells[1]).toHaveStyle({ width: "50px" });
      expect(cells[games]).toHaveStyle({ width: "50px" });
      expect(cells[games + 1]).toHaveStyle({ width: "55px" });
    });

    it("draws thick top, bottom and outer borders", () => {
      renderReport();
      const cells = getCells(getRows(getRecap(0).heading)[0]);
      expect(cells[0]).toHaveStyle({
        borderTopWidth: "2px",
        borderBottomWidth: "2px",
        borderLeftWidth: "2px",
      });
      expect(cells[1]).toHaveStyle({ borderLeftWidth: "1px" });
      expect(cells[games + 1]).toHaveStyle({ borderRightWidth: "2px" });
    });

    it("centers the game and Total labels", () => {
      renderReport();
      const header = getRecap(0).heading;
      expect(within(header).getByText("Gm 1")).toHaveStyle({ textAlign: "center" });
      expect(within(header).getByText("Total")).toHaveStyle({ textAlign: "center" });
    });

    it("uses the number of games in the first event", () => {
      const data = cloneDeep(mockTmntFullData);
      data.events[0].games = 3;
      renderReport(data);
      expectCellTexts(getRows(getRecap(0).heading)[0], [
        "",
        "Gm 1",
        "Gm 2",
        "Gm 3",
        "Total",
      ]);
    });
  });

  describe("score row", () => {
    it("has a right aligned 'Score' label and blank cells to write in", () => {
      renderReport();
      const scoreRow = getRows(getRecap(0).heading)[1];
      expectCellTexts(scoreRow, ["Score", ...blanks(games + 1)]);
      expect(within(scoreRow).getByText("Score")).toHaveStyle({
        textAlign: "right",
      });
    });

    it("uses 22pt tall cells with thick outer borders", () => {
      renderReport();
      const cells = getCells(getRows(getRecap(0).heading)[1]);
      cells.forEach((cell) => {
        expect(cell).toHaveStyle({ height: "22px" });
      });
      expect(cells[0]).toHaveStyle({ borderLeftWidth: "2px" });
      expect(cells[games + 1]).toHaveStyle({ borderRightWidth: "2px" });
    });
  });

  describe("scratch division block", () => {
    it("has one +/- row with blank cells", () => {
      renderReport();
      const rows = getRows(getRecap(0).middle);
      expect(rows).toHaveLength(1);
      expectCellTexts(rows[0], ["+/-", ...blanks(games + 1)]);
    });

    it("closes the grid with a thick bottom border", () => {
      renderReport();
      const cells = getCells(getRows(getRecap(0).middle)[0]);
      cells.forEach((cell) => {
        expect(cell).toHaveStyle({ borderBottomWidth: "2px" });
      });
      expect(cells[0]).toHaveStyle({ borderLeftWidth: "2px" });
      expect(cells[games + 1]).toHaveStyle({ borderRightWidth: "2px" });
    });

    it("does not show a handicap row", () => {
      renderReport(scratchOnlyTmnt());
      expect(screen.queryByText("Hdcp")).not.toBeInTheDocument();
    });
  });

  describe("handicap division block", () => {
    const hdcp1 = calcHandicap(
      player1.average,
      hdcpDiv.hdcp_from,
      hdcpDiv.hdcp_per,
      hdcpDiv.int_hdcp,
    );

    it("shows the average for a handicap division", () => {
      renderReport(mixedTmnt());
      // recap 0 = player 1 Scratch, recap 1 = player 1 HDCP
      expect(
        within(getRecap(1).heading).getByText(`Ave: ${player1.average}`),
      ).toBeInTheDocument();
      expect(
        within(getRecap(0).heading).queryByText(/^Ave: /),
      ).not.toBeInTheDocument();
    });

    it("has an Hdcp row with the handicap per game and in total", () => {
      renderReport(mixedTmnt());
      const [hdcpRow] = getRows(getRecap(1).middle);
      expectCellTexts(hdcpRow, [
        "Hdcp",
        ...Array.from({ length: games }, () => hdcp1.toFixed(0)),
        (hdcp1 * games).toFixed(0),
      ]);
    });

    it("has a Total row with blank cells and a thick bottom border", () => {
      renderReport(mixedTmnt());
      const rows = getRows(getRecap(1).middle);
      expect(rows).toHaveLength(2);
      expectCellTexts(rows[1], ["Total", ...blanks(games + 1)]);
      getCells(rows[1]).forEach((cell) => {
        expect(cell).toHaveStyle({ borderBottomWidth: "2px" });
      });
    });

    it("right aligns the handicap values", () => {
      renderReport(mixedTmnt());
      const cells = getCells(getRows(getRecap(1).middle)[0]);
      expect(within(cells[1]).getByText(hdcp1.toFixed(0))).toHaveStyle({
        textAlign: "right",
      });
    });

    it("shows the handicap with 1 decimal when the division does not use whole numbers", () => {
      const data = mixedTmnt();
      const div = data.divs.find((d) => d.id === divId2)!;
      div.int_hdcp = false;
      const hdcp = calcHandicap(player1.average, div.hdcp_from, div.hdcp_per, false);
      renderReport(data);
      const [hdcpRow] = getRows(getRecap(1).middle);
      const cells = getCells(hdcpRow);
      expect(cells[1]).toHaveTextContent(hdcp.toFixed(1));
      expect(cells[games + 1]).toHaveTextContent((hdcp * games).toFixed(1));
    });

    it("treats a division with a negative hdcp_per as scratch", () => {
      const data = mixedTmnt();
      data.divs.find((d) => d.id === divId2)!.hdcp_per = -0.5;
      renderReport(data);
      expect(within(getRecap(1).middle).getByText("+/-")).toBeInTheDocument();
      expect(screen.queryByText("Hdcp")).not.toBeInTheDocument();
      expect(screen.queryByText(/^Ave: /)).not.toBeInTheDocument();
    });

    it("does not show a +/- row", () => {
      renderReport(allHdcpTmnt());
      expect(screen.queryByText("+/-")).not.toBeInTheDocument();
    });

    it("shows player 10's handicap from the mock data", () => {
      const hdcp10 = calcHandicap(
        player10.average,
        hdcpDiv.hdcp_from,
        hdcpDiv.hdcp_per,
        hdcpDiv.int_hdcp,
      );
      renderReport();
      // Dana Williams, recap 13
      const { heading, middle } = getRecap(13);
      expect(within(heading).getByText(nameText(player10))).toBeInTheDocument();
      expect(
        within(heading).getByText(`Ave: ${player10.average}`),
      ).toBeInTheDocument();
      expectCellTexts(getRows(middle)[0], [
        "Hdcp",
        ...Array.from({ length: games }, () => hdcp10.toFixed(0)),
        (hdcp10 * games).toFixed(0),
      ]);
    });
  });

  describe("blank and cut lines", () => {
    it("ends every recap with a blank row and a cut line row", () => {
      renderReport();
      const rows = getRows(getRecap(0).blankCut);
      expect(rows).toHaveLength(2);
      expectCellTexts(rows[0], blanks(games + 2));
      expectCellTexts(rows[1], blanks(games + 2));
    });

    it("draws no borders on the blank row", () => {
      renderReport();
      const [blankRow] = getRows(getRecap(0).blankCut);
      getCells(blankRow).forEach((cell) => {
        expect(cell).not.toHaveStyle({ borderTopWidth: "1px" });
        expect(cell).not.toHaveStyle({ borderLeftWidth: "1px" });
      });
    });

    it("draws a line across the top of the cut row", () => {
      renderReport();
      const [, cutRow] = getRows(getRecap(0).blankCut);
      getCells(cutRow).forEach((cell) => {
        expect(cell).toHaveStyle({ borderTopWidth: "1px" });
        expect(cell).not.toHaveStyle({ borderLeftWidth: "1px" });
      });
    });
  });

  describe("players and divisions", () => {
    it("makes a recap for each division a player entered, in division order", () => {
      renderReport(mixedTmnt());
      const names = screen.getAllByText(/^Name: /);
      expect(names).toHaveLength(10);
      expect(names[0]).toHaveTextContent(nameText(player1));
      expect(names[1]).toHaveTextContent(nameText(player1));
      expect(names[2]).toHaveTextContent(nameText(player2));
      // Scratch (sort 1) before HDCP (sort 2)
      expect(within(getRecap(0).middle).getByText("+/-")).toBeInTheDocument();
      expect(within(getRecap(1).middle).getByText("Hdcp")).toBeInTheDocument();
    });

    it("orders a player's recaps by division sort order, not array order", () => {
      const data = mixedTmnt();
      data.divs.find((d) => d.id === divId1)!.sort_order = 2;
      data.divs.find((d) => d.id === divId2)!.sort_order = 1;
      renderReport(data);
      expect(within(getRecap(0).middle).getByText("Hdcp")).toBeInTheDocument();
      expect(within(getRecap(1).middle).getByText("+/-")).toBeInTheDocument();
    });

    it("skips players with no division entries", () => {
      const data = withDivEntries(
        divEntries.filter((de) => de.player_id !== playerId1),
        true,
      );
      renderReport(data);
      // player 1 had a Scratch and an HDCP recap
      expect(screen.getAllByText(/^Name: /)).toHaveLength(MOCK_RECAPS.length - 2);
      expect(screen.queryByText(nameText(player1))).not.toBeInTheDocument();
    });

    it("skips a division entry for a division that does not exist", () => {
      const data = withDivEntries([
        makeDivEntry(100, playerId1, "div_00000000000000000000000000000000"),
      ]);
      renderReport(data);
      expect(screen.getAllByText(/^Name: /)).toHaveLength(MOCK_RECAPS.length);
    });
  });

  // maxLineCount is 32: a scratch recap uses 8 lines, a handicap recap 10
  describe("paging", () => {
    it("fits 4 scratch recaps on a page", () => {
      // 9 scratch recaps: 4 + 4 + 1
      renderReport(scratchOnlyTmnt());
      const pages = getPages();
      expect(pages.map(recapCount)).toEqual([4, 4, 1]);
    });

    it("fits 3 handicap recaps on a page", () => {
      // 10 handicap recaps: 3 + 3 + 3 + 1
      renderReport(allHdcpTmnt());
      const pages = getPages();
      expect(pages.map(recapCount)).toEqual([3, 3, 3, 1]);
    });

    it("starts a new page when the next recap does not fit", () => {
      // 8 + 10 + 8 = 26 lines, the next scratch recap would make 34
      renderReport(mixedTmnt());
      const pages = getPages();
      expect(pages.map(recapCount)).toEqual([3, 4, 3]);
    });

    it("pages the mock data 3 recaps a page", () => {
      // each page holds 3 recaps (26 or 28 lines); a 4th never fits, since
      // the smallest would make 34. 18 recaps make 6 pages of 3
      renderReport();
      const pages = getPages();
      expect(pages.map(recapCount)).toEqual([3, 3, 3, 3, 3, 3]);
    });

    it("wraps each recap in one View with wrap={false} so it is never split", () => {
      renderReport(mixedTmnt());
      const recaps = getRecaps();
      expect(recaps).toHaveLength(10);
      recaps.forEach((recap) => {
        expect(recap).toHaveAttribute("data-wrap", "false");
        expect(within(recap).getAllByTestId("pdf-block")).toHaveLength(3);
        expect(within(recap).getAllByText(/^Name: /)).toHaveLength(1);
      });
    });
  });
});
