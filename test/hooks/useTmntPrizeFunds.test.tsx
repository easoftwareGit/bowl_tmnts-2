// test/hooks/useTmntPrizeFunds.test.tsx
// tests for src/hooks/useTmntPrizeFunds.ts

import { renderHook } from "@testing-library/react";
import { useDispatch, useSelector } from "react-redux";
import type { elimPfType, potPfType } from "@/lib/types/types";
import type { RootState } from "@/redux/store";
import { fetchPotPfs } from "@/redux/features/potPfs/potPfsSlice";
import { fetchElimPfs } from "@/redux/features/elimPfs/elimPfsSlice";
import { useTmntPrizeFunds } from "@/hooks/useTmntPrizeFunds";
import {
  mockElimPfs,
  mockPotPfs,
  tmntId,
} from "../mocks/tmnts/tmntFullData/mockTmntFullData";

/*
 * The hook reads two slices, potPfs and elimPfs. Both must have loaded, for
 * the tournament in the URL, before isReady is true.
 *
 * Redux is mocked. mockState stands in for the store; change it with
 * setPotPfs() / setElimPfs(), then call rerender() to simulate a store update.
 */

type PrizeFundSlice<T> = {
  rows: T[];
  requestedTmntId: string;
  loadStatus: string;
  error: string | null;
};

