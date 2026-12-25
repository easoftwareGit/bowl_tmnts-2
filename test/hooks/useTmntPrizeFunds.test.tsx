// test/hooks/useTmntPrizeFunds.test.tsx
// tests for src/hooks/useTmntPrizeFunds.ts

import { act, renderHook } from "@testing-library/react";
import { useDispatch, useSelector } from "react-redux";
import type { divPfType, elimPfType, potPfType } from "@/lib/types/types";
import type { RootState } from "@/redux/store";
import { fetchDivPfs } from "@/redux/features/divPfs/divPfsSlice";
import { fetchPotPfs } from "@/redux/features/potPfs/potPfsSlice";
import { fetchElimPfs } from "@/redux/features/elimPfs/elimPfsSlice";
import { useTmntPrizeFunds } from "@/hooks/useTmntPrizeFunds";
import {
  mockElimPfs,
  mockPotPfs,
  tmntId,
} from "../mocks/tmnts/tmntFullData/mockTmntFullData";

/*
 * The hook reads three slices: divPfs, potPfs and elimPfs. isReady is true
 * only when all three have loaded for the tournament in the URL AND the
 * fetches this hook started have finished.
 *
 * Redux is mocked. mockState stands in for the store; change it with
 * setDivPfs() / setPotPfs() / setElimPfs(), then call rerender() to simulate
 * a store update.
 *
 * mockDispatch returns a promise that stays pending, like a running thunk,
 * until finishFetches() resolves it. The slices' load status is set
 * separately with the setters, so a test can make the store and the fetch
 * disagree (old data in the store while the new fetch is still running).
 */

type PrizeFundSlice<T> = {
  rows: T[];
  /** set when a fetch starts */
  requestedTmntId: string;
  /** set when a fetch succeeds */
  tmntId: string;
  loadStatus: string;
  error: string | null;
};

type MockRootState = {
  divPfs: PrizeFundSlice<divPfType>;
  potPfs: PrizeFundSlice<potPfType>;
  elimPfs: PrizeFundSlice<elimPfType>;
};

/*********
 * Mocks *
 *********/

jest.mock("react-redux", () => ({
  __esModule: true,
  useDispatch: jest.fn(),
  useSelector: jest.fn(),
}));

jest.mock("@/redux/features/divPfs/divPfsSlice", () => ({
  __esModule: true,
  fetchDivPfs: jest.fn((tmntId: string) => ({
    type: "divPfs/fetchDivPfs",
    payload: tmntId,
  })),
  selectDivPfs: (state: MockRootState) => state.divPfs.rows,
  getDivPfsRequestedTmntId: (state: MockRootState) =>
    state.divPfs.requestedTmntId,
  getDivPfsTmntId: (state: MockRootState) => state.divPfs.tmntId,
  getDivPfsLoadStatus: (state: MockRootState) => state.divPfs.loadStatus,
  getDivPfsError: (state: MockRootState) => state.divPfs.error,
}));

jest.mock("@/redux/features/potPfs/potPfsSlice", () => ({
  __esModule: true,
  fetchPotPfs: jest.fn((tmntId: string) => ({
    type: "potPfs/fetchPotPfs",
    payload: tmntId,
  })),
  selectPotPfs: (state: MockRootState) => state.potPfs.rows,
  getPotPfsRequestedTmntId: (state: MockRootState) =>
    state.potPfs.requestedTmntId,
  getPotPfsTmntId: (state: MockRootState) => state.potPfs.tmntId,
  getPotPfsLoadStatus: (state: MockRootState) => state.potPfs.loadStatus,
  getPotPfsError: (state: MockRootState) => state.potPfs.error,
}));

jest.mock("@/redux/features/elimPfs/elimPfsSlice", () => ({
  __esModule: true,
  fetchElimPfs: jest.fn((tmntId: string) => ({
    type: "elimPfs/fetchElimPfs",
    payload: tmntId,
  })),
  selectElimPfs: (state: MockRootState) => state.elimPfs.rows,
  getElimPfsRequestedTmntId: (state: MockRootState) =>
    state.elimPfs.requestedTmntId,
  getElimPfsTmntId: (state: MockRootState) => state.elimPfs.tmntId,
  getElimPfsLoadStatus: (state: MockRootState) => state.elimPfs.loadStatus,
  getElimPfsError: (state: MockRootState) => state.elimPfs.error,
}));

const mockDispatch = jest.fn();

