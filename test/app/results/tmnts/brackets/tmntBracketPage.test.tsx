// test/app/results/tmnts/brackets/tmntBracketPage.test.tsx
// tests src/app/results/tmnt/[tmntId]/brackets/page.tsx
import React from "react";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { useParams } from "next/navigation";
import PlayerBrktsPage from "@/app/results/tmnt/[tmntId]/brackets/page";
import TmntHomeHeader from "@/app/results/tmntHeader/tmntHomeHeader";
import BracketHeader from "@/app/results/tmnt/[tmntId]/brackets/bracketHeader";
import { populatePlayerBrktRows } from "@/app/results/tmnt/[tmntId]/brackets/populatePlayerBrktRows";
import { useTmntFullData } from "@/hooks/useTmntFullData";
import { getGameNums } from "@/components/tmnts/games";
import { fetchOneTmntGameResults } from "@/redux/features/oneTmntGameResults/oneTmntGameResultsSlice";
import { lastFirst } from "@/lib/getName";
import type { ioStatusType } from "@/redux/statusTypes";
import type { brktListRecord } from "@/components/brackets/buildBrktLists";
import type {
  brktGamesTableRow,
  tmntGameResult,
} from "@/lib/types/resultsTypes";
import type { tmntFullType } from "@/lib/types/types";
import {
  mockTmntFullData,
  mockGames,
  brktId1,
  brktId2,
  divId1,
  tmntId,
} from "../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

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
  useSelector: (selector: (state: MockState) => unknown) =>
    selector(mockState),
}));

// the page only uses the store module for a type
jest.mock("@/redux/store", () => ({}));

jest.mock(
  "@/redux/features/oneTmntGameResults/oneTmntGameResultsSlice",
  () => ({
    fetchOneTmntGameResults: jest.fn(
      (args: { tmntId: string; maxScore300: boolean }) => ({
        type: "results/fetch",
        payload: args,
      })
    ),
    getOneTmntGameResultsError: (s: MockState) => s.results.error,
    getOneTmntGameResultsLoadStatus: (s: MockState) => s.results.loadStatus,
    getOneTmntGameResultsRequestedTmntId: (s: MockState) =>
      s.results.requestedTmntId,
    getOneTmntGameResultsTmntId: (s: MockState) => s.results.loadedTmntId,
    getOneTmntGameResultsStale: (s: MockState) => s.results.stale,
    selectOneTmntGameResults: (s: MockState) => s.results.results,
  })
);

jest.mock(
  "@/redux/features/tmntFullData/brktListRecordsSelector",
  () => ({
    getBrktListRecords: (s: MockState) => s.brktListRecords,
  })
);

jest.mock("next/navigation", () => ({
  useParams: jest.fn(),
}));

jest.mock("@/hooks/useTmntFullData", () => ({
  useTmntFullData: jest.fn(),
}));

jest.mock("@/components/tmnts/games", () => ({
  getGameNums: jest.fn(),
}));

jest.mock(
  "@/app/results/tmnt/[tmntId]/brackets/populatePlayerBrktRows",
  () => ({
    populatePlayerBrktRows: jest.fn(),
  })
);

jest.mock("@/components/modal/waitModal", () => ({
  __esModule: true,
  default: ({ show, message }: { show: boolean; message: string }) =>
    show ? <div data-testid="wait-modal">{message}</div> : null,
}));

jest.mock("@/app/results/tmntHeader/tmntHomeHeader", () => ({
  __esModule: true,
  default: jest.fn(
    ({ selectedTmntPageBtn }: { selectedTmntPageBtn: string }) => (
      <div data-testid="tmnt-header">{selectedTmntPageBtn}</div>
    )
  ),
}));

jest.mock("@/app/results/tmnt/[tmntId]/brackets/bracketHeader", () => ({
  __esModule: true,
  default: jest.fn(
    ({ selectedBrktPageBtn }: { selectedBrktPageBtn: string }) => (
      <div data-testid="bracket-header">{selectedBrktPageBtn}</div>
    )
  ),
}));

