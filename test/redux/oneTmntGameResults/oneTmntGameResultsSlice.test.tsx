// test/redux/oneTmntGameResults/oneTmntGameResultsSlice.test.tsx
// tests for src/redux/features/oneTmntGameResults/oneTmntGameResultsSlice.tsx
import reducer, {
  oneTmntGameResultsState,
  fetchOneTmntGameResults,
  markOneTmntGameResultsStale,
  selectOneTmntGameResults,
  getOneTmntGameResultsRequestedTmntId,
  getOneTmntGameResultsTmntId,
  getOneTmntGameResultsLoadStatus,
  getOneTmntGameResultsError,
  getOneTmntGameResultsStale,
} from "@/redux/features/oneTmntGameResults/oneTmntGameResultsSlice";
import { updateGamesForSquad } from "@/redux/features/gamesForSquad/gamesForSquadSlice";
import { RootState } from "@/redux/store";
import { ioStatusType } from "@/redux/statusTypes";
import { getGameResultsForTmnt } from "@/lib/db/results/dbResults";
import type { tmntGameResult } from "@/lib/types/resultsTypes";
import { configureStore } from "@reduxjs/toolkit";
import {
  mockTmntFullData,
  squadId1,
} from "../../mocks/tmnts/tmntFullData/mockTmntFullData";

jest.mock("@/lib/db/results/dbResults");

const mockedGetGameResultsForTmnt = jest.mocked(getGameResultsForTmnt);

// db functions are mocked, so otherTmntId only needs to be distinct
const tmntId = mockTmntFullData.tmnt.id;
const otherTmntId = "tmt_00000000000000000000000000000099";
const squadId = squadId1;
// mock tmnt has max_score_300: true
const maxScore300 = mockTmntFullData.tmnt.max_score_300;

// the thunk takes one object argument; meta.arg is that object
const args = (id: string, max: boolean = maxScore300) => ({
  tmntId: id,
  maxScore300: max,
});

// minimal stand-in rows; the slice never looks inside a result
const mockResults = [
  { id: "gam_00000000000000000000000000000001" },
  { id: "gam_00000000000000000000000000000002" },
] as unknown as tmntGameResult[];
const otherResults = [
  { id: "gam_00000000000000000000000000000003" },
] as unknown as tmntGameResult[];

// the results slice only listens for these actions; it never reads their
// payload, so the thunk itself (and its db call) does not need to run
const scoresSavedAction = {
  type: updateGamesForSquad.fulfilled.type,
  payload: [],
  meta: { arg: { squadId, games: [] } },
};
const scoresSavePendingAction = {
  type: updateGamesForSquad.pending.type,
  meta: { arg: { squadId, games: [] } },
};
const scoresSaveFailedAction = {
  type: updateGamesForSquad.rejected.type,
  error: { message: "Save failed" },
  meta: { arg: { squadId, games: [] } },
};

const makeStore = () =>
  configureStore({
    reducer: { oneTmntGameResults: reducer },
  });

