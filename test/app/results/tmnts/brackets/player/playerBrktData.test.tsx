// test/app/results/tmnts/brackets/player/playerBrktData.test.tsx
// tests src/app/results/tmnt/[tmntId]/brackets/player/[playerId]/playerBrktData.tsx
import React from "react";
import { render, screen } from "@testing-library/react";
import {
  calcAllBrktSummaries,
  getBrktSummaryDataError,
  missingDataError,
  type brktSummaryType,
} from "@/app/results/tmnt/[tmntId]/brackets/player/[playerId]/playerBrktData";
import { BracketList } from "@/components/brackets/bracketListClass";
import type { brktListRecord } from "@/components/brackets/buildBrktLists";
import { tmntResultsToGameTypes } from "@/lib/tmntResultsToGameTypes";
import { defaultPlayersPerMatch } from "@/lib/db/initVals";
import type { tmntGameResult } from "@/lib/types/resultsTypes";
import type { tmntFullType } from "@/lib/types/types";
import {
  mockTmntFullData,
  mockGames,
  brktId1,
  brktId2,
  brktId3,
  brktId4,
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
  what: string,
): T => {
  const item = items.find(match);
  if (item === undefined) {
    throw new Error(`No ${what} found`);
  }
  return item;
};

/**
 * Gets a bracket's list from the record, or throws if it is not there.
 *
 * @param {brktListRecord} records - bracket lists by bracket id
 * @param {string} brktId - bracket id
 * @returns {BracketList} the bracket's list
 */
const listFor = (records: brktListRecord, brktId: string): BracketList => {
  const list = records[brktId];
  if (list === undefined) {
    throw new Error(`No bracket list for ${brktId}`);
  }
  return list;
};

/********************************************/
/* fixtures built from mockTmntFullData     */
/********************************************/
type Brkt = tmntFullType["brkts"][number];
type BrktEntry = tmntFullType["brktEntries"][number];

const { players } = mockTmntFullData;
const player1 = playerId1; // scratch: 10 brackets bought in each, with refunds; handicap: 8 in each, no refunds
const player8 = playerId8; // 8 brackets and no refunds in each bracket, $40 per entry row

const SCRATCH = [brktId1, brktId2];
const HDCP = [brktId3, brktId4];
const ALL = [...SCRATCH, ...HDCP];

// player 1's refunds in each scratch bracket of the mock. If num_refunds changes
// in the mock, change it here: the totals below are worked out from it
const P1_REFUNDS = 1;
const P1_SCRATCH_ENTRIES = 10 - P1_REFUNDS; // entries in each scratch bracket

const UNKNOWN_BRKT = "brk_unknown000000000000000000000000";
const UNKNOWN_PLAYER = "ply_unknown000000000000000000000000";

const entryFor = (playerId: string, brktId: string): BrktEntry =>
  findOrThrow(
    mockTmntFullData.brktEntries,
    (e) => e.player_id === playerId && e.brkt_id === brktId,
    `entry for ${playerId} in ${brktId}`,
  );

// the tournament with one bracket's settings changed
const withBrkt = (
  brktId: string,
  overrides: Partial<Brkt>,
  base: tmntFullType = mockTmntFullData,
): tmntFullType => ({
  ...base,
  brkts: base.brkts.map((b) => (b.id === brktId ? { ...b, ...overrides } : b)),
});

// the tournament with one entry's settings changed
const withEntry = (
  playerId: string,
  brktId: string,
  overrides: Partial<BrktEntry>,
  base: tmntFullType = mockTmntFullData,
): tmntFullType => ({
  ...base,
  brktEntries: base.brktEntries.map((e) =>
    e.player_id === playerId && e.brkt_id === brktId ? { ...e, ...overrides } : e,
  ),
});

// the tournament with only the entries that pass keep
const withEntriesWhere = (keep: (entry: BrktEntry) => boolean): tmntFullType => ({
  ...mockTmntFullData,
  brktEntries: mockTmntFullData.brktEntries.filter(keep),
});

// the tournament without one player's entry in one bracket
const withoutEntry = (playerId: string, brktId: string): tmntFullType =>
  withEntriesWhere((e) => !(e.player_id === playerId && e.brkt_id === brktId));

