/**
 * test/app/results/tmnts/brackets/payouts/tmntBrktPayoutsPage.test.tsx
 * tests src/app/results/tmnt/[tmntId]/brackets/payouts/page.tsx
 *
 * Tournament data (players, brackets, divisions, bracket entries) comes from
 * mockTmntFullData. The bracket lists are fakes: each one only has
 * allBracketsCompleted and playerEarnings, which returns a set amount per
 * player, so the totals, filters and sorts can be checked with known numbers.
 *
 * Rules:
 *   - earnings are only read from a list once allBracketsCompleted() is true;
 *     an incomplete bracket is left out of the totals
 *   - amounts are rounded down to the cent, and the All total is the sum of
 *     the rounded amounts, so it matches the single bracket page
 *     ($10 + $11.66 + $3.33 = $24.99, not $25.00)
 *   - every bracket must have a bracket list; a missing one is an error
 *   - the lists come from getBrktListRecordsWithResults, which has already
 *     applied the game results, so the page never updates the matches itself
 *
 * The mock tournament has four brackets, two in each division:
 *   1 Scratch games 1-3     2 Scratch games 4-6
 *   3 Handicap games 1-3    4 Handicap games 4-6
 *
 * Earnings used by most tests (player: brackets 1 + 2 + 3 + 4 = total):
 *   1 John Doe     0 + 10 + 25 +  0 =  35
 *   2 Jane Doe    25 + 25 +  0 + 10 =  60
 *   3 Joe Doe     10 +  0 + 25 +  0 =  35
 *   4 Jill Doe    35 +  0 +  0 + 10 =  45
 *   5 Tom Smith    0 + 25 + 35 + 10 =  70
 *   6 Tony Smith  10 +  0 + 25 +  0 =  35
 *   7 Tina Smith   0 +  0 +  0 +  0 =   0  (never shown)
 *   8 Terri Smith 60 + 35 +  0 + 25 = 120
 *
 * Players 9 (Dave Johnson) and 10 (Dana Williams) have no bracket entries,
 * as in most tournaments, where some players do not enter the brackets.
 */
