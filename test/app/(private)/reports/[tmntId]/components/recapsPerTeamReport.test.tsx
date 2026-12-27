// test/app/(private)/reports/[tmntId]/components/recapsPerTeamReport.test.tsx
// tests for src/app/(private)/reports/[tmntId]/components/RecapsPerTeamReport.tsx

import React from "react";
import type { CSSProperties, ReactNode } from "react";
import { render, screen, within, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { cloneDeep } from "lodash";
import RecapsPerTeamReport, {
  recapsPerPage,
} from "@/app/(private)/reports/[tmntId]/components/RecapsPerTeamReport";
import {
  mockTmntFullData,
  mockByePlayer,
  divId1,
  divId2,
  playerId1,
  playerId2,
} from "../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import type {
  divEntryType,
  divType,
  playerType,
  tmntFullType,
} from "@/lib/types/types";
import { dateTo_MMddyyyy } from "@/lib/dateTools";
import { fullName } from "@/lib/getName";
import { calcHandicap } from "@/lib/db/helpers";
import { getStandingsUrl } from "@/app/(private)/reports/getStandingsUrl";

/*****************************
 * @react-pdf/renderer mock  *
 *****************************/
// Primitives become plain DOM elements and style arrays are flattened so
// toHaveStyle works. Views are given roles so tests can reach them without
// direct node access:
// - a View with wrap={false} (a whole recap) -> data-testid="pdf-recap"
// - a View with position "absolute" -> data-testid="pdf-cut-line"
// - a View with a borderWidth (the grid) -> role="table"
// - a View with flexDirection "row" -> role="row"
// - a View with a width (a grid cell) -> role="cell"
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
      const flat = flatten(style);
      const attributes =
        wrap === false
          ? { "data-testid": "pdf-recap" }
          : flat.position === "absolute"
            ? { "data-testid": "pdf-cut-line" }
            : flat.borderWidth !== undefined
              ? { role: "table" }
              : flat.flexDirection === "row"
                ? { role: "row" }
                : flat.width !== undefined
                  ? { role: "cell" }
                  : {};
      return mockReact.createElement(
        "div",
        { ...attributes, style: flat },
        children,
      );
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
const player2 = players.find((p) => p.id === playerId2)!;
const scratchDiv = divs.find((d) => d.id === divId1)!;
const hdcpDiv = divs.find((d) => d.id === divId2)!;

const divId3 = "div_00000000000000000000000000000003";

// mockTmntFullData division entries:
// players 1-8 in Scratch and HDCP, player 9 in Scratch only,
// player 10 in HDCP only. One recap per player = 10 recaps.
// In lane and position order (S = scratch recap, H = handicap recap)
const MOCK_RECAPS: [string, "S" | "H"][] = [
  ["John Doe", "H"],      // 29 A
  ["Jane Doe", "H"],      // 29 B
  ["Dave Johnson", "S"],  // 29 C
  ["Joe Doe", "H"],       // 30 A
  ["Jill Doe", "H"],      // 30 B
  ["Tom Smith", "H"],     // 31 A
  ["Tony Smith", "H"],    // 31 B
  ["Dana Williams", "H"], // 31 C
  ["Tina Smith", "H"],    // 32 A
  ["Terri Smith", "H"],   // 32 B
];

const standingsUrl = getStandingsUrl(mockTmntFullData.tmnt.id);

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

/** mock data with only these players, entered in these divisions */
const tmntWith = (
  entries: { player: playerType; divIds: string[] }[],
  tmntDivs: divType[] = divs,
): tmntFullType => {
  const data = cloneDeep(mockTmntFullData);
  data.divs = cloneDeep(tmntDivs);
  data.players = cloneDeep(entries.map(({ player }) => player));
  data.divEntries = entries.flatMap(({ player, divIds }, i) =>
    divIds.map((divId, j) => makeDivEntry(i * 10 + j + 1, player.id, divId)),
  );
  return data;
};

/** player 1 with a scratch recap, player 2 with a handicap recap */
const scratchAndHdcpTmnt = (numGames = games) => {
  const data = tmntWith([
    { player: player1, divIds: [divId1] },
    { player: player2, divIds: [divId2] },
  ]);
  data.events[0].games = numGames;
  return data;
};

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

const getGrid = (recap: HTMLElement) => within(recap).getByRole("table");

/** the header, one row per game and the totals row */
const getRows = (recap: HTMLElement) =>
  within(getGrid(recap)).getAllByRole("row");

const getCells = (row: HTMLElement) => within(row).getAllByRole("cell");

