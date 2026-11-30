// test/app/(private)/dataEntry/[tmntId]/prizeFund/elim/elimPfPage.initialization.test.tsx
// initialization tests for src/app/(private)/dataEntry/[tmntId]/prizeFund/elim/[elimId]/page.tsxs
//
// dataEntry/[tmntId]/layout.tsx loads the tournament and renders the page
// only after it has loaded, so in the app tmntData is always the route
// tournament. The page still checks it, and the timing tests below cover
// that check. The page ignores the tournament's load status.

/*
 * Import the setup module first: it registers the jest.mock() calls,
 * so the slice imports below resolve to the mocked selectors.
 * overrideSelectors() matches selectors by identity, so these imports
 * must be the same mocked functions page.tsx receives.
 *
 * Do not import page.tsx here; use rerender() from setup() instead.
 */
import {
  calcExpectedElimValues,
  enterCashers,
  enterExpenses,
  getGridMountCount,
  getInputs,
  getLatestRows,
  mockElimPfsToPrizeFunds,
  mockPopulatePfRows,
  mockUseUnsavedChangesGuard,
  setup,
  standardBeforeEach,
} from "./elimPfPage.testSetup";
import { screen } from "@testing-library/react";
import { useSelector } from "react-redux";
import { cloneDeep } from "lodash";
import type { RootState } from "@/redux/store";
import {
  getElimPfsLoadStatus,
  getElimPfsRequestedTmntId,
  selectElimPfs,
} from "@/redux/features/elimPfs/elimPfsSlice";
import {
  getTmntFullDataLoadStatus,
  selectTmntFullData,
} from "@/redux/features/tmntFullData/tmntFullDataSlice";
import {
  elimId1,
  mockTmntFullData,
} from "../../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

const OTHER_TMNT_ID = "tmt_00000000000000000000000000000099";

/**
 * Simulates Redux state changing after the first render.
 *
 * Selectors listed in overrides return the given values; all other
 * selectors keep reading the state built by setup().
 *
 * Calls stack: a later call keeps earlier overrides for any selector
 * it does not list.
 */
const overrideSelectors = (
  overrides: Array<[selector: unknown, value: unknown]>,
): void => {
  const original = jest.mocked(useSelector).getMockImplementation();
  if (!original) {
    throw new Error("setup() must run before overrideSelectors()");
  }

  const values = new Map(overrides);

  jest.mocked(useSelector).mockImplementation(
    (selector: (state: RootState) => unknown) =>
      values.has(selector)
        ? values.get(selector)
        : original(selector as (state: unknown) => unknown),
  );
};

