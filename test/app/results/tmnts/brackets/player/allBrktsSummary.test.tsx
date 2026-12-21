// test/app/results/tmnts/brackets/player/allBrktsSummary.test.tsx
// tests src/app/results/tmnt/[tmntId]/brackets/player/[playerId]/allBrktsSummary.tsx
import React from "react";
import { render, screen, within } from "@testing-library/react";
import AllBrktsSummary from "@/app/results/tmnt/[tmntId]/brackets/player/[playerId]/allBrktsSummary";
import { calcAllBrktSummaries } from "@/app/results/tmnt/[tmntId]/brackets/player/[playerId]/playerBrktData";
import { BracketList } from "@/components/brackets/bracketListClass";
import type { brktListRecord } from "@/components/brackets/buildBrktLists";
import { tmntResultsToGameTypes } from "@/lib/tmntResultsToGameTypes";
import { defaultPlayersPerMatch } from "@/lib/db/initVals";
import { fullName } from "@/lib/getName";
import { formatValueSymbSep2Dec } from "@/lib/currency/formatValue";
import { getLocaleConfig } from "@/lib/currency/components/utils";
import type { tmntGameResult } from "@/lib/types/resultsTypes";
import type { tmntFullType } from "@/lib/types/types";
import {
  mockTmntFullData,
  mockGames,
  brktId1,
  brktId2,
  brktId3,
  brktId4,
  divId1,
  playerId1,
  playerId8,
} from "../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

// only the real-list tests reach this, through BracketList
jest.mock("@/lib/tmntResultsToGameTypes", () => ({
  tmntResultsToGameTypes: jest.fn(),
}));
const mockedToGameTypes = jest.mocked(tmntResultsToGameTypes);

/*********************************************/
/* helpers that keep "possibly undefined" out */
/*********************************************/

/**
 * Finds the first item that matches, or throws if none does.
 *
 * @param {T[]} items - array to search
 * @param {(item: T) => boolean} match - test for the wanted item
 * @param {string} what - name of the item, for the error message
 * @returns {T} the matching item
 */
const findOrThrow = <T,>(
  items: readonly T[],
  match: (item: T) => boolean,
  what: string
): T => {
  const item = items.find(match);
  if (item === undefined) {
    throw new Error(`No ${what} found`);
  }
  return item;
};

/********************************************/
/* fixtures built from mockTmntFullData     */
/********************************************/
type Player = tmntFullType["players"][number];
type Brkt = tmntFullType["brkts"][number];
type BrktEntry = tmntFullType["brktEntries"][number];

const { players } = mockTmntFullData;
const playerById = (id: string): Player =>
  findOrThrow(players, (p) => p.id === id, `player ${id}`);
const entryFor = (playerId: string, brktId: string): BrktEntry =>
  findOrThrow(
    mockTmntFullData.brktEntries,
    (e) => e.player_id === playerId && e.brkt_id === brktId,
    `entry for ${playerId} in ${brktId}`
  );

const player1 = playerById(playerId1); // scratch: 10 brackets and 1 refund each; handicap: 8 and no refunds
const player8 = playerById(playerId8); // 8 brackets and no refunds in each bracket
const nameOf = (p: Player) => fullName(p.first_name, p.last_name).trim();

const BOTH = [brktId1, brktId2]; // the scratch division's brackets
const HDCP = [brktId3, brktId4]; // the handicap division's brackets
const ALL = [...BOTH, ...HDCP];

// the same currency setup the component uses
const currencyConfig = getLocaleConfig({ locale: "en-US" });
currencyConfig.prefix = "$";
const fmt = (n: number) => formatValueSymbSep2Dec(String(n), currencyConfig);

const SUMMARY_TITLE = "Summary for all divisions";
const NOT_COMPLETE = "All brackets not complete";
const NOT_FOUND = "Brackets not found for player";
const UNKNOWN_BRKT = "brk_unknown000000000000000000000000";
const RETURNED_GROUP = "all-brkts-returned-group";

// the lines of the box
const entriesLine = (count: number, amount: number) =>
  `${String(count)} ${count === 1 ? "entry" : "entries"} = ${fmt(amount)}`;
const unusedLine = (count: number, amount: number) =>
  `${String(count)} unused = ${fmt(amount)}`;
const totalPaidLine = (amount: number) => `Total Paid: ${fmt(amount)}`;
const earningsLine = (amount: number) => `Earnings: ${fmt(amount)}`;
const refundsLine = (amount: number) => `Refunds: ${fmt(amount)}`;
const totalReturnedLine = (amount: number) => `Total Returned: ${fmt(amount)}`;

