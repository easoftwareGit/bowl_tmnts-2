// test/app/(private)/reports/[tmntId]/components/playerPayoutReport.test.tsx
// tests for src/app/(private)/reports/[tmntId]/components/PlayerPayoutReport.tsx
//
// The report is rendered with mockTmntFullData and the real functions in
// getPlayerPayoutRows.ts and BalanceSheetTools.tsx. Only two things are mocked:
//   - @react-pdf/renderer, which does not render in jsdom
//   - calcPlayerBrktEarnings, because the bracket lists here are not real
//     BracketLists; it returns the amounts in brktEarnings below

import type { CSSProperties, ReactNode } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import PlayerPayoutReport from "@/app/(private)/reports/[tmntId]/components/PlayerPayoutReport";
import type { brktListRecord } from "@/components/brackets/buildBrktLists";
import { formatCents } from "@/lib/currency/formatValue";
import {
  tgrGameKey,
  tgrHdcpKey,
  type tmntGameResult,
} from "@/lib/types/resultsTypes";
import type { tmntFullType } from "@/lib/types/types";
import {
  brktId1,
  brktId2,
  brktId3,
  brktId4,
  divId2,
  mockDivPfs,
  mockElimPfs,
  mockGames,
  mockPotPfs,
  mockTmntFullData,
  moneyId19,
  moneyId22,
  moneyId33,
  moneyId35,
  moneyId36,
  moneyId38,
  moneyId39,
  moneyId42,
  playerId1,
  playerId2,
  playerId3,
  playerId4,
  playerId5,
  playerId6,
  playerId7,
  playerId8,
  potId2,
} from "../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

jest.mock("@react-pdf/renderer", () => {
  const { createElement } = jest.requireActual<typeof import("react")>("react");

  type MockProps = {
    children?: ReactNode;
    title?: string;
    style?: CSSProperties | CSSProperties[];
    onRender?: () => void;
    render?: (args: { pageNumber: number; totalPages: number }) => string;
  };

  return {
    Document: ({ children, title, onRender }: MockProps) =>
      createElement(
        "div",
        { "data-testid": "document", "data-title": title },
        children,
        createElement("button", { type: "button", onClick: () => onRender?.() }, "rendered"),
      ),
    Page: ({ children }: MockProps) =>
      createElement("div", { "data-testid": "page" }, children),
    View: ({ children, style }: MockProps) => {
      const flat: CSSProperties = Object.assign({}, ...[style ?? {}].flat());
      const isRow = flat.flexDirection === "row";
      return createElement(
        "div",
        {
          "data-testid": isRow ? "row" : "cell",
          // width of the line under the cell
          "data-line": flat.borderBottomWidth ?? 0,
        },
        children,
      );
    },
    Text: ({ children, render: renderText }: MockProps) =>
      createElement(
        "span",
        { "data-testid": "text" },
        renderText ? renderText({ pageNumber: 1, totalPages: 1 }) : children,
      ),
    StyleSheet: { create: (styles: unknown) => styles },
  };
});

jest.mock("@/lib/results/brackets/brktEarnings", () => ({
  __esModule: true,
  calcPlayerBrktEarnings: (
    brktList: { earnings: Record<string, number> },
    playerId: string,
  ) => brktList.earnings[playerId] ?? 0,
}));

/*************
 * test data *
 *************/

type gameScore = { playerId: string; gameNum: number; score: number | null };

/**
 * One result for each division entry, with the scores in mockGames
 *
 * @param {gameScore[]} changes - scores to use instead; null for a missing score
 */