const mockedUseParams = jest.mocked(useParams);
const mockedUseTmntFullData = jest.mocked(useTmntFullData);
const mockedGetGameNums = jest.mocked(getGameNums);
const mockedPopulate = jest.mocked(populatePlayerBrktRows);
const mockedFetchResults = jest.mocked(fetchOneTmntGameResults);
const mockedHeader = jest.mocked(TmntHomeHeader);
const mockedBracketHeader = jest.mocked(BracketHeader);

/*********************************************/
/* helpers that keep "possibly undefined" out */
/*********************************************/

/**
 * Gets the item at an index, or throws if there is none.
 *
 * @param {T[]} items - array to read from
 * @param {number} index - index of the item
 * @returns {T} the item at the index
 */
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
const { players } = mockTmntFullData;
const GAME_NUMS = [1, 2, 3, 4, 5, 6];
const OTHER_TMNT_ID = "tmt_differentid00000000000000000000";
const NO_BRACKETS_MESSAGE = "No brackets are available for this tournament.";
const TMNT_ERROR_HEADING = "Unable to load tournament";
const RESULTS_ERROR_HEADING = "Unable to load tournament game results";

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

// player number (1-10) -> player from the mock
const player = (n: number) => getAt(players, n - 1);
const pid = (n: number) => player(n).id;
const nameOf = (n: number) => {
  const p = player(n);
  return lastFirst(p.first_name, p.last_name);
};

const scoresFor = (playerId: string): number[] =>
  mockGames
    .filter((g) => g.player_id === playerId)
    .sort((a, b) => a.game_num - b.game_num)
    .map((g) => g.score);

type RowRecord = Record<string, unknown>;

// one table row for a mock player, as populatePlayerBrktRows would return it
const makeRow = (
  n: number,
  overrides: RowRecord = {}
): brktGamesTableRow => {
  const p = player(n);
  const row: RowRecord = {
    id: p.id,
    player_id: p.id,
    last_first: lastFirst(p.first_name, p.last_name),
    lane: p.lane,
    in: n,
    cash: n === 2 || n === 8 ? "$" : "",
  };
  scoresFor(p.id).forEach((score, i) => {
    row[`Game ${String(i + 1)}`] = score;
  });
  return { ...row, ...overrides } as unknown as brktGamesTableRow;
};

// rows in the order populatePlayerBrktRows returns them: sorted by name
const NAME_ORDER = [2, 4, 3, 1, 8, 7, 5, 6];
const allRows = NAME_ORDER.map((n) => makeRow(n));

const tmntResults = players.map((p) => ({
  player_id: p.id,
  div_id: divId1,
})) as unknown as tmntGameResult[];

const brktListRecords = {
  [brktId1]: {},
  [brktId2]: {},
} as unknown as brktListRecord;

/***********/
/* helpers */
/***********/
type HookResult = ReturnType<typeof useTmntFullData>;
type RetryFn = HookResult["retry"];

const retryMock = jest.fn<ReturnType<RetryFn>, Parameters<RetryFn>>();