/** checks the exact text of each cell in a row */
const expectCellTexts = (row: HTMLElement, texts: string[]) => {
  const cells = getCells(row);
  expect(cells).toHaveLength(texts.length);
  texts.forEach((text, i) => {
    if (text === "") {
      expect(cells[i]).toHaveTextContent(/^$/);
    } else {
      // getByText matches the whole text, so "Game 1" does not match "Game 10"
      expect(within(cells[i]).getByText(text)).toBeInTheDocument();
    }
  });
};

/**
 * Thickness of the line on one side of a cell. Read from the style attribute,
 * because toHaveStyle does not match a border width of 0.
 */
const getLineWidth = (cell: HTMLElement, side: "top" | "left"): number => {
  const css = cell.getAttribute("style") ?? "";
  const match = css.match(new RegExp(`border-${side}-width: (\\d+)`));
  return match ? Number(match[1]) : 0;
};

const SCRATCH_HEADER = ["", "Score", "+/-", "Total +/-"];
const HDCP_HEADER = ["", "Score", "Hdcp", "Score + Hdcp", "Total"];

/** checks if a recap has the scratch or the handicap layout */
const expectLayout = (recap: HTMLElement, layout: "S" | "H") => {
  const [headerRow] = getRows(recap);
  expectCellTexts(headerRow, layout === "S" ? SCRATCH_HEADER : HDCP_HEADER);
};

/*********
 * Tests *
 *********/

