// test/redux/elimPfs/elimPfsSlice.test.tsx
// tests for src/redux/features/elimPfs/elimPfsSlice.tsx
import reducer, {
  elimPfsState,
  fetchElimPfs,
  saveElimPfs,
  markElimPfsStale,
  selectElimPfs,
  getElimPfsRequestedTmntId,
  getElimPfsTmntId,
  getElimPfsLoadStatus,
  getElimPfsSaveStatus,
  getElimPfsError,
  getElimPfsStale,
} from "@/redux/features/elimPfs/elimPfsSlice";
import { RootState } from "@/redux/store";
import { ioStatusType } from "@/redux/statusTypes";
import {
  getAllElimPfsForTmnt,
  updateAllElimPfsForTmnt,
} from "@/lib/db/elimPfs/dbElimPfs";
import { tmntId, mockElimPfs } from "../../mocks/tmnts/tmntFullData/mockTmntFullData";
import { configureStore } from "@reduxjs/toolkit";
import { cloneDeep } from "lodash";
import { tmntElimPfSaveDataType } from "@/lib/types/types";

jest.mock("@/lib/db/elimPfs/dbElimPfs");

const mockedGetAllElimPfsForTmnt = jest.mocked(getAllElimPfsForTmnt);
const mockedUpdateAllElimPfsForTmnt = jest.mocked(updateAllElimPfsForTmnt);

// db functions are mocked, so this id only needs to differ from tmntId
const otherTmntId = "tmt_00000000000000000000000000000099";

const makeStore = () =>
  configureStore({
    reducer: {
      elimPfs: reducer,
    },
  });