// the real hook returns a blank tournament object while nothing is loaded
const blankTmntData = (): tmntFullType => ({
  ...mockTmntFullData,
  tmnt: { ...mockTmntFullData.tmnt, id: "" },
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

// the page guards against the hook returning no data at all
const setHookWithNoData = (failed: boolean, error: HookResult["error"]) => {
  mockedUseTmntFullData.mockReturnValue({
    data: undefined,
    hasData: false,
    failed,
    error,
    retry: retryMock,
  } as unknown as HookResult);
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

const setResultsFailed = (error: string | undefined) => {
  setResultsState({
    loadedTmntId: "",
    loadStatus: "failed",
    requestedTmntId: tmntId,
    error,
    results: [],
  });
};

const renderPage = () => render(<PlayerBrktsPage />);

const getRows = () => screen.getAllByRole("row");
const getBodyRows = () => getRows().slice(1);
const getBodyRow = (index: number) => getAt(getBodyRows(), index);

const headerTexts = () =>
  within(getAt(getRows(), 0))
    .getAllByRole("columnheader")
    .map((header) => header.textContent);

const cellTexts = (row: HTMLElement) =>
  within(row)
    .getAllByRole("cell")
    .map((cell) => cell.textContent);

describe("PlayerBrktsPage (brackets)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedUseParams.mockReturnValue({ tmntId });
    mockedGetGameNums.mockReturnValue(GAME_NUMS);
    mockedPopulate.mockReturnValue(allRows);
    mockState.brktListRecords = brktListRecords;
    setHook();
    setResultsState();
  });

  describe("fixture sanity check", () => {
    it("builds a row for player 2 from the mock player and mock games", () => {
      const row = makeRow(2) as unknown as RowRecord;

      expect(row.id).toBe(pid(2));
      expect(row.last_first).toBe(nameOf(2));
      expect(row.lane).toBe(player(2).lane);
      expect(row["Game 1"]).toBe(210);
      expect(row["Game 4"]).toBe(265);
      expect(row["Game 6"]).toBe(186);
    });

    it("mock tournament has brackets", () => {
      expect(mockTmntFullData.brkts.length).toBeGreaterThan(0);
    });

    it("mock players have unique ids", () => {
      const ids = players.map((p) => p.id);
      expect(new Set(ids).size).toBe(ids.length);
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
      setResultsState({ loadedTmntId: "", loadStatus: "loading", results: [] });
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
      setHook({ data: blankTmntData(), hasData: false });
      setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
      renderPage();

      expect(mockedFetchResults).not.toHaveBeenCalled();
      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("does not request the results when the hook returns no data at all", () => {
      setHookWithNoData(false, undefined);
      setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
      renderPage();

      expect(mockedFetchResults).not.toHaveBeenCalled();
    });

    it("does not request the results when the tournament failed to load", () => {
      setHook({
        data: blankTmntData(),
        hasData: false,
        failed: true,
        error: "Network error",
      });
      setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
      renderPage();

      expect(mockedFetchResults).not.toHaveBeenCalled();
    });

    it("fetches the results once the tournament finishes loading", () => {
      setHook({ data: blankTmntData(), hasData: false });
      setResultsState({ loadedTmntId: "", loadStatus: "idle", results: [] });
      const { rerender } = renderPage();
      expect(mockedFetchResults).not.toHaveBeenCalled();

      setHook();
      rerender(<PlayerBrktsPage />);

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
      rerender(<PlayerBrktsPage />);

      expect(mockedUseTmntFullData).toHaveBeenLastCalledWith(OTHER_TMNT_ID);
      expect(mockedFetchResults).not.toHaveBeenCalled();

      // the new tournament's data arrives
      setHook({ data: tmntDataFor(OTHER_TMNT_ID, false) });
      rerender(<PlayerBrktsPage />);

      expect(mockedFetchResults).toHaveBeenCalledTimes(1);
      expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs(OTHER_TMNT_ID, false));
    });
  });

  describe("stale results (scores saved since they were loaded)", () => {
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
      rerender(<PlayerBrktsPage />);

      // fetch rejected again: stale stays false
      setResultsState({
        stale: false,
        loadStatus: "failed",
        requestedTmntId: tmntId,
        error: "DB error",
      });
      rerender(<PlayerBrktsPage />);

      expect(mockDispatch).toHaveBeenCalledTimes(1);
    });

    it("refetches when the results become stale while the page is showing", () => {
      const { rerender } = renderPage();
      expect(mockDispatch).not.toHaveBeenCalled();

      setResultsState({ stale: true });
      rerender(<PlayerBrktsPage />);

      expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
      expect(mockDispatch).toHaveBeenCalledTimes(1);
    });

    it("does not refetch again once the refetch has started", () => {
      setResultsState({ stale: true });
      const { rerender } = renderPage();
      expect(mockDispatch).toHaveBeenCalledTimes(1);

      // fetch pending: loading, stale cleared
      setResultsState({ stale: false, loadStatus: "loading" });
      rerender(<PlayerBrktsPage />);

      // fetch fulfilled
      setResultsState({ stale: false, loadStatus: "succeeded" });
      rerender(<PlayerBrktsPage />);

      expect(mockDispatch).toHaveBeenCalledTimes(1);
    });

    it("does not refetch stale results when the tournament has no brackets", () => {
      setHook({ data: { ...mockTmntFullData, brkts: [] } });
      setResultsState({ stale: true });
      renderPage();

      expect(mockedFetchResults).not.toHaveBeenCalled();
      expect(screen.getByText(NO_BRACKETS_MESSAGE)).toBeInTheDocument();
    });

    it("shows Refreshing..., not the old table, while stale results are refetched", () => {
      setResultsState({ stale: true });
      renderPage();

      expect(screen.getByTestId("wait-modal")).toHaveTextContent("Refreshing...");
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
      expect(screen.queryByTestId("tmnt-header")).not.toBeInTheDocument();
    });

    it("shows Refreshing..., not the old table, while the results refetch is loading", () => {
      setResultsState({ loadStatus: "loading" });
      renderPage();

      expect(screen.getByTestId("wait-modal")).toHaveTextContent("Refreshing...");
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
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
      expect(screen.getByRole("table")).toBeInTheDocument();
    });

    it("shows the old table, not Refreshing..., when the refetch failed", () => {
      setResultsState({
        loadStatus: "failed",
        requestedTmntId: tmntId,
        error: "DB error",
      });
      renderPage();

      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
      expect(getBodyRows()).toHaveLength(allRows.length);
    });

    it("shows the no brackets message, not Refreshing..., for a tournament with no brackets", () => {
      setHook({ data: { ...mockTmntFullData, brkts: [] } });
      setResultsState({ stale: true });
      renderPage();

      expect(screen.getByText(NO_BRACKETS_MESSAGE)).toBeInTheDocument();
      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
    });

    it("shows the new rows once the refetch finishes", () => {
      setResultsState({ stale: true });
      const { rerender } = renderPage();
      expect(screen.getByTestId("wait-modal")).toHaveTextContent("Refreshing...");

      // fetch pending: loading, stale cleared
      setResultsState({ stale: false, loadStatus: "loading" });
      rerender(<PlayerBrktsPage />);
      expect(screen.getByTestId("wait-modal")).toHaveTextContent("Refreshing...");

      // refetch finished with new results
      const newResults = [...tmntResults];
      mockedPopulate.mockReturnValue([makeRow(8)]);
      setResultsState({ results: newResults });
      rerender(<PlayerBrktsPage />);

      expect(getAt(mockedPopulate.mock.calls, 1)[0]).toBe(newResults);
      expect(getBodyRows()).toHaveLength(1);
      expect(cellTexts(getBodyRow(0))[1]).toBe(nameOf(8));
    });
  });

  describe("tournament loading and error", () => {
    it("shows the wait modal while the tournament is loading", () => {
      setHook({ data: blankTmntData(), hasData: false });
      renderPage();

      expect(screen.getByTestId("wait-modal")).toHaveTextContent("Loading...");
      expect(screen.queryByTestId("tmnt-header")).not.toBeInTheDocument();
      expect(screen.queryByText(NO_BRACKETS_MESSAGE)).not.toBeInTheDocument();
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
    });

    it("does not throw when the hook returns no data while loading", () => {
      setHookWithNoData(false, undefined);

      expect(() => renderPage()).not.toThrow();
      expect(screen.getByTestId("wait-modal")).toHaveTextContent("Loading...");
    });

    it("shows the tournament error when the hook returns no data and failed", () => {
      setHookWithNoData(true, "boom");
      renderPage();

      expect(
        screen.getByRole("heading", { level: 4, name: TMNT_ERROR_HEADING })
      ).toBeInTheDocument();
    });

    it("shows a generic error message when the tournament failed to load", () => {
      setHook({
        data: blankTmntData(),
        hasData: false,
        failed: true,
        error: "Network error",
      });
      renderPage();

      expect(
        screen.getByRole("heading", { level: 4, name: TMNT_ERROR_HEADING })
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          `An error occurred while loading the tournament with id: ${tmntId}.`
        )
      ).toBeInTheDocument();
      expect(screen.queryByText("Network error")).not.toBeInTheDocument();
      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
    });

    it("shows the generic error message when failed but there is no error message", () => {
      setHook({ data: blankTmntData(), hasData: false, failed: true, error: undefined });
      renderPage();

      expect(
        screen.getByText(
          `An error occurred while loading the tournament with id: ${tmntId}.`
        )
      ).toBeInTheDocument();
    });

    it("shows the missing data message when the error mentions a missing required child", () => {
      setHook({
        data: blankTmntData(),
        hasData: false,
        failed: true,
        error: "Tournament has a missing required child: events",
      });
      renderPage();

      expect(
        screen.getByText(`Tournament with id: ${tmntId} is missing data.`)
      ).toBeInTheDocument();
    });

    it("shows the page, not the error, when failed is set but the tournament has data", () => {
      setHook({ failed: true, error: "stale error" });
      renderPage();

      expect(screen.queryByText(/Unable to load/)).not.toBeInTheDocument();
      expect(screen.getByRole("table")).toBeInTheDocument();
    });

    it("calls the hook's retry (and does not dispatch) when Retry is clicked", () => {
      setHook({ data: blankTmntData(), hasData: false, failed: true, error: "boom" });
      renderPage();

      fireEvent.click(screen.getByRole("button", { name: "Retry" }));

      expect(retryMock).toHaveBeenCalledTimes(1);
      expect(mockDispatch).not.toHaveBeenCalled();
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
      setHook({ data: blankTmntData(), hasData: false });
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
      rerender(<PlayerBrktsPage />);

      expect(mockedFetchResults).not.toHaveBeenCalled();
      expect(screen.getByText(NO_BRACKETS_MESSAGE)).toBeInTheDocument();
    });

    it("does not calculate any rows", () => {
      setHook({ data: noBracketsData() });
      renderPage();

      expect(mockedPopulate).not.toHaveBeenCalled();
    });

    it("shows the message without waiting for the results", () => {
      setHook({ data: noBracketsData() });
      setResultsState({ loadedTmntId: "", loadStatus: "loading", results: [] });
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
      expect(screen.getByRole("table")).toBeInTheDocument();
    });
  });

  describe("results loading and error", () => {
    it("shows the wait modal while the results are loading", () => {
      setResultsState({ loadedTmntId: "", loadStatus: "loading", results: [] });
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
        screen.getByRole("heading", { level: 4, name: RESULTS_ERROR_HEADING })
      ).toBeInTheDocument();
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
        screen.getByText(
          `An error occurred while loading game results for tournament with id: ${tmntId}.`
        )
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

    it("keeps showing this tournament's results when a later request for them failed", () => {
      setResultsState({ loadStatus: "failed", error: "Games service down" });
      renderPage();

      expect(screen.queryByText("Games service down")).not.toBeInTheDocument();
      expect(getBodyRows()).toHaveLength(allRows.length);
    });

    it("shows the tournament error before the results error when both failed", () => {
      setHook({
        data: blankTmntData(),
        hasData: false,
        failed: true,
        error: "Network error",
      });
      setResultsFailed("Games service down");
      renderPage();

      expect(
        screen.getByText(
          `An error occurred while loading the tournament with id: ${tmntId}.`
        )
      ).toBeInTheDocument();
      expect(screen.queryByText("Games service down")).not.toBeInTheDocument();
      expect(
        screen.queryByRole("heading", { name: RESULTS_ERROR_HEADING })
      ).not.toBeInTheDocument();
    });

    it("shows the wait modal, not the results error, while the tournament is still loading", () => {
      setHook({ data: blankTmntData(), hasData: false });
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

    it("renders the bracket header with the tournament data and Brackets selected", () => {
      renderPage();

      expect(screen.getByTestId("bracket-header")).toHaveTextContent("Brackets");
      const [props] = getAt(mockedBracketHeader.mock.calls, 0);
      expect(props.tmntFullData).toBe(mockTmntFullData);
      expect(props.selectedBrktPageBtn).toBe("Brackets");
    });

    it("does not render a wait modal or an error when everything is loaded", () => {
      renderPage();

      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
      expect(screen.queryByText(/Unable to load/)).not.toBeInTheDocument();
    });
  });

  // jsdom does no layout, so these check the classes and styles that make the
  // table scroll and the headers stick, not the scrolling itself
  describe("scroll box and sticky headers", () => {
    it("renders the table inside a box that scrolls both ways", () => {
      renderPage();

      const scrollBox = screen.getByTestId("brackets-scroll");
      expect(scrollBox).toHaveClass("overflow-auto");
      expect(scrollBox).toContainElement(screen.getByRole("table"));
    });

    it("makes the column headers sticky", () => {
      renderPage();

      // the thead is the first rowgroup in the table
      const thead = getAt(screen.getAllByRole("rowgroup"), 0);
      expect(thead).toContainElement(screen.getByRole("columnheader", { name: "In" }));
      expect(thead).toHaveStyle({ position: "sticky", top: "0px", zIndex: "1" });
    });

    it("keeps the bracket header outside the scroll box", () => {
      renderPage();

      expect(screen.getByTestId("brackets-scroll")).not.toContainElement(
        screen.getByTestId("bracket-header")
      );
    });
  });

  describe("table headers", () => {
    it("renders Lane, Name, $, the game numbers and In, in that order", () => {
      renderPage();

      expect(headerTexts()).toEqual([
        "Lane",
        "Name",
        "$",
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "In",
      ]);
    });

    it("renders a header for each game number returned by getGameNums", () => {
      mockedGetGameNums.mockReturnValue([1, 2, 3]);
      renderPage();

      expect(headerTexts()).toEqual(["Lane", "Name", "$", "1", "2", "3", "In"]);
    });

    it("renders no game columns when getGameNums returns none", () => {
      mockedGetGameNums.mockReturnValue([]);
      renderPage();

      expect(headerTexts()).toEqual(["Lane", "Name", "$", "In"]);
    });

    it("asks getGameNums about the tournament's results", () => {
      renderPage();

      expect(mockedGetGameNums).toHaveBeenCalledWith(tmntResults);
    });
  });

  describe("table rows", () => {
    it("renders one body row per row returned by populatePlayerBrktRows", () => {
      renderPage();

      expect(getBodyRows()).toHaveLength(allRows.length);
    });

    it("renders lane, name, cash, the game scores and the in count in each row", () => {
      renderPage();

      // first row is player 2 (Jane Doe), who cashes
      expect(cellTexts(getBodyRow(0))).toEqual([
        String(player(2).lane),
        nameOf(2),
        "$",
        "210",
        "211",
        "212",
        "265",
        "202",
        "186",
        "2",
      ]);
    });

    it("renders a blank cash cell for a player who does not cash", () => {
      renderPage();

      // fourth row is player 1 (John Doe)
      expect(cellTexts(getBodyRow(3))).toEqual([
        String(player(1).lane),
        nameOf(1),
        "",
        "201",
        "202",
        "203",
        "252",
        "182",
        "185",
        "1",
      ]);
    });

    it("renders the rows in the order populatePlayerBrktRows returns them", () => {
      renderPage();

      const names = getBodyRows().map((row) => cellTexts(row)[1]);
      expect(names).toEqual(NAME_ORDER.map(nameOf));
    });

    it("renders the cash cell in the success colour", () => {
      renderPage();

      const cashCell = getAt(within(getBodyRow(0)).getAllByRole("cell"), 2);
      expect(cashCell).toHaveClass("text-success");
    });

    it("renders an in count of 0", () => {
      mockedPopulate.mockReturnValue([makeRow(1, { in: 0 })]);
      renderPage();

      expect(cellTexts(getBodyRow(0)).at(-1)).toBe("0");
    });

    it("renders blank cells for games a player has no score for", () => {
      mockedPopulate.mockReturnValue([
        makeRow(1, { "Game 5": undefined, "Game 6": undefined }),
      ]);
      renderPage();

      expect(cellTexts(getBodyRow(0))).toEqual([
        String(player(1).lane),
        nameOf(1),
        "",
        "201",
        "202",
        "203",
        "252",
        "",
        "",
        "1",
      ]);
    });

    it("renders only the game columns returned by getGameNums in each row", () => {
      mockedGetGameNums.mockReturnValue([1, 2, 3]);
      renderPage();

      expect(cellTexts(getBodyRow(0))).toEqual([
        String(player(2).lane),
        nameOf(2),
        "$",
        "210",
        "211",
        "212",
        "2",
      ]);
    });

    it("renders only the header row when there are no rows", () => {
      mockedPopulate.mockReturnValue([]);
      renderPage();

      expect(screen.getByRole("table")).toBeInTheDocument();
      expect(getRows()).toHaveLength(1);
      expect(headerTexts()).toContain("Name");
    });
  });

  describe("player links", () => {
    it("links each name to the player's brackets page", () => {
      renderPage();

      expect(screen.getByRole("link", { name: nameOf(2) })).toHaveAttribute(
        "href",
        `/results/tmnt/${tmntId}/brackets/player/${pid(2)}`
      );
    });

    it("renders one link per row, with the row's name as the link text", () => {
      renderPage();

      const links = screen.getAllByRole("link");
      expect(links).toHaveLength(allRows.length);
      expect(links.map((link) => link.textContent)).toEqual(
        allRows.map((row) => row.last_first)
      );
    });

    it("builds the link from the row's id", () => {
      // populatePlayerBrktRows sets id to the player id; a different id here
      // shows which field the page reads
      const rowId = "ply_rowid0000000000000000000000000";
      mockedPopulate.mockReturnValue([makeRow(1, { id: rowId })]);
      renderPage();

      expect(screen.getByRole("link")).toHaveAttribute(
        "href",
        `/results/tmnt/${tmntId}/brackets/player/${rowId}`
      );
    });
  });

  describe("building the rows", () => {
    it("passes the results and the bracket lists to populatePlayerBrktRows", () => {
      renderPage();

      const [resultsArg, recordArg] = getAt(mockedPopulate.mock.calls, 0);
      expect(resultsArg).toBe(tmntResults);
      expect(recordArg).toBe(brktListRecords);
    });

    it("calculates the rows once on the first render", () => {
      renderPage();

      expect(mockedPopulate).toHaveBeenCalledTimes(1);
    });

    it("does not recalculate the rows when re-rendered with the same data", () => {
      const { rerender } = renderPage();

      rerender(<PlayerBrktsPage />);
      rerender(<PlayerBrktsPage />);

      expect(mockedPopulate).toHaveBeenCalledTimes(1);
    });

    it("recalculates the rows when the results change", () => {
      const { rerender } = renderPage();
      const newResults = [...tmntResults];

      setResultsState({ results: newResults });
      rerender(<PlayerBrktsPage />);

      expect(mockedPopulate).toHaveBeenCalledTimes(2);
      expect(getAt(mockedPopulate.mock.calls, 1)[0]).toBe(newResults);
    });

    it("recalculates the rows when the bracket lists change", () => {
      const { rerender } = renderPage();
      const newRecords = { [brktId1]: {} } as unknown as brktListRecord;

      mockState.brktListRecords = newRecords;
      rerender(<PlayerBrktsPage />);

      expect(mockedPopulate).toHaveBeenCalledTimes(2);
      expect(getAt(mockedPopulate.mock.calls, 1)[1]).toBe(newRecords);
    });

    it("shows the new rows after the rows are recalculated", () => {
      const { rerender } = renderPage();
      expect(getBodyRows()).toHaveLength(allRows.length);

      mockedPopulate.mockReturnValue([makeRow(8)]);
      setResultsState({ results: [...tmntResults] });
      rerender(<PlayerBrktsPage />);

      expect(getBodyRows()).toHaveLength(1);
      expect(cellTexts(getBodyRow(0))[1]).toBe(nameOf(8));
    });

    it("does not calculate the rows while the tournament is loading", () => {
      setHook({ data: blankTmntData(), hasData: false });
      renderPage();

      expect(mockedPopulate).not.toHaveBeenCalled();
    });

    it("does not calculate the rows while the results are loading", () => {
      setResultsState({ loadedTmntId: "", loadStatus: "loading", results: [] });
      renderPage();

      expect(mockedPopulate).not.toHaveBeenCalled();
    });

    it("does not calculate the rows from another tournament's results", () => {
      setResultsState({ loadedTmntId: OTHER_TMNT_ID });
      renderPage();

      expect(mockedPopulate).not.toHaveBeenCalled();
    });

    it("does not calculate the rows when loading the results failed", () => {
      setResultsFailed("Games service down");
      renderPage();

      expect(mockedPopulate).not.toHaveBeenCalled();
    });

    it("calculates the rows once the results have loaded", () => {
      setResultsState({ loadedTmntId: "", loadStatus: "loading", results: [] });
      const { rerender } = renderPage();
      expect(mockedPopulate).not.toHaveBeenCalled();

      setResultsState();
      rerender(<PlayerBrktsPage />);

      expect(mockedPopulate).toHaveBeenCalledTimes(1);
      expect(mockedPopulate).toHaveBeenCalledWith(tmntResults, brktListRecords);
      expect(getBodyRows()).toHaveLength(allRows.length);
    });
  });
});
