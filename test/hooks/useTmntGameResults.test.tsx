// test/hooks/useTmntGameResults.test.tsx
// tests for src/hooks/useTmntGameResults.ts

import { act, renderHook } from "@testing-library/react";
import { useDispatch, useSelector } from "react-redux";
import type { tmntGameResult } from "@/lib/types/resultsTypes";
import type { RootState } from "@/redux/store";
import { fetchOneTmntGameResults } from "@/redux/features/oneTmntGameResults/oneTmntGameResultsSlice";
import { useTmntGameResults } from "@/hooks/useTmntGameResults";
import { tmntId } from "../mocks/tmnts/tmntFullData/mockTmntFullData";

/*
 * The hook reads the oneTmntGameResults slice. isReady is true only when the
 * results have loaded for the tournament in the URL AND the fetch this hook
 * started has finished.
 *
 * Redux is mocked. mockState stands in for the store; change it with
 * setResults(), then call rerender() to simulate a store update.
 *
 * mockDispatch returns a promise that stays pending, like a running thunk,
 * until finishFetches() resolves it. The slice's load status is set
 * separately with setResults(), so a test can make the store and the fetch
 * disagree (old results in the store while the new fetch is still running).
 */

type MockRootState = {
  oneTmntGameResults: {
    games: tmntGameResult[];
    /** set when a fetch starts */
    requestedTmntId: string;
    /** set when a fetch succeeds */
    tmntId: string;
    loadStatus: string;
    error: string | null;
    stale: boolean;
  };
};

/*********
 * Mocks *
 *********/

jest.mock("react-redux", () => ({
  __esModule: true,
  useDispatch: jest.fn(),
  useSelector: jest.fn(),
}));

jest.mock(
  "@/redux/features/oneTmntGameResults/oneTmntGameResultsSlice",
  () => ({
    __esModule: true,
    fetchOneTmntGameResults: jest.fn(
      (args: { tmntId: string; maxScore300: boolean }) => ({
        type: "oneTmntGameResults/fetchOneTmntGameResults",
        payload: args,
      }),
    ),
    selectOneTmntGameResults: (state: MockRootState) =>
      state.oneTmntGameResults.games,
    getOneTmntGameResultsRequestedTmntId: (state: MockRootState) =>
      state.oneTmntGameResults.requestedTmntId,
    getOneTmntGameResultsTmntId: (state: MockRootState) =>
      state.oneTmntGameResults.tmntId,
    getOneTmntGameResultsLoadStatus: (state: MockRootState) =>
      state.oneTmntGameResults.loadStatus,
    getOneTmntGameResultsError: (state: MockRootState) =>
      state.oneTmntGameResults.error,
    getOneTmntGameResultsStale: (state: MockRootState) =>
      state.oneTmntGameResults.stale,
  }),
);

const mockDispatch = jest.fn();

/*************
 * Test data *
 *************/

const otherTmntId = "tmt_00000000000000000000000000000099";

const RESULTS_ERROR = "game results failed";
const DEFAULT_ERROR = "Could not load the game results.";

// only the hook's handling of the array is tested, not its contents
const mockGames = [
  { id: "gam_00000000000000000000000000000001" },
  { id: "gam_00000000000000000000000000000002" },
] as unknown as tmntGameResult[];

let mockState: MockRootState;

/** resolve functions of the fetches started and not yet finished, in order */
let pendingFetches: Array<() => void>;

const setResults = (
  changes: Partial<MockRootState["oneTmntGameResults"]>,
): void => {
  mockState = {
    oneTmntGameResults: { ...mockState.oneTmntGameResults, ...changes },
  };
};

/** The results have loaded for the tournament. */
const setLoaded = (forTmntId: string = tmntId): void => {
  setResults({
    games: mockGames,
    requestedTmntId: forTmntId,
    tmntId: forTmntId,
    loadStatus: "succeeded",
    error: null,
    stale: false,
  });
};

/**
 * Finishes the fetches started so far (all of them, or the first count),
 * then lets the hook's state update run.
 */