describe("RecapsPerTeamReport", () => {
  it("exports the number of recaps on a page", () => {
    expect(recapsPerPage).toBe(4);
  });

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
      expect(getPages()[0]).toHaveAttribute("data-size", "LETTER");
      expect(getPages()[0]).toHaveStyle({ padding: "36px" });
      expect(screen.queryByTestId("qr-code")).not.toBeInTheDocument();
      expect(screen.queryByTestId("pdf-cut-line")).not.toBeInTheDocument();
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
      expect(getPages()[0]).toHaveAttribute("data-size", "LETTER");
      expect(getPages()[0]).toHaveStyle({ padding: "36px" });
      expect(screen.queryByTestId("pdf-recap")).not.toBeInTheDocument();
      expect(screen.queryByTestId("qr-code")).not.toBeInTheDocument();
      expect(screen.queryByTestId("pdf-cut-line")).not.toBeInTheDocument();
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
      const data = cloneDeep(mockTmntFullData);
      data.divEntries = [];
      expect(() => renderReport(data)).toThrow(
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
  });

  describe("one recap per player", () => {
    it("makes one recap for each player in the mock data, by lane and position", () => {
      renderReport();
      const recaps = getRecaps();
      expect(recaps).toHaveLength(MOCK_RECAPS.length);
      MOCK_RECAPS.forEach(([name, layout], i) => {
        expect(within(recaps[i]).getByText(`Name: ${name}`)).toBeInTheDocument();
        expectLayout(recaps[i], layout);
      });
    });

    it.each<[string, string[], "S" | "H"]>([
      ["scratch for a scratch division", [divId1], "S"],
      ["handicap for a handicap division", [divId2], "H"],
      ["handicap for scratch and handicap", [divId1, divId2], "H"],
      ["handicap for handicap and scratch", [divId2, divId1], "H"],
    ])("uses %s", (_, divIds, layout) => {
      renderReport(tmntWith([{ player: player1, divIds }]));
      expect(getRecaps()).toHaveLength(1);
      expectLayout(getRecaps()[0], layout);
    });

    it("uses handicap when the handicap division is sorted first", () => {
      renderReport(
        tmntWith(
          [{ player: player1, divIds: [divId1, divId2] }],
          [
            { ...scratchDiv, sort_order: 2 },
            { ...hdcpDiv, sort_order: 1 },
          ],
        ),
      );
      expect(getRecaps()).toHaveLength(1);
      expectLayout(getRecaps()[0], "H");
    });

    it("makes one scratch recap for two scratch divisions", () => {
      renderReport(
        tmntWith(
          [{ player: player1, divIds: [divId1, divId3] }],
          [scratchDiv, hdcpDiv, { ...scratchDiv, id: divId3, sort_order: 3 }],
        ),
      );
      expect(getRecaps()).toHaveLength(1);
      expectLayout(getRecaps()[0], "S");
    });

    it("makes one handicap recap for two handicap divisions", () => {
      // like under age 50 and age 50+, both with the same handicap
      renderReport(
        tmntWith(
          [{ player: player1, divIds: [divId2, divId3] }],
          [scratchDiv, hdcpDiv, { ...hdcpDiv, id: divId3, sort_order: 3 }],
        ),
      );
      expect(getRecaps()).toHaveLength(1);
      expectLayout(getRecaps()[0], "H");
    });

    it("uses the first handicap division in sort order when the handicaps differ", () => {
      const firstDiv: divType = {
        ...hdcpDiv,
        id: divId3,
        hdcp_per: hdcpDiv.hdcp_per / 2,
        sort_order: 1,
      };
      // the first division is last in the array and in the entries
      renderReport(
        tmntWith(
          [{ player: player1, divIds: [divId2, divId3] }],
          [{ ...hdcpDiv, sort_order: 2 }, firstDiv],
        ),
      );
      const hdcp = calcHandicap(
        player1.average,
        firstDiv.hdcp_from,
        firstDiv.hdcp_per,
        firstDiv.int_hdcp,
      );
      const gameCells = getCells(getRows(getRecaps()[0])[1]);
      expect(within(gameCells[2]).getByText(hdcp.toFixed(0))).toBeInTheDocument();
    });

    it("treats a division with a negative hdcp_per as scratch", () => {
      renderReport(
        tmntWith(
          [{ player: player1, divIds: [divId2] }],
          [scratchDiv, { ...hdcpDiv, hdcp_per: -0.5 }],
        ),
      );
      expectLayout(getRecaps()[0], "S");
    });

    it("skips a player with no division entries", () => {
      renderReport(
        tmntWith([
          { player: player1, divIds: [] },
          { player: player2, divIds: [divId1] },
        ]),
      );
      expect(getRecaps()).toHaveLength(1);
      expect(screen.getByText(nameText(player2))).toBeInTheDocument();
      expect(screen.queryByText(nameText(player1))).not.toBeInTheDocument();
    });

    it("skips a division entry for a division that does not exist", () => {
      const unknownDivId = "div_00000000000000000000000000000000";
      renderReport(
        tmntWith([
          { player: player1, divIds: [unknownDivId] },
          { player: player2, divIds: [unknownDivId, divId1] },
        ]),
      );
      expect(getRecaps()).toHaveLength(1);
      expect(within(getRecaps()[0]).getByText(nameText(player2))).toBeInTheDocument();
    });
  });

  describe("lines above the grid", () => {
    /** the text of the name, average and lane lines, in order */
    const getInfoLines = (recap: HTMLElement) =>
      within(recap).getAllByText(/^(Name|Average|Starting Lane): /);

    it("shows the tournament name and date on every recap", () => {
      renderReport();
      const dateText = dateTo_MMddyyyy("2025-09-01");
      getRecaps().forEach((recap) => {
        expect(within(recap).getByText("Mock Tournament")).toBeInTheDocument();
        expect(within(recap).getByText(dateText)).toBeInTheDocument();
      });
    });

    it("shows the name and starting lane on a scratch recap, no average", () => {
      renderReport(scratchAndHdcpTmnt());
      const lines = getInfoLines(getRecaps()[0]);
      expect(lines).toHaveLength(2);
      expect(lines[0]).toHaveTextContent(nameText(player1));
      expect(lines[1]).toHaveTextContent(
        `Starting Lane: ${player1.lane}-${player1.position}`,
      );
    });

    it("shows the name, average and starting lane on a handicap recap", () => {
      renderReport(scratchAndHdcpTmnt());
      const lines = getInfoLines(getRecaps()[1]);
      expect(lines).toHaveLength(3);
      expect(lines[0]).toHaveTextContent(nameText(player2));
      expect(lines[1]).toHaveTextContent(`Average: ${player2.average}`);
      expect(lines[2]).toHaveTextContent(
        `Starting Lane: ${player2.lane}-${player2.position}`,
      );
    });

    it("limits the width of long names, so the recap never gets taller", () => {
      renderReport(scratchAndHdcpTmnt());
      const [recap] = getRecaps();
      expect(within(recap).getByText("Mock Tournament")).toHaveStyle({
        maxWidth: "170px",
        textOverflow: "ellipsis",
      });
      expect(within(recap).getByText(nameText(player1))).toHaveStyle({
        maxWidth: "226px",
        textOverflow: "ellipsis",
      });
    });
  });

  describe("scratch grid", () => {
    it("has a header, one blank row per game and a blank totals row", () => {
      renderReport(scratchAndHdcpTmnt());
      const rows = getRows(getRecaps()[0]);
      expect(rows).toHaveLength(games + 2);
      expectCellTexts(rows[0], SCRATCH_HEADER);
      for (let game = 1; game <= games; game++) {
        expectCellTexts(rows[game], [`Game ${game}`, "", "", ""]);
      }
      expectCellTexts(rows[games + 1], ["", "", "", ""]);
    });

    it("uses column widths 62, 62, 48 and 58 in every row", () => {
      renderReport(scratchAndHdcpTmnt());
      getRows(getRecaps()[0]).forEach((row) => {
        const cells = getCells(row);
        [62, 62, 48, 58].forEach((width, i) => {
          expect(cells[i]).toHaveStyle({ width: `${width}px` });
        });
      });
    });
  });

  describe("handicap grid", () => {
    const hdcp2 = calcHandicap(
      player2.average,
      hdcpDiv.hdcp_from,
      hdcpDiv.hdcp_per,
      hdcpDiv.int_hdcp,
    );

    it("has the handicap for each game and in total, the rest is blank", () => {
      renderReport(scratchAndHdcpTmnt());
      const rows = getRows(getRecaps()[1]);
      expect(rows).toHaveLength(games + 2);
      expectCellTexts(rows[0], HDCP_HEADER);
      for (let game = 1; game <= games; game++) {
        expectCellTexts(rows[game], [
          `Game ${game}`, "", hdcp2.toFixed(0), "", "",
        ]);
      }
      expectCellTexts(rows[games + 1], [
        "", "", (hdcp2 * games).toFixed(0), "", "",
      ]);
    });

    it("shows 1 decimal when the division does not use whole numbers", () => {
      const data = scratchAndHdcpTmnt();
      const div = data.divs.find((d) => d.id === divId2)!;
      div.int_hdcp = false;
      const hdcp = calcHandicap(
        player2.average, div.hdcp_from, div.hdcp_per, false,
      );
      renderReport(data);
      const rows = getRows(getRecaps()[1]);
      expectCellTexts(rows[1], ["Game 1", "", hdcp.toFixed(1), "", ""]);
      expectCellTexts(rows[games + 1], [
        "", "", (hdcp * games).toFixed(1), "", "",
      ]);
    });

    it("uses column widths 52, 42, 42, 42 and 52 in every row", () => {
      renderReport(scratchAndHdcpTmnt());
      getRows(getRecaps()[1]).forEach((row) => {
        const cells = getCells(row);
        [52, 42, 42, 42, 52].forEach((width, i) => {
          expect(cells[i]).toHaveStyle({ width: `${width}px` });
        });
      });
    });

    it("centers the header, left aligns the games and right aligns the handicap", () => {
      renderReport(scratchAndHdcpTmnt());
      const [headerRow, game1Row] = getRows(getRecaps()[1]);
      expect(within(headerRow).getByText("Hdcp")).toHaveStyle({
        textAlign: "center",
      });
      expect(within(game1Row).getByText("Game 1")).toHaveStyle({
        textAlign: "left",
      });
      expect(within(game1Row).getByText(hdcp2.toFixed(0))).toHaveStyle({
        textAlign: "right",
      });
    });
  });

  it("uses the number of games in the first event", () => {
    renderReport(scratchAndHdcpTmnt(3));
    getRecaps().forEach((recap) => {
      expect(getRows(recap)).toHaveLength(3 + 2);
      expect(within(recap).getByText("Game 3")).toBeInTheDocument();
      expect(within(recap).queryByText("Game 4")).not.toBeInTheDocument();
    });
  });

  describe.each([
    ["scratch", 0],
    ["handicap", 1],
  ])("%s grid lines", (_, recapIndex) => {
    it("draws a thick line around the grid", () => {
      renderReport(scratchAndHdcpTmnt());
      expect(getGrid(getRecaps()[recapIndex])).toHaveStyle({
        borderWidth: "2px",
        borderColor: "#000000",
      });
    });

    it("draws thick lines above game 1 and the totals, thin lines between games", () => {
      renderReport(scratchAndHdcpTmnt());
      getRows(getRecaps()[recapIndex]).forEach((row, i) => {
        // the grid draws the line above the header
        const topLine = i === 0 ? 0 : i === 1 || i === games + 1 ? 2 : 1;
        getCells(row).forEach((cell) => {
          expect(getLineWidth(cell, "top")).toBe(topLine);
        });
      });
    });

    it("draws a thin line to the left of every column but the first", () => {
      renderReport(scratchAndHdcpTmnt());
      getRows(getRecaps()[recapIndex]).forEach((row) => {
        getCells(row).forEach((cell, i) => {
          expect(getLineWidth(cell, "left")).toBe(i === 0 ? 0 : 1);
        });
      });
    });
  });

  // the more games, the shorter the rows. The small QR code (49) is used for
  // more than 9 games on a scratch recap and more than 8 on a handicap recap
  describe("row heights and QR code size", () => {
    // [games, row height, QR code size]
    const SCRATCH_SIZES = [
      [3, 22, 72],
      [6, 22, 72],
      [8, 19, 72],
      [9, 17, 72],
      [10, 17, 49],
      [12, 15, 49],
    ];
    const HDCP_SIZES = [
      [3, 22, 72],
      [6, 20, 72],
      [8, 16, 72],
      [9, 16, 49],
      [10, 15, 49],
      [12, 13, 49],
    ];

    const expectSizes = (
      recap: HTMLElement,
      headerHeight: number,
      rowHeight: number,
      qrCodeSize: number,
    ) => {
      getRows(recap).forEach((row, i) => {
        const height = i === 0 ? headerHeight : rowHeight;
        getCells(row).forEach((cell) => {
          expect(cell).toHaveStyle({ height: `${height}px` });
        });
      });
      expect(within(recap).getByTestId("qr-code")).toHaveAttribute(
        "data-size",
        String(qrCodeSize),
      );
    };

    it.each(SCRATCH_SIZES)(
      "scratch recap with %i games: rows %i, QR code %i",
      (numGames, rowHeight, qrCodeSize) => {
        renderReport(scratchAndHdcpTmnt(numGames));
        expectSizes(getRecaps()[0], 18, rowHeight, qrCodeSize);
      },
    );

    it.each(HDCP_SIZES)(
      "handicap recap with %i games: rows %i, QR code %i",
      (numGames, rowHeight, qrCodeSize) => {
        renderReport(scratchAndHdcpTmnt(numGames));
        expectSizes(getRecaps()[1], 28, rowHeight, qrCodeSize);
      },
    );
  });

  describe("QR code", () => {
    it("puts one QR code for the standings page on every recap", () => {
      renderReport();
      getRecaps().forEach((recap) => {
        // getByTestId throws if there is more than one
        expect(within(recap).getByTestId("qr-code")).toHaveAttribute(
          "data-value",
          standingsUrl,
        );
        expect(within(recap).getByText("Scan for standings")).toBeInTheDocument();
      });
    });

    it("uses the id of the tournament in the report", () => {
      const data = scratchAndHdcpTmnt();
      data.tmnt.id = "tmt_other";
      renderReport(data);
      expect(within(getRecaps()[0]).getByTestId("qr-code")).toHaveAttribute(
        "data-value",
        getStandingsUrl("tmt_other"),
      );
    });

    it("links to the standings page when clicked in the PDF viewer", () => {
      renderReport();
      const link = within(getRecaps()[0]).getByRole("link");
      expect(link).toHaveAttribute("href", standingsUrl);
      expect(within(link).getByTestId("qr-code")).toBeInTheDocument();
    });
  });

  describe("pages", () => {
    it("puts 4 recaps on a page, the last page gets the rest", () => {
      renderReport();
      expect(getPages().map(recapCount)).toEqual([4, 4, 2]);
    });

    it("does not add an empty page when the last page is full", () => {
      renderReport(
        tmntWith(
          players
            .slice(0, 8)
            .map((player) => ({ player, divIds: [divId1, divId2] })),
        ),
      );
      expect(getPages().map(recapCount)).toEqual([4, 4]);
    });

    it("uses LETTER size pages without padding, the recaps have their own", () => {
      renderReport();
      getPages().forEach((page) => {
        expect(page).toHaveAttribute("data-size", "LETTER");
        expect(page).not.toHaveStyle({ padding: "36px" });
      });
    });

    it("makes each recap a quarter of the page with 1/2 inch on every side", () => {
      renderReport();
      getRecaps().forEach((recap) => {
        // LETTER is 612 x 792 points
        expect(recap).toHaveStyle({
          width: "306px",
          height: "396px",
          padding: "36px",
        });
      });
    });
  });

  describe("cut lines", () => {
    it("draws 2 thin light gray lines on every page", () => {
      renderReport();
      getPages().forEach((page) => {
        const cutLines = within(page).getAllByTestId("pdf-cut-line");
        expect(cutLines).toHaveLength(2);
        cutLines.forEach((cutLine) => {
          // 25% black
          expect(cutLine).toHaveStyle({ borderColor: "#BFBFBF" });
        });
      });
    });

    it("puts them down the middle and across the middle of the page", () => {
      renderReport();
      const [vertical, horizontal] = within(getPages()[0]).getAllByTestId(
        "pdf-cut-line",
      );
      expect(vertical).toHaveStyle({
        left: "306px",
        top: "36px",
        bottom: "36px",
        borderLeftWidth: "1px",
      });
      expect(horizontal).toHaveStyle({
        top: "396px",
        left: "36px",
        right: "36px",
        borderTopWidth: "1px",
      });
    });
  });
});