const noTotals: brktSummaryType = {
  allComplete: false,
  entries: 0,
  entryAmount: 0,
  refunds: 0,
  refundAmount: 0,
  earnings: 0,
};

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
    () => earnings,
  );
  const completedSpy = jest.fn<ReturnType<CompletedFn>, Parameters<CompletedFn>>(
    () => complete,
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
  earnings3?: number;
  earnings4?: number;
  complete1?: boolean;
  complete2?: boolean;
  complete3?: boolean;
  complete4?: boolean;
};

// a list for every mock bracket, and the record that holds them.
// The default earnings add up to $120
const makeFakes = ({
  earnings1 = 25,
  earnings2 = 10,
  earnings3 = 50,
  earnings4 = 35,
  complete1 = true,
  complete2 = true,
  complete3 = true,
  complete4 = true,
}: FakeOpts = {}) => {
  const fake1 = fakeList(brktId1, earnings1, complete1);
  const fake2 = fakeList(brktId2, earnings2, complete2);
  const fake3 = fakeList(brktId3, earnings3, complete3);
  const fake4 = fakeList(brktId4, earnings4, complete4);
  const records: brktListRecord = {
    [brktId1]: fake1.list,
    [brktId2]: fake2.list,
    [brktId3]: fake3.list,
    [brktId4]: fake4.list,
  };
  return { fakes: [fake1, fake2, fake3, fake4], fake2, records };
};

const makeRecords = (opts: FakeOpts = {}): brktListRecord =>
  makeFakes(opts).records;