const buildResults = (changes: gameScore[] = []): tmntGameResult[] =>
  mockTmntFullData.divEntries.map(({ player_id, div_id }) => {
    const player = mockTmntFullData.players.find(({ id }) => id === player_id)!;
    // the Handicap division is 90% of 230, rounded down; Scratch has no handicap
    const hdcp = div_id === divId2 ? Math.floor((230 - player.average) * 0.9) : 0;
    const games = mockGames
      .filter((game) => game.player_id === player_id)
      .map(({ game_num, score }) => {
        const change = changes.find(
          ({ playerId, gameNum }) => playerId === player_id && gameNum === game_num,
        );
        return { game_num, score: change ? change.score : score };
      });
    const total = games.reduce((sum, { score }) => sum + (score ?? 0), 0);

    const result: Record<string, unknown> = {
      player_id,
      div_id,
      full_name: `${player.first_name} ${player.last_name}`,
      average: player.average,
      hdcp,
      total,
      total_hdcp: hdcp * games.length,
      "total + Hdcp": total + hdcp * games.length,
    };
    games.forEach(({ game_num, score }) => {
      result[tgrGameKey(game_num)] = score;
      result[tgrHdcpKey(game_num)] = score == null ? null : score + hdcp;
    });
    return result;
  }) as unknown as tmntGameResult[];

/**
 * What each player won in each bracket, worked out from the brackets, seeds
 * and scores in the mock data: 8 brackets, $25 for 1st and $10 for 2nd
 */
const brktEarnings: Record<string, Record<string, number>> = {
  [brktId1]: { [playerId2]: 10, [playerId5]: 50, [playerId6]: 20, [playerId8]: 200 },
  [brktId2]: {
    [playerId2]: 20, [playerId3]: 130, [playerId6]: 50, [playerId7]: 30, [playerId8]: 50,
  },
  [brktId3]: { [playerId4]: 50, [playerId6]: 30, [playerId8]: 200 },
  [brktId4]: { [playerId2]: 10, [playerId3]: 60, [playerId7]: 10, [playerId8]: 200 },
};

/**
 * Bracket lists, with only what the report uses
 *
 * @param {string[]} incompleteIds - ids of the brackets that are not finished
 */
const buildBrktListRecords = (incompleteIds: string[] = []): brktListRecord =>
  Object.fromEntries(
    Object.entries(brktEarnings).map(([brktId, earnings]) => [
      brktId,
      { allBracketsCompleted: () => !incompleteIds.includes(brktId), earnings },
    ]),
  ) as unknown as brktListRecord;

/** mockTmntFullData with different amounts for some of the moneys */
const withAmounts = (amounts: Record<string, number>): tmntFullType => ({
  ...mockTmntFullData,
  moneys: mockTmntFullData.moneys.map((money) => ({
    ...money,
    amount: amounts[money.id] ?? money.amount,
  })),
});

type reportProps = Parameters<typeof PlayerPayoutReport>[0];

const renderReport = (props: Partial<reportProps> = {}) =>
  render(
    <PlayerPayoutReport
      tmntFullData={mockTmntFullData}
      divPfs={mockDivPfs}
      potPfs={mockPotPfs}
      elimPfs={mockElimPfs}
      tmntResults={buildResults()}
      brktListRecords={buildBrktListRecords()}
      {...props}
    />,
  );

/***********
 * helpers *
 ***********/

/** the text in a row's cells, joined by " | "; blank cells are left out */
const rowText = (row: HTMLElement): string =>
  within(row)
    .getAllByTestId("text")
    .map((text) => text.textContent?.trim())
    .filter(Boolean)
    .join(" | ");

/** row elements on each page, without the title and column heading rows */
const getPageRowElements = (): HTMLElement[][] =>
  screen.getAllByTestId("page").map((page) => within(page).getAllByTestId("row").slice(2));

/** row text on each page, without the title and column heading rows */
const getPages = (): string[][] =>
  getPageRowElements().map((rows) => rows.map(rowText));

/** every row in the report, in order */
const getRows = (): string[] => getPages().flat();

/** the rows under a heading, up to the next blank row or the end of the page */
const getGroup = (heading: string): string[] => {
  const page = getPages().find((rows) => rows.includes(heading));
  if (!page) throw new Error(`"${heading}" is not in the report`);
  const start = page.indexOf(heading) + 1;
  const end = page.indexOf("", start);
  return page.slice(start, end === -1 ? undefined : end);
};

