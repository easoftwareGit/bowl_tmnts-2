// test/app/(private)/reports/[tmntId]/components/gridScoresReport.test.tsx
// tests for src/app/(private)/reports/[tmntId]/components/GridScoresReport.tsx

import React from "react";
import type { CSSProperties, ReactNode } from "react";
import {
  render,
  screen,
  within,
  fireEvent,
  getDefaultNormalizer,
} from "@testing-library/react";
import "@testing-library/jest-dom";
import { cloneDeep } from "lodash";
import GridScoresReport, {
  maxRowsPerPage,
} from "@/app/(private)/reports/[tmntId]/components/GridScoresReport";
import { mockTmntFullData } from "../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import type { tmntFullType, playerType } from "@/lib/types/types";
import { clipText } from "@/lib/reportTools";
import { fullName } from "@/lib/getName";
import { dateTo_MMddyyyy } from "@/lib/dateTools";

// ---- @react-pdf/renderer mock -------------------------------------------
// Primitives become plain DOM elements. Style arrays are flattened so
// toHaveStyle works. A View whose style has flexDirection "row" gets
// role="row"; every other View gets role="cell". That lets tests reach
// rows and cells with getAllByRole/within instead of direct node access.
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
          "mock document rendered"
        )
      ),
    Page: ({ children, size, style }: MockProps) =>
      mockReact.createElement(
        "div",
        { "data-testid": "pdf-page", "data-size": size, style: flatten(style) },
        children
      ),
    View: ({ children, style }: MockProps) => {
      const flat = flatten(style);
      return mockReact.createElement(
        "div",
        { role: flat.flexDirection === "row" ? "row" : "cell", style: flat },
        children
      );
    },
    // The real render prop gets page numbers at layout time; here we call it
    // with fixed values so the output format can be checked.
    Text: ({ children, style, render, fixed }: MockProps) =>
      mockReact.createElement(
        "span",
        { style: flatten(style), "data-fixed": fixed ? "true" : undefined },
        render ? render({ pageNumber: 1, totalPages: 1 }) : children
      ),
    StyleSheet: {
      create: <T,>(styles: T): T => styles,
    },
  };
});

// ---- test data -----------------------------------------------------------

const basePlayer: playerType = mockTmntFullData.players[0];

const makePlayer = (
  num: number,
  lane: number,
  overrides: Partial<playerType> = {}
): playerType => ({
  ...basePlayer,
  id: `ply_${String(num).padStart(32, "0")}`,
  first_name: `First${num}`,
  last_name: `Last${num}`,
  lane,
  ...overrides,
});

/** num players, one per lane, lanes 1..num */
const makePlayers = (num: number): playerType[] =>
  Array.from({ length: num }, (_, i) => makePlayer(i + 1, i + 1));

const makeTmnt = (
  players: playerType[],
  games = 3,
  tmntName = "Test Tournament"
): tmntFullType => {
  const data = cloneDeep(mockTmntFullData);
  data.tmnt.tmnt_name = tmntName;
  data.events[0].games = games;
  data.players = players;
  return data;
};

const displayName = (player: playerType) =>
  clipText(fullName(player.first_name, player.last_name), 20);

/** rows in a page: [0] = title row, [1] = header row, [2..] = player rows */
const getPageRows = (page: HTMLElement) => within(page).getAllByRole("row");

// ---- tests ---------------------------------------------------------------