describe("Elim Prize Fund initialization", () => {
  beforeEach(standardBeforeEach);

  /*********************************
   * Building the rows             *
   *********************************/

  describe("prize fund rows", () => {
    it("converts only the current eliminator's prize funds", () => {
      const { elimPfs, currentElimPfs } = setup();

      // Precondition: the mock data has prize funds for other eliminators.
      expect(elimPfs.length).toBeGreaterThan(currentElimPfs.length);
      expect(currentElimPfs.every((pf) => pf.elim_id === elimId1)).toBe(true);

      expect(mockElimPfsToPrizeFunds).toHaveBeenCalledTimes(1);
      expect(mockElimPfsToPrizeFunds).toHaveBeenCalledWith(currentElimPfs);
    });

    it("populates rows with the derived prize fund and casher count", () => {
      const { prizeFunds, elimId, expectedCashers, expectedPrizeFund } =
        setup();

      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);
      expect(mockPopulatePfRows).toHaveBeenCalledWith(
        prizeFunds,
        elimId,
        expectedPrizeFund,
        expectedCashers,
      );
    });

    it("passes the populated rows to the grid", () => {
      const { populatedRows } = setup();

      expect(getLatestRows()).toEqual(populatedRows);
    });

    it("starts with 1 casher when the eliminator has no saved prize funds", () => {
      // What the real populatePfRows() returns for 1 casher and no saved
      // prize funds: one empty first-place row.
      const firstRow = {
        id: "epf_00000000000000000000000000000001",
        parent_id: elimId1,
        position: 1,
        amount: 0,
        percentage: 0,
      };

      const { elimId, expectedCashers, expectedPrizeFund } = setup({
        elimPfs: [],
        populatedRows: [firstRow],
      });

      expect(expectedCashers).toBe(1);
      expect(mockPopulatePfRows).toHaveBeenCalledWith(
        [],
        elimId,
        expectedPrizeFund,
        1,
      );
      expect(getLatestRows()).toEqual([firstRow]);

      // Expenses are not recovered when nothing is saved, so the
      // prize fund is the full entry fees.
      const { cashers, expenses, prizeFund } = getInputs();
      expect(cashers).toHaveValue(1);
      expect(expenses).toHaveValue("0.00");
      expect(prizeFund).toHaveValue(String(expectedPrizeFund));
    });

    it("restores 1 casher on Cancel when the eliminator has no saved prize funds", async () => {
      const firstRow = {
        id: "epf_00000000000000000000000000000001",
        parent_id: elimId1,
        position: 1,
        amount: 0,
        percentage: 0,
      };

      const { user, numPlayers, triggerGridCancel } = setup({
        elimPfs: [],
        populatedRows: [firstRow],
      });

      // Precondition: there is room to add a casher.
      expect(numPlayers).toBeGreaterThan(1);

      await enterCashers(user, "2");
      expect(getLatestRows()).toHaveLength(2);

      triggerGridCancel();

      expect(getInputs().cashers).toHaveValue(1);
      expect(getLatestRows()).toEqual([firstRow]);
    });
  });

  /*********************************
   * Field values and page state   *
   *********************************/

  describe("field values and page state", () => {
    it("sets Cashers, Expenses and Prize Fund from the loaded data", () => {
      const { expectedCashers, expectedExpenses, expectedPrizeFund } =
        setup();

      const { cashers, expenses, prizeFund } = getInputs();
      expect(cashers).toHaveValue(expectedCashers);
      expect(expenses).toHaveValue(expectedExpenses.toFixed(2));
      expect(prizeFund).toHaveValue(String(expectedPrizeFund));
      expect(
        screen.getByTestId("mock-grid-total-prize-fund"),
      ).toHaveTextContent(String(expectedPrizeFund));
    });

    it("recovers 0 expenses when the saved prizes exceed the entry fees", () => {
      // Saved prizes are more than the fees, so fees - prizes is negative.
      const { savedPrizesTotal, expectedExpenses, expectedPrizeFund } = setup({
        elimEntryFees: 0,
      });

      // Precondition: this eliminator has saved prizes.
      expect(savedPrizesTotal).toBeGreaterThan(0);
      expect(expectedExpenses).toBe(0);

      const { expenses, prizeFund } = getInputs();
      expect(expenses).toHaveValue("0.00");
      expect(prizeFund).toHaveValue(String(expectedPrizeFund));
    });

    it("does not mark the page as changed", () => {
      setup();

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);
      expect(
        screen.getByTestId("mock-grid-data-was-changed"),
      ).toHaveTextContent("false");
    });

    it("passes the rows as a prop without remounting the grid", () => {
      setup();

      // Only gridKey changes (Cancel) remount the grid.
      expect(getGridMountCount()).toBe(1);
    });

    it("records the loaded state as the state Cancel restores", async () => {
      const {
        user,
        populatedRows,
        expectedCashers,
        numPlayers,
        triggerGridCancel,
      } = setup({ elimEntryFees: 1000 });

      expect(numPlayers).toBeGreaterThan(expectedCashers);

      // Read after setup: elimEntryFees changes the recovered expenses.
      const loadedExpenses = getInputs().expenses.value;
      const loadedPrizeFund = getInputs().prizeFund.value;

      await enterCashers(user, String(expectedCashers + 1));
      await enterExpenses(user, "25");

      triggerGridCancel();

      const { cashers, expenses, prizeFund } = getInputs();
      expect(cashers).toHaveValue(expectedCashers);
      expect(expenses).toHaveValue(loadedExpenses);
      expect(prizeFund).toHaveValue(loadedPrizeFund);
      expect(getLatestRows()).toEqual(populatedRows);
    });
  });

  /*********************************
   * Timing                        *
   *********************************/

  describe("when data arrives after the first render", () => {
    // In the app the layout delays rendering until this point; the page
    // must still initialize correctly if tmntData arrives after the prize funds.
    it("initializes once the tournament data loads", () => {
      const { rerender, elimPfs, elimId } = setup({
        tmntData: null,
        tmntLoadStatus: "loading",
      });

      expect(mockPopulatePfRows).not.toHaveBeenCalled();

      // Tournament data arrives. The page reads only selectTmntFullData,
      // not the load status.
      const tmntData = cloneDeep(mockTmntFullData);
      const expected = calcExpectedElimValues(tmntData, elimPfs, elimId);

      overrideSelectors([[selectTmntFullData, tmntData]]);
      rerender();

      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);
      expect(mockPopulatePfRows).toHaveBeenCalledWith(
        expect.any(Array),
        elimId,
        expected.expectedPrizeFund,
        expected.expectedCashers,
      );

      /*
       * Regression test for the totalElimPrizeFund fix: the Prize Fund
       * field and grid total must not stay at 0 when the data arrives
       * after the first render.
       */
      const { cashers, expenses, prizeFund } = getInputs();
      expect(cashers).toHaveValue(expected.expectedCashers);
      expect(expenses).toHaveValue(expected.expectedExpenses.toFixed(2));
      expect(prizeFund).toHaveValue(String(expected.expectedPrizeFund));
      expect(getLatestRows()).toHaveLength(expected.expectedCashers);
    });

    it("does not initialize while the elim prize funds are loading", () => {
      setup({ elimPfsLoadStatus: "loading" });

      expect(mockElimPfsToPrizeFunds).not.toHaveBeenCalled();
      expect(mockPopulatePfRows).not.toHaveBeenCalled();
    });

    it("initializes once the elim prize funds load", () => {
      const {
        rerender,
        currentElimPfs,
        prizeFunds,
        elimId,
        expectedCashers,
        expectedExpenses,
        expectedPrizeFund,
      } = setup({ elimPfsLoadStatus: "loading" });

      overrideSelectors([[getElimPfsLoadStatus, "succeeded"]]);
      rerender();

      expect(mockElimPfsToPrizeFunds).toHaveBeenCalledTimes(1);
      expect(mockElimPfsToPrizeFunds).toHaveBeenCalledWith(currentElimPfs);
      expect(mockPopulatePfRows).toHaveBeenCalledWith(
        prizeFunds,
        elimId,
        expectedPrizeFund,
        expectedCashers,
      );

      const { cashers, expenses, prizeFund } = getInputs();
      expect(cashers).toHaveValue(expectedCashers);
      expect(expenses).toHaveValue(expectedExpenses.toFixed(2));
      expect(prizeFund).toHaveValue(String(expectedPrizeFund));
    });

    it("waits for prize funds for the route tournament before initializing", () => {
      const { rerender, tmntId, expectedCashers } = setup({
        elimPfsRequestedTmntId: OTHER_TMNT_ID,
      });

      // Stale prize funds from another tournament are ignored.
      expect(mockPopulatePfRows).not.toHaveBeenCalled();

      overrideSelectors([[getElimPfsRequestedTmntId, tmntId]]);
      rerender();

      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);
      expect(getInputs().cashers).toHaveValue(expectedCashers);
    });
  });

  /*********************************
   * Runs only once                *
   *********************************/

  describe("runs only once", () => {
    it("does not reinitialize when the prize funds in Redux change", () => {
      const { rerender, currentElimPfs } = setup();

      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);

      // New array from Redux: the effect re-runs, but initializedRef stops it.
      overrideSelectors([
        [
          selectElimPfs,
          currentElimPfs.map((pf) => ({ ...pf, amount: (pf.amount ?? 0) + 1 })),
        ],
      ]);
      rerender();

      expect(mockElimPfsToPrizeFunds).toHaveBeenCalledTimes(1);
      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);
    });

    it("keeps the user's edits when Redux data changes", async () => {
      const { user, rerender, currentElimPfs, populatedRows } = setup({
        elimEntryFees: 1000,
      });

      await enterExpenses(user, "25");

      overrideSelectors([
        [selectElimPfs, currentElimPfs.map((pf) => ({ ...pf }))],
      ]);
      rerender();

      const { expenses, prizeFund } = getInputs();
      expect(expenses).toHaveValue("25.00");
      expect(prizeFund).toHaveValue("975");
      expect(getLatestRows()).toEqual(populatedRows);
    });

    /*
     * The layout keeps the page mounted if it fetches the route tournament
     * again. The page ignores the tournament's load status, so the form
     * stays, with no Loading modal, the grid is not remounted, and the page
     * does not reinitialize when the new copy of the tournament arrives.
     */
    it("does not reinitialize or remount the grid when the tournament refreshes", async () => {
      const { user, rerender, populatedRows, tmntData } = setup({
        elimEntryFees: 1000,
      });

      await enterExpenses(user, "25");

      // Refresh starts.
      overrideSelectors([[getTmntFullDataLoadStatus, "loading"]]);
      rerender();

      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      expect(getInputs().expenses).toHaveValue("25.00");
      expect(getGridMountCount()).toBe(1);

      // Refresh finishes with a new copy of the same tournament data.
      overrideSelectors([
        [selectTmntFullData, cloneDeep(tmntData)],
        [getTmntFullDataLoadStatus, "succeeded"],
      ]);
      rerender();

      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      expect(getGridMountCount()).toBe(1);
      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);

      const { expenses, prizeFund } = getInputs();
      expect(expenses).toHaveValue("25.00");
      expect(prizeFund).toHaveValue("975");
      expect(getLatestRows()).toEqual(populatedRows);
    });
  });
});