const fundTitle = "Payout Summary - from Prize Funds";
const payoutTitle = "Payout Summary - from Payouts";
const notCompleteTitle = "Not complete, not included";

/** both summaries, when nothing is missing and there is no rounding */
const summaryRows = [
  "Division | Scratch | $513.00",
  "Division | Handicap | $513.00",
  "Pots | Scratch: Game | $90.00",
  "Pots | Scratch: Last Game | $55.00",
  "Pots | Scratch: Series | $25.00",
  "Pots | Handicap: Game | $87.00",
  "Pots | Handicap: Last Game | $55.00",
  "Brackets | Scratch: Refunds Games 1-3 | $5.00",
  "Brackets | Scratch: Games 1-3 | $280.00",
  "Brackets | Scratch: Refunds Games 4-6 | $5.00",
  "Brackets | Scratch: Games 4-6 | $280.00",
  "Brackets | Handicap: Games 1-3 | $280.00",
  "Brackets | Handicap: Games 4-6 | $280.00",
  "Eliminators | Scratch: Games 1-3 | $35.00",
  "Eliminators | Scratch: Games 4-6 | $35.00",
  "Eliminators | Handicap: Games 1-3 | $35.00",
  "Eliminators | Handicap: Games 4-6 | $35.00",
  "$2,608.00",
];

/** every row after the summaries, when nothing is missing and no rounding */
const playerRows = [
  "Doe, Jane",
  "Pots | Scratch: Gm - Game 4 - 1st | $15.00",
  "Brackets | Scratch: 1-3 - Earnings | $10.00",
  "Brackets | Scratch: 4-6 - Earnings | $20.00",
  "Brackets | Handicap: 4-6 - Earnings | $10.00",
  "$55.00",
  "",
  "Doe, Jill",
  "Pots | Handicap: Gm - Game 2 - 1st | $14.50",
  "Pots | Handicap: Gm - Game 3 - 1st | $14.50",
  "Brackets | Handicap: 1-3 - Earnings | $50.00",
  "Eliminators | Handicap: 1-3 - 2nd | $10.00",
  "$89.00",
  "",
  "Doe, Joe",
  "Division | Scratch - 3rd | $90.00",
  "Division | Handicap - 3rd | $90.00",
  "Pots | Scratch: Gm - Game 5 - 1st | $15.00",
  "Pots | Handicap: Gm - Game 4 - 1st | $14.50",
  "Pots | Handicap: Gm - Game 5 - 1st | $14.50",
  "Pots | Handicap: Gm - Game 6 - 1st | $14.50",
  "Pots | Handicap: LG - 1st | $45.00",
  "Brackets | Scratch: 4-6 - Earnings | $130.00",
  "Brackets | Handicap: 4-6 - Earnings | $60.00",
  "Eliminators | Scratch: 4-6 - 2nd | $10.00",
  "Eliminators | Handicap: 4-6 - 2nd | $10.00",
  "$493.50",
  "",
  "Doe, John",
  "Brackets | Scratch: 1-3 - 1 Refund | $5.00",
  "Brackets | Scratch: 4-6 - 1 Refund | $5.00",
  "$10.00",
  "",
  "Smith, Terri",
  "Division | Scratch - 1st | $273.00",
  "Division | Handicap - 1st | $273.00",
  "Brackets | Scratch: 1-3 - Earnings | $200.00",
  "Brackets | Scratch: 4-6 - Earnings | $50.00",
  "Brackets | Handicap: 1-3 - Earnings | $200.00",
  "Brackets | Handicap: 4-6 - Earnings | $200.00",
  "Eliminators | Scratch: 1-3 - 1st | $25.00",
  "Eliminators | Scratch: 4-6 - 1st | $25.00",
  "Eliminators | Handicap: 1-3 - 1st | $25.00",
  "Eliminators | Handicap: 4-6 - 1st | $25.00",
  "$1,296.00",
  "",
  "Smith, Tina",
  "Brackets | Scratch: 4-6 - Earnings | $30.00",
  "Brackets | Handicap: 4-6 - Earnings | $10.00",
  "$40.00",
  "",
  "Smith, Tom",
  "Division | Scratch - 2nd | $150.00",
  "Pots | Scratch: Gm - Game 2 - 1st | $15.00",
  "Pots | Scratch: Gm - Game 3 - 1st | $15.00",
  "Pots | Scratch: Gm - Game 6 - 1st | $15.00",
  "Pots | Scratch: LG - 1st | $45.00",
  "Pots | Handicap: LG - 2nd | $10.00",
  "Pots | Scratch: Sr - 1st | $25.00",
  "Brackets | Scratch: 1-3 - Earnings | $50.00",
  "Eliminators | Scratch: 1-3 - 2nd | $10.00",
  "$335.00",
  "",
  "Smith, Tony",
  "Pots | Scratch: Gm - Game 1 - 1st | $15.00",
  "Pots | Scratch: LG - 2nd | $10.00",
  "Pots | Handicap: Gm - Game 1 - 1st | $14.50",
  "Brackets | Scratch: 1-3 - Earnings | $20.00",
  "Brackets | Scratch: 4-6 - Earnings | $50.00",
  "Brackets | Handicap: 1-3 - Earnings | $30.00",
  "$139.50",
  "",
  "Williams, Dana",
  "Division | Handicap - 2nd | $150.00",
  "$150.00",
  "$2,608.00",
  "",
];