describe("playerBrktData", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedToGameTypes.mockReturnValue(mockGames);
  });

  describe("fixture sanity check", () => {
    it("has four brackets, each with a $5 fee, $25 first and $10 second", () => {
      expect(mockTmntFullData.brkts.map((b) => b.id)).toEqual(ALL);
      mockTmntFullData.brkts.forEach((b) => {
        expect(b.fee).toBe("5");
        expect(b.first).toBe("25");
        expect(b.second).toBe("10");
      });
    });

    it.each(SCRATCH)("player 1 has 10 brackets, some refunded, in scratch bracket %s", (id) => {
      const entry = entryFor(player1, id);
      expect(entry.num_brackets).toBe(10);
      expect(entry.num_refunds).toBe(P1_REFUNDS);
    });

    it.each(HDCP)("player 1 has 8 brackets and no refunds in handicap bracket %s", (id) => {
      const entry = entryFor(player1, id);
      expect(entry.num_brackets).toBe(8);
      expect(entry.num_refunds).toBe(0);
    });

    it.each(ALL)("player 8 has 8 brackets and no refunds in %s", (id) => {
      const entry = entryFor(player8, id);
      expect(entry.num_brackets).toBe(8);
      expect(entry.num_refunds).toBe(0);
    });
  });

  /********************/
  /* missingDataError */
  /********************/
  describe("missingDataError", () => {
    it("renders the message in one danger alert", () => {
      render(missingDataError("Something is missing."));

      const alerts = screen.getAllByRole("alert");
      expect(alerts).toHaveLength(1);
      expect(screen.getByRole("alert")).toHaveTextContent("Something is missing.");
      expect(screen.getByRole("alert")).toHaveClass("alert", "alert-danger");
    });

    it("renders whatever message it is given", () => {
      const { rerender } = render(missingDataError("First message."));
      expect(screen.getByRole("alert")).toHaveTextContent("First message.");

      rerender(missingDataError("Second message."));
      expect(screen.getByRole("alert")).toHaveTextContent("Second message.");
    });

    it("renders an empty alert for an empty message", () => {
      render(missingDataError(""));

      expect(screen.getByRole("alert")).toBeEmptyDOMElement();
    });

    it("can be used inside another component", () => {
      render(<div data-testid="outer">{missingDataError("Inside.")}</div>);

      expect(screen.getByTestId("outer")).toContainElement(
        screen.getByRole("alert"),
      );
    });
  });

  /****************************/
  /* getBrktSummaryDataError  */
  /****************************/
  describe("getBrktSummaryDataError", () => {
    it.each([
      [brktId1, player1],
      [brktId1, player8],
      [brktId2, player1],
      [brktId2, player8],
      [brktId3, player1],
      [brktId4, player8],
    ])("returns null for good data (bracket %s, player %s)", (brktId, playerId) => {
      expect(getBrktSummaryDataError(mockTmntFullData, brktId, playerId)).toBeNull();
    });

    it("returns null for every player in every bracket of the mock", () => {
      mockTmntFullData.brktEntries.forEach((e) => {
        expect(
          getBrktSummaryDataError(mockTmntFullData, e.brkt_id, e.player_id),
        ).toBeNull();
      });
    });

    it("returns the bracket message, with the bracket id, when the bracket is not in the tournament", () => {
      expect(getBrktSummaryDataError(mockTmntFullData, UNKNOWN_BRKT, player8)).toBe(
        `Bracket configuration not found. Id: ${UNKNOWN_BRKT}`,
      );
    });

    it("returns the bracket message when the tournament has no brackets", () => {
      const data: tmntFullType = { ...mockTmntFullData, brkts: [] };

      expect(getBrktSummaryDataError(data, brktId1, player8)).toBe(
        `Bracket configuration not found. Id: ${brktId1}`,
      );
    });

    it("returns the entry message, with the player id, when the player has no entry in the bracket", () => {
      const data = withoutEntry(player8, brktId1);

      expect(getBrktSummaryDataError(data, brktId1, player8)).toBe(
        `Player bracket entries not found. Id: ${player8}`,
      );
    });

    it("returns the entry message for a player who is not in the tournament", () => {
      expect(getBrktSummaryDataError(mockTmntFullData, brktId1, UNKNOWN_PLAYER)).toBe(
        `Player bracket entries not found. Id: ${UNKNOWN_PLAYER}`,
      );
    });

    it("returns the entry message when the tournament has no entries at all", () => {
      const data = withEntriesWhere(() => false);

      expect(getBrktSummaryDataError(data, brktId1, player8)).toBe(
        `Player bracket entries not found. Id: ${player8}`,
      );
    });

    it("only looks at the entry for the bracket asked about", () => {
      // player 8 has no entry in bracket 2, but does in bracket 1
      const data = withoutEntry(player8, brktId2);

      expect(getBrktSummaryDataError(data, brktId1, player8)).toBeNull();
      expect(getBrktSummaryDataError(data, brktId2, player8)).toBe(
        `Player bracket entries not found. Id: ${player8}`,
      );
    });

    it.each<[string, Partial<Brkt>, string]>([
      ["the fee is not a number", { fee: "abc" }, "Bracket fee not found."],
      ["the fee is empty", { fee: "" }, "Bracket fee not found."],
      ["the first amount is not a number", { first: "abc" }, "Bracket first amount not found."],
      ["the second amount is not a number", { second: "abc" }, "Bracket second amount not found."],
    ])("returns the right message when %s", (_label, overrides, message) => {
      expect(
        getBrktSummaryDataError(withBrkt(brktId1, overrides), brktId1, player8),
      ).toBe(message);
    });

    it("checks only the bracket asked about", () => {
      // bracket 2 has a bad fee; bracket 1 is fine
      const data = withBrkt(brktId2, { fee: "abc" });

      expect(getBrktSummaryDataError(data, brktId1, player8)).toBeNull();
      expect(getBrktSummaryDataError(data, brktId2, player8)).toBe(
        "Bracket fee not found.",
      );
    });

    it("does not change the data it is given", () => {
      const before = JSON.stringify(mockTmntFullData);

      getBrktSummaryDataError(mockTmntFullData, brktId1, player8);

      expect(JSON.stringify(mockTmntFullData)).toBe(before);
    });

    describe("the order of the checks", () => {
      it("reports the bracket before the entry", () => {
        const data = withEntriesWhere(() => false);

        expect(getBrktSummaryDataError(data, UNKNOWN_BRKT, player8)).toBe(
          `Bracket configuration not found. Id: ${UNKNOWN_BRKT}`,
        );
      });

      it("reports the entry before the fee", () => {
        const data = withBrkt(brktId1, { fee: "abc" }, withoutEntry(player8, brktId1));

        expect(getBrktSummaryDataError(data, brktId1, player8)).toBe(
          `Player bracket entries not found. Id: ${player8}`,
        );
      });

      it("reports the fee before the first amount", () => {
        const data = withBrkt(brktId1, { fee: "abc", first: "abc", second: "abc" });

        expect(getBrktSummaryDataError(data, brktId1, player8)).toBe(
          "Bracket fee not found.",
        );
      });

      it("reports the first amount before the second amount", () => {
        const data = withBrkt(brktId1, { first: "abc", second: "abc" });

        expect(getBrktSummaryDataError(data, brktId1, player8)).toBe(
          "Bracket first amount not found.",
        );
      });
    });
  });

  /**************************/
  /* calcAllBrktSummaries   */
  /**************************/
  describe("calcAllBrktSummaries", () => {
    describe("with fake lists, every bracket complete", () => {
      it("adds up the entries, refunds and earnings of every bracket the player has an entry in", () => {
        const result = calcAllBrktSummaries(mockTmntFullData, makeRecords(), player1);

        // 2 scratch brackets, with refunds, and 2 handicap brackets x 8, all at $5;
        // earnings $25 + $10 + $50 + $35
        const entries = 2 * P1_SCRATCH_ENTRIES + 2 * 8;
        const refunds = 2 * P1_REFUNDS;
        expect(result).toEqual({
          allComplete: true,
          entries,
          entryAmount: 5 * entries,
          refunds,
          refundAmount: 5 * refunds,
          earnings: 120,
        });
      });

      it("gives no refunds for a player who has none", () => {
        const result = calcAllBrktSummaries(mockTmntFullData, makeRecords(), player8);

        expect(result).toEqual({
          allComplete: true,
          entries: 32, // 4 brackets x 8
          entryAmount: 160,
          refunds: 0,
          refundAmount: 0,
          earnings: 120,
        });
      });

      it("makes the money paid plus the money refunded equal the fees on the player's entry rows", () => {
        const result = calcAllBrktSummaries(mockTmntFullData, makeRecords(), player1);

        const entryFees = mockTmntFullData.brktEntries
          .filter((e) => e.player_id === player1)
          .reduce((sum, e) => sum + Number(e.fee), 0);

        expect(entryFees).toBe(180); // $50 + $50 + $40 + $40
        expect(result.entryAmount + result.refundAmount).toBe(entryFees);
      });

      it("uses each bracket's own fee", () => {
        const data = withBrkt(brktId2, { fee: "10" });

        const result = calcAllBrktSummaries(data, makeRecords(), player1);

        // bracket 2 is $10; bracket 1 and the two handicap brackets are $5
        expect(result.entryAmount).toBe(
          P1_SCRATCH_ENTRIES * 5 + P1_SCRATCH_ENTRIES * 10 + 2 * 8 * 5,
        );
        expect(result.refundAmount).toBe(P1_REFUNDS * 5 + P1_REFUNDS * 10);
      });

      it("uses a fee of 0 for an entry whose bracket is not in the tournament", () => {
        // the page's getBrktSummaryDataError reports this before the totals are shown
        const data: tmntFullType = {
          ...mockTmntFullData,
          brkts: mockTmntFullData.brkts.filter((b) => b.id !== brktId2),
        };

        const result = calcAllBrktSummaries(data, makeRecords(), player8, SCRATCH);

        expect(result.entries).toBe(16);
        expect(result.entryAmount).toBe(40); // bracket 1 only
      });

      it("uses the entry row for each bracket", () => {
        const data = withEntry(player1, brktId2, { num_brackets: 12, num_refunds: 4 });

        const result = calcAllBrktSummaries(data, makeRecords(), player1);

        const entries = P1_SCRATCH_ENTRIES + (12 - 4) + 2 * 8;
        const refunds = P1_REFUNDS + 4;
        expect(result.entries).toBe(entries);
        expect(result.refunds).toBe(refunds);
        expect(result.entryAmount).toBe(5 * entries);
        expect(result.refundAmount).toBe(5 * refunds);
      });

      it("asks each bracket list for the player's earnings, once", () => {
        const { fakes, records } = makeFakes();

        calcAllBrktSummaries(mockTmntFullData, records, player1);

        fakes.forEach((fake) => {
          expect(fake.earnings).toHaveBeenCalledTimes(1);
          expect(fake.earnings).toHaveBeenCalledWith(player1);
        });
      });

      it("keeps counting when the earnings of a bracket are 0", () => {
        const result = calcAllBrktSummaries(
          mockTmntFullData,
          makeRecords({ earnings1: 0, earnings2: 0, earnings3: 0, earnings4: 0 }),
          player8,
        );

        expect(result.allComplete).toBe(true);
        expect(result.earnings).toBe(0);
        expect(result.entries).toBe(32);
      });

      it("counts a bracket whose entries were all refunded, as complete with 0 entries", () => {
        // player 1 bought 10 in bracket 1 and all 10 were refunded
        const data = withEntry(player1, brktId1, { num_refunds: 10 });

        expect(
          calcAllBrktSummaries(data, makeRecords(), player1, [brktId1]),
        ).toEqual({
          allComplete: true,
          entries: 0,
          entryAmount: 0,
          refunds: 10,
          refundAmount: 50,
          earnings: 25,
        });
      });

      it("gives the same totals whatever order the entries are in", () => {
        const reversed: tmntFullType = {
          ...mockTmntFullData,
          brktEntries: [...mockTmntFullData.brktEntries].reverse(),
        };

        expect(calcAllBrktSummaries(reversed, makeRecords(), player1)).toEqual(
          calcAllBrktSummaries(mockTmntFullData, makeRecords(), player1),
        );
      });

      it("returns a new object each time, and does not change the data", () => {
        const before = JSON.stringify(mockTmntFullData);

        const first = calcAllBrktSummaries(mockTmntFullData, makeRecords(), player1);
        const second = calcAllBrktSummaries(mockTmntFullData, makeRecords(), player1);

        expect(second).toEqual(first);
        expect(second).not.toBe(first);
        expect(JSON.stringify(mockTmntFullData)).toBe(before);
      });
    });

    describe("which brackets are counted", () => {
      it("counts every bracket when no bracket ids are given", () => {
        expect(
          calcAllBrktSummaries(mockTmntFullData, makeRecords(), player1),
        ).toEqual(
          calcAllBrktSummaries(mockTmntFullData, makeRecords(), player1, ALL),
        );
      });

      it.each<[string, string, number, number, number]>([
        ["scratch bracket 1", brktId1, P1_SCRATCH_ENTRIES, P1_REFUNDS, 25],
        ["scratch bracket 2", brktId2, P1_SCRATCH_ENTRIES, P1_REFUNDS, 10],
        ["handicap bracket 3", brktId3, 8, 0, 50],
        ["handicap bracket 4", brktId4, 8, 0, 35],
      ])("counts only %s when it is the only id given", (_label, brktId, entries, refunds, earnings) => {
        expect(
          calcAllBrktSummaries(mockTmntFullData, makeRecords(), player1, [brktId]),
        ).toEqual({
          allComplete: true,
          entries,
          entryAmount: 5 * entries,
          refunds,
          refundAmount: 5 * refunds,
          earnings,
        });
      });

      it("counts only one division's brackets when given that division's ids", () => {
        expect(
          calcAllBrktSummaries(mockTmntFullData, makeRecords(), player1, HDCP),
        ).toEqual({
          allComplete: true,
          entries: 16,
          entryAmount: 80,
          refunds: 0, // player 1's refunds are all in the scratch brackets
          refundAmount: 0,
          earnings: 85,
        });
      });

      it("does not ask a list it was not given the id of for anything", () => {
        const { fake2, records } = makeFakes();

        calcAllBrktSummaries(mockTmntFullData, records, player1, [brktId1]);

        expect(fake2.earnings).not.toHaveBeenCalled();
        expect(fake2.completed).not.toHaveBeenCalled();
      });

      it("ignores an incomplete bracket it was not given the id of", () => {
        const result = calcAllBrktSummaries(
          mockTmntFullData,
          makeRecords({ complete2: false }),
          player1,
          [brktId1],
        );

        expect(result.allComplete).toBe(true);
        expect(result.earnings).toBe(25);
      });

      it("ignores a list the player has no entry in, even an incomplete one", () => {
        const data = withoutEntry(player8, brktId2);
        const { fake2, records } = makeFakes({ complete2: false });

        const result = calcAllBrktSummaries(data, records, player8);

        expect(result.allComplete).toBe(true);
        expect(result.entries).toBe(24); // 3 brackets x 8
        expect(result.earnings).toBe(110); // without bracket 2's $10
        expect(fake2.earnings).not.toHaveBeenCalled();
      });

      it("ignores other players' entries", () => {
        // player 1's entry in bracket 1 is changed; player 8's totals are not
        const data = withEntry(player1, brktId1, { num_brackets: 20, num_refunds: 5 });

        expect(calcAllBrktSummaries(data, makeRecords(), player8)).toEqual(
          calcAllBrktSummaries(mockTmntFullData, makeRecords(), player8),
        );
      });
    });

    describe("errors: the page guards against these, so they are bugs", () => {
      const noEntriesMsg = (playerId: string) =>
        `calcAllBrktSummaries - no bracket entries for player. Id: ${playerId}`;
      const noListMsg = (brktId: string) =>
        `calcAllBrktSummaries - no bracket list for bracket. Id: ${brktId}`;

      it.each<[string, tmntFullType, string, string[] | undefined]>([
        ["a player who is not in the tournament", mockTmntFullData, UNKNOWN_PLAYER, undefined],
        ["a tournament with no entries", withEntriesWhere(() => false), player1, undefined],
        ["a player whose entries were all removed", withEntriesWhere((e) => e.player_id !== player8), player8, undefined],
        ["an empty list of bracket ids", mockTmntFullData, player1, []],
        ["a bracket id that is not in the tournament", mockTmntFullData, player1, [UNKNOWN_BRKT]],
      ])("throws the no entries error for %s", (_label, data, playerId, brktIds) => {
        expect(() =>
          calcAllBrktSummaries(data, makeRecords(), playerId, brktIds),
        ).toThrow(noEntriesMsg(playerId));
      });

      it("asks no list for anything when there are no entries", () => {
        const { fakes, records } = makeFakes();

        expect(() =>
          calcAllBrktSummaries(mockTmntFullData, records, UNKNOWN_PLAYER),
        ).toThrow();
        fakes.forEach((fake) => {
          expect(fake.completed).not.toHaveBeenCalled();
          expect(fake.earnings).not.toHaveBeenCalled();
        });
      });

      it("throws the no list error, with the bracket id, when there are no bracket lists", () => {
        expect(() => calcAllBrktSummaries(mockTmntFullData, {}, player1)).toThrow(
          noListMsg(brktId1),
        );
      });

      it("throws the no list error when one of the player's brackets has no list", () => {
        const records: brktListRecord = { [brktId1]: fakeList(brktId1, 25).list };

        expect(() => calcAllBrktSummaries(mockTmntFullData, records, player1)).toThrow(
          noListMsg(brktId2),
        );
      });

      it("throws the no list error when the only list is for another bracket", () => {
        const records: brktListRecord = {
          brk_unrelated: fakeList("brk_unrelated", 99).list,
        };

        expect(() => calcAllBrktSummaries(mockTmntFullData, records, player1)).toThrow(
          noListMsg(brktId1),
        );
      });

      it("asks no list for anything when a list is missing", () => {
        const fake1 = fakeList(brktId1, 25);

        expect(() =>
          calcAllBrktSummaries(mockTmntFullData, { [brktId1]: fake1.list }, player1),
        ).toThrow();
        expect(fake1.completed).not.toHaveBeenCalled();
        expect(fake1.earnings).not.toHaveBeenCalled();
      });
    });

    describe("when a bracket is not complete", () => {
      // no totals: the totals of an unfinished tournament are not final
      it.each<[string, FakeOpts]>([
        ["the first bracket is", { complete1: false }],
        ["the second bracket is", { complete2: false }],
        ["a handicap bracket is", { complete3: false }],
        ["the last bracket is", { complete4: false }],
        ["two brackets are", { complete1: false, complete2: false }],
      ])("returns no totals when %s not complete", (_label, opts) => {
        expect(
          calcAllBrktSummaries(mockTmntFullData, makeRecords(opts), player1),
        ).toEqual(noTotals);
      });

      it("returns no totals for a player with no refunds either", () => {
        expect(
          calcAllBrktSummaries(
            mockTmntFullData,
            makeRecords({ complete2: false }),
            player8,
          ),
        ).toEqual(noTotals);
      });

      it.each<[string, FakeOpts]>([
        ["the first bracket", { complete1: false }],
        ["the second bracket", { complete2: false }],
        ["a handicap bracket", { complete3: false }],
        ["the last bracket", { complete4: false }],
      ])("asks no list for earnings when %s is not complete", (_label, opts) => {
        // every bracket is checked before any earnings are asked for
        const { fakes, records } = makeFakes(opts);

        calcAllBrktSummaries(mockTmntFullData, records, player1);

        fakes.forEach((fake) => {
          expect(fake.earnings).not.toHaveBeenCalled();
        });
      });

      it("checks every list for completeness when they are all complete", () => {
        const { fakes, records } = makeFakes();

        calcAllBrktSummaries(mockTmntFullData, records, player1);

        fakes.forEach((fake) => {
          expect(fake.completed).toHaveBeenCalledTimes(1);
        });
      });
    });

    /*****************************************************/
    /* real bracket lists built from the mock tournament */
    /* (these need the real BracketList: run in the repo) */
    /*****************************************************/
    describe("with real bracket lists built from the mock tournament", () => {
      const resultsFor = (divId: string) =>
        players.map((p) => ({
          player_id: p.id,
          div_id: divId,
        })) as unknown as tmntGameResult[];

      // the scratch brackets' lists, unless other bracket ids are given
      const buildRecords = (brktIds: string[] = SCRATCH): brktListRecord => {
        const record: brktListRecord = {};
        const brkts = mockTmntFullData.brkts.filter((b) => brktIds.includes(b.id));
        brkts.forEach((brkt) => {
          const list = new BracketList(
            brkt.id,
            defaultPlayersPerMatch,
            brkt.games,
            Array.from({ length: brkt.games }, (_, i) => brkt.start + i),
            undefined,
            { tmntFullData: mockTmntFullData, divId: brkt.div_id },
          );
          list.updateBracketMatches(resultsFor(brkt.div_id));
          record[brkt.id] = list;
        });
        return record;
      };

      it("adds up each list's own earnings for the player", () => {
        const recs = buildRecords();

        const result = calcAllBrktSummaries(mockTmntFullData, recs, player8, SCRATCH);

        expect(result.allComplete).toBe(true);
        expect(result.earnings).toBe(
          listFor(recs, brktId1).playerEarnings(player8) +
            listFor(recs, brktId2).playerEarnings(player8),
        );
      });

      it("counts player 1's entries and refunds in the scratch brackets", () => {
        const result = calcAllBrktSummaries(
          mockTmntFullData,
          buildRecords(),
          player1,
          SCRATCH,
        );

        expect(result.allComplete).toBe(true);
        expect(result.entries).toBe(2 * P1_SCRATCH_ENTRIES);
        expect(result.entryAmount).toBe(5 * 2 * P1_SCRATCH_ENTRIES);
        expect(result.refunds).toBe(2 * P1_REFUNDS);
        expect(result.refundAmount).toBe(5 * 2 * P1_REFUNDS);
      });

      // what a player paid for is what the list seats
      it.each(ALL)("reconciles with the list: entries paid for equal the brackets each player is seated in (%s)", (brktId) => {
        // the mock seats player 1 in 8 brackets of each scratch bracket, out of 10
        // bought. That is 2 refunds, but the mock's num_refunds is 1, so 2 is set
        // here. Once the mock has 2, use mockTmntFullData in place of data
        const data = SCRATCH.includes(brktId)
          ? withEntry(player1, brktId, { num_refunds: 2 })
          : mockTmntFullData;
        const list = listFor(buildRecords([brktId]), brktId);
        const entries = data.brktEntries.filter((e) => e.brkt_id === brktId);

        expect(entries).toHaveLength(8);
        entries.forEach((entry) => {
          expect(entry.num_brackets - entry.num_refunds).toBe(
            list.playerBracketIdsSorted(entry.player_id).length,
          );
        });
      });

      it("matches the sum of each list's seats for a player with no refunds", () => {
        const recs = buildRecords();

        const result = calcAllBrktSummaries(mockTmntFullData, recs, player8, SCRATCH);

        expect(result.entries).toBe(
          listFor(recs, brktId1).playerBracketIdsSorted(player8).length +
            listFor(recs, brktId2).playerBracketIdsSorted(player8).length,
        );
      });

      it("returns no totals while games are still to be bowled", () => {
        mockedToGameTypes.mockReturnValue(mockGames.filter((g) => g.game_num <= 2));

        expect(
          calcAllBrktSummaries(mockTmntFullData, buildRecords(), player8, SCRATCH),
        ).toEqual(noTotals);
      });

      it("returns no totals before any score is entered", () => {
        mockedToGameTypes.mockReturnValue([]);

        expect(
          calcAllBrktSummaries(mockTmntFullData, buildRecords(), player8, SCRATCH),
        ).toEqual(noTotals);
      });
    });
  });
});