describe("oneTmntGameResultsSlice reducer + thunk", () => {
  const initialState: oneTmntGameResultsState = {
    games: [],
    requestedTmntId: "",
    tmntId: "",
    loadStatus: "idle",
    error: "",
    stale: false,
  };

  // state after a successful load of tmntId
  const loadedState: oneTmntGameResultsState = {
    ...initialState,
    games: mockResults,
    requestedTmntId: tmntId,
    tmntId: tmntId,
    loadStatus: "succeeded",
  };

  // state after a successful load of tmntId, then marked stale
  const staleState: oneTmntGameResultsState = {
    ...loadedState,
    stale: true,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("reducer unit tests", () => {
    it("should return the initial state", () => {
      expect(reducer(undefined, { type: undefined as any })).toEqual(initialState);
    });

    describe("markOneTmntGameResultsStale", () => {
      it("sets stale to true", () => {
        const state = reducer(loadedState, markOneTmntGameResultsStale());

        expect(state.stale).toBe(true);
      });

      it("does not change the loaded data or statuses", () => {
        const state = reducer(loadedState, markOneTmntGameResultsStale());

        expect(state).toEqual({ ...loadedState, stale: true });
      });

      it("keeps stale true when already stale", () => {
        const state = reducer(staleState, markOneTmntGameResultsStale());

        expect(state.stale).toBe(true);
      });

      it("works before anything is loaded", () => {
        const state = reducer(initialState, markOneTmntGameResultsStale());

        expect(state).toEqual({ ...initialState, stale: true });
      });
    });

    describe("updateGamesForSquad (scores saved)", () => {
      it("updateGamesForSquad.fulfilled marks the results stale", () => {
        const state = reducer(loadedState, scoresSavedAction);

        expect(state.stale).toBe(true);
      });

      it("updateGamesForSquad.fulfilled does not change the loaded data or statuses", () => {
        const state = reducer(loadedState, scoresSavedAction);

        expect(state).toEqual({ ...loadedState, stale: true });
      });

      it("updateGamesForSquad.fulfilled works before anything is loaded", () => {
        const state = reducer(initialState, scoresSavedAction);

        expect(state).toEqual({ ...initialState, stale: true });
      });

      it("updateGamesForSquad.pending does not mark the results stale", () => {
        const state = reducer(loadedState, scoresSavePendingAction);

        expect(state).toEqual(loadedState);
      });

      it("updateGamesForSquad.rejected does not mark the results stale", () => {
        const state = reducer(loadedState, scoresSaveFailedAction);

        expect(state).toEqual(loadedState);
      });

      it("updateGamesForSquad.rejected does not clear stale", () => {
        const state = reducer(staleState, scoresSaveFailedAction);

        expect(state.stale).toBe(true);
      });
    });

    describe("fetchOneTmntGameResults", () => {
      it("should handle fetchOneTmntGameResults.pending", () => {
        const state = reducer(initialState, {
          type: fetchOneTmntGameResults.pending.type,
          meta: { arg: args(tmntId) },
        });

        expect(state.loadStatus).toBe("loading");
        expect(state.requestedTmntId).toBe(tmntId);
        expect(state.tmntId).toBe("");
        expect(state.error).toBe("");
        expect(state.games).toEqual([]);
        expect(state.stale).toBe(false);
      });

      it("fetchOneTmntGameResults.pending does not change tmntId or games from a previous load", () => {
        const state = reducer(loadedState, {
          type: fetchOneTmntGameResults.pending.type,
          meta: { arg: args(otherTmntId) },
        });

        expect(state.loadStatus).toBe("loading");
        expect(state.requestedTmntId).toBe(otherTmntId);
        expect(state.tmntId).toBe(tmntId);
        expect(state.games).toEqual(mockResults);
      });

      it("fetchOneTmntGameResults.pending clears a previous error", () => {
        const state = reducer(
          { ...initialState, loadStatus: "failed", error: "old error" },
          { type: fetchOneTmntGameResults.pending.type, meta: { arg: args(tmntId) } },
        );

        expect(state.error).toBe("");
      });

      it("fetchOneTmntGameResults.pending clears stale", () => {
        const state = reducer(staleState, {
          type: fetchOneTmntGameResults.pending.type,
          meta: { arg: args(tmntId) },
        });

        expect(state.stale).toBe(false);
        // the old results stay until the new results arrive
        expect(state.tmntId).toBe(tmntId);
        expect(state.games).toEqual(mockResults);
      });

      it("fetchOneTmntGameResults.pending uses tmntId from the args object", () => {
        const state = reducer(initialState, {
          type: fetchOneTmntGameResults.pending.type,
          meta: { arg: args(tmntId, false) },
        });

        expect(state.requestedTmntId).toBe(tmntId);
        expect(typeof state.requestedTmntId).toBe("string");
      });

      it("fetchOneTmntGameResults.fulfilled matches on tmntId, whatever maxScore300 is", () => {
        const pendingState = reducer(initialState, {
          type: fetchOneTmntGameResults.pending.type,
          meta: { arg: args(tmntId, true) },
        });

        const state = reducer(pendingState, {
          type: fetchOneTmntGameResults.fulfilled.type,
          payload: mockResults,
          meta: { arg: args(tmntId, false) },
        });

        expect(state.loadStatus).toBe("succeeded");
        expect(state.tmntId).toBe(tmntId);
      });

      it("should handle fetchOneTmntGameResults.fulfilled", () => {
        const pendingState = reducer(initialState, {
          type: fetchOneTmntGameResults.pending.type,
          meta: { arg: args(tmntId) },
        });

        const state = reducer(pendingState, {
          type: fetchOneTmntGameResults.fulfilled.type,
          payload: mockResults,
          meta: { arg: args(tmntId) },
        });

        expect(state.loadStatus).toBe("succeeded");
        expect(state.requestedTmntId).toBe(tmntId);
        expect(state.tmntId).toBe(tmntId);
        expect(state.error).toBe("");
        expect(state.games).toEqual(mockResults);
        expect(state.stale).toBe(false);
      });

      it("fetchOneTmntGameResults.fulfilled sets tmntId for the current request", () => {
        const state = reducer(
          { ...loadedState, requestedTmntId: otherTmntId, loadStatus: "loading" },
          {
            type: fetchOneTmntGameResults.fulfilled.type,
            payload: otherResults,
            meta: { arg: args(otherTmntId) },
          },
        );

        expect(state.tmntId).toBe(otherTmntId);
        expect(state.games).toEqual(otherResults);
      });

      it("fetchOneTmntGameResults.fulfilled does not clear stale set during the fetch", () => {
        // scores were saved while this fetch was running, so the results
        // this fetch returns may be from before the save
        const state = reducer(
          { ...loadedState, loadStatus: "loading", stale: true },
          {
            type: fetchOneTmntGameResults.fulfilled.type,
            payload: mockResults,
            meta: { arg: args(tmntId) },
          },
        );

        expect(state.loadStatus).toBe("succeeded");
        expect(state.stale).toBe(true);
      });

      it("should handle fetchOneTmntGameResults.rejected", () => {
        const errorMessage = "DB error";

        const pendingState = reducer(initialState, {
          type: fetchOneTmntGameResults.pending.type,
          meta: { arg: args(tmntId) },
        });

        const state = reducer(pendingState, {
          type: fetchOneTmntGameResults.rejected.type,
          error: { message: errorMessage },
          meta: { arg: args(tmntId) },
        });

        expect(state.loadStatus).toBe("failed");
        expect(state.requestedTmntId).toBe(tmntId);
        expect(state.tmntId).toBe("");
        expect(state.error).toBe(errorMessage);
        expect(state.games).toEqual([]);
        expect(state.stale).toBe(false);
      });

      it("fetchOneTmntGameResults.rejected keeps tmntId and games from a previous load", () => {
        const state = reducer(
          { ...loadedState, requestedTmntId: otherTmntId, loadStatus: "loading" },
          {
            type: fetchOneTmntGameResults.rejected.type,
            error: { message: "DB error" },
            meta: { arg: args(otherTmntId) },
          },
        );

        expect(state.loadStatus).toBe("failed");
        expect(state.error).toBe("DB error");
        expect(state.requestedTmntId).toBe(otherTmntId);
        expect(state.tmntId).toBe(tmntId);
        expect(state.games).toEqual(mockResults);
      });

      it("fetchOneTmntGameResults.rejected does not change stale", () => {
        const state = reducer(
          { ...loadedState, loadStatus: "loading", stale: true },
          {
            type: fetchOneTmntGameResults.rejected.type,
            error: { message: "DB error" },
            meta: { arg: args(tmntId) },
          },
        );

        expect(state.loadStatus).toBe("failed");
        expect(state.stale).toBe(true);
      });

      it("ignores a stale fetchOneTmntGameResults.fulfilled for an older request", () => {
        const state = reducer(
          { ...loadedState, requestedTmntId: otherTmntId, loadStatus: "loading" },
          {
            type: fetchOneTmntGameResults.fulfilled.type,
            payload: otherResults,
            meta: { arg: args(tmntId) },
          },
        );

        expect(state.loadStatus).toBe("loading");
        expect(state.tmntId).toBe(tmntId);
        expect(state.games).toEqual(mockResults);
      });

      it("ignores a stale fetchOneTmntGameResults.rejected for an older request", () => {
        const state = reducer(
          { ...loadedState, requestedTmntId: otherTmntId, loadStatus: "loading" },
          {
            type: fetchOneTmntGameResults.rejected.type,
            error: { message: "DB error" },
            meta: { arg: args(tmntId) },
          },
        );

        expect(state.loadStatus).toBe("loading");
        expect(state.error).toBe("");
      });
    });
  });

  describe("selectors", () => {
    const selectorState = {
      oneTmntGameResults: {
        games: mockResults,
        requestedTmntId: otherTmntId,
        tmntId: tmntId,
        loadStatus: "succeeded" as ioStatusType,
        error: "test error",
        stale: true,
      },
    } as RootState;

    it("selectOneTmntGameResults returns the games array", () => {
      expect(selectOneTmntGameResults(selectorState)).toBe(mockResults);
    });

    it("getOneTmntGameResultsRequestedTmntId returns the requested tournament id", () => {
      expect(getOneTmntGameResultsRequestedTmntId(selectorState)).toBe(otherTmntId);
    });

    it("getOneTmntGameResultsTmntId returns the loaded tournament id", () => {
      expect(getOneTmntGameResultsTmntId(selectorState)).toBe(tmntId);
    });

    it("getOneTmntGameResultsLoadStatus returns the load status", () => {
      expect(getOneTmntGameResultsLoadStatus(selectorState)).toBe("succeeded");
    });

    it("getOneTmntGameResultsError returns the error", () => {
      expect(getOneTmntGameResultsError(selectorState)).toBe("test error");
    });

    it("getOneTmntGameResultsStale returns the stale flag", () => {
      expect(getOneTmntGameResultsStale(selectorState)).toBe(true);
    });
  });

  describe("Thunk tests fetchOneTmntGameResults", () => {
    it("passes tmntId and maxScore300 to getGameResultsForTmnt", async () => {
      mockedGetGameResultsForTmnt.mockResolvedValueOnce(mockResults);
      const store = makeStore();

      const action = await store.dispatch(
        fetchOneTmntGameResults({ tmntId, maxScore300 }) as any
      );

      expect(maxScore300).toBe(true);
      expect(mockedGetGameResultsForTmnt).toHaveBeenCalledTimes(1);
      expect(mockedGetGameResultsForTmnt).toHaveBeenCalledWith(tmntId, true);
      expect(action.meta.arg).toEqual({ tmntId, maxScore300: true });
    });

    it("passes maxScore300 false to getGameResultsForTmnt", async () => {
      mockedGetGameResultsForTmnt.mockResolvedValueOnce(mockResults);
      const store = makeStore();

      const action = await store.dispatch(
        fetchOneTmntGameResults(args(tmntId, false)) as any
      );

      expect(fetchOneTmntGameResults.fulfilled.match(action)).toBe(true);
      expect(mockedGetGameResultsForTmnt).toHaveBeenCalledWith(tmntId, false);
      expect(action.meta.arg).toEqual({ tmntId, maxScore300: false });
      expect(store.getState().oneTmntGameResults.tmntId).toBe(tmntId);
    });

    it("dispatches fulfilled when getGameResultsForTmnt resolves", async () => {
      mockedGetGameResultsForTmnt.mockResolvedValueOnce(mockResults);
      const store = makeStore();

      const action = await store.dispatch(fetchOneTmntGameResults(args(tmntId)) as any);

      expect(fetchOneTmntGameResults.fulfilled.match(action)).toBe(true);

      const state = store.getState().oneTmntGameResults;

      expect(mockedGetGameResultsForTmnt).toHaveBeenCalledTimes(1);
      expect(mockedGetGameResultsForTmnt).toHaveBeenCalledWith(tmntId, maxScore300);
      expect(state.requestedTmntId).toBe(tmntId);
      expect(state.tmntId).toBe(tmntId);
      expect(state.loadStatus).toBe("succeeded");
      expect(state.error).toBe("");
      expect(state.games).toEqual(mockResults);
      expect(state.stale).toBe(false);
    });

    it("dispatches fulfilled when getGameResultsForTmnt resolves an empty array", async () => {
      mockedGetGameResultsForTmnt.mockResolvedValueOnce([]);
      const store = makeStore();

      const action = await store.dispatch(fetchOneTmntGameResults(args(tmntId)) as any);

      expect(fetchOneTmntGameResults.fulfilled.match(action)).toBe(true);

      const state = store.getState().oneTmntGameResults;

      expect(state.tmntId).toBe(tmntId);
      expect(state.loadStatus).toBe("succeeded");
      expect(state.games).toEqual([]);
    });

    it("dispatches rejected when getGameResultsForTmnt resolves null", async () => {
      mockedGetGameResultsForTmnt.mockResolvedValueOnce(null);
      const store = makeStore();

      const action = await store.dispatch(fetchOneTmntGameResults(args(tmntId)) as any);

      expect(fetchOneTmntGameResults.rejected.match(action)).toBe(true);

      const state = store.getState().oneTmntGameResults;

      expect(state.loadStatus).toBe("failed");
      expect(state.error).toBe("Error fetching game results for tournament");
      expect(state.tmntId).toBe("");
      expect(state.games).toEqual([]);
    });

    it("dispatches rejected when getGameResultsForTmnt rejects", async () => {
      mockedGetGameResultsForTmnt.mockRejectedValueOnce(new Error("DB error"));
      const store = makeStore();

      const action = await store.dispatch(fetchOneTmntGameResults(args(tmntId)) as any);

      expect(fetchOneTmntGameResults.rejected.match(action)).toBe(true);

      const state = store.getState().oneTmntGameResults;

      expect(state.requestedTmntId).toBe(tmntId);
      expect(state.tmntId).toBe("");
      expect(state.loadStatus).toBe("failed");
      expect(state.error).toBe("DB error");
      expect(state.games).toEqual([]);
    });

    it("loading a second tournament updates tmntId", async () => {
      mockedGetGameResultsForTmnt
        .mockResolvedValueOnce(mockResults)
        .mockResolvedValueOnce(otherResults);
      const store = makeStore();

      await store.dispatch(fetchOneTmntGameResults(args(tmntId)) as any);
      await store.dispatch(fetchOneTmntGameResults(args(otherTmntId)) as any);

      const state = store.getState().oneTmntGameResults;

      expect(mockedGetGameResultsForTmnt).toHaveBeenNthCalledWith(1, tmntId, maxScore300);
      expect(mockedGetGameResultsForTmnt).toHaveBeenNthCalledWith(2, otherTmntId, maxScore300);
      expect(state.requestedTmntId).toBe(otherTmntId);
      expect(state.tmntId).toBe(otherTmntId);
      expect(state.games).toEqual(otherResults);
    });

    it("a failed second load keeps the first tournament's tmntId and games", async () => {
      mockedGetGameResultsForTmnt
        .mockResolvedValueOnce(mockResults)
        .mockRejectedValueOnce(new Error("DB error"));
      const store = makeStore();

      await store.dispatch(fetchOneTmntGameResults(args(tmntId)) as any);
      await store.dispatch(fetchOneTmntGameResults(args(otherTmntId)) as any);

      const state = store.getState().oneTmntGameResults;

      expect(state.loadStatus).toBe("failed");
      expect(state.error).toBe("DB error");
      expect(state.requestedTmntId).toBe(otherTmntId);
      expect(state.tmntId).toBe(tmntId);
      expect(state.games).toEqual(mockResults);
    });

    it("ignores an out-of-order response from an older request", async () => {
      let resolveFirst!: (value: tmntGameResult[]) => void;
      const firstResponse = new Promise<tmntGameResult[]>((resolve) => {
        resolveFirst = resolve;
      });

      mockedGetGameResultsForTmnt
        .mockReturnValueOnce(firstResponse)
        .mockResolvedValueOnce(otherResults);
      const store = makeStore();

      // start tmntId, then otherTmntId; otherTmntId finishes first
      const firstDispatch = store.dispatch(fetchOneTmntGameResults(args(tmntId)) as any);
      await store.dispatch(fetchOneTmntGameResults(args(otherTmntId)) as any);

      // now the older tmntId response arrives late
      resolveFirst(mockResults);
      await firstDispatch;

      const state = store.getState().oneTmntGameResults;

      expect(state.loadStatus).toBe("succeeded");
      expect(state.requestedTmntId).toBe(otherTmntId);
      expect(state.tmntId).toBe(otherTmntId);
      expect(state.games).toEqual(otherResults);
    });

    it("refetching after markOneTmntGameResultsStale clears stale and loads new results", async () => {
      mockedGetGameResultsForTmnt
        .mockResolvedValueOnce(mockResults)
        .mockResolvedValueOnce(otherResults);
      const store = makeStore();

      await store.dispatch(fetchOneTmntGameResults(args(tmntId)) as any);
      store.dispatch(markOneTmntGameResultsStale());
      expect(store.getState().oneTmntGameResults.stale).toBe(true);

      await store.dispatch(fetchOneTmntGameResults(args(tmntId)) as any);

      const state = store.getState().oneTmntGameResults;

      expect(mockedGetGameResultsForTmnt).toHaveBeenCalledTimes(2);
      expect(state.stale).toBe(false);
      expect(state.loadStatus).toBe("succeeded");
      expect(state.tmntId).toBe(tmntId);
      expect(state.games).toEqual(otherResults);
    });

    it("refetching after scores are saved clears stale and loads new results", async () => {
      mockedGetGameResultsForTmnt
        .mockResolvedValueOnce(mockResults)
        .mockResolvedValueOnce(otherResults);
      const store = makeStore();

      await store.dispatch(fetchOneTmntGameResults(args(tmntId)) as any);
      store.dispatch(scoresSavedAction);
      expect(store.getState().oneTmntGameResults.stale).toBe(true);

      await store.dispatch(fetchOneTmntGameResults(args(tmntId)) as any);

      const state = store.getState().oneTmntGameResults;

      expect(state.stale).toBe(false);
      expect(state.games).toEqual(otherResults);
    });

    it("stays stale when scores are saved while a fetch is running", async () => {
      let resolveFetch!: (value: tmntGameResult[]) => void;
      const fetchResponse = new Promise<tmntGameResult[]>((resolve) => {
        resolveFetch = resolve;
      });

      mockedGetGameResultsForTmnt.mockReturnValueOnce(fetchResponse);
      const store = makeStore();

      // the fetch starts (pending clears stale) ...
      const fetchDispatch = store.dispatch(fetchOneTmntGameResults(args(tmntId)) as any);
      expect(store.getState().oneTmntGameResults.stale).toBe(false);

      // ... scores are saved before the fetch finishes ...
      store.dispatch(scoresSavedAction);

      // ... so the fetched results may be old, and stale must stay true
      resolveFetch(mockResults);
      await fetchDispatch;

      const state = store.getState().oneTmntGameResults;

      expect(state.loadStatus).toBe("succeeded");
      expect(state.games).toEqual(mockResults);
      expect(state.stale).toBe(true);
    });

    it("stays stale when marked stale while a fetch is running", async () => {
      let resolveFetch!: (value: tmntGameResult[]) => void;
      const fetchResponse = new Promise<tmntGameResult[]>((resolve) => {
        resolveFetch = resolve;
      });

      mockedGetGameResultsForTmnt.mockReturnValueOnce(fetchResponse);
      const store = makeStore();

      const fetchDispatch = store.dispatch(fetchOneTmntGameResults(args(tmntId)) as any);
      store.dispatch(markOneTmntGameResultsStale());

      resolveFetch(mockResults);
      await fetchDispatch;

      expect(store.getState().oneTmntGameResults.stale).toBe(true);
    });
  });
});