import React from "react";
import { render, screen, fireEvent, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { useParams } from "next/navigation";
import BracketsPayoutsPage from "@/app/results/tmnt/[tmntId]/brackets/payouts/page";
import TmntHomeHeader from "@/app/results/tmntHeader/tmntHomeHeader";
import BracketHeader from "@/app/results/tmnt/[tmntId]/brackets/bracketHeader";
import { updateAllBracketMatches } from "@/app/results/tmnt/[tmntId]/brackets/updateAllBracketMatches";
import { useTmntFullData } from "@/hooks/useTmntFullData";
import { fetchOneTmntGameResults } from "@/redux/features/oneTmntGameResults/oneTmntGameResultsSlice";
import { getBrktOrElimName, lastFirst } from "@/lib/getName";
import { localConfig } from "@/lib/currency/const";
import { formatValueSymbSep2Dec } from "@/lib/currency/formatValue";
import type { BracketList } from "@/components/brackets/bracketListClass";
import type { brktListRecord } from "@/components/brackets/buildBrktLists";
import type { ioStatusType } from "@/redux/statusTypes";
import type { tmntGameResult } from "@/lib/types/resultsTypes";
import type { tmntFullType } from "@/lib/types/types";
import {
  mockTmntFullData,
  brktId1,
  brktId2,
  brktId3,
  brktId4,
  divId1,
  divId2,
  tmntId,
} from "../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

/**************************/
/* mocks for dependencies */
/**************************/
type MockState = {
  results: {
    loadedTmntId: string;
    requestedTmntId: string;
    loadStatus: ioStatusType;
    error: string | undefined;
    results: tmntGameResult[];
    stale: boolean;
  };
  brktListRecords: brktListRecord;
};

// filled in by beforeEach
const mockState = {} as MockState;
const mockDispatch = jest.fn();

jest.mock("react-redux", () => ({
  useDispatch: () => mockDispatch,
  useSelector: (selector: (state: MockState) => unknown) => selector(mockState),
}));

// the page only uses the store module for a type
jest.mock("@/redux/store", () => ({}));

jest.mock("@/redux/features/oneTmntGameResults/oneTmntGameResultsSlice", () => ({
  fetchOneTmntGameResults: jest.fn(
    (args: { tmntId: string; maxScore300: boolean }) => ({
      type: "results/fetch",
      payload: args,
    })
  ),
  getOneTmntGameResultsError: (s: MockState) => s.results.error,
  getOneTmntGameResultsLoadStatus: (s: MockState) => s.results.loadStatus,
  getOneTmntGameResultsRequestedTmntId: (s: MockState) => s.results.requestedTmntId,
  getOneTmntGameResultsTmntId: (s: MockState) => s.results.loadedTmntId,
  getOneTmntGameResultsStale: (s: MockState) => s.results.stale,
  selectOneTmntGameResults: (s: MockState) => s.results.results,
}));

jest.mock("@/redux/features/tmntFullData/brktListRecordsSelector", () => ({
  getBrktListRecordsWithResults: (s: MockState) => s.brktListRecords,
}));

jest.mock("@/app/results/tmnt/[tmntId]/brackets/updateAllBracketMatches", () => ({
  updateAllBracketMatches: jest.fn(),
}));

jest.mock("next/navigation", () => ({
  useParams: jest.fn(),
}));

jest.mock("next/link", () => ({
  __esModule: true,
  default: ({
    href,
    children,
    className,
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

jest.mock("@/hooks/useTmntFullData", () => ({
  useTmntFullData: jest.fn(),
}));

jest.mock("@/components/modal/waitModal", () => ({
  __esModule: true,
  default: ({ show, message }: { show: boolean; message: string }) =>
    show ? <div data-testid="wait-modal">{message}</div> : null,
}));

jest.mock("@/app/results/tmntHeader/tmntHomeHeader", () => ({
  __esModule: true,
  default: jest.fn(({ selectedTmntPageBtn }: { selectedTmntPageBtn: string }) => (
    <div data-testid="tmnt-header">{selectedTmntPageBtn}</div>
  )),
}));

jest.mock("@/app/results/tmnt/[tmntId]/brackets/bracketHeader", () => ({
  __esModule: true,
  default: jest.fn(({ selectedBrktPageBtn }: { selectedBrktPageBtn: string }) => (
    <div data-testid="bracket-header">{selectedBrktPageBtn}</div>
  )),
}));

const mockedUseParams = jest.mocked(useParams);
const mockedUseTmntFullData = jest.mocked(useTmntFullData);
const mockedUpdateAll = jest.mocked(updateAllBracketMatches);
const mockedFetchResults = jest.mocked(fetchOneTmntGameResults);
const mockedHeader = jest.mocked(TmntHomeHeader);
const mockedBracketHeader = jest.mocked(BracketHeader);

/*********************************************/
/* helpers that keep "possibly undefined" out */
/*********************************************/

// an array item that must be there; throws instead of returning undefined
const getAt = <T,>(items: readonly T[], index: number): T => {
  const item = items[index];
  if (item === undefined) {
    throw new Error(`No item at index ${String(index)}`);
  }
  return item;
};

/********************************************/
/* fixtures built from mockTmntFullData     */
/********************************************/
const { players, brkts, divs } = mockTmntFullData;

// bracket number (1-4) -> bracket id from the mock
const BRKT_IDS = { 1: brktId1, 2: brktId2, 3: brktId3, 4: brktId4 };
type BrktNum = keyof typeof BRKT_IDS;
const BRKT_NUMS: readonly BrktNum[] = [1, 2, 3, 4];
const ALL_BRKT_IDS = BRKT_NUMS.map((n) => BRKT_IDS[n]);

const OTHER_TMNT_ID = "tmt_differentid00000000000000000000";

// mock tmnt has max_score_300: true
const MAX_SCORE_300 = mockTmntFullData.tmnt.max_score_300;

// the args the page passes to fetchOneTmntGameResults
const resultsArgs = (id: string = tmntId, maxScore300: boolean = MAX_SCORE_300) => ({
  tmntId: id,
  maxScore300,
});

// tmnt data for another tmnt id and max_score_300 setting
const tmntDataFor = (id: string, maxScore300: boolean): tmntFullType => ({
  ...mockTmntFullData,
  tmnt: { ...mockTmntFullData.tmnt, id, max_score_300: maxScore300 },
});
const ERROR_HEADING = "Unable to load tournament";
const RESULTS_ERROR_HEADING = "Unable to load tournament game results";
const NO_PAYOUTS_MESSAGE = "No completed brackets";
const NOT_COMPLETE_MESSAGE = "Bracket not complete";
const NO_BRACKETS_MESSAGE = "No brackets are available for this tournament.";
const notIncludedText = (...brktIds: string[]) =>
  `Not complete, not included: ${brktIds.map((id) => brktName(id)).join(", ")}`;

// player ids with an entry in a bracket
const entryPlayerIds = (brktId: string) =>
  mockTmntFullData.brktEntries.filter((e) => e.brkt_id === brktId).map((e) => e.player_id);

// players with at least one bracket entry, and players with none
const hasBrktEntry = (playerId: string) =>
  mockTmntFullData.brktEntries.some((e) => e.player_id === playerId);
const brktPlayers = players.filter((p) => hasBrktEntry(p.id));
const nonBrktPlayers = players.filter((p) => !hasBrktEntry(p.id));

// player number (1-10) -> player from the mock
const player = (n: number) => getAt(players, n - 1);
const pid = (n: number) => player(n).id;
const nameOf = (n: number) => {
  const p = player(n);
  return lastFirst(p.first_name, p.last_name);
};

// format money the same way the page does (it truncates: 35 / 3 -> $11.66)
const money = (n: number) => formatValueSymbSep2Dec(n.toString(), localConfig);

const brktName = (brktId: string) => {
  const brkt = brkts.find((b) => b.id === brktId);
  if (!brkt) throw new Error(`no bracket ${brktId}`);
  return getBrktOrElimName(brkt, divs);
};

// player number -> earnings in one bracket list
type Earnings = Record<number, number>;

// bracket number -> earnings; a bracket left out has no earnings
type BrktEarnings = Partial<Record<BrktNum, Earnings>>;

const EARNINGS: Record<BrktNum, Earnings> = {
  1: { 2: 25, 3: 10, 4: 35, 6: 10, 8: 60 },
  2: { 1: 10, 2: 25, 5: 25, 8: 35 },
  3: { 1: 25, 3: 25, 5: 35, 6: 25 },
  4: { 2: 10, 4: 10, 5: 10, 8: 25 },
};

/***********************/
/* bracket list fakes  */
/***********************/
type EarningsFn = BracketList["playerEarnings"];
type EarningsSpy = jest.Mock<ReturnType<EarningsFn>, Parameters<EarningsFn>>;

type CompletedFn = BracketList["allBracketsCompleted"];
type CompletedSpy = jest.Mock<ReturnType<CompletedFn>, Parameters<CompletedFn>>;

type FakeList = {
  list: BracketList;
  earnings: EarningsSpy;
  completed: CompletedSpy;
};

// a list with only the members the page uses. The spies are returned beside
// the list, so the tests never pull a method off the list
const fakeList = (earnings: Earnings, complete = true): FakeList => {
  const byId = new Map<string, number>();
  Object.entries(earnings).forEach(([n, amount]) => {
    byId.set(pid(Number(n)), amount);
  });
  const earningsSpy: EarningsSpy = jest.fn<ReturnType<EarningsFn>, Parameters<EarningsFn>>(
    (playerId) => byId.get(playerId) ?? 0,
  );
  const completedSpy: CompletedSpy = jest.fn<ReturnType<CompletedFn>, Parameters<CompletedFn>>(
    () => complete,
  );
  const list = {
    playerEarnings: earningsSpy,
    allBracketsCompleted: completedSpy,
  } as unknown as BracketList;
  return { list, earnings: earningsSpy, completed: completedSpy };
};

type Fakes = Record<BrktNum, FakeList>;

// filled in by beforeEach
let fakes: Fakes;

// puts a new fake list for every bracket in the store, and returns the fakes.
// Every bracket is complete, except the bracket numbers in incomplete
const setFakes = (
  earnings: BrktEarnings = EARNINGS,
  incomplete: readonly BrktNum[] = [],
): Fakes => {
  const makeFake = (n: BrktNum) => fakeList(earnings[n] ?? {}, !incomplete.includes(n));
  fakes = { 1: makeFake(1), 2: makeFake(2), 3: makeFake(3), 4: makeFake(4) };
  mockState.brktListRecords = Object.fromEntries(
    BRKT_NUMS.map((n) => [BRKT_IDS[n], fakes[n].list]),
  );
  return fakes;
};

// takes one bracket's list out of the store
const removeList = (brktId: string) => {
  mockState.brktListRecords = Object.fromEntries(
    Object.entries(mockState.brktListRecords).filter(([id]) => id !== brktId),
  );
};

// player ids a list was asked about
const askedFor = (n: BrktNum) => fakes[n].earnings.mock.calls.map(([playerId]) => playerId);

// the page only passes the results along, so minimal results will do
const tmntResults = players.map((p) => ({
  player_id: p.id,
  div_id: divId1,
})) as unknown as tmntGameResult[];

/***********/
/* helpers */
/***********/
type HookResult = ReturnType<typeof useTmntFullData>;
type RetryFn = HookResult["retry"];

const retryMock = jest.fn<ReturnType<RetryFn>, Parameters<RetryFn>>();

// the real hook returns a blank tournament while nothing is loaded
const blankTmntData = (): tmntFullType => ({
  ...mockTmntFullData,
  tmnt: { ...mockTmntFullData.tmnt, id: "" },
  brkts: [],
  brktEntries: [],
  divs: [],
  players: [],
  squads: [],
});

type HookState = Partial<Pick<HookResult, "data" | "hasData" | "failed" | "error">>;

const setHook = ({
  data = mockTmntFullData,
  hasData = true,
  failed = false,
  error,
}: HookState = {}) => {
  mockedUseTmntFullData.mockReturnValue({
    data,
    hasData,
    failed,
    error,
    retry: retryMock,
  });
};

const setHookLoading = () => {
  setHook({ data: blankTmntData(), hasData: false });
};

const setHookFailed = (error: string | undefined) => {
  setHook({ data: blankTmntData(), hasData: false, failed: true, error });
};

const setResultsState = (overrides: Partial<MockState["results"]> = {}) => {
  mockState.results = {
    loadedTmntId: tmntId,
    requestedTmntId: tmntId,
    loadStatus: "succeeded",
    error: "",
    results: tmntResults,
    stale: false,
    ...overrides,
  };
};

const setResultsLoading = () => {
  setResultsState({ loadedTmntId: "", loadStatus: "loading", results: [] });
};

const setResultsFailed = (error: string | undefined) => {
  setResultsState({
    loadedTmntId: "",
    loadStatus: "failed",
    requestedTmntId: tmntId,
    error,
    results: [],
  });
};

// the tournament with only the entries that pass keep
const withEntriesWhere = (
  keep: (entry: tmntFullType["brktEntries"][number]) => boolean,
): tmntFullType => ({
  ...mockTmntFullData,
  brktEntries: mockTmntFullData.brktEntries.filter(keep),
});

const renderPage = () => render(<BracketsPayoutsPage />);

/****************/
/* DOM helpers  */
/****************/
const getBrktGroup = () => screen.getByRole("group", { name: "Select bracket" });
const getBrktButtons = () => within(getBrktGroup()).getAllByRole("button");
const clickBrkt = (name: string) => {
  fireEvent.click(within(getBrktGroup()).getByRole("button", { name }));
};
const clickAll = () => {
  clickBrkt("All");
};

// names of the buttons marked as selected: by class, and by aria-pressed
const activeBrktButtons = () =>
  getBrktButtons()
    .filter((button) => button.classList.contains("active"))
    .map((button) => button.textContent);
const ariaPressedValues = () =>
  getBrktButtons().map((button) => button.getAttribute("aria-pressed"));

const sortBy = (name: "Name" | "Amount") => {
  fireEvent.click(screen.getByRole("button", { name }));
};

const getRows = () => screen.getAllByRole("row");
const getBodyRows = () => getRows().slice(1);
const getBodyRow = (index: number) => getAt(getBodyRows(), index);

const cellTexts = (row: HTMLElement) =>
  within(row)
    .getAllByRole("cell")
    .map((cell) => cell.textContent);

// [name, amount] for every body row, in display order
const tableRows = () => getBodyRows().map((row) => cellTexts(row));

// the expected [name, amount] rows for player numbers and amounts
const expected = (rows: [number, number][]) => rows.map(([n, amount]) => [nameOf(n), money(amount)]);

// expected rows for the default earnings
const ALL_BY_AMOUNT: [number, number][] = [
  [8, 120],
  [5, 70],
  [2, 60],
  [4, 45],
  [3, 35],
  [1, 35],
  [6, 35],
];
const ALL_BY_NAME: [number, number][] = [
  [2, 60],
  [4, 45],
  [3, 35],
  [1, 35],
  [8, 120],
  [5, 70],
  [6, 35],
];
// one bracket, highest first; the same amount is in name order
const BRKT_BY_AMOUNT: Record<BrktNum, [number, number][]> = {
  1: [
    [8, 60],
    [4, 35],
    [2, 25],
    [3, 10],
    [6, 10],
  ],
  2: [
    [8, 35],
    [2, 25],
    [5, 25],
    [1, 10],
  ],
  3: [
    [5, 35],
    [3, 25],
    [1, 25],
    [6, 25],
  ],
  4: [
    [8, 25],
    [2, 10],
    [4, 10],
    [5, 10],
  ],
};
const BRKT1_BY_NAME: [number, number][] = [
  [2, 25],
  [4, 35],
  [3, 10],
  [8, 60],
  [6, 10],
];
// totals of brackets 1 and 2 only
const SCRATCH_BY_AMOUNT: [number, number][] = [
  [8, 95],
  [2, 50],
  [4, 35],
  [5, 25],
  [3, 10],
  [1, 10],
  [6, 10],
];

describe("BracketsPayoutsPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedUseParams.mockReturnValue({ tmntId });
    setFakes();
    setHook();
    setResultsState();
  });

  describe("fixture sanity check", () => {
    it("mock tournament has four brackets, two in each division", () => {
      expect(brkts.map((b) => b.id)).toEqual(ALL_BRKT_IDS);
      expect(brkts.map((b) => b.div_id)).toEqual([divId1, divId1, divId2, divId2]);
    });

    it("the brackets have different names", () => {
      // brackets 1 and 3 (and 2 and 4) are for the same games, so the names
      // are only different because of the division
      expect(new Set(ALL_BRKT_IDS.map(brktName)).size).toBe(ALL_BRKT_IDS.length);
    });

    it("players 1-8 each have an entry in every bracket", () => {
      expect(brktPlayers.map((p) => p.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map(pid));
      brktPlayers.forEach((p) => {
        const brktIds = mockTmntFullData.brktEntries
          .filter((e) => e.player_id === p.id)
          .map((e) => e.brkt_id);
        expect(brktIds).toEqual(ALL_BRKT_IDS);
      });
      ALL_BRKT_IDS.forEach((brktId) => {
        expect(entryPlayerIds(brktId)).toHaveLength(8);
      });
    });

    it("players 9 and 10 are not entered in any bracket", () => {
      expect(nonBrktPlayers.map((p) => p.id)).toEqual([pid(9), pid(10)]);
    });

    it("mock players have unique ids and names", () => {
      expect(new Set(players.map((p) => p.id)).size).toBe(players.length);
      expect(new Set(players.map((_p, i) => nameOf(i + 1))).size).toBe(players.length);
    });

    it("the fake lists return the earnings set for each player", () => {
      expect(BRKT_NUMS.map((n) => fakes[n].list.playerEarnings(pid(8)))).toEqual([60, 35, 0, 25]);
      expect(BRKT_NUMS.map((n) => fakes[n].list.playerEarnings(pid(7)))).toEqual([0, 0, 0, 0]);
    });

    it("the expected totals are the sum of each player's bracket earnings", () => {
      ALL_BY_AMOUNT.forEach(([n, total]) => {
        const sum = BRKT_NUMS.reduce((acc, b) => acc + (EARNINGS[b][n] ?? 0), 0);
        expect(sum).toBe(total);
      });
    });
  });

  describe("data requests", () => {
    it("requests the tournament data using the tmntId from the route params", () => {
      renderPage();
      expect(mockedUseTmntFullData).toHaveBeenCalledWith(tmntId);
    });

    it("does not request anything when the results are already loaded for this tournament", () => {
      renderPage();
      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("fetches the results when none are loaded", () => {
      setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
      renderPage();

      expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
      expect(mockDispatch).toHaveBeenCalledTimes(1);
      expect(mockDispatch).toHaveBeenCalledWith({
        type: "results/fetch",
        payload: resultsArgs(),
      });
    });

    it("fetches the results when a different tournament's results are loaded", () => {
      setResultsState({ loadedTmntId: OTHER_TMNT_ID, results: [] });
      renderPage();

      expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
    });

    it("does not fetch the results while a request is already loading", () => {
      setResultsLoading();
      renderPage();

      expect(mockedFetchResults).not.toHaveBeenCalled();
    });

    it("does not fetch the results again when the request for this tournament failed", () => {
      setResultsFailed("Games service down");
      renderPage();

      expect(mockedFetchResults).not.toHaveBeenCalled();
    });

    it("fetches the results when a previous failure was for a different tournament", () => {
      setResultsState({
        loadedTmntId: "",
        loadStatus: "failed",
        requestedTmntId: OTHER_TMNT_ID,
        results: [],
      });
      renderPage();

      expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
    });

    it("does not request the results while the tournament is still loading", () => {
      setHookLoading();
      setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
      renderPage();

      expect(mockedFetchResults).not.toHaveBeenCalled();
      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("does not request the results when the tournament failed to load", () => {
      setHookFailed("Network error");
      setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
      renderPage();

      expect(mockedFetchResults).not.toHaveBeenCalled();
    });

    it("fetches the results once the tournament finishes loading", () => {
      setHookLoading();
      setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
      const { rerender } = renderPage();
      expect(mockedFetchResults).not.toHaveBeenCalled();

      setHook();
      rerender(<BracketsPayoutsPage />);

      expect(mockedFetchResults).toHaveBeenCalledTimes(1);
      expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
    });

    it("does not fetch the results while the tournament data is for a different tournament", () => {
      setHook({ data: tmntDataFor(OTHER_TMNT_ID, true) });
      setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
      renderPage();

      expect(mockedFetchResults).not.toHaveBeenCalled();
    });

    it("passes the tournament's max_score_300 setting (true) to the results fetch", () => {
      expect(MAX_SCORE_300).toBe(true);
      setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
      renderPage();

      expect(mockedFetchResults).toHaveBeenCalledWith({
        tmntId,
        maxScore300: true,
      });
    });

    it("passes max_score_300 false when the tournament has it turned off", () => {
      setHook({ data: tmntDataFor(tmntId, false) });
      setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
      renderPage();

      expect(mockedFetchResults).toHaveBeenCalledWith({
        tmntId,
        maxScore300: false,
      });
      expect(mockDispatch).toHaveBeenCalledWith({
        type: "results/fetch",
        payload: { tmntId, maxScore300: false },
      });
    });

    it("requests the new tournament's data, then its results once that data loads, when the route changes", () => {
      const { rerender } = renderPage();
      expect(mockDispatch).not.toHaveBeenCalled();

      // route changed, but the hook still has the old tournament
      mockedUseParams.mockReturnValue({ tmntId: OTHER_TMNT_ID });
      rerender(<BracketsPayoutsPage />);

      expect(mockedUseTmntFullData).toHaveBeenLastCalledWith(OTHER_TMNT_ID);
      expect(mockedFetchResults).not.toHaveBeenCalled();

      // the new tournament's data arrives
      setHook({ data: tmntDataFor(OTHER_TMNT_ID, false) });
      rerender(<BracketsPayoutsPage />);

      expect(mockedFetchResults).toHaveBeenCalledTimes(1);
      expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs(OTHER_TMNT_ID, false));
    });
  });

  describe("stale results (scores saved since they were loaded)", () => {
    describe("refetching", () => {
      it("refetches the results when this tournament's results are stale", () => {
        setResultsState({ stale: true });
        renderPage();

        expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
        expect(mockDispatch).toHaveBeenCalledTimes(1);
        expect(mockDispatch).toHaveBeenCalledWith({
          type: "results/fetch",
          payload: resultsArgs(),
        });
      });

      it("refetches stale results with the tournament's max_score_300 setting", () => {
        setHook({ data: tmntDataFor(tmntId, false) });
        setResultsState({ stale: true });
        renderPage();

        expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs(tmntId, false));
      });

      it("does not refetch stale results while a request is already loading", () => {
        setResultsState({ stale: true, loadStatus: "loading" });
        renderPage();

        expect(mockedFetchResults).not.toHaveBeenCalled();
      });

      it("refetches stale results even when the last request for this tournament failed", () => {
        setResultsState({
          stale: true,
          loadStatus: "failed",
          requestedTmntId: tmntId,
          error: "DB error",
        });
        renderPage();

        expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
        expect(mockDispatch).toHaveBeenCalledTimes(1);
      });

      it("does not keep retrying when the stale refetch fails again", () => {
        setResultsState({
          stale: true,
          loadStatus: "failed",
          requestedTmntId: tmntId,
          error: "DB error",
        });
        const { rerender } = renderPage();
        expect(mockDispatch).toHaveBeenCalledTimes(1);

        // fetch pending: loading, stale cleared
        setResultsState({ stale: false, loadStatus: "loading" });
        rerender(<BracketsPayoutsPage />);

        // fetch rejected again: stale stays false
        setResultsState({
          stale: false,
          loadStatus: "failed",
          requestedTmntId: tmntId,
          error: "DB error",
        });
        rerender(<BracketsPayoutsPage />);

        expect(mockDispatch).toHaveBeenCalledTimes(1);
      });

      it("refetches when the results become stale while the page is showing", () => {
        const { rerender } = renderPage();
        expect(mockDispatch).not.toHaveBeenCalled();

        setResultsState({ stale: true });
        rerender(<BracketsPayoutsPage />);

        expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
        expect(mockDispatch).toHaveBeenCalledTimes(1);
      });

      it("does not refetch again once the refetch has started", () => {
        setResultsState({ stale: true });
        const { rerender } = renderPage();
        expect(mockDispatch).toHaveBeenCalledTimes(1);

        // fetch pending: loading, stale cleared
        setResultsState({ stale: false, loadStatus: "loading" });
        rerender(<BracketsPayoutsPage />);

        // fetch fulfilled
        setResultsState({ stale: false, loadStatus: "succeeded" });
        rerender(<BracketsPayoutsPage />);

        expect(mockDispatch).toHaveBeenCalledTimes(1);
      });

      it("does not refetch stale results when the tournament has no brackets", () => {
        setHook({ data: { ...mockTmntFullData, brkts: [] } });
        setResultsState({ stale: true });
        renderPage();

        expect(mockedFetchResults).not.toHaveBeenCalled();
      });
    });

    describe("what is shown", () => {
      it("shows Refreshing..., not the old payouts, while stale results are refetched", () => {
        setResultsState({ stale: true });
        renderPage();

        expect(screen.getByTestId("wait-modal")).toHaveTextContent("Refreshing...");
        expect(screen.queryByRole("table")).not.toBeInTheDocument();
        expect(screen.queryByTestId("tmnt-header")).not.toBeInTheDocument();
        expect(screen.queryByRole("group", { name: "Select bracket" })).not.toBeInTheDocument();
      });

      it("shows Refreshing..., not the old payouts, while the results refetch is loading", () => {
        setResultsState({ loadStatus: "loading" });
        renderPage();

        expect(screen.getByTestId("wait-modal")).toHaveTextContent("Refreshing...");
        expect(screen.queryByRole("table")).not.toBeInTheDocument();
      });

      it("shows Refreshing..., not No completed brackets, while stale results are refetched", () => {
        setFakes({});
        setResultsState({ stale: true });
        renderPage();

        expect(screen.getByTestId("wait-modal")).toHaveTextContent("Refreshing...");
        expect(screen.queryByText(NO_PAYOUTS_MESSAGE)).not.toBeInTheDocument();
      });

      it("shows Loading..., not Refreshing..., while another tournament's results are loaded", () => {
        setResultsState({ loadedTmntId: OTHER_TMNT_ID, loadStatus: "loading" });
        renderPage();

        expect(screen.getByTestId("wait-modal")).toHaveTextContent("Loading...");
      });

      it("does not show Refreshing... when a different tournament's request is loading", () => {
        setResultsState({ loadStatus: "loading", requestedTmntId: OTHER_TMNT_ID });
        renderPage();

        expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
        expect(tableRows()).toEqual(expected(ALL_BY_AMOUNT));
      });

      it("shows the old payouts, not Refreshing..., when the refetch failed", () => {
        setResultsState({
          loadStatus: "failed",
          requestedTmntId: tmntId,
          error: "DB error",
        });
        renderPage();

        expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
        expect(screen.queryByText("DB error")).not.toBeInTheDocument();
        expect(tableRows()).toEqual(expected(ALL_BY_AMOUNT));
      });

      it("shows the no brackets message, not Refreshing..., for a tournament with no brackets", () => {
        setHook({ data: { ...mockTmntFullData, brkts: [] } });
        setResultsState({ stale: true });
        renderPage();

        expect(screen.getByText(NO_BRACKETS_MESSAGE)).toBeInTheDocument();
        expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
      });

      it("shows the new payouts once the refetch finishes", () => {
        setResultsState({ stale: true });
        const { rerender } = renderPage();
        expect(screen.getByTestId("wait-modal")).toHaveTextContent("Refreshing...");

        // fetch pending: loading, stale cleared
        setResultsState({ stale: false, loadStatus: "loading" });
        rerender(<BracketsPayoutsPage />);
        expect(screen.getByTestId("wait-modal")).toHaveTextContent("Refreshing...");

        // fetch fulfilled: getBrktListRecordsWithResults rebuilds the lists
        // with the corrected scores, so the earnings change
        const newFakes = setFakes({ 1: { 7: 25 }, 4: { 7: 10 } });
        setResultsState({ results: [...tmntResults] });
        rerender(<BracketsPayoutsPage />);

        expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
        expect(newFakes[1].earnings).toHaveBeenCalled();
        expect(tableRows()).toEqual(expected([[7, 35]]));
      });

      it("keeps the selected bracket and the sort after a refresh", () => {
        const { rerender } = renderPage();
        clickBrkt(brktName(brktId1));
        sortBy("Name");

        setResultsState({ stale: true });
        rerender(<BracketsPayoutsPage />);
        expect(screen.getByTestId("wait-modal")).toHaveTextContent("Refreshing...");

        setResultsState({ results: [...tmntResults] });
        rerender(<BracketsPayoutsPage />);

        expect(
          within(getBrktGroup()).getByRole("button", { name: brktName(brktId1), pressed: true }),
        ).toBeInTheDocument();
        expect(tableRows()).toEqual(expected(BRKT1_BY_NAME));
      });
    });
  });

  describe("tournament loading and error", () => {
    it("shows the wait modal while the tournament is loading", () => {
      setHookLoading();
      renderPage();

      expect(screen.getByTestId("wait-modal")).toHaveTextContent("Loading...");
      expect(screen.queryByTestId("tmnt-header")).not.toBeInTheDocument();
      expect(screen.queryByRole("group", { name: "Select bracket" })).not.toBeInTheDocument();
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
    });

    it("shows a generic error message when the tournament failed to load", () => {
      setHookFailed("Network error");
      renderPage();

      expect(screen.getByRole("heading", { level: 4, name: ERROR_HEADING })).toBeInTheDocument();
      expect(
        screen.getByText(`An error occurred while loading the tournament with id: ${tmntId}.`),
      ).toBeInTheDocument();
      expect(screen.queryByText("Network error")).not.toBeInTheDocument();
      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
    });

    it("shows the generic error message when failed but there is no error message", () => {
      setHookFailed(undefined);
      renderPage();

      expect(
        screen.getByText(`An error occurred while loading the tournament with id: ${tmntId}.`),
      ).toBeInTheDocument();
    });

    it("shows the missing data message when the error mentions a missing required child", () => {
      setHookFailed("Tournament has a missing required child: events");
      renderPage();

      expect(screen.getByText(`Tournament with id: ${tmntId} is missing data.`)).toBeInTheDocument();
    });

    it("shows the page, not the error, when failed is set but the tournament has data", () => {
      setHook({ failed: true, error: "stale error" });
      renderPage();

      expect(screen.queryByText(ERROR_HEADING)).not.toBeInTheDocument();
      expect(screen.getByRole("table")).toBeInTheDocument();
    });

    it("calls the hook's retry (and does not dispatch) when Retry is clicked", () => {
      setHookFailed("boom");
      renderPage();

      fireEvent.click(screen.getByRole("button", { name: "Retry" }));

      expect(retryMock).toHaveBeenCalledTimes(1);
      expect(mockDispatch).not.toHaveBeenCalled();
    });
  });

  describe("results loading and error", () => {
    it("shows the wait modal while the results are loading", () => {
      setResultsLoading();
      renderPage();

      expect(screen.getByTestId("wait-modal")).toHaveTextContent("Loading...");
      expect(screen.queryByTestId("tmnt-header")).not.toBeInTheDocument();
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
    });

    it("shows the wait modal when only a different tournament's results are loaded", () => {
      setResultsState({ loadedTmntId: OTHER_TMNT_ID });
      renderPage();

      expect(screen.getByTestId("wait-modal")).toBeInTheDocument();
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
    });

    it("shows the results error from the slice when loading the results failed", () => {
      setResultsFailed("Games service down");
      renderPage();

      expect(
        screen.getByRole("heading", { level: 4, name: RESULTS_ERROR_HEADING }),
      ).toBeInTheDocument();
      expect(screen.queryByRole("heading", { name: ERROR_HEADING })).not.toBeInTheDocument();
      expect(screen.getByText("Games service down")).toBeInTheDocument();
      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
    });

    it.each([
      ["undefined", undefined],
      ["an empty string", ""],
    ])("shows a default message when the results error is %s", (_label, error) => {
      setResultsFailed(error);
      renderPage();

      expect(
        screen.getByText(`An error occurred while loading game results for tournament with id: ${tmntId}.`),
      ).toBeInTheDocument();
    });

    it("dispatches fetchOneTmntGameResults when Retry is clicked", () => {
      setResultsFailed("Games service down");
      renderPage();
      expect(mockDispatch).not.toHaveBeenCalled();

      fireEvent.click(screen.getByRole("button", { name: "Retry" }));

      expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
      expect(mockDispatch).toHaveBeenCalledTimes(1);
      expect(mockDispatch).toHaveBeenCalledWith({
        type: "results/fetch",
        payload: resultsArgs(),
      });
      expect(retryMock).not.toHaveBeenCalled();
    });

    it("Retry passes the tournament's max_score_300 setting", () => {
      setHook({ data: tmntDataFor(tmntId, false) });
      setResultsFailed("Games service down");
      renderPage();

      fireEvent.click(screen.getByRole("button", { name: "Retry" }));

      expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs(tmntId, false));
      expect(mockDispatch).toHaveBeenCalledTimes(1);
    });

    it("Retry does not fetch while the tournament data is for a different tournament", () => {
      setHook({ data: tmntDataFor(OTHER_TMNT_ID, true) });
      setResultsFailed("Games service down");
      renderPage();

      fireEvent.click(screen.getByRole("button", { name: "Retry" }));

      expect(mockedFetchResults).not.toHaveBeenCalled();
      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("shows the wait modal, not the error, when the failure was for a different tournament", () => {
      setResultsState({
        loadedTmntId: "",
        loadStatus: "failed",
        requestedTmntId: OTHER_TMNT_ID,
        error: "some other error",
        results: [],
      });
      renderPage();

      expect(screen.queryByText("some other error")).not.toBeInTheDocument();
      expect(screen.getByTestId("wait-modal")).toBeInTheDocument();
    });

    it("keeps showing this tournament's payouts when a later request for them failed", () => {
      setResultsState({ loadStatus: "failed", error: "Games service down" });
      renderPage();

      expect(screen.queryByText("Games service down")).not.toBeInTheDocument();
      expect(getBodyRows()).toHaveLength(ALL_BY_AMOUNT.length);
    });

    it("shows the tournament error before the results error when both failed", () => {
      setHookFailed("Network error");
      setResultsFailed("Games service down");
      renderPage();

      expect(
        screen.getByText(`An error occurred while loading the tournament with id: ${tmntId}.`),
      ).toBeInTheDocument();
      expect(screen.queryByText("Games service down")).not.toBeInTheDocument();
      expect(
        screen.queryByRole("heading", { name: RESULTS_ERROR_HEADING }),
      ).not.toBeInTheDocument();
    });

    it("shows the wait modal, not the results error, while the tournament is still loading", () => {
      setHookLoading();
      setResultsFailed("Games service down");
      renderPage();

      expect(screen.getByTestId("wait-modal")).toBeInTheDocument();
      expect(screen.queryByText("Games service down")).not.toBeInTheDocument();
    });
  });

  describe("headers", () => {
    it("renders the tournament header with the tournament data and Brackets selected", () => {
      renderPage();

      expect(screen.getByTestId("tmnt-header")).toHaveTextContent("Brackets");
      const [props] = getAt(mockedHeader.mock.calls, 0);
      expect(props.tmntFullData).toBe(mockTmntFullData);
      expect(props.selectedTmntPageBtn).toBe("Brackets");
    });

    it("renders the bracket header with the tournament data and Payouts selected", () => {
      renderPage();

      expect(screen.getByTestId("bracket-header")).toHaveTextContent("Payouts");
      const [props] = getAt(mockedBracketHeader.mock.calls, 0);
      expect(props.tmntFullData).toBe(mockTmntFullData);
      expect(props.selectedBrktPageBtn).toBe("Payouts");
    });

    it("does not render a wait modal or an error when everything is loaded", () => {
      renderPage();

      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
      expect(screen.queryByText(ERROR_HEADING)).not.toBeInTheDocument();
    });
  });

  describe("bracket buttons", () => {
    it("renders All, then one button per bracket named with getBrktOrElimName", () => {
      renderPage();

      expect(getBrktButtons().map((b) => b.textContent)).toEqual([
        "All",
        ...ALL_BRKT_IDS.map(brktName),
      ]);
    });

    it("selects only All when the page opens", () => {
      renderPage();

      expect(activeBrktButtons()).toEqual(["All"]);
      expect(ariaPressedValues()).toEqual(["true", "false", "false", "false", "false"]);
    });

    it.each(BRKT_NUMS)("selects only bracket %i when its button is clicked", (n) => {
      renderPage();

      clickBrkt(brktName(BRKT_IDS[n]));

      expect(activeBrktButtons()).toEqual([brktName(BRKT_IDS[n])]);
      expect(ariaPressedValues()).toEqual([
        "false",
        ...BRKT_NUMS.map((other) => (other === n ? "true" : "false")),
      ]);
    });

    it("moves the selection from one bracket to another", () => {
      renderPage();

      clickBrkt(brktName(brktId1));
      clickBrkt(brktName(brktId3));

      expect(activeBrktButtons()).toEqual([brktName(brktId3)]);
      expect(
        within(getBrktGroup()).getByRole("button", { name: brktName(brktId3), pressed: true }),
      ).toBeInTheDocument();
      expect(within(getBrktGroup()).getAllByRole("button", { pressed: true })).toHaveLength(1);
    });

    it("selects All again when All is clicked", () => {
      renderPage();

      clickBrkt(brktName(brktId1));
      clickAll();

      expect(activeBrktButtons()).toEqual(["All"]);
      expect(ariaPressedValues()).toEqual(["true", "false", "false", "false", "false"]);
    });

    it("the bracket buttons are plain buttons, so they do not submit a form", () => {
      renderPage();

      getBrktButtons().forEach((button) => {
        expect(button).toHaveAttribute("type", "button");
      });
    });
  });

  // jsdom does no layout, so these check the classes and styles that make the
  // table scroll and the headers stick, not the scrolling itself
  describe("scroll box and sticky headers", () => {
    const getScrollBox = () => screen.getByTestId("payouts-scroll");

    it("renders the table inside a box that scrolls both ways", () => {
      renderPage();

      expect(getScrollBox()).toHaveClass("overflow-auto");
      expect(getScrollBox()).toContainElement(screen.getByRole("table"));
    });

    it("makes the column headers sticky", () => {
      renderPage();

      // the thead is the first rowgroup in the table
      const thead = getAt(screen.getAllByRole("rowgroup"), 0);
      expect(thead).toContainElement(screen.getByRole("button", { name: "Amount" }));
      expect(thead).toHaveStyle({ position: "sticky", top: "0px", zIndex: "1" });
    });

    it("keeps the bracket buttons and the not included note outside the scroll box", () => {
      setFakes(EARNINGS, [2]);
      renderPage();

      expect(getScrollBox()).not.toContainElement(getBrktGroup());
      expect(getScrollBox()).not.toContainElement(screen.getByText(notIncludedText(brktId2)));
    });

    it("shows the no completed brackets message in the scroll box", () => {
      setFakes({});
      renderPage();

      expect(getScrollBox()).toContainElement(screen.getByText(NO_PAYOUTS_MESSAGE));
    });

    it("shows the bracket not complete message in the scroll box", () => {
      setFakes(EARNINGS, [4]);
      renderPage();
      clickBrkt(brktName(brktId4));

      expect(getScrollBox()).toContainElement(screen.getByText(NOT_COMPLETE_MESSAGE));
    });
  });

  describe("payout table", () => {
    it("renders Name and Amount column headers as sort buttons", () => {
      renderPage();

      const headers = within(getAt(getRows(), 0)).getAllByRole("columnheader");
      expect(headers.map((h) => h.textContent)).toEqual(["Name", "Amount"]);
      expect(within(getAt(headers, 0)).getByRole("button", { name: "Name" })).toBeInTheDocument();
      expect(within(getAt(headers, 1)).getByRole("button", { name: "Amount" })).toBeInTheDocument();
    });

    it("shows each player's total across all brackets, highest first", () => {
      renderPage();

      expect(tableRows()).toEqual(expected(ALL_BY_AMOUNT));
    });

    it("does not show a player who won nothing", () => {
      renderPage();

      expect(screen.queryByText(nameOf(7))).not.toBeInTheDocument();
    });

    it("shows one row per player in the All view, even when they won in several brackets", () => {
      renderPage();

      // players 2, 5 and 8 each won in three brackets
      [2, 5, 8].forEach((n) => {
        expect(screen.getAllByText(nameOf(n))).toHaveLength(1);
      });
    });

    it("links each name to the player's brackets page", () => {
      renderPage();

      expect(screen.getByRole("link", { name: nameOf(8) })).toHaveAttribute(
        "href",
        `/results/tmnt/${tmntId}/brackets/player/${pid(8)}`,
      );
    });

    it("renders one link per row, in display order", () => {
      renderPage();

      const links = screen.getAllByRole("link");
      expect(links.map((link) => link.textContent)).toEqual(ALL_BY_AMOUNT.map(([n]) => nameOf(n)));
      expect(links.map((link) => link.getAttribute("href"))).toEqual(
        ALL_BY_AMOUNT.map(([n]) => `/results/tmnt/${tmntId}/brackets/player/${pid(n)}`),
      );
    });

    it("formats the amount with the currency formatter", () => {
      renderPage();

      expect(cellTexts(getBodyRow(0))).toEqual([nameOf(8), money(120)]);
      expect(money(120)).toBe("$120.00");
    });

    it("formats an amount with thousands separators", () => {
      setFakes({ 1: { 8: 1200 }, 2: { 8: 34.5 } });
      renderPage();

      expect(tableRows()).toEqual([[nameOf(8), money(1234.5)]]);
      expect(money(1234.5)).toBe("$1,234.50");
    });

    it("formats a split prize the same way the formatter does (it truncates)", () => {
      // three players tied in a final share first + second
      setFakes({ 1: { 3: 35 / 3 } });
      renderPage();

      expect(tableRows()).toEqual([[nameOf(3), money(35 / 3)]]);
      expect(money(35 / 3)).toBe("$11.66");
    });

    it("adds the rounded down amounts, so the total matches each bracket", () => {
      const split = { 3: 35 / 3 };
      setFakes({ 1: split, 2: split, 3: split, 4: split });
      renderPage();

      // $11.66 x 4, not 46.666... rounded down
      expect(tableRows()).toEqual([[nameOf(3), "$46.64"]]);
    });

    it("totals $10 + 35/3 and 10/3 as $24.99, the sum of the amounts on each bracket", () => {
      setFakes({ 1: { 3: 10 + 35 / 3 }, 2: { 3: 10 / 3 } });
      renderPage();

      expect(tableRows()).toEqual([[nameOf(3), "$24.99"]]);

      clickBrkt(brktName(brktId1));
      expect(tableRows()).toEqual([[nameOf(3), "$21.66"]]);

      clickBrkt(brktName(brktId2));
      expect(tableRows()).toEqual([[nameOf(3), "$3.33"]]);
    });

    it("does not lose a cent to floating point when rounding down", () => {
      // 0.29 is stored as 0.28999..., which must still show as $0.29
      setFakes({ 1: { 3: 0.29 }, 2: { 3: 0.7 } });
      renderPage();

      expect(tableRows()).toEqual([[nameOf(3), "$0.99"]]);
    });

    it("leaves out a player whose amount rounds down to $0.00", () => {
      setFakes({ 1: { 3: 0.004, 8: 25 } });
      renderPage();

      expect(tableRows()).toEqual(expected([[8, 25]]));
    });
  });

  describe("one bracket", () => {
    it.each(BRKT_NUMS)("shows only bracket %i's earnings, highest first", (n) => {
      renderPage();

      clickBrkt(brktName(BRKT_IDS[n]));

      expect(tableRows()).toEqual(expected(BRKT_BY_AMOUNT[n]));
    });

    it("does not mix the scratch and handicap brackets for the same games", () => {
      renderPage();

      // Tom Smith won in handicap games 1-3, but not in scratch games 1-3
      clickBrkt(brktName(brktId1));
      expect(screen.queryByText(nameOf(5))).not.toBeInTheDocument();

      clickBrkt(brktName(brktId3));
      expect(cellTexts(getBodyRow(0))).toEqual([nameOf(5), money(35)]);
      // Terri Smith won in scratch games 1-3, but not in handicap games 1-3
      expect(screen.queryByText(nameOf(8))).not.toBeInTheDocument();
    });

    it("puts players with the same amount in name order", () => {
      renderPage();

      clickBrkt(brktName(brktId3));

      // John, Joe and Tony all have $25: Joe Doe, John Doe, Tony Smith
      expect(tableRows().slice(1)).toEqual(
        expected([
          [3, 25],
          [1, 25],
          [6, 25],
        ]),
      );
    });

    it("does not show players who won nothing in that bracket", () => {
      renderPage();

      clickBrkt(brktName(brktId1));

      expect(screen.queryByText(nameOf(1))).not.toBeInTheDocument();
      expect(screen.queryByText(nameOf(5))).not.toBeInTheDocument();
      expect(screen.queryByText(nameOf(7))).not.toBeInTheDocument();
    });

    it("shows the totals again when All is clicked", () => {
      renderPage();

      clickBrkt(brktName(brktId2));
      clickAll();

      expect(tableRows()).toEqual(expected(ALL_BY_AMOUNT));
    });

    it("does not change the totals or the bracket amounts when switching back and forth", () => {
      renderPage();

      clickBrkt(brktName(brktId1));
      clickAll();
      clickBrkt(brktName(brktId1));
      expect(tableRows()).toEqual(expected(BRKT_BY_AMOUNT[1]));

      clickAll();
      clickBrkt(brktName(brktId4));
      clickAll();
      expect(tableRows()).toEqual(expected(ALL_BY_AMOUNT));
    });

    it("shows the no completed brackets message when nobody won anything in that bracket", () => {
      setFakes({ ...EARNINGS, 2: {} });
      renderPage();

      clickBrkt(brktName(brktId2));

      expect(screen.getByRole("heading", { level: 5, name: NO_PAYOUTS_MESSAGE })).toBeInTheDocument();
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
      // the buttons stay, so another bracket can be picked
      expect(getBrktButtons()).toHaveLength(ALL_BRKT_IDS.length + 1);
    });

    it("shows the table again when a bracket with payouts is picked", () => {
      setFakes({ ...EARNINGS, 2: {} });
      renderPage();

      clickBrkt(brktName(brktId2));
      clickBrkt(brktName(brktId1));

      expect(tableRows()).toEqual(expected(BRKT_BY_AMOUNT[1]));
    });
  });

  describe("sorting", () => {
    it("sorts by amount, highest first, when the page opens", () => {
      renderPage();

      const amounts = tableRows().map((cells) => cells[1]);
      expect(amounts).toEqual(ALL_BY_AMOUNT.map(([, amount]) => money(amount)));
    });

    it("sorts by name when Name is clicked", () => {
      renderPage();

      sortBy("Name");

      expect(tableRows()).toEqual(expected(ALL_BY_NAME));
    });

    it("sorts by amount again when Amount is clicked", () => {
      renderPage();

      sortBy("Name");
      sortBy("Amount");

      expect(tableRows()).toEqual(expected(ALL_BY_AMOUNT));
    });

    it("puts players with the same amount in name order", () => {
      renderPage();

      // John, Joe and Tony all have $35: Joe Doe, John Doe, Tony Smith
      expect(tableRows().slice(4)).toEqual(
        expected([
          [3, 35],
          [1, 35],
          [6, 35],
        ]),
      );
    });

    it("keeps the sort when a bracket is picked", () => {
      renderPage();

      sortBy("Name");
      clickBrkt(brktName(brktId1));

      expect(tableRows()).toEqual(expected(BRKT1_BY_NAME));
    });

    it("sorts names without regard to case", () => {
      const lowerCase = {
        ...mockTmntFullData,
        players: mockTmntFullData.players.map((p) =>
          p.id === pid(8) ? { ...p, last_name: "adams" } : p,
        ),
      };
      setHook({ data: lowerCase });
      renderPage();

      sortBy("Name");

      // "adams, Terri" goes before "Doe, ..."
      expect(getAt(tableRows(), 0)).toEqual([lastFirst("Terri", "adams"), money(120)]);
    });
  });

  describe("no completed brackets", () => {
    it("shows the message, and no table, when nobody has won anything yet", () => {
      setFakes({});
      renderPage();

      expect(screen.getByRole("heading", { level: 5, name: NO_PAYOUTS_MESSAGE })).toBeInTheDocument();
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Name" })).not.toBeInTheDocument();
    });

    it("still shows the headers and the bracket buttons", () => {
      setFakes({});
      renderPage();

      expect(screen.getByTestId("tmnt-header")).toBeInTheDocument();
      expect(screen.getByTestId("bracket-header")).toBeInTheDocument();
      expect(getBrktButtons()).toHaveLength(ALL_BRKT_IDS.length + 1);
    });

    it("shows the message when the tournament has no bracket entries", () => {
      setHook({ data: { ...mockTmntFullData, brktEntries: [] } });
      renderPage();

      expect(screen.getByText(NO_PAYOUTS_MESSAGE)).toBeInTheDocument();
    });

    it("does not show the message when someone has won something", () => {
      renderPage();

      expect(screen.queryByText(NO_PAYOUTS_MESSAGE)).not.toBeInTheDocument();
      expect(screen.getByRole("table")).toBeInTheDocument();
    });
  });

  describe("brackets not complete", () => {
    it("asks every list if it is complete", () => {
      renderPage();

      BRKT_NUMS.forEach((n) => {
        expect(fakes[n].completed).toHaveBeenCalled();
      });
    });

    it.each(BRKT_NUMS)("never asks list %i for earnings when it is not complete", (incomplete) => {
      setFakes(EARNINGS, [incomplete]);
      renderPage();

      BRKT_NUMS.forEach((n) => {
        expect(fakes[n].earnings).toHaveBeenCalledTimes(
          n === incomplete ? 0 : entryPlayerIds(BRKT_IDS[n]).length,
        );
      });
    });

    it("totals only the complete brackets", () => {
      setFakes(EARNINGS, [3, 4]);
      renderPage();

      expect(tableRows()).toEqual(expected(SCRATCH_BY_AMOUNT));
    });

    it.each(BRKT_NUMS)("names bracket %i when it is left out of the totals", (n) => {
      setFakes(EARNINGS, [n]);
      renderPage();

      expect(screen.getByText(notIncludedText(BRKT_IDS[n]))).toBeInTheDocument();
    });

    it("names only the incomplete brackets, in bracket order", () => {
      setFakes(EARNINGS, [4, 2]);
      renderPage();

      expect(screen.getByText(notIncludedText(brktId2, brktId4))).toBeInTheDocument();
    });

    it("names every bracket when none are complete", () => {
      setFakes(EARNINGS, BRKT_NUMS);
      renderPage();

      expect(screen.getByText(notIncludedText(...ALL_BRKT_IDS))).toBeInTheDocument();
    });

    it("does not show the not included note when every bracket is complete", () => {
      renderPage();

      expect(screen.queryByText(/Not complete, not included/)).not.toBeInTheDocument();
    });

    it("shows the not included note only in the All view", () => {
      setFakes(EARNINGS, [2]);
      renderPage();

      clickBrkt(brktName(brktId1));
      expect(screen.queryByText(/Not complete, not included/)).not.toBeInTheDocument();
      expect(tableRows()).toEqual(expected(BRKT_BY_AMOUNT[1]));

      clickAll();
      expect(screen.getByText(notIncludedText(brktId2))).toBeInTheDocument();
    });

    it("shows Bracket not complete, and no table, when an incomplete bracket is picked", () => {
      setFakes(EARNINGS, [4]);
      renderPage();

      clickBrkt(brktName(brktId4));

      expect(
        screen.getByRole("heading", { level: 5, name: NOT_COMPLETE_MESSAGE }),
      ).toBeInTheDocument();
      expect(screen.queryByText(NO_PAYOUTS_MESSAGE)).not.toBeInTheDocument();
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
      expect(getBrktButtons()).toHaveLength(ALL_BRKT_IDS.length + 1);
    });

    it("shows No completed brackets in the All view when no bracket is complete", () => {
      setFakes(EARNINGS, BRKT_NUMS);
      renderPage();

      expect(
        screen.getByRole("heading", { level: 5, name: NO_PAYOUTS_MESSAGE }),
      ).toBeInTheDocument();
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
      BRKT_NUMS.forEach((n) => {
        expect(fakes[n].earnings).not.toHaveBeenCalled();
      });
    });

    it("adds each bracket to the totals once it is complete", () => {
      setFakes(EARNINGS, [2, 3, 4]);
      const { rerender } = renderPage();
      expect(tableRows()).toEqual(expected(BRKT_BY_AMOUNT[1]));

      setFakes(EARNINGS, [3, 4]);
      rerender(<BracketsPayoutsPage />);
      expect(tableRows()).toEqual(expected(SCRATCH_BY_AMOUNT));
      expect(screen.getByText(notIncludedText(brktId3, brktId4))).toBeInTheDocument();

      setFakes();
      rerender(<BracketsPayoutsPage />);
      expect(tableRows()).toEqual(expected(ALL_BY_AMOUNT));
      expect(screen.queryByText(/Not complete, not included/)).not.toBeInTheDocument();
    });

    it("shows the payouts of the picked bracket once it is complete", () => {
      setFakes(EARNINGS, [3]);
      const { rerender } = renderPage();
      clickBrkt(brktName(brktId3));
      expect(screen.getByText(NOT_COMPLETE_MESSAGE)).toBeInTheDocument();

      setFakes();
      rerender(<BracketsPayoutsPage />);

      expect(screen.queryByText(NOT_COMPLETE_MESSAGE)).not.toBeInTheDocument();
      expect(tableRows()).toEqual(expected(BRKT_BY_AMOUNT[3]));
    });
  });

  describe("missing bracket list", () => {
    const missingListMsg = (brktId: string) =>
      `Bracket list with bracket definition id ${brktId} not found.`;

    it.each(BRKT_NUMS)("shows an error when only bracket %i has no bracket list", (n) => {
      removeList(BRKT_IDS[n]);
      renderPage();

      expect(screen.getByRole("alert")).toHaveTextContent(missingListMsg(BRKT_IDS[n]));
      expect(screen.getByRole("alert")).toHaveClass("alert-danger");
    });

    it("shows the tournament header, but no bracket buttons or table, with the error", () => {
      removeList(brktId2);
      renderPage();

      expect(screen.getByTestId("tmnt-header")).toHaveTextContent("Brackets");
      expect(screen.queryByTestId("bracket-header")).not.toBeInTheDocument();
      expect(screen.queryByRole("group", { name: "Select bracket" })).not.toBeInTheDocument();
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
    });

    it("names the first bracket without a list when none have lists", () => {
      mockState.brktListRecords = {};
      renderPage();

      expect(screen.getByRole("alert")).toHaveTextContent(missingListMsg(brktId1));
    });

    it("does not show the error when every bracket has a list", () => {
      renderPage();

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("waits for the results before showing the error", () => {
      mockState.brktListRecords = {};
      setResultsLoading();
      renderPage();

      expect(screen.getByTestId("wait-modal")).toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  describe("no brackets", () => {
    const noBracketsData = (): tmntFullType => ({
      ...mockTmntFullData,
      brkts: [],
    });

    it("shows the tournament header and a no brackets message", () => {
      setHook({ data: noBracketsData() });
      renderPage();

      expect(screen.getByTestId("tmnt-header")).toHaveTextContent("Brackets");
      expect(screen.getByText(NO_BRACKETS_MESSAGE)).toBeInTheDocument();
      expect(screen.queryByTestId("bracket-header")).not.toBeInTheDocument();
      expect(screen.queryByRole("group", { name: "Select bracket" })).not.toBeInTheDocument();
      expect(screen.queryByText(NO_PAYOUTS_MESSAGE)).not.toBeInTheDocument();
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
    });

    it("does not fetch the results", () => {
      setHook({ data: noBracketsData() });
      setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
      renderPage();

      expect(mockedFetchResults).not.toHaveBeenCalled();
      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("never fetches the results when the tournament loads with no brackets", () => {
      setHookLoading();
      setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
      const { rerender } = renderPage();
      // waits for the tournament data before fetching
      expect(mockedFetchResults).not.toHaveBeenCalled();

      // a failure for another tournament id would normally trigger a request
      setResultsState({
        loadedTmntId: "",
        loadStatus: "failed",
        requestedTmntId: OTHER_TMNT_ID,
        results: [],
      });
      setHook({ data: noBracketsData() });
      rerender(<BracketsPayoutsPage />);

      expect(mockedFetchResults).not.toHaveBeenCalled();
      expect(screen.getByText(NO_BRACKETS_MESSAGE)).toBeInTheDocument();
    });

    it("shows the message without waiting for the results", () => {
      setHook({ data: noBracketsData() });
      setResultsLoading();
      renderPage();

      expect(screen.getByText(NO_BRACKETS_MESSAGE)).toBeInTheDocument();
      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
    });

    it("shows the message, not a results error, when loading the results failed", () => {
      setHook({ data: noBracketsData() });
      setResultsFailed("Games service down");
      renderPage();

      expect(screen.getByText(NO_BRACKETS_MESSAGE)).toBeInTheDocument();
      expect(screen.queryByText("Games service down")).not.toBeInTheDocument();
    });

    it("does not show the message when the tournament has brackets", () => {
      renderPage();

      expect(screen.queryByText(NO_BRACKETS_MESSAGE)).not.toBeInTheDocument();
    });
  });

  describe("building the rows", () => {
    const expectListsNotRead = () => {
      BRKT_NUMS.forEach((n) => {
        expect(fakes[n].completed).not.toHaveBeenCalled();
        expect(fakes[n].earnings).not.toHaveBeenCalled();
      });
    };

    // each list in the store was read for one build of the rows, and no more
    const expectListsReadOnce = () => {
      BRKT_NUMS.forEach((n) => {
        expect(fakes[n].completed).toHaveBeenCalledTimes(1);
        expect(fakes[n].earnings).toHaveBeenCalledTimes(entryPlayerIds(BRKT_IDS[n]).length);
      });
    };

    it("does not update the matches itself; the selector's lists already have the results", () => {
      renderPage();

      expect(mockedUpdateAll).not.toHaveBeenCalled();
      expect(tableRows()).toEqual(expected(ALL_BY_AMOUNT));
    });

    it.each(BRKT_NUMS)("asks list %i once for the earnings of every player entered in it", (n) => {
      renderPage();

      expect(askedFor(n).sort()).toEqual(entryPlayerIds(BRKT_IDS[n]).sort());
    });

    it("never asks about a player with no bracket entries", () => {
      renderPage();

      BRKT_NUMS.forEach((n) => {
        nonBrktPlayers.forEach((p) => {
          expect(askedFor(n)).not.toContain(p.id);
        });
      });
    });

    it("never shows a player with no bracket entries, even if a list has earnings for them", () => {
      setFakes({ 1: { 9: 50 }, 3: { 10: 25 } });
      renderPage();

      expect(screen.queryByText(nameOf(9))).not.toBeInTheDocument();
      expect(screen.queryByText(nameOf(10))).not.toBeInTheDocument();
      expect(screen.getByText(NO_PAYOUTS_MESSAGE)).toBeInTheDocument();
    });

    it("only asks a list about players entered in its bracket", () => {
      // players 1 and 2 only in bracket 1, everyone else only in bracket 3
      const data = withEntriesWhere((e) =>
        [pid(1), pid(2)].includes(e.player_id) ? e.brkt_id === brktId1 : e.brkt_id === brktId3,
      );
      setHook({ data });
      renderPage();

      expect(askedFor(1).sort()).toEqual([pid(1), pid(2)].sort());
      expect(askedFor(3).sort()).toEqual([3, 4, 5, 6, 7, 8].map(pid).sort());
      expect(fakes[2].earnings).not.toHaveBeenCalled();
      expect(fakes[4].earnings).not.toHaveBeenCalled();
    });

    it("counts only the earnings of brackets the player is entered in", () => {
      // player 8 only in the scratch brackets, so the $25 in bracket 4 is left out
      const data = withEntriesWhere(
        (e) => e.player_id !== pid(8) || [brktId1, brktId2].includes(e.brkt_id),
      );
      setHook({ data });
      renderPage();

      expect(cellTexts(getBodyRow(0))).toEqual([nameOf(8), money(95)]);
    });

    it("does not read the lists while the tournament is loading", () => {
      setHookLoading();
      renderPage();

      expectListsNotRead();
    });

    it("does not read the lists while the results are loading", () => {
      setResultsLoading();
      renderPage();

      expectListsNotRead();
    });

    it("does not read the lists using another tournament's results", () => {
      setResultsState({ loadedTmntId: OTHER_TMNT_ID });
      renderPage();

      expectListsNotRead();
    });

    it("does not read the lists when loading the results failed", () => {
      setResultsFailed("Games service down");
      renderPage();

      expectListsNotRead();
    });

    it("does not rebuild the rows when re-rendered with the same data", () => {
      const { rerender } = renderPage();

      rerender(<BracketsPayoutsPage />);
      rerender(<BracketsPayoutsPage />);

      expectListsReadOnce();
    });

    it("does not rebuild the rows when a bracket or a sort is picked", () => {
      renderPage();

      clickBrkt(brktName(brktId1));
      sortBy("Name");
      clickAll();
      sortBy("Amount");

      expectListsReadOnce();
    });

    it("does not rebuild the rows when only the results array changes", () => {
      // the selector gives new lists when the results change; the page
      // only rebuilds from the lists, not from the results themselves
      const { rerender } = renderPage();

      setResultsState({ results: [...tmntResults] });
      rerender(<BracketsPayoutsPage />);

      expectListsReadOnce();
    });

    it("rebuilds the rows, and shows the new amounts, when the bracket lists change", () => {
      const { rerender } = renderPage();
      expect(tableRows()).toEqual(expected(ALL_BY_AMOUNT));

      setFakes({ 1: { 7: 25 }, 4: { 7: 10 } });
      rerender(<BracketsPayoutsPage />);

      expectListsReadOnce();
      expect(tableRows()).toEqual(expected([[7, 35]]));
    });

    it("builds the rows once the results have loaded", () => {
      setResultsLoading();
      const { rerender } = renderPage();
      expectListsNotRead();

      setResultsState();
      rerender(<BracketsPayoutsPage />);

      expectListsReadOnce();
      expect(tableRows()).toEqual(expected(ALL_BY_AMOUNT));
    });
  });
});

// /**
//  * test/app/results/tmnts/brackets/payouts/tmntBrktPayoutsPage.test.tsx
//  * tests src/app/results/tmnt/[tmntId]/brackets/payouts/page.tsx
//  *
//  * Tournament data (players, brackets, divisions, bracket entries) comes from
//  * mockTmntFullData. The bracket lists are fakes: each one only has
//  * allBracketsCompleted and playerEarnings, which returns a set amount per
//  * player, so the totals, filters and sorts can be checked with known numbers.
//  *
//  * Rules:
//  *   - earnings are only read from a list once allBracketsCompleted() is true;
//  *     an incomplete bracket is left out of the totals
//  *   - amounts are rounded down to the cent, and the All total is the sum of
//  *     the rounded amounts, so it matches the single bracket page
//  *     ($10 + $11.66 + $3.33 = $24.99, not $25.00)
//  *   - every bracket must have a bracket list; a missing one is an error
//  *   - the lists come from getBrktListRecordsWithResults, which has already
//  *     applied the game results, so the page never updates the matches itself
//  *
//  * The mock tournament has four brackets, two in each division:
//  *   1 Scratch games 1-3     2 Scratch games 4-6
//  *   3 Handicap games 1-3    4 Handicap games 4-6
//  *
//  * Earnings used by most tests (player: brackets 1 + 2 + 3 + 4 = total):
//  *   1 John Doe     0 + 10 + 25 +  0 =  35
//  *   2 Jane Doe    25 + 25 +  0 + 10 =  60
//  *   3 Joe Doe     10 +  0 + 25 +  0 =  35
//  *   4 Jill Doe    35 +  0 +  0 + 10 =  45
//  *   5 Tom Smith    0 + 25 + 35 + 10 =  70
//  *   6 Tony Smith  10 +  0 + 25 +  0 =  35
//  *   7 Tina Smith   0 +  0 +  0 +  0 =   0  (never shown)
//  *   8 Terri Smith 60 + 35 +  0 + 25 = 120
//  *
//  * Players 9 (Dave Johnson) and 10 (Dana Williams) have no bracket entries,
//  * as in most tournaments, where some players do not enter the brackets.
//  */
// import React from "react";
// import { render, screen, fireEvent, within } from "@testing-library/react";
// import "@testing-library/jest-dom";
// import { useParams } from "next/navigation";
// import BracketsPayoutsPage from "@/app/results/tmnt/[tmntId]/brackets/payouts/page";
// import TmntHomeHeader from "@/app/results/tmntHeader/tmntHomeHeader";
// import BracketHeader from "@/app/results/tmnt/[tmntId]/brackets/bracketHeader";
// import { updateAllBracketMatches } from "@/app/results/tmnt/[tmntId]/brackets/updateAllBracketMatches";
// import { useTmntFullData } from "@/hooks/useTmntFullData";
// import { fetchOneTmntGameResults } from "@/redux/features/oneTmntGameResults/oneTmntGameResultsSlice";
// import { getBrktOrElimName, lastFirst } from "@/lib/getName";
// import { localConfig } from "@/lib/currency/const";
// import { formatValueSymbSep2Dec } from "@/lib/currency/formatValue";
// import type { BracketList } from "@/components/brackets/bracketListClass";
// import type { brktListRecord } from "@/components/brackets/buildBrktLists";
// import type { ioStatusType } from "@/redux/statusTypes";
// import type { tmntGameResult } from "@/lib/types/resultsTypes";
// import type { tmntFullType } from "@/lib/types/types";
// import {
//   mockTmntFullData,
//   brktId1,
//   brktId2,
//   brktId3,
//   brktId4,
//   divId1,
//   divId2,
//   tmntId,
// } from "../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

// /**************************/
// /* mocks for dependencies */
// /**************************/
// type MockState = {
//   results: {
//     loadedTmntId: string;
//     requestedTmntId: string;
//     loadStatus: ioStatusType;
//     error: string | undefined;
//     results: tmntGameResult[];
//     stale: boolean;
//   };
//   brktListRecords: brktListRecord;
// };

// // filled in by beforeEach
// const mockState = {} as MockState;
// const mockDispatch = jest.fn();

// jest.mock("react-redux", () => ({
//   useDispatch: () => mockDispatch,
//   useSelector: (selector: (state: MockState) => unknown) => selector(mockState),
// }));

// // the page only uses the store module for a type
// jest.mock("@/redux/store", () => ({}));

// jest.mock("@/redux/features/oneTmntGameResults/oneTmntGameResultsSlice", () => ({
//   fetchOneTmntGameResults: jest.fn(
//     (args: { tmntId: string; maxScore300: boolean }) => ({
//       type: "results/fetch",
//       payload: args,
//     })
//   ),
//   getOneTmntGameResultsError: (s: MockState) => s.results.error,
//   getOneTmntGameResultsLoadStatus: (s: MockState) => s.results.loadStatus,
//   getOneTmntGameResultsRequestedTmntId: (s: MockState) => s.results.requestedTmntId,
//   getOneTmntGameResultsTmntId: (s: MockState) => s.results.loadedTmntId,
//   getOneTmntGameResultsStale: (s: MockState) => s.results.stale,
//   selectOneTmntGameResults: (s: MockState) => s.results.results,
// }));

// jest.mock("@/redux/features/tmntFullData/brktListRecordsSelector", () => ({
//   getBrktListRecordsWithResults: (s: MockState) => s.brktListRecords,
// }));

// jest.mock("@/app/results/tmnt/[tmntId]/brackets/updateAllBracketMatches", () => ({
//   updateAllBracketMatches: jest.fn(),
// }));

// jest.mock("next/navigation", () => ({
//   useParams: jest.fn(),
// }));

// jest.mock("next/link", () => ({
//   __esModule: true,
//   default: ({
//     href,
//     children,
//     className,
//   }: {
//     href: string;
//     children: React.ReactNode;
//     className?: string;
//   }) => (
//     <a href={href} className={className}>
//       {children}
//     </a>
//   ),
// }));

// jest.mock("@/hooks/useTmntFullData", () => ({
//   useTmntFullData: jest.fn(),
// }));

// jest.mock("@/components/modal/waitModal", () => ({
//   __esModule: true,
//   default: ({ show, message }: { show: boolean; message: string }) =>
//     show ? <div data-testid="wait-modal">{message}</div> : null,
// }));

// jest.mock("@/app/results/tmntHeader/tmntHomeHeader", () => ({
//   __esModule: true,
//   default: jest.fn(({ selectedTmntPageBtn }: { selectedTmntPageBtn: string }) => (
//     <div data-testid="tmnt-header">{selectedTmntPageBtn}</div>
//   )),
// }));

// jest.mock("@/app/results/tmnt/[tmntId]/brackets/bracketHeader", () => ({
//   __esModule: true,
//   default: jest.fn(({ selectedBrktPageBtn }: { selectedBrktPageBtn: string }) => (
//     <div data-testid="bracket-header">{selectedBrktPageBtn}</div>
//   )),
// }));

// const mockedUseParams = jest.mocked(useParams);
// const mockedUseTmntFullData = jest.mocked(useTmntFullData);
// const mockedUpdateAll = jest.mocked(updateAllBracketMatches);
// const mockedFetchResults = jest.mocked(fetchOneTmntGameResults);
// const mockedHeader = jest.mocked(TmntHomeHeader);
// const mockedBracketHeader = jest.mocked(BracketHeader);

// /*********************************************/
// /* helpers that keep "possibly undefined" out */
// /*********************************************/

// // an array item that must be there; throws instead of returning undefined
// const getAt = <T,>(items: readonly T[], index: number): T => {
//   const item = items[index];
//   if (item === undefined) {
//     throw new Error(`No item at index ${String(index)}`);
//   }
//   return item;
// };

// /********************************************/
// /* fixtures built from mockTmntFullData     */
// /********************************************/
// const { players, brkts, divs } = mockTmntFullData;

// // bracket number (1-4) -> bracket id from the mock
// const BRKT_IDS = { 1: brktId1, 2: brktId2, 3: brktId3, 4: brktId4 };
// type BrktNum = keyof typeof BRKT_IDS;
// const BRKT_NUMS: readonly BrktNum[] = [1, 2, 3, 4];
// const ALL_BRKT_IDS = BRKT_NUMS.map((n) => BRKT_IDS[n]);

// const OTHER_TMNT_ID = "tmt_differentid00000000000000000000";

// // mock tmnt has max_score_300: true
// const MAX_SCORE_300 = mockTmntFullData.tmnt.max_score_300;

// // the args the page passes to fetchOneTmntGameResults
// const resultsArgs = (id: string = tmntId, maxScore300: boolean = MAX_SCORE_300) => ({
//   tmntId: id,
//   maxScore300,
// });

// // tmnt data for another tmnt id and max_score_300 setting
// const tmntDataFor = (id: string, maxScore300: boolean): tmntFullType => ({
//   ...mockTmntFullData,
//   tmnt: { ...mockTmntFullData.tmnt, id, max_score_300: maxScore300 },
// });
// const ERROR_HEADING = "Unable to load tournament";
// const RESULTS_ERROR_HEADING = "Unable to load tournament game results";
// const NO_PAYOUTS_MESSAGE = "No completed brackets";
// const NOT_COMPLETE_MESSAGE = "Bracket not complete";
// const NO_BRACKETS_MESSAGE = "No brackets are available for this tournament.";
// const notIncludedText = (...brktIds: string[]) =>
//   `Not complete, not included: ${brktIds.map((id) => brktName(id)).join(", ")}`;

// // player ids with an entry in a bracket
// const entryPlayerIds = (brktId: string) =>
//   mockTmntFullData.brktEntries.filter((e) => e.brkt_id === brktId).map((e) => e.player_id);

// // players with at least one bracket entry, and players with none
// const hasBrktEntry = (playerId: string) =>
//   mockTmntFullData.brktEntries.some((e) => e.player_id === playerId);
// const brktPlayers = players.filter((p) => hasBrktEntry(p.id));
// const nonBrktPlayers = players.filter((p) => !hasBrktEntry(p.id));

// // player number (1-10) -> player from the mock
// const player = (n: number) => getAt(players, n - 1);
// const pid = (n: number) => player(n).id;
// const nameOf = (n: number) => {
//   const p = player(n);
//   return lastFirst(p.first_name, p.last_name);
// };

// // format money the same way the page does (it truncates: 35 / 3 -> $11.66)
// const money = (n: number) => formatValueSymbSep2Dec(n.toString(), localConfig);

// const brktName = (brktId: string) => {
//   const brkt = brkts.find((b) => b.id === brktId);
//   if (!brkt) throw new Error(`no bracket ${brktId}`);
//   return getBrktOrElimName(brkt, divs);
// };

// // player number -> earnings in one bracket list
// type Earnings = Record<number, number>;

// // bracket number -> earnings; a bracket left out has no earnings
// type BrktEarnings = Partial<Record<BrktNum, Earnings>>;

// const EARNINGS: Record<BrktNum, Earnings> = {
//   1: { 2: 25, 3: 10, 4: 35, 6: 10, 8: 60 },
//   2: { 1: 10, 2: 25, 5: 25, 8: 35 },
//   3: { 1: 25, 3: 25, 5: 35, 6: 25 },
//   4: { 2: 10, 4: 10, 5: 10, 8: 25 },
// };

// /***********************/
// /* bracket list fakes  */
// /***********************/
// type EarningsFn = BracketList["playerEarnings"];
// type EarningsSpy = jest.Mock<ReturnType<EarningsFn>, Parameters<EarningsFn>>;

// type CompletedFn = BracketList["allBracketsCompleted"];
// type CompletedSpy = jest.Mock<ReturnType<CompletedFn>, Parameters<CompletedFn>>;

// type FakeList = {
//   list: BracketList;
//   earnings: EarningsSpy;
//   completed: CompletedSpy;
// };

// // a list with only the members the page uses. The spies are returned beside
// // the list, so the tests never pull a method off the list
// const fakeList = (earnings: Earnings, complete = true): FakeList => {
//   const byId = new Map<string, number>();
//   Object.entries(earnings).forEach(([n, amount]) => {
//     byId.set(pid(Number(n)), amount);
//   });
//   const earningsSpy: EarningsSpy = jest.fn<ReturnType<EarningsFn>, Parameters<EarningsFn>>(
//     (playerId) => byId.get(playerId) ?? 0,
//   );
//   const completedSpy: CompletedSpy = jest.fn<ReturnType<CompletedFn>, Parameters<CompletedFn>>(
//     () => complete,
//   );
//   const list = {
//     playerEarnings: earningsSpy,
//     allBracketsCompleted: completedSpy,
//   } as unknown as BracketList;
//   return { list, earnings: earningsSpy, completed: completedSpy };
// };

// type Fakes = Record<BrktNum, FakeList>;

// // filled in by beforeEach
// let fakes: Fakes;

// // puts a new fake list for every bracket in the store, and returns the fakes.
// // Every bracket is complete, except the bracket numbers in incomplete
// const setFakes = (
//   earnings: BrktEarnings = EARNINGS,
//   incomplete: readonly BrktNum[] = [],
// ): Fakes => {
//   const makeFake = (n: BrktNum) => fakeList(earnings[n] ?? {}, !incomplete.includes(n));
//   fakes = { 1: makeFake(1), 2: makeFake(2), 3: makeFake(3), 4: makeFake(4) };
//   mockState.brktListRecords = Object.fromEntries(
//     BRKT_NUMS.map((n) => [BRKT_IDS[n], fakes[n].list]),
//   );
//   return fakes;
// };

// // takes one bracket's list out of the store
// const removeList = (brktId: string) => {
//   mockState.brktListRecords = Object.fromEntries(
//     Object.entries(mockState.brktListRecords).filter(([id]) => id !== brktId),
//   );
// };

// // player ids a list was asked about
// const askedFor = (n: BrktNum) => fakes[n].earnings.mock.calls.map(([playerId]) => playerId);

// // the page only passes the results along, so minimal results will do
// const tmntResults = players.map((p) => ({
//   player_id: p.id,
//   div_id: divId1,
// })) as unknown as tmntGameResult[];

// /***********/
// /* helpers */
// /***********/
// type HookResult = ReturnType<typeof useTmntFullData>;
// type RetryFn = HookResult["retry"];

// const retryMock = jest.fn<ReturnType<RetryFn>, Parameters<RetryFn>>();

// // the real hook returns a blank tournament while nothing is loaded
// const blankTmntData = (): tmntFullType => ({
//   ...mockTmntFullData,
//   tmnt: { ...mockTmntFullData.tmnt, id: "" },
//   brkts: [],
//   brktEntries: [],
//   divs: [],
//   players: [],
//   squads: [],
// });

// type HookState = Partial<Pick<HookResult, "data" | "hasData" | "failed" | "error">>;

// const setHook = ({
//   data = mockTmntFullData,
//   hasData = true,
//   failed = false,
//   error,
// }: HookState = {}) => {
//   mockedUseTmntFullData.mockReturnValue({
//     data,
//     hasData,
//     failed,
//     error,
//     retry: retryMock,
//   });
// };

// const setHookLoading = () => {
//   setHook({ data: blankTmntData(), hasData: false });
// };

// const setHookFailed = (error: string | undefined) => {
//   setHook({ data: blankTmntData(), hasData: false, failed: true, error });
// };

// const setResultsState = (overrides: Partial<MockState["results"]> = {}) => {
//   mockState.results = {
//     loadedTmntId: tmntId,
//     requestedTmntId: tmntId,
//     loadStatus: "succeeded",
//     error: "",
//     results: tmntResults,
//     stale: false,
//     ...overrides,
//   };
// };

// const setResultsLoading = () => {
//   setResultsState({ loadedTmntId: "", loadStatus: "loading", results: [] });
// };

// const setResultsFailed = (error: string | undefined) => {
//   setResultsState({
//     loadedTmntId: "",
//     loadStatus: "failed",
//     requestedTmntId: tmntId,
//     error,
//     results: [],
//   });
// };

// // the tournament with only the entries that pass keep
// const withEntriesWhere = (
//   keep: (entry: tmntFullType["brktEntries"][number]) => boolean,
// ): tmntFullType => ({
//   ...mockTmntFullData,
//   brktEntries: mockTmntFullData.brktEntries.filter(keep),
// });

// const renderPage = () => render(<BracketsPayoutsPage />);

// /****************/
// /* DOM helpers  */
// /****************/
// const getBrktGroup = () => screen.getByRole("group", { name: "Select bracket" });
// const getBrktButtons = () => within(getBrktGroup()).getAllByRole("button");
// const clickBrkt = (name: string) => {
//   fireEvent.click(within(getBrktGroup()).getByRole("button", { name }));
// };
// const clickAll = () => {
//   clickBrkt("All");
// };

// // names of the buttons marked as selected: by class, and by aria-pressed
// const activeBrktButtons = () =>
//   getBrktButtons()
//     .filter((button) => button.classList.contains("active"))
//     .map((button) => button.textContent);
// const ariaPressedValues = () =>
//   getBrktButtons().map((button) => button.getAttribute("aria-pressed"));

// const sortBy = (name: "Name" | "Amount") => {
//   fireEvent.click(screen.getByRole("button", { name }));
// };

// const getRows = () => screen.getAllByRole("row");
// const getBodyRows = () => getRows().slice(1);
// const getBodyRow = (index: number) => getAt(getBodyRows(), index);

// const cellTexts = (row: HTMLElement) =>
//   within(row)
//     .getAllByRole("cell")
//     .map((cell) => cell.textContent);

// // [name, amount] for every body row, in display order
// const tableRows = () => getBodyRows().map((row) => cellTexts(row));

// // the expected [name, amount] rows for player numbers and amounts
// const expected = (rows: [number, number][]) => rows.map(([n, amount]) => [nameOf(n), money(amount)]);

// // expected rows for the default earnings
// const ALL_BY_AMOUNT: [number, number][] = [
//   [8, 120],
//   [5, 70],
//   [2, 60],
//   [4, 45],
//   [3, 35],
//   [1, 35],
//   [6, 35],
// ];
// const ALL_BY_NAME: [number, number][] = [
//   [2, 60],
//   [4, 45],
//   [3, 35],
//   [1, 35],
//   [8, 120],
//   [5, 70],
//   [6, 35],
// ];
// // one bracket, highest first; the same amount is in name order
// const BRKT_BY_AMOUNT: Record<BrktNum, [number, number][]> = {
//   1: [
//     [8, 60],
//     [4, 35],
//     [2, 25],
//     [3, 10],
//     [6, 10],
//   ],
//   2: [
//     [8, 35],
//     [2, 25],
//     [5, 25],
//     [1, 10],
//   ],
//   3: [
//     [5, 35],
//     [3, 25],
//     [1, 25],
//     [6, 25],
//   ],
//   4: [
//     [8, 25],
//     [2, 10],
//     [4, 10],
//     [5, 10],
//   ],
// };
// const BRKT1_BY_NAME: [number, number][] = [
//   [2, 25],
//   [4, 35],
//   [3, 10],
//   [8, 60],
//   [6, 10],
// ];
// // totals of brackets 1 and 2 only
// const SCRATCH_BY_AMOUNT: [number, number][] = [
//   [8, 95],
//   [2, 50],
//   [4, 35],
//   [5, 25],
//   [3, 10],
//   [1, 10],
//   [6, 10],
// ];

// describe("BracketsPayoutsPage", () => {
//   beforeEach(() => {
//     jest.clearAllMocks();
//     mockedUseParams.mockReturnValue({ tmntId });
//     setFakes();
//     setHook();
//     setResultsState();
//   });

//   describe("fixture sanity check", () => {
//     it("mock tournament has four brackets, two in each division", () => {
//       expect(brkts.map((b) => b.id)).toEqual(ALL_BRKT_IDS);
//       expect(brkts.map((b) => b.div_id)).toEqual([divId1, divId1, divId2, divId2]);
//     });

//     it("the brackets have different names", () => {
//       // brackets 1 and 3 (and 2 and 4) are for the same games, so the names
//       // are only different because of the division
//       expect(new Set(ALL_BRKT_IDS.map(brktName)).size).toBe(ALL_BRKT_IDS.length);
//     });

//     it("players 1-8 each have an entry in every bracket", () => {
//       expect(brktPlayers.map((p) => p.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map(pid));
//       brktPlayers.forEach((p) => {
//         const brktIds = mockTmntFullData.brktEntries
//           .filter((e) => e.player_id === p.id)
//           .map((e) => e.brkt_id);
//         expect(brktIds).toEqual(ALL_BRKT_IDS);
//       });
//       ALL_BRKT_IDS.forEach((brktId) => {
//         expect(entryPlayerIds(brktId)).toHaveLength(8);
//       });
//     });

//     it("players 9 and 10 are not entered in any bracket", () => {
//       expect(nonBrktPlayers.map((p) => p.id)).toEqual([pid(9), pid(10)]);
//     });

//     it("mock players have unique ids and names", () => {
//       expect(new Set(players.map((p) => p.id)).size).toBe(players.length);
//       expect(new Set(players.map((_p, i) => nameOf(i + 1))).size).toBe(players.length);
//     });

//     it("the fake lists return the earnings set for each player", () => {
//       expect(BRKT_NUMS.map((n) => fakes[n].list.playerEarnings(pid(8)))).toEqual([60, 35, 0, 25]);
//       expect(BRKT_NUMS.map((n) => fakes[n].list.playerEarnings(pid(7)))).toEqual([0, 0, 0, 0]);
//     });

//     it("the expected totals are the sum of each player's bracket earnings", () => {
//       ALL_BY_AMOUNT.forEach(([n, total]) => {
//         const sum = BRKT_NUMS.reduce((acc, b) => acc + (EARNINGS[b][n] ?? 0), 0);
//         expect(sum).toBe(total);
//       });
//     });
//   });

//   describe("data requests", () => {
//     it("requests the tournament data using the tmntId from the route params", () => {
//       renderPage();
//       expect(mockedUseTmntFullData).toHaveBeenCalledWith(tmntId);
//     });

//     it("does not request anything when the results are already loaded for this tournament", () => {
//       renderPage();
//       expect(mockDispatch).not.toHaveBeenCalled();
//     });

//     it("fetches the results when none are loaded", () => {
//       setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
//       renderPage();

//       expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
//       expect(mockDispatch).toHaveBeenCalledTimes(1);
//       expect(mockDispatch).toHaveBeenCalledWith({
//         type: "results/fetch",
//         payload: resultsArgs(),
//       });
//     });

//     it("fetches the results when a different tournament's results are loaded", () => {
//       setResultsState({ loadedTmntId: OTHER_TMNT_ID, results: [] });
//       renderPage();

//       expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
//     });

//     it("does not fetch the results while a request is already loading", () => {
//       setResultsLoading();
//       renderPage();

//       expect(mockedFetchResults).not.toHaveBeenCalled();
//     });

//     it("does not fetch the results again when the request for this tournament failed", () => {
//       setResultsFailed("Games service down");
//       renderPage();

//       expect(mockedFetchResults).not.toHaveBeenCalled();
//     });

//     it("fetches the results when a previous failure was for a different tournament", () => {
//       setResultsState({
//         loadedTmntId: "",
//         loadStatus: "failed",
//         requestedTmntId: OTHER_TMNT_ID,
//         results: [],
//       });
//       renderPage();

//       expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
//     });

//     it("does not request the results while the tournament is still loading", () => {
//       setHookLoading();
//       setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
//       renderPage();

//       expect(mockedFetchResults).not.toHaveBeenCalled();
//       expect(mockDispatch).not.toHaveBeenCalled();
//     });

//     it("does not request the results when the tournament failed to load", () => {
//       setHookFailed("Network error");
//       setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
//       renderPage();

//       expect(mockedFetchResults).not.toHaveBeenCalled();
//     });

//     it("fetches the results once the tournament finishes loading", () => {
//       setHookLoading();
//       setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
//       const { rerender } = renderPage();
//       expect(mockedFetchResults).not.toHaveBeenCalled();

//       setHook();
//       rerender(<BracketsPayoutsPage />);

//       expect(mockedFetchResults).toHaveBeenCalledTimes(1);
//       expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
//     });

//     it("does not fetch the results while the tournament data is for a different tournament", () => {
//       setHook({ data: tmntDataFor(OTHER_TMNT_ID, true) });
//       setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
//       renderPage();

//       expect(mockedFetchResults).not.toHaveBeenCalled();
//     });

//     it("passes the tournament's max_score_300 setting (true) to the results fetch", () => {
//       expect(MAX_SCORE_300).toBe(true);
//       setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
//       renderPage();

//       expect(mockedFetchResults).toHaveBeenCalledWith({
//         tmntId,
//         maxScore300: true,
//       });
//     });

//     it("passes max_score_300 false when the tournament has it turned off", () => {
//       setHook({ data: tmntDataFor(tmntId, false) });
//       setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
//       renderPage();

//       expect(mockedFetchResults).toHaveBeenCalledWith({
//         tmntId,
//         maxScore300: false,
//       });
//       expect(mockDispatch).toHaveBeenCalledWith({
//         type: "results/fetch",
//         payload: { tmntId, maxScore300: false },
//       });
//     });

//     it("requests the new tournament's data, then its results once that data loads, when the route changes", () => {
//       const { rerender } = renderPage();
//       expect(mockDispatch).not.toHaveBeenCalled();

//       // route changed, but the hook still has the old tournament
//       mockedUseParams.mockReturnValue({ tmntId: OTHER_TMNT_ID });
//       rerender(<BracketsPayoutsPage />);

//       expect(mockedUseTmntFullData).toHaveBeenLastCalledWith(OTHER_TMNT_ID);
//       expect(mockedFetchResults).not.toHaveBeenCalled();

//       // the new tournament's data arrives
//       setHook({ data: tmntDataFor(OTHER_TMNT_ID, false) });
//       rerender(<BracketsPayoutsPage />);

//       expect(mockedFetchResults).toHaveBeenCalledTimes(1);
//       expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs(OTHER_TMNT_ID, false));
//     });
//   });

//   describe("stale results (scores saved since they were loaded)", () => {
//     describe("refetching", () => {
//       it("refetches the results when this tournament's results are stale", () => {
//         setResultsState({ stale: true });
//         renderPage();

//         expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
//         expect(mockDispatch).toHaveBeenCalledTimes(1);
//         expect(mockDispatch).toHaveBeenCalledWith({
//           type: "results/fetch",
//           payload: resultsArgs(),
//         });
//       });

//       it("refetches stale results with the tournament's max_score_300 setting", () => {
//         setHook({ data: tmntDataFor(tmntId, false) });
//         setResultsState({ stale: true });
//         renderPage();

//         expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs(tmntId, false));
//       });

//       it("does not refetch stale results while a request is already loading", () => {
//         setResultsState({ stale: true, loadStatus: "loading" });
//         renderPage();

//         expect(mockedFetchResults).not.toHaveBeenCalled();
//       });

//       it("refetches stale results even when the last request for this tournament failed", () => {
//         setResultsState({
//           stale: true,
//           loadStatus: "failed",
//           requestedTmntId: tmntId,
//           error: "DB error",
//         });
//         renderPage();

//         expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
//         expect(mockDispatch).toHaveBeenCalledTimes(1);
//       });

//       it("does not keep retrying when the stale refetch fails again", () => {
//         setResultsState({
//           stale: true,
//           loadStatus: "failed",
//           requestedTmntId: tmntId,
//           error: "DB error",
//         });
//         const { rerender } = renderPage();
//         expect(mockDispatch).toHaveBeenCalledTimes(1);

//         // fetch pending: loading, stale cleared
//         setResultsState({ stale: false, loadStatus: "loading" });
//         rerender(<BracketsPayoutsPage />);

//         // fetch rejected again: stale stays false
//         setResultsState({
//           stale: false,
//           loadStatus: "failed",
//           requestedTmntId: tmntId,
//           error: "DB error",
//         });
//         rerender(<BracketsPayoutsPage />);

//         expect(mockDispatch).toHaveBeenCalledTimes(1);
//       });

//       it("refetches when the results become stale while the page is showing", () => {
//         const { rerender } = renderPage();
//         expect(mockDispatch).not.toHaveBeenCalled();

//         setResultsState({ stale: true });
//         rerender(<BracketsPayoutsPage />);

//         expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
//         expect(mockDispatch).toHaveBeenCalledTimes(1);
//       });

//       it("does not refetch again once the refetch has started", () => {
//         setResultsState({ stale: true });
//         const { rerender } = renderPage();
//         expect(mockDispatch).toHaveBeenCalledTimes(1);

//         // fetch pending: loading, stale cleared
//         setResultsState({ stale: false, loadStatus: "loading" });
//         rerender(<BracketsPayoutsPage />);

//         // fetch fulfilled
//         setResultsState({ stale: false, loadStatus: "succeeded" });
//         rerender(<BracketsPayoutsPage />);

//         expect(mockDispatch).toHaveBeenCalledTimes(1);
//       });

//       it("does not refetch stale results when the tournament has no brackets", () => {
//         setHook({ data: { ...mockTmntFullData, brkts: [] } });
//         setResultsState({ stale: true });
//         renderPage();

//         expect(mockedFetchResults).not.toHaveBeenCalled();
//       });
//     });

//     describe("what is shown", () => {
//       it("shows Refreshing..., not the old payouts, while stale results are refetched", () => {
//         setResultsState({ stale: true });
//         renderPage();

//         expect(screen.getByTestId("wait-modal")).toHaveTextContent("Refreshing...");
//         expect(screen.queryByRole("table")).not.toBeInTheDocument();
//         expect(screen.queryByTestId("tmnt-header")).not.toBeInTheDocument();
//         expect(screen.queryByRole("group", { name: "Select bracket" })).not.toBeInTheDocument();
//       });

//       it("shows Refreshing..., not the old payouts, while the results refetch is loading", () => {
//         setResultsState({ loadStatus: "loading" });
//         renderPage();

//         expect(screen.getByTestId("wait-modal")).toHaveTextContent("Refreshing...");
//         expect(screen.queryByRole("table")).not.toBeInTheDocument();
//       });

//       it("shows Refreshing..., not No completed brackets, while stale results are refetched", () => {
//         setFakes({});
//         setResultsState({ stale: true });
//         renderPage();

//         expect(screen.getByTestId("wait-modal")).toHaveTextContent("Refreshing...");
//         expect(screen.queryByText(NO_PAYOUTS_MESSAGE)).not.toBeInTheDocument();
//       });

//       it("shows Loading..., not Refreshing..., while another tournament's results are loaded", () => {
//         setResultsState({ loadedTmntId: OTHER_TMNT_ID, loadStatus: "loading" });
//         renderPage();

//         expect(screen.getByTestId("wait-modal")).toHaveTextContent("Loading...");
//       });

//       it("does not show Refreshing... when a different tournament's request is loading", () => {
//         setResultsState({ loadStatus: "loading", requestedTmntId: OTHER_TMNT_ID });
//         renderPage();

//         expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
//         expect(tableRows()).toEqual(expected(ALL_BY_AMOUNT));
//       });

//       it("shows the old payouts, not Refreshing..., when the refetch failed", () => {
//         setResultsState({
//           loadStatus: "failed",
//           requestedTmntId: tmntId,
//           error: "DB error",
//         });
//         renderPage();

//         expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
//         expect(screen.queryByText("DB error")).not.toBeInTheDocument();
//         expect(tableRows()).toEqual(expected(ALL_BY_AMOUNT));
//       });

//       it("shows the no brackets message, not Refreshing..., for a tournament with no brackets", () => {
//         setHook({ data: { ...mockTmntFullData, brkts: [] } });
//         setResultsState({ stale: true });
//         renderPage();

//         expect(screen.getByText(NO_BRACKETS_MESSAGE)).toBeInTheDocument();
//         expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
//       });

//       it("shows the new payouts once the refetch finishes", () => {
//         setResultsState({ stale: true });
//         const { rerender } = renderPage();
//         expect(screen.getByTestId("wait-modal")).toHaveTextContent("Refreshing...");

//         // fetch pending: loading, stale cleared
//         setResultsState({ stale: false, loadStatus: "loading" });
//         rerender(<BracketsPayoutsPage />);
//         expect(screen.getByTestId("wait-modal")).toHaveTextContent("Refreshing...");

//         // fetch fulfilled: getBrktListRecordsWithResults rebuilds the lists
//         // with the corrected scores, so the earnings change
//         const newFakes = setFakes({ 1: { 7: 25 }, 4: { 7: 10 } });
//         setResultsState({ results: [...tmntResults] });
//         rerender(<BracketsPayoutsPage />);

//         expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
//         expect(newFakes[1].earnings).toHaveBeenCalled();
//         expect(tableRows()).toEqual(expected([[7, 35]]));
//       });

//       it("keeps the selected bracket and the sort after a refresh", () => {
//         const { rerender } = renderPage();
//         clickBrkt(brktName(brktId1));
//         sortBy("Name");

//         setResultsState({ stale: true });
//         rerender(<BracketsPayoutsPage />);
//         expect(screen.getByTestId("wait-modal")).toHaveTextContent("Refreshing...");

//         setResultsState({ results: [...tmntResults] });
//         rerender(<BracketsPayoutsPage />);

//         expect(
//           within(getBrktGroup()).getByRole("button", { name: brktName(brktId1), pressed: true }),
//         ).toBeInTheDocument();
//         expect(tableRows()).toEqual(expected(BRKT1_BY_NAME));
//       });
//     });
//   });

//   describe("tournament loading and error", () => {
//     it("shows the wait modal while the tournament is loading", () => {
//       setHookLoading();
//       renderPage();

//       expect(screen.getByTestId("wait-modal")).toHaveTextContent("Loading...");
//       expect(screen.queryByTestId("tmnt-header")).not.toBeInTheDocument();
//       expect(screen.queryByRole("group", { name: "Select bracket" })).not.toBeInTheDocument();
//       expect(screen.queryByRole("table")).not.toBeInTheDocument();
//     });

//     it("shows a generic error message when the tournament failed to load", () => {
//       setHookFailed("Network error");
//       renderPage();

//       expect(screen.getByRole("heading", { level: 4, name: ERROR_HEADING })).toBeInTheDocument();
//       expect(
//         screen.getByText(`An error occurred while loading the tournament with id: ${tmntId}.`),
//       ).toBeInTheDocument();
//       expect(screen.queryByText("Network error")).not.toBeInTheDocument();
//       expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
//       expect(screen.queryByRole("table")).not.toBeInTheDocument();
//     });

//     it("shows the generic error message when failed but there is no error message", () => {
//       setHookFailed(undefined);
//       renderPage();

//       expect(
//         screen.getByText(`An error occurred while loading the tournament with id: ${tmntId}.`),
//       ).toBeInTheDocument();
//     });

//     it("shows the missing data message when the error mentions a missing required child", () => {
//       setHookFailed("Tournament has a missing required child: events");
//       renderPage();

//       expect(screen.getByText(`Tournament with id: ${tmntId} is missing data.`)).toBeInTheDocument();
//     });

//     it("shows the page, not the error, when failed is set but the tournament has data", () => {
//       setHook({ failed: true, error: "stale error" });
//       renderPage();

//       expect(screen.queryByText(ERROR_HEADING)).not.toBeInTheDocument();
//       expect(screen.getByRole("table")).toBeInTheDocument();
//     });

//     it("calls the hook's retry (and does not dispatch) when Retry is clicked", () => {
//       setHookFailed("boom");
//       renderPage();

//       fireEvent.click(screen.getByRole("button", { name: "Retry" }));

//       expect(retryMock).toHaveBeenCalledTimes(1);
//       expect(mockDispatch).not.toHaveBeenCalled();
//     });
//   });

//   describe("results loading and error", () => {
//     it("shows the wait modal while the results are loading", () => {
//       setResultsLoading();
//       renderPage();

//       expect(screen.getByTestId("wait-modal")).toHaveTextContent("Loading...");
//       expect(screen.queryByTestId("tmnt-header")).not.toBeInTheDocument();
//       expect(screen.queryByRole("table")).not.toBeInTheDocument();
//     });

//     it("shows the wait modal when only a different tournament's results are loaded", () => {
//       setResultsState({ loadedTmntId: OTHER_TMNT_ID });
//       renderPage();

//       expect(screen.getByTestId("wait-modal")).toBeInTheDocument();
//       expect(screen.queryByRole("table")).not.toBeInTheDocument();
//     });

//     it("shows the results error from the slice when loading the results failed", () => {
//       setResultsFailed("Games service down");
//       renderPage();

//       expect(
//         screen.getByRole("heading", { level: 4, name: RESULTS_ERROR_HEADING }),
//       ).toBeInTheDocument();
//       expect(screen.queryByRole("heading", { name: ERROR_HEADING })).not.toBeInTheDocument();
//       expect(screen.getByText("Games service down")).toBeInTheDocument();
//       expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
//       expect(screen.queryByRole("table")).not.toBeInTheDocument();
//     });

//     it.each([
//       ["undefined", undefined],
//       ["an empty string", ""],
//     ])("shows a default message when the results error is %s", (_label, error) => {
//       setResultsFailed(error);
//       renderPage();

//       expect(
//         screen.getByText(`An error occurred while loading game results for tournament with id: ${tmntId}.`),
//       ).toBeInTheDocument();
//     });

//     it("dispatches fetchOneTmntGameResults when Retry is clicked", () => {
//       setResultsFailed("Games service down");
//       renderPage();
//       expect(mockDispatch).not.toHaveBeenCalled();

//       fireEvent.click(screen.getByRole("button", { name: "Retry" }));

//       expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
//       expect(mockDispatch).toHaveBeenCalledTimes(1);
//       expect(mockDispatch).toHaveBeenCalledWith({
//         type: "results/fetch",
//         payload: resultsArgs(),
//       });
//       expect(retryMock).not.toHaveBeenCalled();
//     });

//     it("Retry passes the tournament's max_score_300 setting", () => {
//       setHook({ data: tmntDataFor(tmntId, false) });
//       setResultsFailed("Games service down");
//       renderPage();

//       fireEvent.click(screen.getByRole("button", { name: "Retry" }));

//       expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs(tmntId, false));
//       expect(mockDispatch).toHaveBeenCalledTimes(1);
//     });

//     it("Retry does not fetch while the tournament data is for a different tournament", () => {
//       setHook({ data: tmntDataFor(OTHER_TMNT_ID, true) });
//       setResultsFailed("Games service down");
//       renderPage();

//       fireEvent.click(screen.getByRole("button", { name: "Retry" }));

//       expect(mockedFetchResults).not.toHaveBeenCalled();
//       expect(mockDispatch).not.toHaveBeenCalled();
//     });

//     it("shows the wait modal, not the error, when the failure was for a different tournament", () => {
//       setResultsState({
//         loadedTmntId: "",
//         loadStatus: "failed",
//         requestedTmntId: OTHER_TMNT_ID,
//         error: "some other error",
//         results: [],
//       });
//       renderPage();

//       expect(screen.queryByText("some other error")).not.toBeInTheDocument();
//       expect(screen.getByTestId("wait-modal")).toBeInTheDocument();
//     });

//     it("keeps showing this tournament's payouts when a later request for them failed", () => {
//       setResultsState({ loadStatus: "failed", error: "Games service down" });
//       renderPage();

//       expect(screen.queryByText("Games service down")).not.toBeInTheDocument();
//       expect(getBodyRows()).toHaveLength(ALL_BY_AMOUNT.length);
//     });

//     it("shows the tournament error before the results error when both failed", () => {
//       setHookFailed("Network error");
//       setResultsFailed("Games service down");
//       renderPage();

//       expect(
//         screen.getByText(`An error occurred while loading the tournament with id: ${tmntId}.`),
//       ).toBeInTheDocument();
//       expect(screen.queryByText("Games service down")).not.toBeInTheDocument();
//       expect(
//         screen.queryByRole("heading", { name: RESULTS_ERROR_HEADING }),
//       ).not.toBeInTheDocument();
//     });

//     it("shows the wait modal, not the results error, while the tournament is still loading", () => {
//       setHookLoading();
//       setResultsFailed("Games service down");
//       renderPage();

//       expect(screen.getByTestId("wait-modal")).toBeInTheDocument();
//       expect(screen.queryByText("Games service down")).not.toBeInTheDocument();
//     });
//   });

//   describe("headers", () => {
//     it("renders the tournament header with the tournament data and Brackets selected", () => {
//       renderPage();

//       expect(screen.getByTestId("tmnt-header")).toHaveTextContent("Brackets");
//       const [props] = getAt(mockedHeader.mock.calls, 0);
//       expect(props.tmntFullData).toBe(mockTmntFullData);
//       expect(props.selectedTmntPageBtn).toBe("Brackets");
//     });

//     it("renders the bracket header with the tournament data and Payouts selected", () => {
//       renderPage();

//       expect(screen.getByTestId("bracket-header")).toHaveTextContent("Payouts");
//       const [props] = getAt(mockedBracketHeader.mock.calls, 0);
//       expect(props.tmntFullData).toBe(mockTmntFullData);
//       expect(props.selectedBrktPageBtn).toBe("Payouts");
//     });

//     it("does not render a wait modal or an error when everything is loaded", () => {
//       renderPage();

//       expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
//       expect(screen.queryByText(ERROR_HEADING)).not.toBeInTheDocument();
//     });
//   });

//   describe("bracket buttons", () => {
//     it("renders All, then one button per bracket named with getBrktOrElimName", () => {
//       renderPage();

//       expect(getBrktButtons().map((b) => b.textContent)).toEqual([
//         "All",
//         ...ALL_BRKT_IDS.map(brktName),
//       ]);
//     });

//     it("selects only All when the page opens", () => {
//       renderPage();

//       expect(activeBrktButtons()).toEqual(["All"]);
//       expect(ariaPressedValues()).toEqual(["true", "false", "false", "false", "false"]);
//     });

//     it.each(BRKT_NUMS)("selects only bracket %i when its button is clicked", (n) => {
//       renderPage();

//       clickBrkt(brktName(BRKT_IDS[n]));

//       expect(activeBrktButtons()).toEqual([brktName(BRKT_IDS[n])]);
//       expect(ariaPressedValues()).toEqual([
//         "false",
//         ...BRKT_NUMS.map((other) => (other === n ? "true" : "false")),
//       ]);
//     });

//     it("moves the selection from one bracket to another", () => {
//       renderPage();

//       clickBrkt(brktName(brktId1));
//       clickBrkt(brktName(brktId3));

//       expect(activeBrktButtons()).toEqual([brktName(brktId3)]);
//       expect(
//         within(getBrktGroup()).getByRole("button", { name: brktName(brktId3), pressed: true }),
//       ).toBeInTheDocument();
//       expect(within(getBrktGroup()).getAllByRole("button", { pressed: true })).toHaveLength(1);
//     });

//     it("selects All again when All is clicked", () => {
//       renderPage();

//       clickBrkt(brktName(brktId1));
//       clickAll();

//       expect(activeBrktButtons()).toEqual(["All"]);
//       expect(ariaPressedValues()).toEqual(["true", "false", "false", "false", "false"]);
//     });

//     it("the bracket buttons are plain buttons, so they do not submit a form", () => {
//       renderPage();

//       getBrktButtons().forEach((button) => {
//         expect(button).toHaveAttribute("type", "button");
//       });
//     });
//   });

//   describe("payout table", () => {
//     it("renders Name and Amount column headers as sort buttons", () => {
//       renderPage();

//       const headers = within(getAt(getRows(), 0)).getAllByRole("columnheader");
//       expect(headers.map((h) => h.textContent)).toEqual(["Name", "Amount"]);
//       expect(within(getAt(headers, 0)).getByRole("button", { name: "Name" })).toBeInTheDocument();
//       expect(within(getAt(headers, 1)).getByRole("button", { name: "Amount" })).toBeInTheDocument();
//     });

//     it("shows each player's total across all brackets, highest first", () => {
//       renderPage();

//       expect(tableRows()).toEqual(expected(ALL_BY_AMOUNT));
//     });

//     it("does not show a player who won nothing", () => {
//       renderPage();

//       expect(screen.queryByText(nameOf(7))).not.toBeInTheDocument();
//     });

//     it("shows one row per player in the All view, even when they won in several brackets", () => {
//       renderPage();

//       // players 2, 5 and 8 each won in three brackets
//       [2, 5, 8].forEach((n) => {
//         expect(screen.getAllByText(nameOf(n))).toHaveLength(1);
//       });
//     });

//     it("links each name to the player's brackets page", () => {
//       renderPage();

//       expect(screen.getByRole("link", { name: nameOf(8) })).toHaveAttribute(
//         "href",
//         `/results/tmnt/${tmntId}/brackets/player/${pid(8)}`,
//       );
//     });

//     it("renders one link per row, in display order", () => {
//       renderPage();

//       const links = screen.getAllByRole("link");
//       expect(links.map((link) => link.textContent)).toEqual(ALL_BY_AMOUNT.map(([n]) => nameOf(n)));
//       expect(links.map((link) => link.getAttribute("href"))).toEqual(
//         ALL_BY_AMOUNT.map(([n]) => `/results/tmnt/${tmntId}/brackets/player/${pid(n)}`),
//       );
//     });

//     it("formats the amount with the currency formatter", () => {
//       renderPage();

//       expect(cellTexts(getBodyRow(0))).toEqual([nameOf(8), money(120)]);
//       expect(money(120)).toBe("$120.00");
//     });

//     it("formats an amount with thousands separators", () => {
//       setFakes({ 1: { 8: 1200 }, 2: { 8: 34.5 } });
//       renderPage();

//       expect(tableRows()).toEqual([[nameOf(8), money(1234.5)]]);
//       expect(money(1234.5)).toBe("$1,234.50");
//     });

//     it("formats a split prize the same way the formatter does (it truncates)", () => {
//       // three players tied in a final share first + second
//       setFakes({ 1: { 3: 35 / 3 } });
//       renderPage();

//       expect(tableRows()).toEqual([[nameOf(3), money(35 / 3)]]);
//       expect(money(35 / 3)).toBe("$11.66");
//     });

//     it("adds the rounded down amounts, so the total matches each bracket", () => {
//       const split = { 3: 35 / 3 };
//       setFakes({ 1: split, 2: split, 3: split, 4: split });
//       renderPage();

//       // $11.66 x 4, not 46.666... rounded down
//       expect(tableRows()).toEqual([[nameOf(3), "$46.64"]]);
//     });

//     it("totals $10 + 35/3 and 10/3 as $24.99, the sum of the amounts on each bracket", () => {
//       setFakes({ 1: { 3: 10 + 35 / 3 }, 2: { 3: 10 / 3 } });
//       renderPage();

//       expect(tableRows()).toEqual([[nameOf(3), "$24.99"]]);

//       clickBrkt(brktName(brktId1));
//       expect(tableRows()).toEqual([[nameOf(3), "$21.66"]]);

//       clickBrkt(brktName(brktId2));
//       expect(tableRows()).toEqual([[nameOf(3), "$3.33"]]);
//     });

//     it("does not lose a cent to floating point when rounding down", () => {
//       // 0.29 is stored as 0.28999..., which must still show as $0.29
//       setFakes({ 1: { 3: 0.29 }, 2: { 3: 0.7 } });
//       renderPage();

//       expect(tableRows()).toEqual([[nameOf(3), "$0.99"]]);
//     });

//     it("leaves out a player whose amount rounds down to $0.00", () => {
//       setFakes({ 1: { 3: 0.004, 8: 25 } });
//       renderPage();

//       expect(tableRows()).toEqual(expected([[8, 25]]));
//     });
//   });

//   describe("one bracket", () => {
//     it.each(BRKT_NUMS)("shows only bracket %i's earnings, highest first", (n) => {
//       renderPage();

//       clickBrkt(brktName(BRKT_IDS[n]));

//       expect(tableRows()).toEqual(expected(BRKT_BY_AMOUNT[n]));
//     });

//     it("does not mix the scratch and handicap brackets for the same games", () => {
//       renderPage();

//       // Tom Smith won in handicap games 1-3, but not in scratch games 1-3
//       clickBrkt(brktName(brktId1));
//       expect(screen.queryByText(nameOf(5))).not.toBeInTheDocument();

//       clickBrkt(brktName(brktId3));
//       expect(cellTexts(getBodyRow(0))).toEqual([nameOf(5), money(35)]);
//       // Terri Smith won in scratch games 1-3, but not in handicap games 1-3
//       expect(screen.queryByText(nameOf(8))).not.toBeInTheDocument();
//     });

//     it("puts players with the same amount in name order", () => {
//       renderPage();

//       clickBrkt(brktName(brktId3));

//       // John, Joe and Tony all have $25: Joe Doe, John Doe, Tony Smith
//       expect(tableRows().slice(1)).toEqual(
//         expected([
//           [3, 25],
//           [1, 25],
//           [6, 25],
//         ]),
//       );
//     });

//     it("does not show players who won nothing in that bracket", () => {
//       renderPage();

//       clickBrkt(brktName(brktId1));

//       expect(screen.queryByText(nameOf(1))).not.toBeInTheDocument();
//       expect(screen.queryByText(nameOf(5))).not.toBeInTheDocument();
//       expect(screen.queryByText(nameOf(7))).not.toBeInTheDocument();
//     });

//     it("shows the totals again when All is clicked", () => {
//       renderPage();

//       clickBrkt(brktName(brktId2));
//       clickAll();

//       expect(tableRows()).toEqual(expected(ALL_BY_AMOUNT));
//     });

//     it("does not change the totals or the bracket amounts when switching back and forth", () => {
//       renderPage();

//       clickBrkt(brktName(brktId1));
//       clickAll();
//       clickBrkt(brktName(brktId1));
//       expect(tableRows()).toEqual(expected(BRKT_BY_AMOUNT[1]));

//       clickAll();
//       clickBrkt(brktName(brktId4));
//       clickAll();
//       expect(tableRows()).toEqual(expected(ALL_BY_AMOUNT));
//     });

//     it("shows the no completed brackets message when nobody won anything in that bracket", () => {
//       setFakes({ ...EARNINGS, 2: {} });
//       renderPage();

//       clickBrkt(brktName(brktId2));

//       expect(screen.getByRole("heading", { level: 5, name: NO_PAYOUTS_MESSAGE })).toBeInTheDocument();
//       expect(screen.queryByRole("table")).not.toBeInTheDocument();
//       // the buttons stay, so another bracket can be picked
//       expect(getBrktButtons()).toHaveLength(ALL_BRKT_IDS.length + 1);
//     });

//     it("shows the table again when a bracket with payouts is picked", () => {
//       setFakes({ ...EARNINGS, 2: {} });
//       renderPage();

//       clickBrkt(brktName(brktId2));
//       clickBrkt(brktName(brktId1));

//       expect(tableRows()).toEqual(expected(BRKT_BY_AMOUNT[1]));
//     });
//   });

//   describe("sorting", () => {
//     it("sorts by amount, highest first, when the page opens", () => {
//       renderPage();

//       const amounts = tableRows().map((cells) => cells[1]);
//       expect(amounts).toEqual(ALL_BY_AMOUNT.map(([, amount]) => money(amount)));
//     });

//     it("sorts by name when Name is clicked", () => {
//       renderPage();

//       sortBy("Name");

//       expect(tableRows()).toEqual(expected(ALL_BY_NAME));
//     });

//     it("sorts by amount again when Amount is clicked", () => {
//       renderPage();

//       sortBy("Name");
//       sortBy("Amount");

//       expect(tableRows()).toEqual(expected(ALL_BY_AMOUNT));
//     });

//     it("puts players with the same amount in name order", () => {
//       renderPage();

//       // John, Joe and Tony all have $35: Joe Doe, John Doe, Tony Smith
//       expect(tableRows().slice(4)).toEqual(
//         expected([
//           [3, 35],
//           [1, 35],
//           [6, 35],
//         ]),
//       );
//     });

//     it("keeps the sort when a bracket is picked", () => {
//       renderPage();

//       sortBy("Name");
//       clickBrkt(brktName(brktId1));

//       expect(tableRows()).toEqual(expected(BRKT1_BY_NAME));
//     });

//     it("sorts names without regard to case", () => {
//       const lowerCase = {
//         ...mockTmntFullData,
//         players: mockTmntFullData.players.map((p) =>
//           p.id === pid(8) ? { ...p, last_name: "adams" } : p,
//         ),
//       };
//       setHook({ data: lowerCase });
//       renderPage();

//       sortBy("Name");

//       // "adams, Terri" goes before "Doe, ..."
//       expect(getAt(tableRows(), 0)).toEqual([lastFirst("Terri", "adams"), money(120)]);
//     });
//   });

//   describe("no completed brackets", () => {
//     it("shows the message, and no table, when nobody has won anything yet", () => {
//       setFakes({});
//       renderPage();

//       expect(screen.getByRole("heading", { level: 5, name: NO_PAYOUTS_MESSAGE })).toBeInTheDocument();
//       expect(screen.queryByRole("table")).not.toBeInTheDocument();
//       expect(screen.queryByRole("button", { name: "Name" })).not.toBeInTheDocument();
//     });

//     it("still shows the headers and the bracket buttons", () => {
//       setFakes({});
//       renderPage();

//       expect(screen.getByTestId("tmnt-header")).toBeInTheDocument();
//       expect(screen.getByTestId("bracket-header")).toBeInTheDocument();
//       expect(getBrktButtons()).toHaveLength(ALL_BRKT_IDS.length + 1);
//     });

//     it("shows the message when the tournament has no bracket entries", () => {
//       setHook({ data: { ...mockTmntFullData, brktEntries: [] } });
//       renderPage();

//       expect(screen.getByText(NO_PAYOUTS_MESSAGE)).toBeInTheDocument();
//     });

//     it("does not show the message when someone has won something", () => {
//       renderPage();

//       expect(screen.queryByText(NO_PAYOUTS_MESSAGE)).not.toBeInTheDocument();
//       expect(screen.getByRole("table")).toBeInTheDocument();
//     });
//   });

//   describe("brackets not complete", () => {
//     it("asks every list if it is complete", () => {
//       renderPage();

//       BRKT_NUMS.forEach((n) => {
//         expect(fakes[n].completed).toHaveBeenCalled();
//       });
//     });

//     it.each(BRKT_NUMS)("never asks list %i for earnings when it is not complete", (incomplete) => {
//       setFakes(EARNINGS, [incomplete]);
//       renderPage();

//       BRKT_NUMS.forEach((n) => {
//         expect(fakes[n].earnings).toHaveBeenCalledTimes(
//           n === incomplete ? 0 : entryPlayerIds(BRKT_IDS[n]).length,
//         );
//       });
//     });

//     it("totals only the complete brackets", () => {
//       setFakes(EARNINGS, [3, 4]);
//       renderPage();

//       expect(tableRows()).toEqual(expected(SCRATCH_BY_AMOUNT));
//     });

//     it.each(BRKT_NUMS)("names bracket %i when it is left out of the totals", (n) => {
//       setFakes(EARNINGS, [n]);
//       renderPage();

//       expect(screen.getByText(notIncludedText(BRKT_IDS[n]))).toBeInTheDocument();
//     });

//     it("names only the incomplete brackets, in bracket order", () => {
//       setFakes(EARNINGS, [4, 2]);
//       renderPage();

//       expect(screen.getByText(notIncludedText(brktId2, brktId4))).toBeInTheDocument();
//     });

//     it("names every bracket when none are complete", () => {
//       setFakes(EARNINGS, BRKT_NUMS);
//       renderPage();

//       expect(screen.getByText(notIncludedText(...ALL_BRKT_IDS))).toBeInTheDocument();
//     });

//     it("does not show the not included note when every bracket is complete", () => {
//       renderPage();

//       expect(screen.queryByText(/Not complete, not included/)).not.toBeInTheDocument();
//     });

//     it("shows the not included note only in the All view", () => {
//       setFakes(EARNINGS, [2]);
//       renderPage();

//       clickBrkt(brktName(brktId1));
//       expect(screen.queryByText(/Not complete, not included/)).not.toBeInTheDocument();
//       expect(tableRows()).toEqual(expected(BRKT_BY_AMOUNT[1]));

//       clickAll();
//       expect(screen.getByText(notIncludedText(brktId2))).toBeInTheDocument();
//     });

//     it("shows Bracket not complete, and no table, when an incomplete bracket is picked", () => {
//       setFakes(EARNINGS, [4]);
//       renderPage();

//       clickBrkt(brktName(brktId4));

//       expect(
//         screen.getByRole("heading", { level: 5, name: NOT_COMPLETE_MESSAGE }),
//       ).toBeInTheDocument();
//       expect(screen.queryByText(NO_PAYOUTS_MESSAGE)).not.toBeInTheDocument();
//       expect(screen.queryByRole("table")).not.toBeInTheDocument();
//       expect(getBrktButtons()).toHaveLength(ALL_BRKT_IDS.length + 1);
//     });

//     it("shows No completed brackets in the All view when no bracket is complete", () => {
//       setFakes(EARNINGS, BRKT_NUMS);
//       renderPage();

//       expect(
//         screen.getByRole("heading", { level: 5, name: NO_PAYOUTS_MESSAGE }),
//       ).toBeInTheDocument();
//       expect(screen.queryByRole("table")).not.toBeInTheDocument();
//       BRKT_NUMS.forEach((n) => {
//         expect(fakes[n].earnings).not.toHaveBeenCalled();
//       });
//     });

//     it("adds each bracket to the totals once it is complete", () => {
//       setFakes(EARNINGS, [2, 3, 4]);
//       const { rerender } = renderPage();
//       expect(tableRows()).toEqual(expected(BRKT_BY_AMOUNT[1]));

//       setFakes(EARNINGS, [3, 4]);
//       rerender(<BracketsPayoutsPage />);
//       expect(tableRows()).toEqual(expected(SCRATCH_BY_AMOUNT));
//       expect(screen.getByText(notIncludedText(brktId3, brktId4))).toBeInTheDocument();

//       setFakes();
//       rerender(<BracketsPayoutsPage />);
//       expect(tableRows()).toEqual(expected(ALL_BY_AMOUNT));
//       expect(screen.queryByText(/Not complete, not included/)).not.toBeInTheDocument();
//     });

//     it("shows the payouts of the picked bracket once it is complete", () => {
//       setFakes(EARNINGS, [3]);
//       const { rerender } = renderPage();
//       clickBrkt(brktName(brktId3));
//       expect(screen.getByText(NOT_COMPLETE_MESSAGE)).toBeInTheDocument();

//       setFakes();
//       rerender(<BracketsPayoutsPage />);

//       expect(screen.queryByText(NOT_COMPLETE_MESSAGE)).not.toBeInTheDocument();
//       expect(tableRows()).toEqual(expected(BRKT_BY_AMOUNT[3]));
//     });
//   });

//   describe("missing bracket list", () => {
//     const missingListMsg = (brktId: string) =>
//       `Bracket list with bracket definition id ${brktId} not found.`;

//     it.each(BRKT_NUMS)("shows an error when only bracket %i has no bracket list", (n) => {
//       removeList(BRKT_IDS[n]);
//       renderPage();

//       expect(screen.getByRole("alert")).toHaveTextContent(missingListMsg(BRKT_IDS[n]));
//       expect(screen.getByRole("alert")).toHaveClass("alert-danger");
//     });

//     it("shows the tournament header, but no bracket buttons or table, with the error", () => {
//       removeList(brktId2);
//       renderPage();

//       expect(screen.getByTestId("tmnt-header")).toHaveTextContent("Brackets");
//       expect(screen.queryByTestId("bracket-header")).not.toBeInTheDocument();
//       expect(screen.queryByRole("group", { name: "Select bracket" })).not.toBeInTheDocument();
//       expect(screen.queryByRole("table")).not.toBeInTheDocument();
//     });

//     it("names the first bracket without a list when none have lists", () => {
//       mockState.brktListRecords = {};
//       renderPage();

//       expect(screen.getByRole("alert")).toHaveTextContent(missingListMsg(brktId1));
//     });

//     it("does not show the error when every bracket has a list", () => {
//       renderPage();

//       expect(screen.queryByRole("alert")).not.toBeInTheDocument();
//     });

//     it("waits for the results before showing the error", () => {
//       mockState.brktListRecords = {};
//       setResultsLoading();
//       renderPage();

//       expect(screen.getByTestId("wait-modal")).toBeInTheDocument();
//       expect(screen.queryByRole("alert")).not.toBeInTheDocument();
//     });
//   });

//   describe("no brackets", () => {
//     const noBracketsData = (): tmntFullType => ({
//       ...mockTmntFullData,
//       brkts: [],
//     });

//     it("shows the tournament header and a no brackets message", () => {
//       setHook({ data: noBracketsData() });
//       renderPage();

//       expect(screen.getByTestId("tmnt-header")).toHaveTextContent("Brackets");
//       expect(screen.getByText(NO_BRACKETS_MESSAGE)).toBeInTheDocument();
//       expect(screen.queryByTestId("bracket-header")).not.toBeInTheDocument();
//       expect(screen.queryByRole("group", { name: "Select bracket" })).not.toBeInTheDocument();
//       expect(screen.queryByText(NO_PAYOUTS_MESSAGE)).not.toBeInTheDocument();
//       expect(screen.queryByRole("table")).not.toBeInTheDocument();
//     });

//     it("does not fetch the results", () => {
//       setHook({ data: noBracketsData() });
//       setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
//       renderPage();

//       expect(mockedFetchResults).not.toHaveBeenCalled();
//       expect(mockDispatch).not.toHaveBeenCalled();
//     });

//     it("never fetches the results when the tournament loads with no brackets", () => {
//       setHookLoading();
//       setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
//       const { rerender } = renderPage();
//       // waits for the tournament data before fetching
//       expect(mockedFetchResults).not.toHaveBeenCalled();

//       // a failure for another tournament id would normally trigger a request
//       setResultsState({
//         loadedTmntId: "",
//         loadStatus: "failed",
//         requestedTmntId: OTHER_TMNT_ID,
//         results: [],
//       });
//       setHook({ data: noBracketsData() });
//       rerender(<BracketsPayoutsPage />);

//       expect(mockedFetchResults).not.toHaveBeenCalled();
//       expect(screen.getByText(NO_BRACKETS_MESSAGE)).toBeInTheDocument();
//     });

//     it("shows the message without waiting for the results", () => {
//       setHook({ data: noBracketsData() });
//       setResultsLoading();
//       renderPage();

//       expect(screen.getByText(NO_BRACKETS_MESSAGE)).toBeInTheDocument();
//       expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
//     });

//     it("shows the message, not a results error, when loading the results failed", () => {
//       setHook({ data: noBracketsData() });
//       setResultsFailed("Games service down");
//       renderPage();

//       expect(screen.getByText(NO_BRACKETS_MESSAGE)).toBeInTheDocument();
//       expect(screen.queryByText("Games service down")).not.toBeInTheDocument();
//     });

//     it("does not show the message when the tournament has brackets", () => {
//       renderPage();

//       expect(screen.queryByText(NO_BRACKETS_MESSAGE)).not.toBeInTheDocument();
//     });
//   });

//   describe("building the rows", () => {
//     const expectListsNotRead = () => {
//       BRKT_NUMS.forEach((n) => {
//         expect(fakes[n].completed).not.toHaveBeenCalled();
//         expect(fakes[n].earnings).not.toHaveBeenCalled();
//       });
//     };

//     // each list in the store was read for one build of the rows, and no more
//     const expectListsReadOnce = () => {
//       BRKT_NUMS.forEach((n) => {
//         expect(fakes[n].completed).toHaveBeenCalledTimes(1);
//         expect(fakes[n].earnings).toHaveBeenCalledTimes(entryPlayerIds(BRKT_IDS[n]).length);
//       });
//     };

//     it("does not update the matches itself; the selector's lists already have the results", () => {
//       renderPage();

//       expect(mockedUpdateAll).not.toHaveBeenCalled();
//       expect(tableRows()).toEqual(expected(ALL_BY_AMOUNT));
//     });

//     it.each(BRKT_NUMS)("asks list %i once for the earnings of every player entered in it", (n) => {
//       renderPage();

//       expect(askedFor(n).sort()).toEqual(entryPlayerIds(BRKT_IDS[n]).sort());
//     });

//     it("never asks about a player with no bracket entries", () => {
//       renderPage();

//       BRKT_NUMS.forEach((n) => {
//         nonBrktPlayers.forEach((p) => {
//           expect(askedFor(n)).not.toContain(p.id);
//         });
//       });
//     });

//     it("never shows a player with no bracket entries, even if a list has earnings for them", () => {
//       setFakes({ 1: { 9: 50 }, 3: { 10: 25 } });
//       renderPage();

//       expect(screen.queryByText(nameOf(9))).not.toBeInTheDocument();
//       expect(screen.queryByText(nameOf(10))).not.toBeInTheDocument();
//       expect(screen.getByText(NO_PAYOUTS_MESSAGE)).toBeInTheDocument();
//     });

//     it("only asks a list about players entered in its bracket", () => {
//       // players 1 and 2 only in bracket 1, everyone else only in bracket 3
//       const data = withEntriesWhere((e) =>
//         [pid(1), pid(2)].includes(e.player_id) ? e.brkt_id === brktId1 : e.brkt_id === brktId3,
//       );
//       setHook({ data });
//       renderPage();

//       expect(askedFor(1).sort()).toEqual([pid(1), pid(2)].sort());
//       expect(askedFor(3).sort()).toEqual([3, 4, 5, 6, 7, 8].map(pid).sort());
//       expect(fakes[2].earnings).not.toHaveBeenCalled();
//       expect(fakes[4].earnings).not.toHaveBeenCalled();
//     });

//     it("counts only the earnings of brackets the player is entered in", () => {
//       // player 8 only in the scratch brackets, so the $25 in bracket 4 is left out
//       const data = withEntriesWhere(
//         (e) => e.player_id !== pid(8) || [brktId1, brktId2].includes(e.brkt_id),
//       );
//       setHook({ data });
//       renderPage();

//       expect(cellTexts(getBodyRow(0))).toEqual([nameOf(8), money(95)]);
//     });

//     it("does not read the lists while the tournament is loading", () => {
//       setHookLoading();
//       renderPage();

//       expectListsNotRead();
//     });

//     it("does not read the lists while the results are loading", () => {
//       setResultsLoading();
//       renderPage();

//       expectListsNotRead();
//     });

//     it("does not read the lists using another tournament's results", () => {
//       setResultsState({ loadedTmntId: OTHER_TMNT_ID });
//       renderPage();

//       expectListsNotRead();
//     });

//     it("does not read the lists when loading the results failed", () => {
//       setResultsFailed("Games service down");
//       renderPage();

//       expectListsNotRead();
//     });

//     it("does not rebuild the rows when re-rendered with the same data", () => {
//       const { rerender } = renderPage();

//       rerender(<BracketsPayoutsPage />);
//       rerender(<BracketsPayoutsPage />);

//       expectListsReadOnce();
//     });

//     it("does not rebuild the rows when a bracket or a sort is picked", () => {
//       renderPage();

//       clickBrkt(brktName(brktId1));
//       sortBy("Name");
//       clickAll();
//       sortBy("Amount");

//       expectListsReadOnce();
//     });

//     it("does not rebuild the rows when only the results array changes", () => {
//       // the selector gives new lists when the results change; the page
//       // only rebuilds from the lists, not from the results themselves
//       const { rerender } = renderPage();

//       setResultsState({ results: [...tmntResults] });
//       rerender(<BracketsPayoutsPage />);

//       expectListsReadOnce();
//     });

//     it("rebuilds the rows, and shows the new amounts, when the bracket lists change", () => {
//       const { rerender } = renderPage();
//       expect(tableRows()).toEqual(expected(ALL_BY_AMOUNT));

//       setFakes({ 1: { 7: 25 }, 4: { 7: 10 } });
//       rerender(<BracketsPayoutsPage />);

//       expectListsReadOnce();
//       expect(tableRows()).toEqual(expected([[7, 35]]));
//     });

//     it("builds the rows once the results have loaded", () => {
//       setResultsLoading();
//       const { rerender } = renderPage();
//       expectListsNotRead();

//       setResultsState();
//       rerender(<BracketsPayoutsPage />);

//       expectListsReadOnce();
//       expect(tableRows()).toEqual(expected(ALL_BY_AMOUNT));
//     });
//   });
// });