/*************
 * Test data *
 *************/

const otherTmntId = "tmt_00000000000000000000000000000099";

const DIV_ERROR = "division prize funds failed";
const POT_ERROR = "pot prize funds failed";
const ELIM_ERROR = "elim prize funds failed";

// only the hook's handling of the array is tested, not its contents
const mockDivPfs: divPfType[] = [
  { id: "dpf_00000000000000000000000000000001", div_id: "div_1", position: 1, amount: 100 },
  { id: "dpf_00000000000000000000000000000002", div_id: "div_1", position: 2, amount: 50 },
];

let mockState: MockRootState;

/** resolve functions of the fetches started and not yet finished, in order */
let pendingFetches: Array<() => void>;

const setDivPfs = (changes: Partial<MockRootState["divPfs"]>): void => {
  mockState = { ...mockState, divPfs: { ...mockState.divPfs, ...changes } };
};

const setPotPfs = (changes: Partial<MockRootState["potPfs"]>): void => {
  mockState = { ...mockState, potPfs: { ...mockState.potPfs, ...changes } };
};

const setElimPfs = (changes: Partial<MockRootState["elimPfs"]>): void => {
  mockState = { ...mockState, elimPfs: { ...mockState.elimPfs, ...changes } };
};

const setters = {
  division: setDivPfs,
  pot: setPotPfs,
  eliminator: setElimPfs,
} as const;

type SliceName = keyof typeof setters;
const sliceNames = Object.keys(setters) as SliceName[];

/** All three slices have loaded for the tournament. */
const setAllLoaded = (forTmntId: string = tmntId): void => {
  const loaded = {
    requestedTmntId: forTmntId,
    tmntId: forTmntId,
    loadStatus: "succeeded",
  };
  setDivPfs({ rows: mockDivPfs, ...loaded });
  setPotPfs({ rows: mockPotPfs, ...loaded });
  setElimPfs({ rows: mockElimPfs, ...loaded });
};

/**
 * Finishes the fetches started so far (all of them, or the first count),
 * then lets the hook's Promise.all and state update run.
 */