// player 1's lines for BOTH, when the lists pay $25 + $10:
// 2 brackets x (10 - 1) = 18 entries ($90), 2 unused ($10), earnings $35
const p1Lines = {
  entries: entriesLine(18, 90),
  unused: unusedLine(2, 10),
  totalPaid: totalPaidLine(100), // $90 + $10
  earnings: earningsLine(35),
  refunds: refundsLine(10),
  totalReturned: totalReturnedLine(45), // $35 + $10
};

// a regular expression that finds the parts in the given order, with anything between
const inOrder = (...parts: string[]) =>
  new RegExp(
    parts.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".*")
  );

/***********************/
/* bracket list fakes  */
/***********************/
type EarningsFn = BracketList["playerEarnings"];
type CompletedFn = BracketList["allBracketsCompleted"];

type FakeList = {
  list: BracketList;
  earnings: jest.Mock<ReturnType<EarningsFn>, Parameters<EarningsFn>>;
  completed: jest.Mock<ReturnType<CompletedFn>, Parameters<CompletedFn>>;
};

// a list with only the two members calcAllBrktSummaries uses. The spies are
// returned beside the list, so the tests never pull a method off the list
const fakeList = (brktId: string, earnings: number, complete = true): FakeList => {
  const earningsSpy = jest.fn<ReturnType<EarningsFn>, Parameters<EarningsFn>>(
    () => earnings
  );
  const completedSpy = jest.fn<ReturnType<CompletedFn>, Parameters<CompletedFn>>(
    () => complete
  );
  const list = {
    brktId,
    playerEarnings: earningsSpy,
    allBracketsCompleted: completedSpy,
  } as unknown as BracketList;
  return { list, earnings: earningsSpy, completed: completedSpy };
};

type FakeOpts = {
  earnings1?: number;
  earnings2?: number;
  complete1?: boolean;
  complete2?: boolean;
};

// both lists, by name, and the record that holds them
const makeFakes = ({
  earnings1 = 25,
  earnings2 = 10,
  complete1 = true,
  complete2 = true,
}: FakeOpts = {}) => {
  const fake1 = fakeList(brktId1, earnings1, complete1);
  const fake2 = fakeList(brktId2, earnings2, complete2);
  const records: brktListRecord = {
    [brktId1]: fake1.list,
    [brktId2]: fake2.list,
  };
  return { fake1, fake2, records };
};

const makeRecords = (opts: FakeOpts = {}): brktListRecord =>
  makeFakes(opts).records;

/***********/
/* helpers */
/***********/
type RenderOpts = {
  data?: tmntFullType;
  records?: brktListRecord;
  player?: Player;
  brktIds?: string[];
};

const summaryElement = ({
  data = mockTmntFullData,
  records = makeRecords(),
  player = player8,
  brktIds = BOTH,
}: RenderOpts = {}) => (
  <AllBrktsSummary
    tmntFullData={data}
    brktListRecords={records}
    playerId={player.id}
    playerName={nameOf(player)}
    brktIds={brktIds}
  />
);

const renderSummary = (opts: RenderOpts = {}) => render(summaryElement(opts));

// the tournament with one bracket's settings changed
const withBrkt = (brktId: string, overrides: Partial<Brkt>): tmntFullType => ({
  ...mockTmntFullData,
  brkts: mockTmntFullData.brkts.map((b) =>
    b.id === brktId ? { ...b, ...overrides } : b
  ),
});

// the tournament with one entry's settings changed
const withEntry = (
  playerId: string,
  brktId: string,
  overrides: Partial<BrktEntry>
): tmntFullType => ({
  ...mockTmntFullData,
  brktEntries: mockTmntFullData.brktEntries.map((e) =>
    e.player_id === playerId && e.brkt_id === brktId ? { ...e, ...overrides } : e
  ),
});