type MockRootState = {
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

jest.mock("@/redux/features/potPfs/potPfsSlice", () => ({
  __esModule: true,
  fetchPotPfs: jest.fn((tmntId: string) => ({
    type: "potPfs/fetchPotPfs",
    payload: tmntId,
  })),
  selectPotPfs: (state: MockRootState) => state.potPfs.rows,
  getPotPfsRequestedTmntId: (state: MockRootState) =>
    state.potPfs.requestedTmntId,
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
  getElimPfsLoadStatus: (state: MockRootState) => state.elimPfs.loadStatus,
  getElimPfsError: (state: MockRootState) => state.elimPfs.error,
}));

const mockDispatch = jest.fn();

/*************
 * Test data *
 *************/

const otherTmntId = "tmt_00000000000000000000000000000099";

const POT_ERROR = "pot prize funds failed";
const ELIM_ERROR = "elim prize funds failed";

let mockState: MockRootState;

const setPotPfs = (changes: Partial<MockRootState["potPfs"]>): void => {
  mockState = { ...mockState, potPfs: { ...mockState.potPfs, ...changes } };
};

const setElimPfs = (changes: Partial<MockRootState["elimPfs"]>): void => {
  mockState = { ...mockState, elimPfs: { ...mockState.elimPfs, ...changes } };
};

/** Both slices have loaded for the tournament in the URL. */
const setBothLoaded = (): void => {
  setPotPfs({
    rows: mockPotPfs,
    requestedTmntId: tmntId,
    loadStatus: "succeeded",
  });
  setElimPfs({
    rows: mockElimPfs,
    requestedTmntId: tmntId,
    loadStatus: "succeeded",
  });
};

type HookProps = { tmntId: string; enabled?: boolean };

const renderPrizeFundsHook = (props: HookProps = { tmntId }) =>
  renderHook(
    ({ tmntId, enabled }: HookProps) => useTmntPrizeFunds(tmntId, enabled),
    { initialProps: props },
  );

/*********
 * Tests *
 *********/

describe("useTmntPrizeFunds", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // nothing fetched yet
    mockState = {
      potPfs: { rows: [], requestedTmntId: "", loadStatus: "idle", error: null },
      elimPfs: { rows: [], requestedTmntId: "", loadStatus: "idle", error: null },
    };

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
    it("fetches the pot and eliminator prize funds once each", () => {
      renderPrizeFundsHook();

      expect(fetchPotPfs).toHaveBeenCalledTimes(1);
      expect(fetchPotPfs).toHaveBeenCalledWith(tmntId);
      expect(fetchElimPfs).toHaveBeenCalledTimes(1);
      expect(fetchElimPfs).toHaveBeenCalledWith(tmntId);

      expect(mockDispatch).toHaveBeenCalledTimes(2);
      expect(mockDispatch).toHaveBeenCalledWith({
        type: "potPfs/fetchPotPfs",
        payload: tmntId,
      });
      expect(mockDispatch).toHaveBeenCalledWith({
        type: "elimPfs/fetchElimPfs",
        payload: tmntId,
      });
    });

    it("does not fetch again when the prize funds finish loading", () => {
      const { rerender } = renderPrizeFundsHook();

      setBothLoaded();
      rerender({ tmntId });

      expect(mockDispatch).toHaveBeenCalledTimes(2);
    });

    it("fetches even when the prize funds are already loaded, to get the latest", () => {
      setBothLoaded();

      renderPrizeFundsHook();

      expect(mockDispatch).toHaveBeenCalledTimes(2);
    });

    it("fetches again when the tournament changes", () => {
      const { rerender } = renderPrizeFundsHook();

      rerender({ tmntId: otherTmntId });

      expect(mockDispatch).toHaveBeenCalledTimes(4);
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

      expect(mockDispatch).toHaveBeenCalledTimes(2);
    });
  });

  /*******************
   * Returned values *
   *******************/

  describe("prize funds", () => {
    it("returns the pot and eliminator prize funds from redux", () => {
      setBothLoaded();

      const { result } = renderPrizeFundsHook();

      // the same arrays, so a useMemo that depends on them is not re-run
      expect(result.current.potPfs).toBe(mockPotPfs);
      expect(result.current.elimPfs).toBe(mockElimPfs);
    });
  });

  /***********
   * isReady *
   ***********/

  describe("isReady", () => {
    it("is true when both have loaded for the tournament", () => {
      setBothLoaded();

      const { result } = renderPrizeFundsHook();

      expect(result.current.isReady).toBe(true);
      expect(result.current.error).toBeNull();
    });

    it("is true when both have loaded and nothing is saved", () => {
      setBothLoaded();
      setPotPfs({ rows: [] });
      setElimPfs({ rows: [] });

      const { result } = renderPrizeFundsHook();

      expect(result.current.isReady).toBe(true);
    });

    it.each(["idle", "loading", "failed"])(
      "is false when the pot prize funds are %s",
      (loadStatus) => {
        setBothLoaded();
        setPotPfs({ loadStatus });

        const { result } = renderPrizeFundsHook();

        expect(result.current.isReady).toBe(false);
      },
    );

    it.each(["idle", "loading", "failed"])(
      "is false when the eliminator prize funds are %s",
      (loadStatus) => {
        setBothLoaded();
        setElimPfs({ loadStatus });

        const { result } = renderPrizeFundsHook();

        expect(result.current.isReady).toBe(false);
      },
    );

    it("is false when the pot prize funds are for a different tournament", () => {
      setBothLoaded();
      setPotPfs({ requestedTmntId: otherTmntId });

      const { result } = renderPrizeFundsHook();

      expect(result.current.isReady).toBe(false);
    });

    it("is false when the eliminator prize funds are for a different tournament", () => {
      setBothLoaded();
      setElimPfs({ requestedTmntId: otherTmntId });

      const { result } = renderPrizeFundsHook();

      expect(result.current.isReady).toBe(false);
    });

    it("becomes true only after the second fetch finishes", () => {
      const { result, rerender } = renderPrizeFundsHook();
      expect(result.current.isReady).toBe(false);

      setPotPfs({ requestedTmntId: tmntId, loadStatus: "succeeded" });
      setElimPfs({ requestedTmntId: tmntId, loadStatus: "loading" });
      rerender({ tmntId });
      expect(result.current.isReady).toBe(false);

      setElimPfs({ loadStatus: "succeeded" });
      rerender({ tmntId });
      expect(result.current.isReady).toBe(true);
    });
  });

  /*********
   * error *
   *********/

  describe("error", () => {
    it.each(["idle", "loading"])("is null while both are %s", (loadStatus) => {
      setPotPfs({ loadStatus });
      setElimPfs({ loadStatus });

      const { result } = renderPrizeFundsHook();

      expect(result.current.error).toBeNull();
    });

    it("returns the pot prize funds error", () => {
      setBothLoaded();
      setPotPfs({ loadStatus: "failed", error: POT_ERROR });

      const { result } = renderPrizeFundsHook();

      expect(result.current.error).toBe(POT_ERROR);
    });

    it("returns the eliminator prize funds error", () => {
      setBothLoaded();
      setElimPfs({ loadStatus: "failed", error: ELIM_ERROR });

      const { result } = renderPrizeFundsHook();

      expect(result.current.error).toBe(ELIM_ERROR);
    });

    it("returns the pot prize funds error when both fail", () => {
      setPotPfs({ loadStatus: "failed", error: POT_ERROR });
      setElimPfs({ loadStatus: "failed", error: ELIM_ERROR });

      const { result } = renderPrizeFundsHook();

      expect(result.current.error).toBe(POT_ERROR);
    });

    // without a message the caller would see no error, and wait forever
    it.each([null, ""])(
      "returns a default message when a fetch fails with the message %p",
      (message) => {
        setBothLoaded();
        setPotPfs({ loadStatus: "failed", error: message });
        const { result, rerender } = renderPrizeFundsHook();
        expect(result.current.error).toBe(
          "Could not load the pot prize funds.",
        );

        setPotPfs({ loadStatus: "succeeded" });
        setElimPfs({ loadStatus: "failed", error: message });
        rerender({ tmntId });
        expect(result.current.error).toBe(
          "Could not load the eliminator prize funds.",
        );
      },
    );

    it("ignores an old error message once the prize funds load again", () => {
      setBothLoaded();
      setPotPfs({ error: POT_ERROR });
      setElimPfs({ error: ELIM_ERROR });

      const { result } = renderPrizeFundsHook();

      expect(result.current.error).toBeNull();
      expect(result.current.isReady).toBe(true);
    });
  });
});