describe("elimPfsSlice reducer + thunk", () => {
  const initialState: elimPfsState = {
    elimPfs: [],
    requestedTmntId: "",
    tmntId: "",
    loadStatus: "idle",
    saveStatus: "idle",
    error: "",
    stale: false,
  };

  // state after a successful load of tmntId
  const loadedState: elimPfsState = {
    ...initialState,
    elimPfs: mockElimPfs,
    requestedTmntId: tmntId,
    tmntId: tmntId,
    loadStatus: "succeeded",
  };

  // state after a successful load of tmntId, then marked stale
  const staleState: elimPfsState = {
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

    describe("markElimPfsStale", () => {
      it("sets stale to true", () => {
        const state = reducer(loadedState, markElimPfsStale());

        expect(state.stale).toBe(true);
      });

      it("does not change the loaded data or statuses", () => {
        const state = reducer(loadedState, markElimPfsStale());

        expect(state).toEqual({ ...loadedState, stale: true });
      });

      it("keeps stale true when already stale", () => {
        const state = reducer(staleState, markElimPfsStale());

        expect(state.stale).toBe(true);
      });

      it("works before anything is loaded", () => {
        const state = reducer(initialState, markElimPfsStale());

        expect(state).toEqual({ ...initialState, stale: true });
      });
    });

    describe("fetchElimPfs", () => {
      it("should handle fetchElimPfs.pending", () => {
        const state = reducer(initialState, {
          type: fetchElimPfs.pending.type,
          meta: { arg: tmntId },
        });

        expect(state.loadStatus).toBe("loading");
        expect(state.saveStatus).toBe("idle");
        expect(state.requestedTmntId).toBe(tmntId);
        expect(state.tmntId).toBe("");
        expect(state.error).toBe("");
        expect(state.elimPfs).toEqual([]);
        expect(state.stale).toBe(false);
      });

      it("fetchElimPfs.pending does not change tmntId or elimPfs from a previous load", () => {
        const state = reducer(loadedState, {
          type: fetchElimPfs.pending.type,
          meta: { arg: otherTmntId },
        });

        expect(state.loadStatus).toBe("loading");
        expect(state.requestedTmntId).toBe(otherTmntId);
        expect(state.tmntId).toBe(tmntId);
        expect(state.elimPfs).toEqual(mockElimPfs);
      });

      it("fetchElimPfs.pending clears a previous error", () => {
        const state = reducer(
          { ...initialState, loadStatus: "failed", error: "old error" },
          { type: fetchElimPfs.pending.type, meta: { arg: tmntId } },
        );

        expect(state.error).toBe("");
      });

      it("fetchElimPfs.pending clears stale", () => {
        const state = reducer(staleState, {
          type: fetchElimPfs.pending.type,
          meta: { arg: tmntId },
        });

        expect(state.stale).toBe(false);
        // the old data stays until the new data arrives
        expect(state.tmntId).toBe(tmntId);
        expect(state.elimPfs).toEqual(mockElimPfs);
      });

      it("should handle fetchElimPfs.fulfilled", () => {
        const pendingState = reducer(initialState, {
          type: fetchElimPfs.pending.type,
          meta: { arg: tmntId },
        });

        const state = reducer(pendingState, {
          type: fetchElimPfs.fulfilled.type,
          payload: mockElimPfs,
          meta: { arg: tmntId },
        });

        expect(state.loadStatus).toBe("succeeded");
        expect(state.saveStatus).toBe("idle");
        expect(state.requestedTmntId).toBe(tmntId);
        expect(state.tmntId).toBe(tmntId);
        expect(state.error).toBe("");
        expect(state.elimPfs).toEqual(mockElimPfs);
        expect(state.stale).toBe(false);
      });

      it("fetchElimPfs.fulfilled copies requestedTmntId into tmntId", () => {
        const state = reducer(
          { ...loadedState, requestedTmntId: otherTmntId, loadStatus: "loading" },
          {
            type: fetchElimPfs.fulfilled.type,
            payload: [],
            meta: { arg: otherTmntId },
          },
        );

        expect(state.tmntId).toBe(otherTmntId);
        expect(state.elimPfs).toEqual([]);
      });

      it("fetchElimPfs.fulfilled does not clear stale set during the fetch", () => {
        // a save finished while this fetch was running, so the data this
        // fetch returns may be from before the save
        const state = reducer(
          { ...loadedState, loadStatus: "loading", stale: true },
          {
            type: fetchElimPfs.fulfilled.type,
            payload: mockElimPfs,
            meta: { arg: tmntId },
          },
        );

        expect(state.loadStatus).toBe("succeeded");
        expect(state.stale).toBe(true);
      });

      it("should handle fetchElimPfs.rejected", () => {
        const errorMessage = "DB error";

        const pendingState = reducer(initialState, {
          type: fetchElimPfs.pending.type,
          meta: { arg: tmntId },
        });

        const state = reducer(pendingState, {
          type: fetchElimPfs.rejected.type,
          error: { message: errorMessage },
          meta: { arg: tmntId },
        });

        expect(state.loadStatus).toBe("failed");
        expect(state.saveStatus).toBe("idle");
        expect(state.requestedTmntId).toBe(tmntId);
        expect(state.tmntId).toBe("");
        expect(state.error).toBe(errorMessage);
        expect(state.elimPfs).toEqual([]);
      });

      it("fetchElimPfs.rejected keeps tmntId and elimPfs from a previous load", () => {
        const state = reducer(
          { ...loadedState, requestedTmntId: otherTmntId, loadStatus: "loading" },
          {
            type: fetchElimPfs.rejected.type,
            error: { message: "DB error" },
            meta: { arg: otherTmntId },
          },
        );

        expect(state.loadStatus).toBe("failed");
        expect(state.error).toBe("DB error");
        expect(state.requestedTmntId).toBe(otherTmntId);
        expect(state.tmntId).toBe(tmntId);
        expect(state.elimPfs).toEqual(mockElimPfs);
      });

      it("fetchElimPfs.rejected does not change stale", () => {
        const state = reducer(
          { ...loadedState, loadStatus: "loading", stale: true },
          {
            type: fetchElimPfs.rejected.type,
            error: { message: "DB error" },
            meta: { arg: tmntId },
          },
        );

        expect(state.loadStatus).toBe("failed");
        expect(state.stale).toBe(true);
      });

      it("ignores a stale fetchElimPfs.fulfilled for an older request", () => {
        const state = reducer(
          { ...loadedState, requestedTmntId: otherTmntId, loadStatus: "loading" },
          { type: fetchElimPfs.fulfilled.type, payload: [], meta: { arg: tmntId } },
        );

        expect(state.loadStatus).toBe("loading");
        expect(state.tmntId).toBe(tmntId);
        expect(state.elimPfs).toEqual(mockElimPfs);
      });

      it("ignores a stale fetchElimPfs.rejected for an older request", () => {
        const state = reducer(
          { ...loadedState, requestedTmntId: otherTmntId, loadStatus: "loading" },
          { type: fetchElimPfs.rejected.type, error: { message: "DB error" }, meta: { arg: tmntId } },
        );

        expect(state.loadStatus).toBe("loading");
        expect(state.error).toBe("");
      });

    });

    describe("saveElimPfs", () => {
      it("should handle saveElimPfs.pending", () => {
        const state = reducer(initialState, {
          type: saveElimPfs.pending.type,
        });

        expect(state.saveStatus).toBe("saving");
        expect(state.loadStatus).toBe("idle");
        expect(state.error).toBe("");
        expect(state.stale).toBe(false);
      });

      it("saveElimPfs.pending clears a previous error", () => {
        const state = reducer(
          { ...loadedState, saveStatus: "failed", error: "old error" },
          { type: saveElimPfs.pending.type },
        );

        expect(state.saveStatus).toBe("saving");
        expect(state.error).toBe("");
      });

      it("saveElimPfs.pending does not change stale", () => {
        const state = reducer(staleState, { type: saveElimPfs.pending.type });

        expect(state.stale).toBe(true);
      });

      it("should handle saveElimPfs.fulfilled", () => {
        const state = reducer(initialState, {
          type: saveElimPfs.fulfilled.type,
          payload: mockElimPfs,
        });

        expect(state.saveStatus).toBe("succeeded");
        expect(state.loadStatus).toBe("idle");
        expect(state.error).toBe("");
        expect(state.elimPfs).toEqual(mockElimPfs);
        expect(state.stale).toBe(true);
      });

      it("saveElimPfs.fulfilled marks the loaded data stale", () => {
        const state = reducer(loadedState, {
          type: saveElimPfs.fulfilled.type,
          payload: mockElimPfs,
        });

        expect(state.stale).toBe(true);
      });

      it("saveElimPfs.fulfilled does not change tmntId or requestedTmntId", () => {
        const updatedElimPfs = cloneDeep(mockElimPfs);
        updatedElimPfs[0].amount = 450;

        const state = reducer(loadedState, {
          type: saveElimPfs.fulfilled.type,
          payload: updatedElimPfs,
        });

        expect(state.tmntId).toBe(tmntId);
        expect(state.requestedTmntId).toBe(tmntId);
        expect(state.loadStatus).toBe("succeeded");
        expect(state.elimPfs).toEqual(updatedElimPfs);
      });

      it("should handle saveElimPfs.rejected", () => {
        const errorMessage = "Save failed";

        const state = reducer(initialState, {
          type: saveElimPfs.rejected.type,
          error: { message: errorMessage },
        });

        expect(state.saveStatus).toBe("failed");
        expect(state.loadStatus).toBe("idle");
        expect(state.error).toBe(errorMessage);
        expect(state.elimPfs).toEqual([]);
        expect(state.stale).toBe(false);
      });

      it("saveElimPfs.rejected keeps the loaded elimPfs and tmntId", () => {
        const state = reducer(loadedState, {
          type: saveElimPfs.rejected.type,
          error: { message: "Save failed" },
        });

        expect(state.saveStatus).toBe("failed");
        expect(state.tmntId).toBe(tmntId);
        expect(state.elimPfs).toEqual(mockElimPfs);
        expect(state.stale).toBe(false);
      });

      it("saveElimPfs.rejected does not clear stale", () => {
        const state = reducer(staleState, {
          type: saveElimPfs.rejected.type,
          error: { message: "Save failed" },
        });

        expect(state.stale).toBe(true);
      });
    });
  });

  describe("selectors", () => {
    const selectorState = {
      elimPfs: {
        elimPfs: mockElimPfs,
        requestedTmntId: otherTmntId,
        tmntId: tmntId,
        loadStatus: "succeeded" as ioStatusType,
        saveStatus: "succeeded" as ioStatusType,
        error: "test error",
        stale: true,
      },
    } as RootState;

    it("selectElimPfs returns the elimPfs array", () => {
      expect(selectElimPfs(selectorState)).toBe(mockElimPfs);
    });

    it("getElimRequestedId returns the requested tournament id", () => {
      expect(getElimPfsRequestedTmntId(selectorState)).toBe(otherTmntId);
    });

    it("getElimPfsTmntId returns the loaded tournament id", () => {
      expect(getElimPfsTmntId(selectorState)).toBe(tmntId);
    });

    it("getElimPfsLoadStatus returns the load status", () => {
      expect(getElimPfsLoadStatus(selectorState)).toBe("succeeded");
    });

    it("getElimPfsSaveStatus returns the save status", () => {
      expect(getElimPfsSaveStatus(selectorState)).toBe("succeeded");
    });

    it("getElimPfsError returns the error", () => {
      expect(getElimPfsError(selectorState)).toBe("test error");
    });

    it("getElimPfsStale returns the stale flag", () => {
      expect(getElimPfsStale(selectorState)).toBe(true);
    });

  });

  describe("Thunk tests fetchElimPfs", () => {
    it("dispatches fulfilled when getAllElimPfsForTmnt resolves", async () => {
      mockedGetAllElimPfsForTmnt.mockResolvedValueOnce(mockElimPfs);
      const store = makeStore();

      const action = await store.dispatch(fetchElimPfs(tmntId) as any);

      expect(fetchElimPfs.fulfilled.match(action)).toBe(true);

      const state = store.getState().elimPfs;

      expect(mockedGetAllElimPfsForTmnt).toHaveBeenCalledTimes(1);
      expect(mockedGetAllElimPfsForTmnt).toHaveBeenCalledWith(tmntId);
      expect(state.requestedTmntId).toBe(tmntId);
      expect(state.tmntId).toBe(tmntId);
      expect(state.loadStatus).toBe("succeeded");
      expect(state.saveStatus).toBe("idle");
      expect(state.error).toBe("");
      expect(state.elimPfs).toEqual(mockElimPfs);
      expect(state.stale).toBe(false);
    });

    it("dispatches rejected when getAllElimPfsForTmnt rejects", async () => {
      mockedGetAllElimPfsForTmnt.mockRejectedValueOnce(new Error("DB failed"));
      const store = makeStore();

      const action = await store.dispatch(fetchElimPfs(tmntId) as any);

      expect(fetchElimPfs.rejected.match(action)).toBe(true);

      const state = store.getState().elimPfs;

      expect(state.requestedTmntId).toBe(tmntId);
      expect(state.tmntId).toBe("");
      expect(state.loadStatus).toBe("failed");
      expect(state.saveStatus).toBe("idle");
      expect(state.error).toBe("DB failed");
      expect(state.elimPfs).toEqual([]);
    });

    it("dispatches fulfilled when getAllElimPfsForTmnt resolves an empty array", async () => {
      mockedGetAllElimPfsForTmnt.mockResolvedValueOnce([]);
      const store = makeStore();

      const action = await store.dispatch(fetchElimPfs(tmntId) as any);

      expect(fetchElimPfs.fulfilled.match(action)).toBe(true);

      const state = store.getState().elimPfs;

      expect(state.requestedTmntId).toBe(tmntId);
      expect(state.tmntId).toBe(tmntId);
      expect(state.loadStatus).toBe("succeeded");
      expect(state.elimPfs).toEqual([]);
    });

    it("loading a second tournament updates tmntId", async () => {
      mockedGetAllElimPfsForTmnt
        .mockResolvedValueOnce(mockElimPfs)
        .mockResolvedValueOnce([]);
      const store = makeStore();

      await store.dispatch(fetchElimPfs(tmntId) as any);
      await store.dispatch(fetchElimPfs(otherTmntId) as any);

      const state = store.getState().elimPfs;

      expect(mockedGetAllElimPfsForTmnt).toHaveBeenNthCalledWith(1, tmntId);
      expect(mockedGetAllElimPfsForTmnt).toHaveBeenNthCalledWith(2, otherTmntId);
      expect(state.requestedTmntId).toBe(otherTmntId);
      expect(state.tmntId).toBe(otherTmntId);
      expect(state.elimPfs).toEqual([]);
    });

    it("a failed second load keeps the first tournament's tmntId and elimPfs", async () => {
      mockedGetAllElimPfsForTmnt
        .mockResolvedValueOnce(mockElimPfs)
        .mockRejectedValueOnce(new Error("DB failed"));
      const store = makeStore();

      await store.dispatch(fetchElimPfs(tmntId) as any);
      await store.dispatch(fetchElimPfs(otherTmntId) as any);

      const state = store.getState().elimPfs;

      expect(state.loadStatus).toBe("failed");
      expect(state.error).toBe("DB failed");
      expect(state.requestedTmntId).toBe(otherTmntId);
      expect(state.tmntId).toBe(tmntId);
      expect(state.elimPfs).toEqual(mockElimPfs);
    });

    it("refetching after markElimPfsStale clears stale and loads new data", async () => {
      const updatedElimPfs = cloneDeep(mockElimPfs);
      updatedElimPfs[0].amount = 450;

      mockedGetAllElimPfsForTmnt
        .mockResolvedValueOnce(mockElimPfs)
        .mockResolvedValueOnce(updatedElimPfs);
      const store = makeStore();

      await store.dispatch(fetchElimPfs(tmntId) as any);
      store.dispatch(markElimPfsStale());
      expect(store.getState().elimPfs.stale).toBe(true);

      await store.dispatch(fetchElimPfs(tmntId) as any);

      const state = store.getState().elimPfs;

      expect(mockedGetAllElimPfsForTmnt).toHaveBeenCalledTimes(2);
      expect(state.stale).toBe(false);
      expect(state.loadStatus).toBe("succeeded");
      expect(state.tmntId).toBe(tmntId);
      expect(state.elimPfs).toEqual(updatedElimPfs);
    });

    it("stays stale when marked stale while a fetch is running", async () => {
      let resolveFetch!: (value: typeof mockElimPfs) => void;
      const fetchResponse = new Promise<typeof mockElimPfs>((resolve) => {
        resolveFetch = resolve;
      });

      mockedGetAllElimPfsForTmnt.mockReturnValueOnce(fetchResponse);
      const store = makeStore();

      // the fetch starts (pending clears stale) ...
      const fetchDispatch = store.dispatch(fetchElimPfs(tmntId) as any);
      expect(store.getState().elimPfs.stale).toBe(false);

      // ... the data changes before the fetch finishes ...
      store.dispatch(markElimPfsStale());

      // ... so the fetched data may be old, and stale must stay true
      resolveFetch(mockElimPfs);
      await fetchDispatch;

      const state = store.getState().elimPfs;

      expect(state.loadStatus).toBe("succeeded");
      expect(state.stale).toBe(true);
    });
  });

  describe("Thunk tests saveElimPfs", () => {
    const validElimIds = [mockElimPfs[0].elim_id, mockElimPfs[2].elim_id]; // yes, 0 and 2
    const toSave: tmntElimPfSaveDataType = {
      elimPfData: mockElimPfs,
      elimIds: validElimIds,
      tmntId: tmntId,
    };

    it("dispatches fulfilled when updateAllElimPfsForTmnt resolves", async () => {
      const updatedElimPfs = cloneDeep(mockElimPfs);
      updatedElimPfs[0].amount = 450;

      mockedUpdateAllElimPfsForTmnt.mockResolvedValueOnce(updatedElimPfs);
      const store = makeStore();

      const action = await store.dispatch(saveElimPfs(toSave) as any);

      expect(saveElimPfs.fulfilled.match(action)).toBe(true);

      const state = store.getState().elimPfs;

      expect(mockedUpdateAllElimPfsForTmnt).toHaveBeenCalledTimes(1);
      expect(mockedUpdateAllElimPfsForTmnt).toHaveBeenCalledWith(toSave);
      expect(state.loadStatus).toBe("idle");
      expect(state.saveStatus).toBe("succeeded");
      expect(state.error).toBe("");
      expect(state.elimPfs).toEqual(updatedElimPfs);
      expect(state.stale).toBe(true);
    });

    it("save after load keeps tmntId, replaces elimPfs and marks stale", async () => {
      const updatedElimPfs = cloneDeep(mockElimPfs);
      updatedElimPfs[0].amount = 450;

      mockedGetAllElimPfsForTmnt.mockResolvedValueOnce(mockElimPfs);
      mockedUpdateAllElimPfsForTmnt.mockResolvedValueOnce(updatedElimPfs);
      const store = makeStore();

      await store.dispatch(fetchElimPfs(tmntId) as any);
      expect(store.getState().elimPfs.stale).toBe(false);

      await store.dispatch(saveElimPfs(toSave) as any);

      const state = store.getState().elimPfs;

      expect(state.tmntId).toBe(tmntId);
      expect(state.loadStatus).toBe("succeeded");
      expect(state.saveStatus).toBe("succeeded");
      expect(state.elimPfs).toEqual(updatedElimPfs);
      expect(state.stale).toBe(true);
    });

    it("a fetch after a save clears stale", async () => {
      const updatedElimPfs = cloneDeep(mockElimPfs);
      updatedElimPfs[0].amount = 450;

      mockedUpdateAllElimPfsForTmnt.mockResolvedValueOnce(updatedElimPfs);
      mockedGetAllElimPfsForTmnt.mockResolvedValueOnce(updatedElimPfs);
      const store = makeStore();

      await store.dispatch(saveElimPfs(toSave) as any);
      expect(store.getState().elimPfs.stale).toBe(true);

      await store.dispatch(fetchElimPfs(tmntId) as any);

      const state = store.getState().elimPfs;

      expect(state.stale).toBe(false);
      expect(state.tmntId).toBe(tmntId);
      expect(state.elimPfs).toEqual(updatedElimPfs);
    });

    it("a save that finishes while a fetch is running leaves the data stale", async () => {
      let resolveFetch!: (value: typeof mockElimPfs) => void;
      const fetchResponse = new Promise<typeof mockElimPfs>((resolve) => {
        resolveFetch = resolve;
      });
      const updatedElimPfs = cloneDeep(mockElimPfs);
      updatedElimPfs[0].amount = 450;

      mockedGetAllElimPfsForTmnt.mockReturnValueOnce(fetchResponse);
      mockedUpdateAllElimPfsForTmnt.mockResolvedValueOnce(updatedElimPfs);
      const store = makeStore();

      const fetchDispatch = store.dispatch(fetchElimPfs(tmntId) as any);
      await store.dispatch(saveElimPfs(toSave) as any);

      // the fetch returns data from before the save
      resolveFetch(mockElimPfs);
      await fetchDispatch;

      const state = store.getState().elimPfs;

      expect(state.loadStatus).toBe("succeeded");
      expect(state.elimPfs).toEqual(mockElimPfs);
      expect(state.stale).toBe(true);
    });

    it("dispatches rejected when updateAllElimPfsForTmnt resolves undefined", async () => {
      mockedUpdateAllElimPfsForTmnt.mockResolvedValueOnce(undefined as any);
      const store = makeStore();

      const action = await store.dispatch(saveElimPfs(toSave) as any);

      expect(saveElimPfs.rejected.match(action)).toBe(true);

      const state = store.getState().elimPfs;

      expect(state.loadStatus).toBe("idle");
      expect(state.saveStatus).toBe("failed");
      expect(state.error).toBe("Error updating elimPfs");
      expect(state.elimPfs).toEqual([]);
      expect(state.stale).toBe(false);
    });

    it("dispatches rejected when updateAllElimPfsForTmnt rejects", async () => {
      mockedUpdateAllElimPfsForTmnt.mockRejectedValueOnce(new Error("Save failed"));
      const store = makeStore();

      const action = await store.dispatch(saveElimPfs(toSave) as any);

      expect(saveElimPfs.rejected.match(action)).toBe(true);

      const state = store.getState().elimPfs;

      expect(state.loadStatus).toBe("idle");
      expect(state.saveStatus).toBe("failed");
      expect(state.error).toBe("Save failed");
      expect(state.elimPfs).toEqual([]);
      expect(state.stale).toBe(false);
    });

    it("a failed save after a load does not mark stale", async () => {
      mockedGetAllElimPfsForTmnt.mockResolvedValueOnce(mockElimPfs);
      mockedUpdateAllElimPfsForTmnt.mockRejectedValueOnce(new Error("Save failed"));
      const store = makeStore();

      await store.dispatch(fetchElimPfs(tmntId) as any);
      await store.dispatch(saveElimPfs(toSave) as any);

      const state = store.getState().elimPfs;

      expect(state.saveStatus).toBe("failed");
      expect(state.elimPfs).toEqual(mockElimPfs);
      expect(state.stale).toBe(false);
    });
  });
});