const finishFetches = async (count?: number): Promise<void> => {
  await act(async () => {
    const toFinish = pendingFetches.splice(0, count ?? pendingFetches.length);
    toFinish.forEach((resolve) => resolve());
    // a macrotask runs after every queued promise callback
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
};

type HookProps = { tmntId: string; maxScore300?: boolean; enabled?: boolean };

const renderResultsHook = (props: HookProps = { tmntId }) =>
  renderHook(
    ({ tmntId, maxScore300 = false, enabled }: HookProps) =>
      useTmntGameResults(tmntId, maxScore300, enabled),
    { initialProps: props },
  );

/** Renders the hook with the results loaded, and its fetch finished. */
const renderLoaded = async (props: HookProps = { tmntId }) => {
  setLoaded(props.tmntId);
  const view = renderResultsHook(props);
  await finishFetches();
  return view;
};

/*********
 * Tests *
 *********/

describe("useTmntGameResults", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // nothing fetched yet
    mockState = {
      oneTmntGameResults: {
        games: [],
        requestedTmntId: "",
        tmntId: "",
        loadStatus: "idle",
        error: null,
        stale: false,
      },
    };

    pendingFetches = [];
    // like a thunk: returns a promise that resolves when the fetch finishes
    mockDispatch.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          pendingFetches.push(resolve);
        }),
    );

    jest.mocked(useDispatch).mockReturnValue(mockDispatch);
    jest
      .mocked(useSelector)
      .mockImplementation((selector: (state: RootState) => unknown) =>
        selector(mockState as unknown as RootState),
      );
  });

  /************
   * Fetching *
   ************/

  describe("fetching", () => {
    it.each([true, false])(
      "fetches the results once, with maxScore300 %p",
      (maxScore300) => {
        renderResultsHook({ tmntId, maxScore300 });

        expect(fetchOneTmntGameResults).toHaveBeenCalledTimes(1);
        expect(fetchOneTmntGameResults).toHaveBeenCalledWith({
          tmntId,
          maxScore300,
        });
        expect(mockDispatch).toHaveBeenCalledTimes(1);
        expect(mockDispatch).toHaveBeenCalledWith({
          type: "oneTmntGameResults/fetchOneTmntGameResults",
          payload: { tmntId, maxScore300 },
        });
      },
    );

    it("does not fetch again when the results finish loading", async () => {
      const { rerender } = renderResultsHook();

      setLoaded();
      await finishFetches();
      rerender({ tmntId });

      expect(mockDispatch).toHaveBeenCalledTimes(1);
    });

    // unlike the results pages: scores entered on another computer do not
    // mark this browser's results stale
    it("fetches even when this tournament's results are loaded and not stale", () => {
      setLoaded();

      renderResultsHook();

      expect(mockDispatch).toHaveBeenCalledTimes(1);
    });

    it("fetches again when the tournament changes", () => {
      const { rerender } = renderResultsHook();

      rerender({ tmntId: otherTmntId });

      expect(mockDispatch).toHaveBeenCalledTimes(2);
      expect(fetchOneTmntGameResults).toHaveBeenLastCalledWith({
        tmntId: otherTmntId,
        maxScore300: false,
      });
    });

    // the handicap scores in the results depend on max_score_300
    it("fetches again when maxScore300 changes", () => {
      const { rerender } = renderResultsHook({ tmntId, maxScore300: false });

      rerender({ tmntId, maxScore300: true });

      expect(mockDispatch).toHaveBeenCalledTimes(2);
      expect(fetchOneTmntGameResults).toHaveBeenLastCalledWith({
        tmntId,
        maxScore300: true,
      });
    });

    it("does not fetch without a tournament id", () => {
      renderResultsHook({ tmntId: "" });

      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("does not fetch when enabled is false", () => {
      renderResultsHook({ tmntId, enabled: false });

      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("fetches when enabled changes from false to true", () => {
      const { rerender } = renderResultsHook({ tmntId, enabled: false });

      rerender({ tmntId, enabled: true });

      expect(mockDispatch).toHaveBeenCalledTimes(1);
    });
  });

  /*******************
   * Returned values *
   *******************/

  describe("games", () => {
    it("returns the game results from redux", async () => {
      const { result } = await renderLoaded();

      // the same array, so a useMemo that depends on it is not re-run
      expect(result.current.games).toBe(mockGames);
    });
  });

  /***********
   * isReady *
   ***********/

  describe("isReady", () => {
    it("is true when the results have loaded and the fetch has finished", async () => {
      const { result } = await renderLoaded();

      expect(result.current.isReady).toBe(true);
      expect(result.current.error).toBeNull();
    });

    it("is true when the results have loaded and there are no games", async () => {
      setLoaded();
      setResults({ games: [] });

      const { result } = renderResultsHook();
      await finishFetches();

      expect(result.current.isReady).toBe(true);
    });

    // results left in redux by an earlier page may be out of date
    it("is false while this hook's fetch runs, even when this tournament's results are already loaded", async () => {
      setLoaded();

      const { result } = renderResultsHook();
      expect(result.current.isReady).toBe(false);

      await finishFetches();
      expect(result.current.isReady).toBe(true);
    });

    it("is false when enabled is false, even when the results are loaded", async () => {
      const { result } = await renderLoaded({ tmntId, enabled: false });

      expect(result.current.isReady).toBe(false);
    });

    it.each(["idle", "loading", "failed"])(
      "is false when the results are %s",
      async (loadStatus) => {
        setLoaded();
        setResults({ loadStatus });

        const { result } = renderResultsHook();
        await finishFetches();

        expect(result.current.isReady).toBe(false);
      },
    );

    it("is false when the loaded results are for a different tournament", async () => {
      setLoaded();
      setResults({ tmntId: otherTmntId });

      const { result } = renderResultsHook();
      await finishFetches();

      expect(result.current.isReady).toBe(false);
    });

    it("is false when a fetch for a different tournament was started after", async () => {
      setLoaded();
      setResults({ requestedTmntId: otherTmntId });

      const { result } = renderResultsHook();
      await finishFetches();

      expect(result.current.isReady).toBe(false);
    });

    it("becomes true when the results finish loading", async () => {
      const { result, rerender } = renderResultsHook();
      await finishFetches();
      expect(result.current.isReady).toBe(false);

      setResults({ requestedTmntId: tmntId, loadStatus: "loading" });
      rerender({ tmntId });
      expect(result.current.isReady).toBe(false);

      setLoaded();
      rerender({ tmntId });
      expect(result.current.isReady).toBe(true);
    });

    it("is false after the tournament changes, until the new fetch finishes", async () => {
      const { result, rerender } = await renderLoaded();
      expect(result.current.isReady).toBe(true);

      setLoaded(otherTmntId);
      rerender({ tmntId: otherTmntId });
      expect(result.current.isReady).toBe(false);

      await finishFetches();
      expect(result.current.isReady).toBe(true);
    });

    // the first tournament's fetch was cancelled by the effect cleanup
    it("ignores the old tournament's fetch when it finishes after the tournament changes", async () => {
      const { result, rerender } = renderResultsHook();

      rerender({ tmntId: otherTmntId });
      setLoaded(otherTmntId);

      // the first fetch is the old tournament's
      await finishFetches(1);
      expect(result.current.isReady).toBe(false);

      await finishFetches();
      expect(result.current.isReady).toBe(true);
    });

    // the hook fetches anyway, and the store clears stale when it does
    it("does not depend on the stale flag", async () => {
      setLoaded();
      setResults({ stale: true });

      const { result } = renderResultsHook();
      await finishFetches();

      expect(result.current.isReady).toBe(true);
    });
  });

  /*********
   * error *
   *********/

  describe("error", () => {
    it.each(["idle", "loading"])(
      "is null while the results are %s",
      async (loadStatus) => {
        setResults({ requestedTmntId: tmntId, loadStatus });

        const { result } = renderResultsHook();
        await finishFetches();

        expect(result.current.error).toBeNull();
      },
    );

    it("returns the error when the fetch fails", async () => {
      setResults({
        requestedTmntId: tmntId,
        loadStatus: "failed",
        error: RESULTS_ERROR,
      });

      const { result } = renderResultsHook();
      await finishFetches();

      expect(result.current.error).toBe(RESULTS_ERROR);
      expect(result.current.isReady).toBe(false);
    });

    // without a message the caller would see no error, and wait forever
    it.each([null, ""])(
      "returns a default message when the fetch fails with the message %p",
      async (message) => {
        setResults({
          requestedTmntId: tmntId,
          loadStatus: "failed",
          error: message,
        });

        const { result } = renderResultsHook();
        await finishFetches();

        expect(result.current.error).toBe(DEFAULT_ERROR);
      },
    );

    // the fetch this hook started may still succeed
    it("is null while this hook's fetch runs, even when an earlier fetch failed", async () => {
      setResults({
        requestedTmntId: tmntId,
        loadStatus: "failed",
        error: RESULTS_ERROR,
      });

      const { result } = renderResultsHook();
      expect(result.current.error).toBeNull();

      await finishFetches();
      expect(result.current.error).toBe(RESULTS_ERROR);
    });

    it("ignores a failure for a different tournament", async () => {
      setResults({
        requestedTmntId: otherTmntId,
        loadStatus: "failed",
        error: RESULTS_ERROR,
      });

      const { result } = renderResultsHook();
      await finishFetches();

      expect(result.current.error).toBeNull();
      expect(result.current.isReady).toBe(false);
    });

    it("is null when enabled is false, even when a fetch failed", async () => {
      setResults({
        requestedTmntId: tmntId,
        loadStatus: "failed",
        error: RESULTS_ERROR,
      });

      const { result } = renderResultsHook({ tmntId, enabled: false });
      await finishFetches();

      expect(result.current.error).toBeNull();
    });

    it("ignores an old error message once the results load again", async () => {
      setLoaded();
      setResults({ error: RESULTS_ERROR });

      const { result } = renderResultsHook();
      await finishFetches();

      expect(result.current.error).toBeNull();
      expect(result.current.isReady).toBe(true);
    });
  });
});