const finishFetches = async (count?: number): Promise<void> => {
  await act(async () => {
    const toFinish = pendingFetches.splice(0, count ?? pendingFetches.length);
    toFinish.forEach((resolve) => resolve());
    // a macrotask runs after every queued promise callback
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
};

type HookProps = { tmntId: string; enabled?: boolean };

const renderPrizeFundsHook = (props: HookProps = { tmntId }) =>
  renderHook(
    ({ tmntId, enabled }: HookProps) => useTmntPrizeFunds(tmntId, enabled),
    { initialProps: props },
  );

/** Renders the hook with all three loaded, and its fetches finished. */
const renderLoaded = async (props: HookProps = { tmntId }) => {
  setAllLoaded(props.tmntId);
  const view = renderPrizeFundsHook(props);
  await finishFetches();
  return view;
};

/*********
 * Tests *
 *********/

describe("useTmntPrizeFunds", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // nothing fetched yet
    const empty = {
      rows: [],
      requestedTmntId: "",
      tmntId: "",
      loadStatus: "idle",
      error: null,
    };
    mockState = { divPfs: { ...empty }, potPfs: { ...empty }, elimPfs: { ...empty } };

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
    it("fetches the division, pot and eliminator prize funds once each", () => {
      renderPrizeFundsHook();

      expect(fetchDivPfs).toHaveBeenCalledTimes(1);
      expect(fetchDivPfs).toHaveBeenCalledWith(tmntId);
      expect(fetchPotPfs).toHaveBeenCalledTimes(1);
      expect(fetchPotPfs).toHaveBeenCalledWith(tmntId);
      expect(fetchElimPfs).toHaveBeenCalledTimes(1);
      expect(fetchElimPfs).toHaveBeenCalledWith(tmntId);

      expect(mockDispatch).toHaveBeenCalledTimes(3);
      expect(mockDispatch).toHaveBeenCalledWith({
        type: "divPfs/fetchDivPfs",
        payload: tmntId,
      });
      expect(mockDispatch).toHaveBeenCalledWith({
        type: "potPfs/fetchPotPfs",
        payload: tmntId,
      });
      expect(mockDispatch).toHaveBeenCalledWith({
        type: "elimPfs/fetchElimPfs",
        payload: tmntId,
      });
    });

    it("does not fetch again when the prize funds finish loading", async () => {
      const { rerender } = renderPrizeFundsHook();

      setAllLoaded();
      await finishFetches();
      rerender({ tmntId });

      expect(mockDispatch).toHaveBeenCalledTimes(3);
    });

    it("fetches even when the prize funds are already loaded, to get the latest", () => {
      setAllLoaded();

      renderPrizeFundsHook();

      expect(mockDispatch).toHaveBeenCalledTimes(3);
    });

    it("fetches again when the tournament changes", () => {
      const { rerender } = renderPrizeFundsHook();

      rerender({ tmntId: otherTmntId });

      expect(mockDispatch).toHaveBeenCalledTimes(6);
      expect(fetchDivPfs).toHaveBeenLastCalledWith(otherTmntId);
      expect(fetchPotPfs).toHaveBeenLastCalledWith(otherTmntId);
      expect(fetchElimPfs).toHaveBeenLastCalledWith(otherTmntId);
    });

    it("does not fetch without a tournament id", () => {
      renderPrizeFundsHook({ tmntId: "" });

      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("does not fetch when enabled is false", () => {
      renderPrizeFundsHook({ tmntId, enabled: false });

      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("fetches when enabled changes from false to true", () => {
      const { rerender } = renderPrizeFundsHook({ tmntId, enabled: false });

      rerender({ tmntId, enabled: true });

      expect(mockDispatch).toHaveBeenCalledTimes(3);
    });
  });

  /*******************
   * Returned values *
   *******************/

  describe("prize funds", () => {
    it("returns the division, pot and eliminator prize funds from redux", async () => {
      const { result } = await renderLoaded();

      // the same arrays, so a useMemo that depends on them is not re-run
      expect(result.current.divPfs).toBe(mockDivPfs);
      expect(result.current.potPfs).toBe(mockPotPfs);
      expect(result.current.elimPfs).toBe(mockElimPfs);
    });
  });

  /***********
   * isReady *
   ***********/

  describe("isReady", () => {
    it("is true when all three have loaded and the fetches have finished", async () => {
      const { result } = await renderLoaded();

      expect(result.current.isReady).toBe(true);
      expect(result.current.error).toBeNull();
    });

    it("is true when all three have loaded and nothing is saved", async () => {
      setAllLoaded();
      setDivPfs({ rows: [] });
      setPotPfs({ rows: [] });
      setElimPfs({ rows: [] });

      const { result } = renderPrizeFundsHook();
      await finishFetches();

      expect(result.current.isReady).toBe(true);
    });

    // prize funds left in redux by an earlier page may be out of date
    it("is false while this hook's fetches run, even when this tournament's prize funds are already loaded", async () => {
      setAllLoaded();

      const { result } = renderPrizeFundsHook();
      expect(result.current.isReady).toBe(false);

      await finishFetches();
      expect(result.current.isReady).toBe(true);
    });

    it("is false until every fetch has finished", async () => {
      setAllLoaded();
      const { result } = renderPrizeFundsHook();

      await finishFetches(2);
      expect(result.current.isReady).toBe(false);

      await finishFetches();
      expect(result.current.isReady).toBe(true);
    });

    it("is false when enabled is false, even when all three are loaded", async () => {
      const { result } = await renderLoaded({ tmntId, enabled: false });

      expect(result.current.isReady).toBe(false);
    });

    describe.each(sliceNames)("the %s prize funds", (sliceName) => {
      const setSlice = setters[sliceName];

      it.each(["idle", "loading", "failed"])(
        "make isReady false when they are %s",
        async (loadStatus) => {
          setAllLoaded();
          setSlice({ loadStatus });

          const { result } = renderPrizeFundsHook();
          await finishFetches();

          expect(result.current.isReady).toBe(false);
        },
      );

      it("make isReady false when they are for a different tournament", async () => {
        setAllLoaded();
        setSlice({ tmntId: otherTmntId });

        const { result } = renderPrizeFundsHook();
        await finishFetches();

        expect(result.current.isReady).toBe(false);
      });
    });

    it("becomes true only after the last slice finishes loading", async () => {
      const { result, rerender } = renderPrizeFundsHook();
      await finishFetches();
      expect(result.current.isReady).toBe(false);

      setDivPfs({ requestedTmntId: tmntId, tmntId, loadStatus: "succeeded" });
      setPotPfs({ requestedTmntId: tmntId, tmntId, loadStatus: "succeeded" });
      setElimPfs({ requestedTmntId: tmntId, loadStatus: "loading" });
      rerender({ tmntId });
      expect(result.current.isReady).toBe(false);

      setElimPfs({ tmntId, loadStatus: "succeeded" });
      rerender({ tmntId });
      expect(result.current.isReady).toBe(true);
    });

    it("is false after the tournament changes, until the new fetches finish", async () => {
      const { result, rerender } = await renderLoaded();
      expect(result.current.isReady).toBe(true);

      setAllLoaded(otherTmntId);
      rerender({ tmntId: otherTmntId });
      expect(result.current.isReady).toBe(false);

      await finishFetches();
      expect(result.current.isReady).toBe(true);
    });

    // the first tournament's fetches were cancelled by the effect cleanup
    it("ignores the old tournament's fetches when they finish after the tournament changes", async () => {
      const { result, rerender } = renderPrizeFundsHook();

      rerender({ tmntId: otherTmntId });
      setAllLoaded(otherTmntId);

      // the first three fetches are the old tournament's
      await finishFetches(3);
      expect(result.current.isReady).toBe(false);

      await finishFetches();
      expect(result.current.isReady).toBe(true);
    });
  });

  /*********
   * error *
   *********/

  describe("error", () => {
    it.each(["idle", "loading"])(
      "is null while all three are %s",
      async (loadStatus) => {
        setDivPfs({ requestedTmntId: tmntId, loadStatus });
        setPotPfs({ requestedTmntId: tmntId, loadStatus });
        setElimPfs({ requestedTmntId: tmntId, loadStatus });

        const { result } = renderPrizeFundsHook();
        await finishFetches();

        expect(result.current.error).toBeNull();
      },
    );

    it.each([
      ["division", setDivPfs, DIV_ERROR],
      ["pot", setPotPfs, POT_ERROR],
      ["eliminator", setElimPfs, ELIM_ERROR],
    ] as const)(
      "returns the %s prize funds error",
      async (_, setSlice, message) => {
        setAllLoaded();
        setSlice({ loadStatus: "failed", error: message });

        const { result } = renderPrizeFundsHook();
        await finishFetches();

        expect(result.current.error).toBe(message);
        expect(result.current.isReady).toBe(false);
      },
    );

    it("returns the division error first, then the pot error, when several fail", async () => {
      setAllLoaded();
      setDivPfs({ loadStatus: "failed", error: DIV_ERROR });
      setPotPfs({ loadStatus: "failed", error: POT_ERROR });
      setElimPfs({ loadStatus: "failed", error: ELIM_ERROR });

      const { result, rerender } = renderPrizeFundsHook();
      await finishFetches();
      expect(result.current.error).toBe(DIV_ERROR);

      setDivPfs({ loadStatus: "succeeded", error: null });
      rerender({ tmntId });
      expect(result.current.error).toBe(POT_ERROR);
    });

    // without a message the caller would see no error, and wait forever
    it.each([
      ["division", setDivPfs, "Could not load the division prize funds."],
      ["pot", setPotPfs, "Could not load the pot prize funds."],
      ["eliminator", setElimPfs, "Could not load the eliminator prize funds."],
    ] as const)(
      "returns a default message when the %s fetch fails without one",
      async (_, setSlice, defaultMessage) => {
        for (const message of [null, ""]) {
          setAllLoaded();
          setSlice({ loadStatus: "failed", error: message });

          const { result, unmount } = renderPrizeFundsHook();
          await finishFetches();

          expect(result.current.error).toBe(defaultMessage);
          unmount();
        }
      },
    );

    // the fetch this hook started may still succeed
    it("is null while this hook's fetches run, even when an earlier fetch failed", async () => {
      setAllLoaded();
      setPotPfs({ loadStatus: "failed", error: POT_ERROR });

      const { result } = renderPrizeFundsHook();
      expect(result.current.error).toBeNull();

      await finishFetches();
      expect(result.current.error).toBe(POT_ERROR);
    });

    it("ignores a failure for a different tournament", async () => {
      setAllLoaded();
      setPotPfs({
        requestedTmntId: otherTmntId,
        loadStatus: "failed",
        error: POT_ERROR,
      });

      const { result } = renderPrizeFundsHook();
      await finishFetches();

      expect(result.current.error).toBeNull();
      expect(result.current.isReady).toBe(false);
    });

    it("is null when enabled is false, even when a fetch failed", async () => {
      setAllLoaded();
      setPotPfs({ loadStatus: "failed", error: POT_ERROR });

      const { result } = renderPrizeFundsHook({ tmntId, enabled: false });
      await finishFetches();

      expect(result.current.error).toBeNull();
    });

    it("ignores an old error message once the prize funds load again", async () => {
      setAllLoaded();
      setDivPfs({ error: DIV_ERROR });
      setPotPfs({ error: POT_ERROR });
      setElimPfs({ error: ELIM_ERROR });

      const { result } = renderPrizeFundsHook();
      await finishFetches();

      expect(result.current.error).toBeNull();
      expect(result.current.isReady).toBe(true);
    });
  });
});

// // test/hooks/useTmntPrizeFunds.test.tsx
// // tests for src/hooks/useTmntPrizeFunds.ts

// import { renderHook } from "@testing-library/react";
// import { useDispatch, useSelector } from "react-redux";
// import type { elimPfType, potPfType } from "@/lib/types/types";
// import type { RootState } from "@/redux/store";
// import { fetchPotPfs } from "@/redux/features/potPfs/potPfsSlice";
// import { fetchElimPfs } from "@/redux/features/elimPfs/elimPfsSlice";
// import { useTmntPrizeFunds } from "@/hooks/useTmntPrizeFunds";
// import {
//   mockElimPfs,
//   mockPotPfs,
//   tmntId,
// } from "../mocks/tmnts/tmntFullData/mockTmntFullData";

// /*
//  * The hook reads two slices, potPfs and elimPfs. Both must have loaded, for
//  * the tournament in the URL, before isReady is true.
//  *
//  * Redux is mocked. mockState stands in for the store; change it with
//  * setPotPfs() / setElimPfs(), then call rerender() to simulate a store update.
//  */

// type PrizeFundSlice<T> = {
//   rows: T[];
//   requestedTmntId: string;
//   loadStatus: string;
//   error: string | null;
// };

// type MockRootState = {
//   potPfs: PrizeFundSlice<potPfType>;
//   elimPfs: PrizeFundSlice<elimPfType>;
// };

// /*********
//  * Mocks *
//  *********/

// jest.mock("react-redux", () => ({
//   __esModule: true,
//   useDispatch: jest.fn(),
//   useSelector: jest.fn(),
// }));

// jest.mock("@/redux/features/potPfs/potPfsSlice", () => ({
//   __esModule: true,
//   fetchPotPfs: jest.fn((tmntId: string) => ({
//     type: "potPfs/fetchPotPfs",
//     payload: tmntId,
//   })),
//   selectPotPfs: (state: MockRootState) => state.potPfs.rows,
//   getPotPfsRequestedTmntId: (state: MockRootState) =>
//     state.potPfs.requestedTmntId,
//   getPotPfsLoadStatus: (state: MockRootState) => state.potPfs.loadStatus,
//   getPotPfsError: (state: MockRootState) => state.potPfs.error,
// }));

// jest.mock("@/redux/features/elimPfs/elimPfsSlice", () => ({
//   __esModule: true,
//   fetchElimPfs: jest.fn((tmntId: string) => ({
//     type: "elimPfs/fetchElimPfs",
//     payload: tmntId,
//   })),
//   selectElimPfs: (state: MockRootState) => state.elimPfs.rows,
//   getElimPfsRequestedTmntId: (state: MockRootState) =>
//     state.elimPfs.requestedTmntId,
//   getElimPfsLoadStatus: (state: MockRootState) => state.elimPfs.loadStatus,
//   getElimPfsError: (state: MockRootState) => state.elimPfs.error,
// }));

// const mockDispatch = jest.fn();

// /*************
//  * Test data *
//  *************/

// const otherTmntId = "tmt_00000000000000000000000000000099";

// const POT_ERROR = "pot prize funds failed";
// const ELIM_ERROR = "elim prize funds failed";

// let mockState: MockRootState;

// const setPotPfs = (changes: Partial<MockRootState["potPfs"]>): void => {
//   mockState = { ...mockState, potPfs: { ...mockState.potPfs, ...changes } };
// };

// const setElimPfs = (changes: Partial<MockRootState["elimPfs"]>): void => {
//   mockState = { ...mockState, elimPfs: { ...mockState.elimPfs, ...changes } };
// };

// /** Both slices have loaded for the tournament in the URL. */
// const setBothLoaded = (): void => {
//   setPotPfs({
//     rows: mockPotPfs,
//     requestedTmntId: tmntId,
//     loadStatus: "succeeded",
//   });
//   setElimPfs({
//     rows: mockElimPfs,
//     requestedTmntId: tmntId,
//     loadStatus: "succeeded",
//   });
// };

// type HookProps = { tmntId: string; enabled?: boolean };

// const renderPrizeFundsHook = (props: HookProps = { tmntId }) =>
//   renderHook(
//     ({ tmntId, enabled }: HookProps) => useTmntPrizeFunds(tmntId, enabled),
//     { initialProps: props },
//   );

// /*********
//  * Tests *
//  *********/

// describe("useTmntPrizeFunds", () => {
//   beforeEach(() => {
//     jest.clearAllMocks();

//     // nothing fetched yet
//     mockState = {
//       potPfs: { rows: [], requestedTmntId: "", loadStatus: "idle", error: null },
//       elimPfs: { rows: [], requestedTmntId: "", loadStatus: "idle", error: null },
//     };

//     jest.mocked(useDispatch).mockReturnValue(mockDispatch);
//     jest
//       .mocked(useSelector)
//       .mockImplementation((selector: (state: RootState) => unknown) =>
//         selector(mockState as unknown as RootState),
//       );
//   });

//   /************
//    * Fetching *
//    ************/

//   describe("fetching", () => {
//     it("fetches the pot and eliminator prize funds once each", () => {
//       renderPrizeFundsHook();

//       expect(fetchPotPfs).toHaveBeenCalledTimes(1);
//       expect(fetchPotPfs).toHaveBeenCalledWith(tmntId);
//       expect(fetchElimPfs).toHaveBeenCalledTimes(1);
//       expect(fetchElimPfs).toHaveBeenCalledWith(tmntId);

//       expect(mockDispatch).toHaveBeenCalledTimes(2);
//       expect(mockDispatch).toHaveBeenCalledWith({
//         type: "potPfs/fetchPotPfs",
//         payload: tmntId,
//       });
//       expect(mockDispatch).toHaveBeenCalledWith({
//         type: "elimPfs/fetchElimPfs",
//         payload: tmntId,
//       });
//     });

//     it("does not fetch again when the prize funds finish loading", () => {
//       const { rerender } = renderPrizeFundsHook();

//       setBothLoaded();
//       rerender({ tmntId });

//       expect(mockDispatch).toHaveBeenCalledTimes(2);
//     });

//     it("fetches even when the prize funds are already loaded, to get the latest", () => {
//       setBothLoaded();

//       renderPrizeFundsHook();

//       expect(mockDispatch).toHaveBeenCalledTimes(2);
//     });

//     it("fetches again when the tournament changes", () => {
//       const { rerender } = renderPrizeFundsHook();

//       rerender({ tmntId: otherTmntId });

//       expect(mockDispatch).toHaveBeenCalledTimes(4);
//       expect(fetchPotPfs).toHaveBeenLastCalledWith(otherTmntId);
//       expect(fetchElimPfs).toHaveBeenLastCalledWith(otherTmntId);
//     });

//     it("does not fetch without a tournament id", () => {
//       renderPrizeFundsHook({ tmntId: "" });

//       expect(mockDispatch).not.toHaveBeenCalled();
//     });

//     it("does not fetch when enabled is false", () => {
//       renderPrizeFundsHook({ tmntId, enabled: false });

//       expect(mockDispatch).not.toHaveBeenCalled();
//     });

//     it("fetches when enabled changes from false to true", () => {
//       const { rerender } = renderPrizeFundsHook({ tmntId, enabled: false });

//       rerender({ tmntId, enabled: true });

//       expect(mockDispatch).toHaveBeenCalledTimes(2);
//     });
//   });

//   /*******************
//    * Returned values *
//    *******************/

//   describe("prize funds", () => {
//     it("returns the pot and eliminator prize funds from redux", () => {
//       setBothLoaded();

//       const { result } = renderPrizeFundsHook();

//       // the same arrays, so a useMemo that depends on them is not re-run
//       expect(result.current.potPfs).toBe(mockPotPfs);
//       expect(result.current.elimPfs).toBe(mockElimPfs);
//     });
//   });

//   /***********
//    * isReady *
//    ***********/

//   describe("isReady", () => {
//     it("is true when both have loaded for the tournament", () => {
//       setBothLoaded();

//       const { result } = renderPrizeFundsHook();

//       expect(result.current.isReady).toBe(true);
//       expect(result.current.error).toBeNull();
//     });

//     it("is true when both have loaded and nothing is saved", () => {
//       setBothLoaded();
//       setPotPfs({ rows: [] });
//       setElimPfs({ rows: [] });

//       const { result } = renderPrizeFundsHook();

//       expect(result.current.isReady).toBe(true);
//     });

//     it.each(["idle", "loading", "failed"])(
//       "is false when the pot prize funds are %s",
//       (loadStatus) => {
//         setBothLoaded();
//         setPotPfs({ loadStatus });

//         const { result } = renderPrizeFundsHook();

//         expect(result.current.isReady).toBe(false);
//       },
//     );

//     it.each(["idle", "loading", "failed"])(
//       "is false when the eliminator prize funds are %s",
//       (loadStatus) => {
//         setBothLoaded();
//         setElimPfs({ loadStatus });

//         const { result } = renderPrizeFundsHook();

//         expect(result.current.isReady).toBe(false);
//       },
//     );

//     it("is false when the pot prize funds are for a different tournament", () => {
//       setBothLoaded();
//       setPotPfs({ requestedTmntId: otherTmntId });

//       const { result } = renderPrizeFundsHook();

//       expect(result.current.isReady).toBe(false);
//     });

//     it("is false when the eliminator prize funds are for a different tournament", () => {
//       setBothLoaded();
//       setElimPfs({ requestedTmntId: otherTmntId });

//       const { result } = renderPrizeFundsHook();

//       expect(result.current.isReady).toBe(false);
//     });

//     it("becomes true only after the second fetch finishes", () => {
//       const { result, rerender } = renderPrizeFundsHook();
//       expect(result.current.isReady).toBe(false);

//       setPotPfs({ requestedTmntId: tmntId, loadStatus: "succeeded" });
//       setElimPfs({ requestedTmntId: tmntId, loadStatus: "loading" });
//       rerender({ tmntId });
//       expect(result.current.isReady).toBe(false);

//       setElimPfs({ loadStatus: "succeeded" });
//       rerender({ tmntId });
//       expect(result.current.isReady).toBe(true);
//     });
//   });

//   /*********
//    * error *
//    *********/

//   describe("error", () => {
//     it.each(["idle", "loading"])("is null while both are %s", (loadStatus) => {
//       setPotPfs({ loadStatus });
//       setElimPfs({ loadStatus });

//       const { result } = renderPrizeFundsHook();

//       expect(result.current.error).toBeNull();
//     });

//     it("returns the pot prize funds error", () => {
//       setBothLoaded();
//       setPotPfs({ loadStatus: "failed", error: POT_ERROR });

//       const { result } = renderPrizeFundsHook();

//       expect(result.current.error).toBe(POT_ERROR);
//     });

//     it("returns the eliminator prize funds error", () => {
//       setBothLoaded();
//       setElimPfs({ loadStatus: "failed", error: ELIM_ERROR });

//       const { result } = renderPrizeFundsHook();

//       expect(result.current.error).toBe(ELIM_ERROR);
//     });

//     it("returns the pot prize funds error when both fail", () => {
//       setPotPfs({ loadStatus: "failed", error: POT_ERROR });
//       setElimPfs({ loadStatus: "failed", error: ELIM_ERROR });

//       const { result } = renderPrizeFundsHook();

//       expect(result.current.error).toBe(POT_ERROR);
//     });

//     // without a message the caller would see no error, and wait forever
//     it.each([null, ""])(
//       "returns a default message when a fetch fails with the message %p",
//       (message) => {
//         setBothLoaded();
//         setPotPfs({ loadStatus: "failed", error: message });
//         const { result, rerender } = renderPrizeFundsHook();
//         expect(result.current.error).toBe(
//           "Could not load the pot prize funds.",
//         );

//         setPotPfs({ loadStatus: "succeeded" });
//         setElimPfs({ loadStatus: "failed", error: message });
//         rerender({ tmntId });
//         expect(result.current.error).toBe(
//           "Could not load the eliminator prize funds.",
//         );
//       },
//     );

//     it("ignores an old error message once the prize funds load again", () => {
//       setBothLoaded();
//       setPotPfs({ error: POT_ERROR });
//       setElimPfs({ error: ELIM_ERROR });

//       const { result } = renderPrizeFundsHook();

//       expect(result.current.error).toBeNull();
//       expect(result.current.isReady).toBe(true);
//     });
//   });
// });