describe("AllBrktsSummary", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedToGameTypes.mockReturnValue(mockGames);
  });

  describe("fixture sanity check", () => {
    it.each(ALL)("player 8 has 8 brackets and no refunds in %s", (id) => {
      const entry = entryFor(player8.id, id);
      expect(entry.num_brackets).toBe(8);
      expect(entry.num_refunds).toBe(0);
    });

    it.each(BOTH)("player 1 has 10 brackets and 1 refund in scratch bracket %s", (id) => {
      const entry = entryFor(player1.id, id);
      expect(entry.num_brackets).toBe(10);
      expect(entry.num_refunds).toBe(1);
    });

    it.each(HDCP)("player 1 has 8 brackets and no refunds in handicap bracket %s", (id) => {
      const entry = entryFor(player1.id, id);
      expect(entry.num_brackets).toBe(8);
      expect(entry.num_refunds).toBe(0);
    });

    it("has four brackets, each with a $5 fee", () => {
      expect(mockTmntFullData.brkts.map((b) => b.id)).toEqual(ALL);
      expect(mockTmntFullData.brkts.map((b) => b.fee)).toEqual(["5", "5", "5", "5"]);
    });

    it("has the brackets in two divisions", () => {
      const divIds = mockTmntFullData.brkts.map((b) => b.div_id);
      expect(new Set(divIds).size).toBe(2);
    });
  });

  /****************************************/
  /* every bracket complete, no refunds   */
  /****************************************/
  describe("every bracket complete, a player with no refunds", () => {
    it("shows the player's name, the title, the entries and the earnings", () => {
      renderSummary();

      // 2 brackets x 8 entries at $5; earnings of $25 + $10
      expect(screen.getByText(nameOf(player8))).toBeInTheDocument();
      expect(screen.getByText(SUMMARY_TITLE)).toBeInTheDocument();
      expect(screen.getByText(entriesLine(16, 80))).toBeInTheDocument();
      expect(screen.getByText(earningsLine(35))).toBeInTheDocument();
    });

    it("shows the lines in order: name, title, entries, earnings", () => {
      const { container } = renderSummary();

      expect(container).toHaveTextContent(
        inOrder(
          nameOf(player8),
          SUMMARY_TITLE,
          entriesLine(16, 80),
          earningsLine(35)
        )
      );
    });

    it("does not show the refund lines or the not complete message", () => {
      renderSummary();

      expect(screen.queryByText(/unused/)).not.toBeInTheDocument();
      expect(screen.queryByText(/Total Paid/)).not.toBeInTheDocument();
      expect(screen.queryByText(/Refunds:/)).not.toBeInTheDocument();
      expect(screen.queryByText(/Total Returned/)).not.toBeInTheDocument();
      expect(screen.queryByText(NOT_COMPLETE)).not.toBeInTheDocument();
    });

    it("adds up the earnings of every bracket's list", () => {
      renderSummary({ records: makeRecords({ earnings1: 40, earnings2: 5 }) });

      expect(screen.getByText(earningsLine(45))).toBeInTheDocument();
    });

    it("shows earnings of $0.00 when nothing was won", () => {
      renderSummary({ records: makeRecords({ earnings1: 0, earnings2: 0 }) });

      expect(screen.getByText(earningsLine(0))).toBeInTheDocument();
    });

    it("shows amounts with a $ and two decimals", () => {
      renderSummary();

      expect(screen.getByText(entriesLine(16, 80))).toHaveTextContent("= $80.00");
      expect(screen.getByText(earningsLine(35))).toHaveTextContent("$35.00");
    });

    it("shows cents and a thousands separator on the earnings", () => {
      renderSummary({ records: makeRecords({ earnings1: 1200, earnings2: 34.5 }) });

      expect(screen.getByText("Earnings: $1,234.50")).toBeInTheDocument();
    });

    it("says entry, not entries, for a single entry", () => {
      // player 8 with one entry in one bracket
      const data = withEntry(player8.id, brktId1, { num_brackets: 1 });

      renderSummary({ data, brktIds: [brktId1] });

      expect(screen.getByText(entriesLine(1, 5))).toBeInTheDocument();
      expect(screen.queryByText(/1 entries/)).not.toBeInTheDocument();
    });

    it("uses each bracket's own fee", () => {
      renderSummary({ data: withBrkt(brktId2, { fee: "10" }) });

      // 8 x $5 + 8 x $10
      expect(screen.getByText(entriesLine(16, 120))).toBeInTheDocument();
    });
  });

  /**************************************/
  /* every bracket complete, refunds    */
  /**************************************/
  describe("every bracket complete, a player with refunds", () => {
    const renderRefunds = (opts: RenderOpts = {}) =>
      renderSummary({ player: player1, ...opts });

    it("shows the entries, the unused entries, the total paid, the earnings, the refunds and the total returned", () => {
      renderRefunds();

      expect(screen.getByText(nameOf(player1))).toBeInTheDocument();
      expect(screen.getByText(SUMMARY_TITLE)).toBeInTheDocument();
      Object.values(p1Lines).forEach((text) => {
        expect(screen.getByText(text)).toBeInTheDocument();
      });
    });

    it("shows the lines in order: entries, unused, total paid, earnings, refunds, total returned", () => {
      const { container } = renderRefunds();

      expect(container).toHaveTextContent(
        inOrder(
          p1Lines.entries,
          p1Lines.unused,
          p1Lines.totalPaid,
          p1Lines.earnings,
          p1Lines.refunds,
          p1Lines.totalReturned
        )
      );
    });

    it("shows the total paid as the fees on player 1's entries in those brackets", () => {
      renderRefunds();

      // the entry fee covers every bracket bought, refunded or not
      const entryFees = mockTmntFullData.brktEntries
        .filter((e) => e.player_id === player1.id && BOTH.includes(e.brkt_id))
        .reduce((sum, e) => sum + Number(e.fee), 0);

      expect(screen.getByText(totalPaidLine(entryFees))).toBeInTheDocument();
    });

    it("does not show the not complete message", () => {
      renderRefunds();

      expect(screen.queryByText(NOT_COMPLETE)).not.toBeInTheDocument();
    });

    it("still shows the refunds when the player earned nothing", () => {
      renderRefunds({ records: makeRecords({ earnings1: 0, earnings2: 0 }) });

      expect(screen.getByText(earningsLine(0))).toBeInTheDocument();
      expect(screen.getByText(p1Lines.refunds)).toBeInTheDocument();
      expect(screen.getByText(totalReturnedLine(10))).toBeInTheDocument();
    });

    it("adds up the refunds on every bracket's entry", () => {
      renderRefunds({ data: withEntry(player1.id, brktId2, { num_refunds: 5 }) });

      // refunds 1 + 5 = 6 at $5 = $30; entries (10 - 1) + (10 - 5) = 14 = $70
      expect(screen.getByText(entriesLine(14, 70))).toBeInTheDocument();
      expect(screen.getByText(unusedLine(6, 30))).toBeInTheDocument();
      expect(screen.getByText(totalPaidLine(100))).toBeInTheDocument();
      expect(screen.getByText(refundsLine(30))).toBeInTheDocument();
      expect(screen.getByText(totalReturnedLine(65))).toBeInTheDocument();
    });

    it("uses each bracket's own fee for the unused entries", () => {
      renderRefunds({ data: withBrkt(brktId2, { fee: "10" }) });

      // entries 9 x $5 + 9 x $10 = $135; unused 1 x $5 + 1 x $10 = $15
      expect(screen.getByText(entriesLine(18, 135))).toBeInTheDocument();
      expect(screen.getByText(unusedLine(2, 15))).toBeInTheDocument();
      expect(screen.getByText(totalPaidLine(150))).toBeInTheDocument();
    });

    it("shows 0 entries when every bracket bought was refunded", () => {
      const data = withEntry(player1.id, brktId1, { num_refunds: 10 });

      renderRefunds({ data, brktIds: [brktId1] });

      expect(screen.getByText(entriesLine(0, 0))).toBeInTheDocument();
      expect(screen.getByText(unusedLine(10, 50))).toBeInTheDocument();
      expect(screen.getByText(totalPaidLine(50))).toBeInTheDocument();
    });
  });

  /********************/
  /* borders          */
  /********************/
  describe("borders", () => {
    describe("without refunds", () => {
      it("has the top border only on the Earnings line", () => {
        renderSummary();

        expect(screen.getByText(earningsLine(35))).toHaveClass("border-top");
        [entriesLine(16, 80), SUMMARY_TITLE, nameOf(player8)].forEach((text) => {
          expect(screen.getByText(text)).not.toHaveClass("border-top");
        });
      });

      it("has no bottom border on the Earnings line, which is the last line", () => {
        renderSummary();

        expect(screen.getByText(earningsLine(35))).not.toHaveClass("border-bottom");
      });

      it("underlines the entries line, so a double line separates it from the Earnings line", () => {
        renderSummary();

        expect(screen.getByText(entriesLine(16, 80))).toHaveClass("border-bottom");
      });
    });

    describe("with refunds", () => {
      const renderRefunds = () => renderSummary({ player: player1 });

      it("has the top border only on the Earnings line", () => {
        renderRefunds();

        expect(screen.getByText(p1Lines.earnings)).toHaveClass("border-top");
        [
          p1Lines.entries,
          p1Lines.unused,
          p1Lines.totalPaid,
          p1Lines.refunds,
          p1Lines.totalReturned,
        ].forEach((text) => {
          expect(screen.getByText(text)).not.toHaveClass("border-top");
        });
      });

      it("underlines every line the player paid, so the lines above Earnings are underlined", () => {
        renderRefunds();

        [p1Lines.entries, p1Lines.unused, p1Lines.totalPaid].forEach(
          (text) => {
            expect(screen.getByText(text)).toHaveClass("border-bottom");
          }
        );
      });

      it("underlines the Earnings and Refunds lines, but not the last line, Total Returned", () => {
        renderRefunds();

        expect(screen.getByText(p1Lines.earnings)).toHaveClass("border-bottom");
        expect(screen.getByText(p1Lines.refunds)).toHaveClass("border-bottom");
        expect(screen.getByText(p1Lines.totalReturned)).not.toHaveClass(
          "border-bottom"
        );
      });
    });
  });

  /******************/
  /* colors         */
  /******************/
  describe("colors", () => {
    describe("without refunds", () => {
      it("shows the Earnings line in the success colour", () => {
        renderSummary();

        expect(screen.getByText(earningsLine(35))).toHaveClass("text-success");
      });

      it("shows the Earnings line in the success colour even when it is $0.00", () => {
        renderSummary({ records: makeRecords({ earnings1: 0, earnings2: 0 }) });

        expect(screen.getByText(earningsLine(0))).toHaveClass("text-success");
      });

      it("does not colour the entries line, the title or the name with the success colour", () => {
        renderSummary();

        [entriesLine(16, 80), SUMMARY_TITLE, nameOf(player8)].forEach((text) => {
          expect(screen.getByText(text)).not.toHaveClass("text-success");
        });
      });

      it("has no group for the returned lines", () => {
        renderSummary();

        expect(screen.queryByTestId(RETURNED_GROUP)).not.toBeInTheDocument();
      });
    });

    describe("with refunds", () => {
      const renderRefunds = (opts: RenderOpts = {}) =>
        renderSummary({ player: player1, ...opts });

      it("shows the group of Earnings, Refunds and Total Returned lines in the success colour", () => {
        renderRefunds();

        expect(screen.getByTestId(RETURNED_GROUP)).toHaveClass("text-success");
      });

      it("holds the Earnings, Refunds and Total Returned lines, and only those, in the group", () => {
        renderRefunds();

        const group = screen.getByTestId(RETURNED_GROUP);
        [p1Lines.earnings, p1Lines.refunds, p1Lines.totalReturned].forEach(
          (text) => {
            expect(within(group).getByText(text)).toBeInTheDocument();
          }
        );
        [
          p1Lines.entries,
          p1Lines.unused,
          p1Lines.totalPaid,
          SUMMARY_TITLE,
          nameOf(player1),
        ].forEach((text) => {
          expect(within(group).queryByText(text)).not.toBeInTheDocument();
        });
      });

      it("does not colour the lines the player paid, the title or the name with the success colour", () => {
        renderRefunds();

        [
          p1Lines.entries,
          p1Lines.unused,
          p1Lines.totalPaid,
          SUMMARY_TITLE,
          nameOf(player1),
        ].forEach((text) => {
          expect(screen.getByText(text)).not.toHaveClass("text-success");
        });
      });

      it("keeps the success colour on the group when the player earned nothing", () => {
        renderRefunds({ records: makeRecords({ earnings1: 0, earnings2: 0 }) });

        expect(screen.getByTestId(RETURNED_GROUP)).toHaveClass("text-success");
      });
    });

    it("keeps the white text on the title colour for the name and the not complete message", () => {
      renderSummary({ records: makeRecords({ complete2: false }) });

      [nameOf(player8), NOT_COMPLETE].forEach((text) => {
        expect(screen.getByText(text)).toHaveClass(
          "bracket-title_backgroud",
          "text-white"
        );
        expect(screen.getByText(text)).not.toHaveClass("text-success");
      });
    });
  });

  /***********************************/
  /* a bracket that is not complete  */
  /***********************************/
  describe("a bracket that is not complete", () => {
    it.each<[string, FakeOpts]>([
      ["the first bracket is", { complete1: false }],
      ["the second bracket is", { complete2: false }],
      ["both brackets are", { complete1: false, complete2: false }],
    ])("shows the not complete message when %s not complete", (_label, opts) => {
      renderSummary({ records: makeRecords(opts) });

      expect(screen.getByText(NOT_COMPLETE)).toBeInTheDocument();
    });

    it("still shows the player's name, inside the box", () => {
      renderSummary({ records: makeRecords({ complete2: false }) });

      const box = screen.getByTestId("all-brkts-summary-box");
      expect(within(box).getByText(nameOf(player8))).toBeInTheDocument();
    });

    it("shows no title, no money lines and no returned group", () => {
      renderSummary({ records: makeRecords({ complete2: false }) });

      expect(screen.queryByText(SUMMARY_TITLE)).not.toBeInTheDocument();
      expect(screen.queryByText(/ = \$/)).not.toBeInTheDocument();
      expect(screen.queryByText(/Earnings:/)).not.toBeInTheDocument();
      expect(screen.queryByText(/Total Paid/)).not.toBeInTheDocument();
      expect(screen.queryByText(/Total Returned/)).not.toBeInTheDocument();
      expect(screen.queryByTestId(RETURNED_GROUP)).not.toBeInTheDocument();
    });

    it("shows no refund lines for a player with refunds either", () => {
      renderSummary({
        player: player1,
        records: makeRecords({ complete1: false }),
      });

      expect(screen.getByText(NOT_COMPLETE)).toBeInTheDocument();
      expect(screen.queryByText(/unused/)).not.toBeInTheDocument();
      expect(screen.queryByText(/Refunds:/)).not.toBeInTheDocument();
    });

    it.each<[string, FakeOpts]>([
      ["the first bracket", { complete1: false }],
      ["the second bracket", { complete2: false }],
    ])("does not ask any list for earnings when %s is not complete", (_label, opts) => {
      const { fake1, fake2, records } = makeFakes(opts);

      renderSummary({ records });

      expect(fake1.earnings).not.toHaveBeenCalled();
      expect(fake2.earnings).not.toHaveBeenCalled();
    });

    it("keeps the box centered and 230px wide", () => {
      renderSummary({ records: makeRecords({ complete2: false }) });

      expect(screen.getByTestId("all-brkts-summary")).toHaveClass(
        "justify-content-center"
      );
      expect(screen.getByTestId("all-brkts-summary-box")).toHaveStyle({
        width: "230px",
      });
    });

    it("shows the totals once every bracket becomes complete", () => {
      const { rerender } = renderSummary({
        records: makeRecords({ complete2: false }),
      });
      expect(screen.getByText(NOT_COMPLETE)).toBeInTheDocument();

      rerender(summaryElement());

      expect(screen.queryByText(NOT_COMPLETE)).not.toBeInTheDocument();
      expect(screen.getByText(SUMMARY_TITLE)).toBeInTheDocument();
      expect(screen.getByText(earningsLine(35))).toBeInTheDocument();
    });
  });

  /**********************************/
  /* which brackets are counted     */
  /**********************************/
  describe("which brackets are counted", () => {
    it("counts only the brackets it is given", () => {
      renderSummary({ brktIds: [brktId1] });

      expect(screen.getByText(entriesLine(8, 40))).toBeInTheDocument();
      expect(screen.getByText(earningsLine(25))).toBeInTheDocument();
    });

    it("does not ask the other lists for anything", () => {
      const { fake2, records } = makeFakes();

      renderSummary({ records, brktIds: [brktId1] });

      expect(fake2.earnings).not.toHaveBeenCalled();
      expect(fake2.completed).not.toHaveBeenCalled();
    });

    it("ignores an incomplete bracket that it is not asked to count", () => {
      renderSummary({
        records: makeRecords({ complete2: false }),
        brktIds: [brktId1],
      });

      expect(screen.queryByText(NOT_COMPLETE)).not.toBeInTheDocument();
      expect(screen.getByText(SUMMARY_TITLE)).toBeInTheDocument();
    });

    it("shows the brackets not found error when a bracket has no list", () => {
      const records: brktListRecord = { [brktId1]: fakeList(brktId1, 25).list };

      renderSummary({ records });

      expect(screen.getByRole("alert")).toHaveTextContent(NOT_FOUND);
      expect(screen.queryByText(SUMMARY_TITLE)).not.toBeInTheDocument();
    });

    it("asks the lists about the player it is given", () => {
      const { fake1, fake2, records } = makeFakes();

      renderSummary({ records, player: player1 });

      expect(fake1.earnings).toHaveBeenCalledWith(player1.id);
      expect(fake2.earnings).toHaveBeenCalledWith(player1.id);
    });
  });

  /****************************************/
  /* every bracket in both divisions      */
  /****************************************/
  describe("brackets in every division", () => {
    // scratch lists pay $25 and $10, handicap lists pay $50 and $35
    const makeAllRecords = (complete4 = true): brktListRecord => ({
      ...makeRecords(),
      [brktId3]: fakeList(brktId3, 50).list,
      [brktId4]: fakeList(brktId4, 35, complete4).list,
    });

    it("adds up the scratch and handicap brackets for a player with no refunds", () => {
      renderSummary({ records: makeAllRecords(), brktIds: ALL });

      // 4 brackets x 8 entries at $5; 25 + 10 + 50 + 35
      expect(screen.getByText(entriesLine(32, 160))).toBeInTheDocument();
      expect(screen.getByText(earningsLine(120))).toBeInTheDocument();
      expect(screen.queryByText(/unused/)).not.toBeInTheDocument();
    });

    it("adds up the brackets for a player with refunds in only one division", () => {
      renderSummary({ player: player1, records: makeAllRecords(), brktIds: ALL });

      // entries 9 + 9 + 8 + 8; refunds only in the two scratch brackets
      expect(screen.getByText(entriesLine(34, 170))).toBeInTheDocument();
      expect(screen.getByText(unusedLine(2, 10))).toBeInTheDocument();
      expect(screen.getByText(totalPaidLine(180))).toBeInTheDocument();
      expect(screen.getByText(earningsLine(120))).toBeInTheDocument();
      expect(screen.getByText(refundsLine(10))).toBeInTheDocument();
      expect(screen.getByText(totalReturnedLine(130))).toBeInTheDocument();
    });

    it("shows no refund lines for player 1's handicap brackets, which have no refunds", () => {
      renderSummary({ player: player1, records: makeAllRecords(), brktIds: HDCP });

      expect(screen.getByText(entriesLine(16, 80))).toBeInTheDocument();
      expect(screen.getByText(earningsLine(85))).toBeInTheDocument();
      expect(screen.queryByText(/unused/)).not.toBeInTheDocument();
      expect(screen.queryByTestId(RETURNED_GROUP)).not.toBeInTheDocument();
    });

    it("shows the not complete message when only a handicap bracket is not complete", () => {
      renderSummary({ records: makeAllRecords(false), brktIds: ALL });

      expect(screen.getByText(NOT_COMPLETE)).toBeInTheDocument();
      expect(screen.queryByText(SUMMARY_TITLE)).not.toBeInTheDocument();
    });
  });

  /************************************/
  /* brackets not found               */
  /************************************/
  // calcAllBrktSummaries throws for these, and the component shows an error
  describe("brackets not found", () => {
    const noEntriesFor8: tmntFullType = {
      ...mockTmntFullData,
      brktEntries: mockTmntFullData.brktEntries.filter(
        (e) => e.player_id !== player8.id
      ),
    };

    it.each<[string, RenderOpts]>([
      ["an empty list of brackets", { brktIds: [] }],
      ["a bracket id that is not in the tournament", { brktIds: [UNKNOWN_BRKT] }],
      ["no bracket lists", { records: {} }],
      ["a player with no entries", { data: noEntriesFor8 }],
    ])("shows the error for %s", (_label, opts) => {
      renderSummary(opts);

      expect(screen.getByRole("alert")).toHaveTextContent(NOT_FOUND);
      expect(screen.getByRole("alert")).toHaveClass("alert", "alert-danger");
    });

    it("shows only the error: no summary box, name, title or not complete message", () => {
      renderSummary({ brktIds: [] });

      expect(screen.queryByTestId("all-brkts-summary")).not.toBeInTheDocument();
      expect(screen.queryByText(nameOf(player8))).not.toBeInTheDocument();
      expect(screen.queryByText(SUMMARY_TITLE)).not.toBeInTheDocument();
      expect(screen.queryByText(NOT_COMPLETE)).not.toBeInTheDocument();
    });

    it("does not ask any list for anything when the player has no entries", () => {
      const { fake1, fake2, records } = makeFakes();

      renderSummary({ data: noEntriesFor8, records });

      [fake1, fake2].forEach((fake) => {
        expect(fake.completed).not.toHaveBeenCalled();
        expect(fake.earnings).not.toHaveBeenCalled();
      });
    });

    it("shows the summary again once the brackets are found", () => {
      const { rerender } = renderSummary({ brktIds: [] });
      expect(screen.getByRole("alert")).toHaveTextContent(NOT_FOUND);

      rerender(summaryElement());

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(screen.getByText(SUMMARY_TITLE)).toBeInTheDocument();
    });
  });

  /********************/
  /* layout           */
  /********************/
  describe("layout", () => {
    it("is centered and is not a Bootstrap row", () => {
      renderSummary();

      const outer = screen.getByTestId("all-brkts-summary");
      expect(outer).toHaveClass("d-flex", "justify-content-center");
      expect(outer).not.toHaveClass("row");
    });

    it("has a 230px wide box", () => {
      renderSummary();

      expect(screen.getByTestId("all-brkts-summary-box")).toHaveStyle({
        width: "230px",
      });
    });

    it("puts the player's name in a centered header, with the title colors", () => {
      renderSummary();

      expect(screen.getByText(nameOf(player8))).toHaveClass(
        "bracket-title_backgroud",
        "text-white",
        "text-center"
      );
    });

    it("shows the name it is given", () => {
      render(
        <AllBrktsSummary
          tmntFullData={mockTmntFullData}
          brktListRecords={makeRecords()}
          playerId={player8.id}
          playerName="Bowler, Some"
          brktIds={BOTH}
        />
      );

      expect(screen.getByText("Bowler, Some")).toBeInTheDocument();
      expect(screen.queryByText(nameOf(player8))).not.toBeInTheDocument();
    });

    it("holds every line inside the box", () => {
      renderSummary({ player: player1 });

      const box = screen.getByTestId("all-brkts-summary-box");
      [
        nameOf(player1),
        SUMMARY_TITLE,
        ...Object.values(p1Lines),
      ].forEach((text) => {
        expect(within(box).getByText(text)).toBeInTheDocument();
      });
    });

    it("renders exactly one summary", () => {
      renderSummary();

      expect(screen.getAllByTestId("all-brkts-summary")).toHaveLength(1);
      expect(screen.getAllByTestId("all-brkts-summary-box")).toHaveLength(1);
    });
  });

  /*****************************************************/
  /* real bracket lists built from the mock tournament */
  /* (these use the real BracketList and               */
  /* calcAllBrktSummaries: run them in the repo)       */
  /*****************************************************/
  describe("with real bracket lists built from the mock tournament", () => {
    const minimalResults = players.map((p) => ({
      player_id: p.id,
      div_id: divId1,
    })) as unknown as tmntGameResult[];

    // only the scratch brackets: minimalResults are for the scratch division
    const buildRecords = (): brktListRecord => {
      const record: brktListRecord = {};
      const scratchBrkts = mockTmntFullData.brkts.filter((b) => b.div_id === divId1);
      scratchBrkts.forEach((brkt) => {
        const list = new BracketList(
          brkt.id,
          defaultPlayersPerMatch,
          brkt.games,
          Array.from({ length: brkt.games }, (_, i) => brkt.start + i),
          undefined,
          { tmntFullData: mockTmntFullData, divId: brkt.div_id }
        );
        list.updateBracketMatches(minimalResults);
        record[brkt.id] = list;
      });
      return record;
    };

    it("shows the totals the calculation gives for player 8", () => {
      const records = buildRecords();
      const expected = calcAllBrktSummaries(
        mockTmntFullData,
        records,
        player8.id,
        BOTH
      );
      expect(expected.allComplete).toBe(true);

      renderSummary({ records });

      expect(screen.getByText(SUMMARY_TITLE)).toBeInTheDocument();
      expect(
        screen.getByText(entriesLine(expected.entries, expected.entryAmount))
      ).toBeInTheDocument();
      expect(screen.getByText(earningsLine(expected.earnings))).toBeInTheDocument();
    });

    it("shows the refunds the calculation gives for player 1", () => {
      const records = buildRecords();
      const expected = calcAllBrktSummaries(
        mockTmntFullData,
        records,
        player1.id,
        BOTH
      );
      expect(expected.allComplete).toBe(true);
      expect(expected.refunds).toBe(2);

      renderSummary({ records, player: player1 });

      expect(
        screen.getByText(unusedLine(expected.refunds, expected.refundAmount))
      ).toBeInTheDocument();
      expect(
        screen.getByText(totalPaidLine(expected.entryAmount + expected.refundAmount))
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          totalReturnedLine(expected.earnings + expected.refundAmount)
        )
      ).toBeInTheDocument();
    });

    it("shows the not complete message while games are still to be bowled", () => {
      mockedToGameTypes.mockReturnValue(mockGames.filter((g) => g.game_num <= 2));

      renderSummary({ records: buildRecords() });

      expect(screen.getByText(NOT_COMPLETE)).toBeInTheDocument();
      expect(screen.queryByText(SUMMARY_TITLE)).not.toBeInTheDocument();
    });

    it("shows the not complete message before any score is entered", () => {
      mockedToGameTypes.mockReturnValue([]);

      renderSummary({ records: buildRecords() });

      expect(screen.getByText(NOT_COMPLETE)).toBeInTheDocument();
    });
  });
});