describe("GridScoresReport", () => {
  describe("no data", () => {
    it.each([
      ["null", null],
      ["undefined", undefined],
    ])("renders the No Data document when tmntFullData is %s", (_, value) => {
      render(
        <GridScoresReport tmntFullData={value as unknown as tmntFullType} />
      );
      expect(screen.getByTestId("pdf-document")).toHaveAttribute(
        "data-title",
        "No Data"
      );
      expect(screen.getByText("No tournament data found.")).toBeInTheDocument();
      expect(screen.getAllByTestId("pdf-page")).toHaveLength(1);
      expect(screen.getByTestId("pdf-page")).toHaveAttribute("data-size", "LETTER");
    });

    it("passes onRender to the No Data document", () => {
      const onRender = jest.fn();
      render(
        <GridScoresReport
          tmntFullData={null as unknown as tmntFullType}
          onRender={onRender}
        />
      );
      fireEvent.click(
        screen.getByRole("button", { name: "mock document rendered" })
      );
      expect(onRender).toHaveBeenCalledTimes(1);
    });
  });

  describe("document", () => {
    it("renders a document titled 'Scores Grid'", () => {
      render(<GridScoresReport tmntFullData={makeTmnt(makePlayers(3))} />);
      expect(screen.getByTestId("pdf-document")).toHaveAttribute(
        "data-title",
        "Scores Grid"
      );
    });

    it("passes onRender to the document", () => {
      const onRender = jest.fn();
      render(
        <GridScoresReport
          tmntFullData={makeTmnt(makePlayers(3))}
          onRender={onRender}
        />
      );
      expect(onRender).not.toHaveBeenCalled();
      fireEvent.click(
        screen.getByRole("button", { name: "mock document rendered" })
      );
      expect(onRender).toHaveBeenCalledTimes(1);
    });

    it("renders LETTER size pages", () => {
      render(<GridScoresReport tmntFullData={makeTmnt(makePlayers(3))} />);
      expect(screen.getByTestId("pdf-page")).toHaveAttribute("data-size", "LETTER");
      expect(screen.getByTestId("pdf-page")).toHaveStyle({ padding: "36px" });
    });
  });

  describe("page heading", () => {
    it("shows the tournament name and start date", () => {
      const data = makeTmnt(makePlayers(3));
      const dateStr = dateTo_MMddyyyy(data.tmnt.start_date_str);
      render(<GridScoresReport tmntFullData={data} />);
      expect(
        screen.getByText(`Test Tournament ${dateStr}`)
      ).toBeInTheDocument();
    });

    it("shows only the name when there is no start date", () => {
      const data = makeTmnt(makePlayers(3));
      data.tmnt.start_date_str = "";
      render(<GridScoresReport tmntFullData={data} />);
      // default normalizer trims the trailing space
      expect(screen.getByText("Test Tournament")).toBeInTheDocument();
    });

    it("shows the 'Scores Grid' sub heading", () => {
      render(<GridScoresReport tmntFullData={makeTmnt(makePlayers(3))} />);
      expect(screen.getByText("Scores Grid")).toBeInTheDocument();
    });

    it("shows a fixed page number in 'Page n of total' format", () => {
      render(<GridScoresReport tmntFullData={makeTmnt(makePlayers(3))} />);
      const pageNumber = screen.getByText("Page 1 of 1");
      expect(pageNumber).toHaveAttribute("data-fixed", "true");
      expect(pageNumber).toHaveStyle({ textAlign: "right" });
    });
  });

  describe("header row", () => {
    it("has Name, Ln Pos and one column per game", () => {
      const games = 4;
      render(
        <GridScoresReport tmntFullData={makeTmnt(makePlayers(2), games)} />
      );
      const headerRow = getPageRows(screen.getByTestId("pdf-page"))[1];
      const cells = within(headerRow).getAllByRole("cell");
      const labels = ["Name", "Ln Pos", "Gm 1", "Gm 2", "Gm 3", "Gm 4"];
      expect(cells).toHaveLength(labels.length);
      labels.forEach((label, i) => {
        expect(cells[i]).toHaveTextContent(label);
      });
    });

    it("uses the column widths 110, 37 and 40 for games", () => {
      render(<GridScoresReport tmntFullData={makeTmnt(makePlayers(2), 3)} />);
      const headerRow = getPageRows(screen.getByTestId("pdf-page"))[1];
      const cells = within(headerRow).getAllByRole("cell");
      expect(cells[0]).toHaveStyle({ width: "110px" });
      expect(cells[1]).toHaveStyle({ width: "37px" });
      expect(cells[2]).toHaveStyle({ width: "40px" });
      expect(cells[4]).toHaveStyle({ width: "40px" });
    });

    it("draws thick outer borders on the first and last header cells", () => {
      render(<GridScoresReport tmntFullData={makeTmnt(makePlayers(2), 3)} />);
      const headerRow = getPageRows(screen.getByTestId("pdf-page"))[1];
      const cells = within(headerRow).getAllByRole("cell");
      expect(cells[0]).toHaveStyle({
        borderLeftWidth: "2px",
        borderTopWidth: "2px",
        borderBottomWidth: "2px",
      });
      expect(cells[1]).toHaveStyle({ borderLeftWidth: "1px" });
      expect(cells[cells.length - 1]).toHaveStyle({ borderRightWidth: "2px" });
    });

    it("centers the game column labels", () => {
      render(<GridScoresReport tmntFullData={makeTmnt(makePlayers(2), 3)} />);
      expect(screen.getByText("Gm 1")).toHaveStyle({ textAlign: "center" });
      expect(screen.getByText("Name")).toHaveStyle({ textAlign: "left" });
    });
  });

  describe("player rows", () => {
    it("renders one row per player", () => {
      render(<GridScoresReport tmntFullData={makeTmnt(makePlayers(5))} />);
      const rows = getPageRows(screen.getByTestId("pdf-page"));
      expect(rows).toHaveLength(2 + 5);
    });

    it("shows the player name, lane-position and empty game cells", () => {
      const player = makePlayer(1, 7);
      render(<GridScoresReport tmntFullData={makeTmnt([player], 3)} />);
      const playerRow = getPageRows(screen.getByTestId("pdf-page"))[2];
      const cells = within(playerRow).getAllByRole("cell");

      expect(cells).toHaveLength(2 + 3);
      expect(cells[0]).toHaveTextContent(displayName(player));
      expect(cells[1]).toHaveTextContent(`7-${player.position}`);
      // game cells are blank so scores can be written in by hand
      expect(cells[2]).toHaveTextContent(/^$/);
      expect(cells[3]).toHaveTextContent(/^$/);
      expect(cells[4]).toHaveTextContent(/^$/);
    });

    it("centers the lane-position text", () => {
      const player = makePlayer(1, 7);
      render(<GridScoresReport tmntFullData={makeTmnt([player])} />);
      expect(screen.getByText(`7-${player.position}`)).toHaveStyle({
        textAlign: "center",
      });
    });

    it("uses non-breaking spaces in the player name", () => {
      const player = makePlayer(1, 1);
      render(<GridScoresReport tmntFullData={makeTmnt([player])} />);
      const nbspName = displayName(player).replaceAll(" ", " ");
      expect(
        screen.getByText(nbspName, {
          normalizer: getDefaultNormalizer({ collapseWhitespace: false }),
        })
      ).toBeInTheDocument();
    });

    it("clips long player names", () => {
      const player = makePlayer(1, 1, {
        first_name: "Christopher",
        last_name: "Montgomery-Whitfield",
      });
      render(<GridScoresReport tmntFullData={makeTmnt([player])} />);
      const fullText = fullName(player.first_name, player.last_name);
      expect(screen.getByText(displayName(player))).toBeInTheDocument();
      expect(screen.queryByText(fullText)).not.toBeInTheDocument();
    });

    it("sorts players by lane", () => {
      const players = [
        makePlayer(1, 3),
        makePlayer(2, 1),
        makePlayer(3, 2),
      ];
      render(<GridScoresReport tmntFullData={makeTmnt(players)} />);
      const rows = getPageRows(screen.getByTestId("pdf-page"));
      expect(rows[2]).toHaveTextContent(displayName(players[1])); // lane 1
      expect(rows[3]).toHaveTextContent(displayName(players[2])); // lane 2
      expect(rows[4]).toHaveTextContent(displayName(players[0])); // lane 3
    });

    it("leaves out bye players", () => {
      const players = [
        makePlayer(1, 1),
        makePlayer(2, 2, { id: "bye_00000000000000000000000000000002" }),
        makePlayer(3, 3),
      ];
      render(<GridScoresReport tmntFullData={makeTmnt(players)} />);
      const rows = getPageRows(screen.getByTestId("pdf-page"));
      expect(rows).toHaveLength(2 + 2);
      expect(screen.queryByText(displayName(players[1]))).not.toBeInTheDocument();
    });

    it("draws a thick bottom border only on the last row", () => {
      render(<GridScoresReport tmntFullData={makeTmnt(makePlayers(3), 3)} />);
      const rows = getPageRows(screen.getByTestId("pdf-page"));
      const firstRowCells = within(rows[2]).getAllByRole("cell");
      const lastRowCells = within(rows[4]).getAllByRole("cell");

      firstRowCells.forEach((cell) => {
        expect(cell).not.toHaveStyle({ borderBottomWidth: "2px" });
      });
      lastRowCells.forEach((cell) => {
        expect(cell).toHaveStyle({ borderBottomWidth: "2px" });
      });
    });

    it("draws thick left and right borders on the outer cells of a row", () => {
      render(<GridScoresReport tmntFullData={makeTmnt(makePlayers(3), 3)} />);
      const rows = getPageRows(screen.getByTestId("pdf-page"));
      const cells = within(rows[2]).getAllByRole("cell");
      expect(cells[0]).toHaveStyle({ borderLeftWidth: "2px" });
      expect(cells[1]).toHaveStyle({ borderLeftWidth: "1px" });
      expect(cells[cells.length - 1]).toHaveStyle({ borderRightWidth: "2px" });
    });

    it("handles a one game tournament", () => {
      render(<GridScoresReport tmntFullData={makeTmnt(makePlayers(2), 1)} />);
      const rows = getPageRows(screen.getByTestId("pdf-page"));
      const headerCells = within(rows[1]).getAllByRole("cell");
      expect(headerCells).toHaveLength(3);
      expect(headerCells[2]).toHaveTextContent("Gm 1");
      expect(headerCells[2]).toHaveStyle({ borderRightWidth: "2px" });
    });
  });

  describe("paging", () => {
    it("allows at most 38 player rows on a page", () => {
      expect(maxRowsPerPage).toBe(38);
    });

    it(`fits ${maxRowsPerPage} players on one page`, () => {
      render(
        <GridScoresReport tmntFullData={makeTmnt(makePlayers(maxRowsPerPage))} />
      );
      const pages = screen.getAllByTestId("pdf-page");
      expect(pages).toHaveLength(1);
      expect(getPageRows(pages[0])).toHaveLength(2 + maxRowsPerPage);
    });

    it(`starts a second page at player ${maxRowsPerPage + 1}`, () => {
      const players = makePlayers(maxRowsPerPage + 1);
      render(<GridScoresReport tmntFullData={makeTmnt(players)} />);
      const pages = screen.getAllByTestId("pdf-page");
      expect(pages).toHaveLength(2);
      expect(getPageRows(pages[0])).toHaveLength(2 + maxRowsPerPage);
      expect(getPageRows(pages[1])).toHaveLength(2 + 1);
      expect(
        within(pages[1]).getByText(displayName(players[maxRowsPerPage]))
      ).toBeInTheDocument();
    });

    it("repeats the heading and header row on every page", () => {
      render(
        <GridScoresReport
          tmntFullData={makeTmnt(makePlayers(maxRowsPerPage * 2 + 5))}
        />
      );
      const pages = screen.getAllByTestId("pdf-page");
      expect(pages).toHaveLength(3);
      pages.forEach((page) => {
        expect(within(page).getByText("Scores Grid")).toBeInTheDocument();
        expect(within(page).getByText("Gm 1")).toBeInTheDocument();
        expect(within(page).getByText(/^Test Tournament/)).toBeInTheDocument();
      });
    });

    it("draws the thick bottom border on the last row of each page", () => {
      render(
        <GridScoresReport
          tmntFullData={makeTmnt(makePlayers(maxRowsPerPage + 2), 3)}
        />
      );
      const pages = screen.getAllByTestId("pdf-page");

      const page1Rows = getPageRows(pages[0]);
      const page1Last = within(page1Rows[page1Rows.length - 1]).getAllByRole("cell");
      const page1SecondLast = within(page1Rows[page1Rows.length - 2]).getAllByRole("cell");
      expect(page1Last[0]).toHaveStyle({ borderBottomWidth: "2px" });
      expect(page1SecondLast[0]).not.toHaveStyle({ borderBottomWidth: "2px" });

      const page2Rows = getPageRows(pages[1]);
      const page2First = within(page2Rows[2]).getAllByRole("cell");
      const page2Last = within(page2Rows[3]).getAllByRole("cell");
      expect(page2First[0]).not.toHaveStyle({ borderBottomWidth: "2px" });
      expect(page2Last[0]).toHaveStyle({ borderBottomWidth: "2px" });
    });
  });
});