describe("PlayerPayoutReport", () => {
  describe("document", () => {
    it("uses the report name as the document title", () => {
      renderReport();
      expect(screen.getByTestId("document")).toHaveAttribute("data-title", "Player Payout");
    });

    it("shows the tournament, date and report name on every page", () => {
      renderReport();
      const pages = screen.getAllByTestId("page");
      expect(pages.length).toBeGreaterThan(1);
      pages.forEach((page) => {
        expect(within(page).getByText("Mock Tournament 09/01/2025")).toBeInTheDocument();
        expect(within(page).getByText("Player Payout")).toBeInTheDocument();
      });
    });

    it("passes onRender to the document", () => {
      const onRender = jest.fn();
      renderReport({ onRender });
      fireEvent.click(screen.getByRole("button", { name: "rendered" }));
      expect(onRender).toHaveBeenCalledTimes(1);
    });

    it("does not change the tournament data", () => {
      const before = JSON.stringify(mockTmntFullData);
      renderReport();
      expect(JSON.stringify(mockTmntFullData)).toBe(before);
    });
  });

  describe("no tournament data", () => {
    it("shows the no data document when there is no money data", () => {
      const onRender = jest.fn();
      renderReport({ tmntFullData: { ...mockTmntFullData, moneys: [] }, onRender });

      expect(screen.getByText("No tournament data found.")).toBeInTheDocument();
      expect(screen.queryByText("Player Payout")).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "rendered" }));
      expect(onRender).toHaveBeenCalledTimes(1);
    });
  });

  describe("payout summaries", () => {
    it("shows the summary from the prize funds", () => {
      renderReport();
      expect(getGroup(fundTitle)).toEqual(summaryRows);
    });

    it("shows the summary from the payouts, with the same amounts", () => {
      renderReport();
      expect(getGroup(payoutTitle)).toEqual(summaryRows);
    });

    it("adds up the prize fund summary from the prize funds, not the payouts", () => {
      renderReport({ tmntFullData: withAmounts({ [moneyId33]: 281 }) });
      expect(getGroup(fundTitle)).toContain("Brackets | Scratch: Games 1-3 | $281.00");
      expect(getGroup(fundTitle).at(-1)).toBe("$2,609.00");
      expect(getGroup(payoutTitle)).toContain("Brackets | Scratch: Games 1-3 | $280.00");
    });

    it("only shows refunds for brackets that have them", () => {
      renderReport();
      const rows = getRows();
      expect(rows.filter((row) => row.includes("Scratch: Refunds"))).toHaveLength(4);
      expect(rows.filter((row) => row.includes("Handicap: Refunds"))).toEqual([]);
    });

    it("sorts by division, then sort order, whatever order the data is in", () => {
      renderReport({
        tmntFullData: {
          ...mockTmntFullData,
          divs: [...mockTmntFullData.divs].reverse(),
          pots: [...mockTmntFullData.pots].reverse(),
          brkts: [...mockTmntFullData.brkts].reverse(),
          elims: [...mockTmntFullData.elims].reverse(),
        },
      });
      expect(getGroup(fundTitle)).toEqual(summaryRows);
      expect(getGroup(payoutTitle)).toEqual(summaryRows);
    });
  });

  describe("rounding", () => {
    it("adds no rounding rows when the payouts equal the prize funds", () => {
      renderReport();
      expect(getRows().filter((row) => /Rounding|Difference/.test(row))).toEqual([]);
    });

    it("adds a rounding row when a tied prize does not split evenly", () => {
      // three players tie for a $100 Scratch Last Game pot: $33.33 each. The
      // Handicap scores change too, so only check the Scratch Last Game rows
      renderReport({
        tmntResults: buildResults([
          { playerId: playerId1, gameNum: 6, score: 250 },
          { playerId: playerId2, gameNum: 6, score: 250 },
          { playerId: playerId3, gameNum: 6, score: 250 },
        ]),
        potPfs: mockPotPfs
          .filter((pf) => pf.pot_id !== potId2 || pf.position === 1)
          .map((pf) => (pf.pot_id === potId2 ? { ...pf, amount: 100 } : pf)),
      });

      ["Doe, Jane", "Doe, Joe", "Doe, John"].forEach((name) => {
        expect(getGroup(name)).toContain("Pots | Scratch: LG - T1st | $33.33");
      });
      expect(getGroup(fundTitle)).toContain("Pots | Scratch: Last Game | $100.00");

      const payoutRows = getGroup(payoutTitle);
      const index = payoutRows.indexOf("Pots | Scratch: Last Game | $99.99");
      expect(index).toBeGreaterThan(-1);
      expect(payoutRows[index + 1]).toBe("Pots | Scratch: Last Game - Rounding | $0.01");
      expect(getGroup("Rounding")).toContain("Pots | Scratch: Last Game - Rounding | $0.01");
    });

    it("adds a rounding row for each type of payout that needs one", () => {
      renderReport({
        tmntFullData: withAmounts({
          [moneyId22]: 513.02,
          [moneyId35]: 5.03,
          [moneyId39]: 280.04,
        }),
      });
      expect(getGroup("Rounding")).toEqual([
        "Division | Handicap - Rounding | $0.02",
        "Brackets | Scratch: Refunds Games 1-3 - Rounding | $0.03",
        "Brackets | Handicap: Games 1-3 - Rounding | $0.04",
        "$0.09",
        "$2,608.09",
      ]);
    });

    it("makes both summaries and the report total equal", () => {
      renderReport({ tmntFullData: withAmounts({ [moneyId33]: 280.02, [moneyId42]: 280.05 }) });
      expect(getGroup(fundTitle).at(-1)).toBe("$2,608.07");
      expect(getGroup(payoutTitle).at(-1)).toBe("$2,608.07");
      expect(getGroup("Rounding").at(-1)).toBe("$2,608.07");
    });

    it("puts the rounding rows and their total after the last player", () => {
      renderReport({ tmntFullData: withAmounts({ [moneyId33]: 280.02, [moneyId42]: 280.05 }) });
      expect(getRows().slice(-10)).toEqual([
        "Williams, Dana",
        "Division | Handicap - 2nd | $150.00",
        "$150.00",
        "",
        "Rounding",
        "Brackets | Scratch: Games 1-3 - Rounding | $0.02",
        "Brackets | Handicap: Games 4-6 - Rounding | $0.05",
        "$0.07",
        "$2,608.07",
        "",
      ]);
    });

    it("uses a negative amount when the payouts are more than the prize fund", () => {
      renderReport({ tmntFullData: withAmounts({ [moneyId33]: 279.99 }) });
      expect(getGroup(payoutTitle)).toContain(
        `Brackets | Scratch: Games 1-3 - Rounding | ${formatCents(-1)}`,
      );
      expect(getGroup(payoutTitle).at(-1)).toBe("$2,607.99");
    });

    it.each([
      { amount: 280.99, text: "Rounding | $0.99" },
      { amount: 281, text: "Difference | $1.00" },
      { amount: 279.01, text: `Rounding | ${formatCents(-99)}` },
      { amount: 279, text: `Difference | ${formatCents(-100)}` },
    ])("shows '$text' for a $280 payout from a $amount prize fund", ({ amount, text }) => {
      renderReport({ tmntFullData: withAmounts({ [moneyId33]: amount }) });
      const row = `Brackets | Scratch: Games 1-3 - ${text}`;
      expect(getGroup(payoutTitle)).toContain(row);
      expect(getGroup("Rounding")).toContain(row);
    });
  });

  describe("pages", () => {
    // each amount that is $0.01 too high adds one rounding row
    const fiveRoundings = {
      [moneyId19]: 513.01,
      [moneyId22]: 513.01,
      [moneyId33]: 280.01,
      [moneyId36]: 280.01,
      [moneyId39]: 280.01,
    };

    it("shows only the two summaries on the first page", () => {
      renderReport();
      expect(getPages()[0]).toEqual([
        fundTitle, ...summaryRows, "", payoutTitle, ...summaryRows,
      ]);
      expect(getPages()[1][0]).toBe("Doe, Jane");
    });

    it("keeps the summaries on the first page when they have 43 rows", () => {
      renderReport({ tmntFullData: withAmounts({ ...fiveRoundings, [moneyId39]: 280 }) });
      const pages = getPages();
      expect(pages[0]).toHaveLength(43);
      expect(pages[0]).toContain(payoutTitle);
      expect(pages[1][0]).toBe("Doe, Jane");
    });

    it("moves the summary from the payouts to page 2 when they have 44 rows", () => {
      renderReport({ tmntFullData: withAmounts(fiveRoundings) });
      const pages = getPages();
      expect(pages[0]).toEqual([fundTitle, ...getGroup(fundTitle), ""]);
      expect(pages[1][0]).toBe(payoutTitle);
    });

    it("starts the players on page 2 when the summaries exactly fill the first page", () => {
      // 17 lines - 1 bracket refund, and 1 rounding row: 38 rows
      renderReport({
        tmntFullData: {
          ...withAmounts({ [moneyId33]: 280.01, [moneyId38]: 0 }),
          brktEntries: mockTmntFullData.brktEntries.map((entry) =>
            entry.brkt_id === brktId2 ? { ...entry, num_refunds: 0 } : entry,
          ),
        },
      });
      const pages = getPages();
      expect(pages[0]).toHaveLength(38);
      expect(pages[1][0]).toBe("Doe, Jane");
    });

    it("starts the players on the first page when there is room", () => {
      renderReport({ tmntFullData: { ...mockTmntFullData, pots: [], brkts: [], elims: [] } });
      const firstPage = getPages()[0];
      expect(firstPage[0]).toBe(fundTitle);
      expect(firstPage).toContain(payoutTitle);
      expect(firstPage).toContain("Doe, Joe");
    });
  });

  describe("players", () => {
    it("shows every payout and total for each player, then the report total", () => {
      renderReport();
      expect(getPages().slice(1).flat()).toEqual(playerRows);
    });

    it("does not show players who won nothing", () => {
      renderReport();
      expect(getRows()).not.toContain("Johnson, Dave");
    });

    it("shows a player's refunds after their earnings from the same bracket", () => {
      renderReport({
        tmntFullData: {
          ...mockTmntFullData,
          brktEntries: mockTmntFullData.brktEntries.map((entry) =>
            entry.player_id === playerId2 && entry.brkt_id === brktId1
              ? { ...entry, num_refunds: 2 }
              : entry,
          ),
        },
      });
      expect(getGroup("Doe, Jane")).toEqual([
        "Pots | Scratch: Gm - Game 4 - 1st | $15.00",
        "Brackets | Scratch: 1-3 - Earnings | $10.00",
        "Brackets | Scratch: 1-3 - 2 Refunds | $10.00",
        "Brackets | Scratch: 4-6 - Earnings | $20.00",
        "Brackets | Handicap: 4-6 - Earnings | $10.00",
        "$65.00",
      ]);
      // $10 for playerId2 and $5 for playerId1
      expect(getGroup(payoutTitle)).toContain(
        "Brackets | Scratch: Refunds Games 1-3 | $15.00",
      );
    });

    it("keeps two players with the same name separate", () => {
      renderReport({
        tmntFullData: {
          ...mockTmntFullData,
          players: mockTmntFullData.players.map((player) =>
            player.id === playerId3 ? { ...player, first_name: "Jane" } : player,
          ),
        },
      });
      const rows = getRows();
      const first = rows.indexOf("Doe, Jane");
      const second = rows.indexOf("Doe, Jane", first + 1);
      expect(rows.filter((row) => row === "Doe, Jane")).toHaveLength(2);
      // in player id order: playerId2 (...bb), then playerId3 (...cc)
      const joe = playerRows.indexOf("Doe, Joe");
      const john = playerRows.indexOf("Doe, John");
      expect(rows.slice(first, second)).toEqual(
        playerRows.slice(0, playerRows.indexOf("Doe, Jill")),
      );
      expect(rows.slice(second + 1, second + john - joe)).toEqual(
        playerRows.slice(joe + 1, john),
      );
    });

    it("sorts by name, not by the order of the players", () => {
      renderReport({
        tmntFullData: {
          ...mockTmntFullData,
          players: [...mockTmntFullData.players].reverse(),
        },
      });
      expect(getPages().slice(1).flat()).toEqual(playerRows);
    });
  });

  describe("columns and lines", () => {
    /** the text and the line width of each cell in a row */
    const getCells = (row: HTMLElement) =>
      within(row)
        .getAllByTestId("cell")
        .map((cell) => [
          cell.textContent?.trim(),
          Number(cell.getAttribute("data-line")),
        ]);

    /** the last player's rows, then the report total */
    const getLastRows = (): HTMLElement[] => getPageRowElements().at(-1)!.slice(-4, -1);

    it("draws a thin line under a player's last payout", () => {
      renderReport();
      expect(getCells(getLastRows()[0])).toEqual([
        ["Division", 1], ["Handicap - 2nd", 1], ["$150.00", 1],
      ]);
    });

    it("draws no line under a player's other payouts", () => {
      renderReport();
      const [, firstPayout] = getPageRowElements()[1];
      expect(getCells(firstPayout)).toEqual([
        ["Pots", 0], ["Scratch: Gm - Game 4 - 1st", 0], ["$15.00", 0],
      ]);
    });

    it("shows the totals in the 4th column, with a thick line under the report total", () => {
      renderReport();
      const [, playerTotal, reportTotal] = getLastRows();
      expect(getCells(playerTotal)).toEqual([["", 0], ["", 0], ["", 0], ["$150.00", 1]]);
      expect(getCells(reportTotal)).toEqual([["", 0], ["", 0], ["", 0], ["$2,608.00", 2]]);
    });
  });

  describe("not complete", () => {
    it("does not show the not complete list when everything is complete", () => {
      renderReport();
      expect(getRows()).not.toContain(notCompleteTitle);
      expect(getRows().filter((row) => row.includes("Not complete"))).toEqual([]);
    });

    describe("when a game 1 score is missing", () => {
      // playerId1 is in both divisions, and every pot, bracket and eliminator
      const tmntResults = buildResults([{ playerId: playerId1, gameNum: 1, score: null }]);

      it("lists what is not complete at the end of the report", () => {
        renderReport({ tmntResults });
        const rows = getRows();
        expect(rows.slice(rows.indexOf(notCompleteTitle))).toEqual([
          notCompleteTitle,
          "Scratch",
          "Handicap",
          "Pot: Scratch: Gm",
          "Pot: Handicap: Gm",
          "Pot: Scratch: Sr",
          "Eliminator: Scratch: 1-3",
          "Eliminator: Handicap: 1-3",
        ]);
      });

      it("marks those lines in the summary from the payouts, with no rounding", () => {
        renderReport({ tmntResults });
        expect(getGroup(payoutTitle)).toEqual([
          "Division | Scratch - Not complete | $0.00",
          "Division | Handicap - Not complete | $0.00",
          "Pots | Scratch: Game - Not complete | $0.00",
          "Pots | Scratch: Last Game | $55.00",
          "Pots | Scratch: Series - Not complete | $0.00",
          "Pots | Handicap: Game - Not complete | $0.00",
          "Pots | Handicap: Last Game | $55.00",
          "Brackets | Scratch: Refunds Games 1-3 | $5.00",
          "Brackets | Scratch: Games 1-3 | $280.00",
          "Brackets | Scratch: Refunds Games 4-6 | $5.00",
          "Brackets | Scratch: Games 4-6 | $280.00",
          "Brackets | Handicap: Games 1-3 | $280.00",
          "Brackets | Handicap: Games 4-6 | $280.00",
          "Eliminators | Scratch: Games 1-3 - Not complete | $0.00",
          "Eliminators | Scratch: Games 4-6 | $35.00",
          "Eliminators | Handicap: Games 1-3 - Not complete | $0.00",
          "Eliminators | Handicap: Games 4-6 | $35.00",
          "$1,310.00",
        ]);
        expect(getRows()).not.toContain("Rounding");
      });

      it("does not change the summary from the prize funds", () => {
        renderReport({ tmntResults });
        expect(getGroup(fundTitle)).toEqual(summaryRows);
      });

      it("leaves the unfinished payouts out of the players and the report total", () => {
        renderReport({ tmntResults });
        expect(getGroup("Doe, Jill")).toEqual([
          "Brackets | Handicap: 1-3 - Earnings | $50.00",
          "$50.00",
        ]);
        expect(getRows()).not.toContain("Williams, Dana");
        // the last player has the report total
        expect(getGroup("Smith, Tony").at(-1)).toBe("$1,310.00");
      });
    });

    it("still pays the refunds when a bracket is not complete", () => {
      renderReport({ brktListRecords: buildBrktListRecords([brktId1]) });

      const payoutRows = getGroup(payoutTitle);
      expect(payoutRows).toContain("Brackets | Scratch: Refunds Games 1-3 | $5.00");
      expect(payoutRows).toContain("Brackets | Scratch: Games 1-3 - Not complete | $0.00");
      expect(getGroup("Doe, John")).toContain("Brackets | Scratch: 1-3 - 1 Refund | $5.00");
      expect(getGroup("Doe, Jane")).not.toContain("Brackets | Scratch: 1-3 - Earnings | $10.00");
      expect(getGroup(notCompleteTitle)).toEqual(["Bracket: Scratch: 1-3 - Earnings"]);
    });

    it("shows 'No player payouts' when nothing is complete and there are no refunds", () => {
      renderReport({
        tmntFullData: {
          ...mockTmntFullData,
          pots: [],
          brkts: [],
          elims: [],
        },
        tmntResults: buildResults([{ playerId: playerId1, gameNum: 1, score: null }]),
      });
      const rows = getRows();
      expect(rows.slice(rows.indexOf("No player payouts"))).toEqual([
        "No player payouts",
        "",
        notCompleteTitle,
        "Scratch",
        "Handicap",
      ]);
    });

    it("does not show 'No player payouts' when there are payouts", () => {
      renderReport();
      expect(getRows()).not.toContain("No player payouts");
    });
  });
});
