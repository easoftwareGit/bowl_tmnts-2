// test/app/(private)/dataEntry/[tmntId]/prizeFund/elim/elimPfPage.afterSave.test.tsx
// after Save tests for src/app/(private)/dataEntry/[tmntId]/prizeFund/elim/[elimId]/page.tsx

/*
 * Import the setup module first: it registers the jest.mock() calls.
 * Do not import page.tsx here; setup() renders it.
 */
import {
  enterCashers,
  enterExpenses,
  getGridMountCount,
  getInputs,
  getLatestRows,
  mockPopulatePfRows,
  mockPush,
  mockUseUnsavedChangesGuard,
  mockWindowConfirm,
  setup,
  standardBeforeEach,
} from "./elimPfPage.testSetup";
import { screen, waitFor } from "@testing-library/react";
import type { prizeFundEntryRow } from "@/lib/types/types";

/*
 * Entry fees used by tests that edit Expenses, so the expected
 * Expenses and Prize Fund values do not depend on the mock data.
 */
const ENTRY_FEES = 1000;
const NEW_EXPENSES = 25;
const LATER_EXPENSES = 50;

describe("Eliminator Prize Fund web page after save", () => {
  beforeEach(standardBeforeEach);

  describe("navigation after save", () => {
    it("navigates to the Run Tournament page after save completes and navigation is requested", async () => {
      const {
        runTmntUrl,
        triggerNavigateAfterSave,
        triggerSaveComplete,
      } = setup();

      triggerSaveComplete();
      triggerNavigateAfterSave();

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
      });
      expect(mockPush).toHaveBeenCalledTimes(1);
    });

    it("goes to the Run Tournament page for the route tournament", () => {
      // Pins the URL itself, not just the setup's runTmntUrl, so a change
      // to the route layout is caught here.
      const { tmntId, triggerSaveComplete, triggerNavigateAfterSave } = setup();

      triggerSaveComplete();
      triggerNavigateAfterSave();

      expect(mockPush).toHaveBeenCalledWith(`/dataEntry/${tmntId}/runTmnt`);
    });

    it("does not navigate after save until navigation is requested", () => {
      const { triggerSaveComplete } = setup();

      triggerSaveComplete();

      expect(mockPush).not.toHaveBeenCalled();
    });

    it("waits for unsaved page edits to be saved before navigating", async () => {
      const {
        user,
        runTmntUrl,
        triggerNavigateAfterSave,
        triggerSaveComplete,
      } = setup({ elimEntryFees: ENTRY_FEES });

      // Editing Expenses marks the page data as changed.
      await enterExpenses(user, String(NEW_EXPENSES));

      // Navigation requested while the page still has unsaved edits.
      triggerNavigateAfterSave();
      expect(mockPush).not.toHaveBeenCalled();

      // Save completion clears dataWasChanged, which releases navigation.
      triggerSaveComplete();

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
      });
      expect(mockPush).toHaveBeenCalledTimes(1);
    });

    it("navigates immediately when Save & Close is requested with no unsaved page changes", () => {
      const { runTmntUrl, triggerNavigateAfterSave } = setup();

      triggerNavigateAfterSave();

      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });
  });

  describe("page state after save", () => {
    it("passes the saved rows to the grid when save completes", () => {
      const { populatedRows, triggerSaveComplete } = setup();

      const savedRows: prizeFundEntryRow[] = populatedRows.map((row) => ({
        ...row,
        amount: row.amount + 10,
      }));

      triggerSaveComplete(savedRows);

      expect(getLatestRows()).toEqual(savedRows);
      expect(screen.getByTestId("mock-grid-row-count")).toHaveTextContent(
        String(savedRows.length),
      );
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("does not remount the grid when save completes", () => {
      const { triggerSaveComplete } = setup();

      triggerSaveComplete();

      // Only Cancel changes gridKey.
      expect(getGridMountCount()).toBe(1);
    });

    it("keeps the entered Expenses and Prize Fund after save and does not reinitialize the page", async () => {
      const { user, triggerSaveComplete } = setup({
        elimEntryFees: ENTRY_FEES,
      });

      await enterExpenses(user, String(NEW_EXPENSES));

      triggerSaveComplete();

      const { expenses, prizeFund } = getInputs();
      expect(expenses).toHaveValue(NEW_EXPENSES.toFixed(2));
      expect(prizeFund).toHaveValue(String(ENTRY_FEES - NEW_EXPENSES));
      expect(
        screen.getByTestId("mock-grid-total-prize-fund"),
      ).toHaveTextContent(String(ENTRY_FEES - NEW_EXPENSES));

      // Initialization ran once, on load; save did not repeat it.
      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);
    });

    it("keeps the entered casher count after save", async () => {
      const { user, expectedCashers, numPlayers, triggerSaveComplete } =
        setup();

      // Precondition: the mock data must allow adding a casher.
      expect(numPlayers).toBeGreaterThan(expectedCashers);

      const newCashers = expectedCashers + 1;
      await enterCashers(user, String(newCashers));

      triggerSaveComplete(getLatestRows());

      expect(getInputs().cashers).toHaveValue(newCashers);
      expect(screen.getByTestId("mock-grid-row-count")).toHaveTextContent(
        String(newCashers),
      );
    });

    it("clears the grid-changed flag when save completes", () => {
      const { triggerGridDataChanged, triggerSaveComplete } = setup();

      triggerGridDataChanged();
      expect(
        screen.getByTestId("mock-grid-data-was-changed"),
      ).toHaveTextContent("true");

      triggerSaveComplete();

      // onSaveComplete clears both dataWasChanged and gridDataWasChanged.
      expect(
        screen.getByTestId("mock-grid-data-was-changed"),
      ).toHaveTextContent("false");
    });
  });

  describe("unsaved changes guard after save", () => {
    it("turns off the unsaved changes guard when unsaved page edits are saved", async () => {
      const { user, triggerSaveComplete } = setup({
        elimEntryFees: ENTRY_FEES,
      });

      await enterExpenses(user, String(NEW_EXPENSES));
      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(true);

      triggerSaveComplete();

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);
    });

    it("turns off the unsaved changes guard when unsaved grid edits are saved", () => {
      const { triggerGridDataChanged, triggerSaveComplete } = setup();

      triggerGridDataChanged();
      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(true);

      triggerSaveComplete();

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);
    });

    it("turns the guard back on for edits made after a save", async () => {
      const { user, triggerSaveComplete } = setup({
        elimEntryFees: ENTRY_FEES,
      });

      await enterExpenses(user, String(NEW_EXPENSES));
      triggerSaveComplete();
      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);

      await enterExpenses(user, String(LATER_EXPENSES));

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(true);
    });

    it("turns off the unsaved changes guard as soon as navigation after save is requested", async () => {
      const {
        user,
        runTmntUrl,
        triggerNavigateAfterSave,
        triggerSaveComplete,
      } = setup({ elimEntryFees: ENTRY_FEES });

      await enterExpenses(user, String(NEW_EXPENSES));
      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(true);

      // The page still has unsaved edits, but isNavigatingAfterSave
      // disables the guard so the pending save does not prompt.
      triggerNavigateAfterSave();

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);
      expect(mockPush).not.toHaveBeenCalled();

      triggerSaveComplete();

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
      });
      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);
    });
  });

  describe("Back after save", () => {
    it("returns to Run Tournament without a confirm prompt after page edits are saved", async () => {
      const {
        user,
        runTmntUrl,
        triggerSaveComplete,
        triggerBack,
      } = setup({ elimEntryFees: ENTRY_FEES });

      await enterExpenses(user, String(NEW_EXPENSES));
      triggerSaveComplete();

      triggerBack();

      expect(mockWindowConfirm).not.toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("returns to Run Tournament without a confirm prompt after grid edits are saved", () => {
      const {
        runTmntUrl,
        triggerGridDataChanged,
        triggerSaveComplete,
        triggerBack,
      } = setup();

      triggerGridDataChanged();
      triggerSaveComplete();

      triggerBack();

      expect(mockWindowConfirm).not.toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("prompts again for edits made after a save", async () => {
      const { user, triggerSaveComplete, triggerBack } = setup({
        elimEntryFees: ENTRY_FEES,
        confirmLeavePage: false,
      });

      await enterExpenses(user, String(NEW_EXPENSES));
      triggerSaveComplete();

      await enterExpenses(user, String(LATER_EXPENSES));
      triggerBack();

      expect(mockWindowConfirm).toHaveBeenCalledTimes(1);
      // The user chose to stay.
      expect(mockPush).not.toHaveBeenCalled();
    });
  });

  /*
   * onSaveComplete updates savedRowsRef, savedCashersRef and
   * savedExpensesRef, so Cancel restores the last SAVED state rather
   * than the state loaded with the page.
   */
  describe("Cancel after save", () => {
    it("restores the saved rows, not the rows loaded with the page", async () => {
      const {
        user,
        populatedRows,
        expectedCashers,
        numPlayers,
        triggerSaveComplete,
        triggerGridCancel,
      } = setup();

      expect(numPlayers).toBeGreaterThan(expectedCashers);

      const savedRows: prizeFundEntryRow[] = populatedRows.map((row) => ({
        ...row,
        amount: row.amount + 10,
      }));
      triggerSaveComplete(savedRows);

      // Unsaved edit after the save: add a casher row.
      await enterCashers(user, String(expectedCashers + 1));
      expect(getLatestRows()).toHaveLength(savedRows.length + 1);

      triggerGridCancel();

      expect(getLatestRows()).toEqual(savedRows);
      expect(getInputs().cashers).toHaveValue(savedRows.length);
      // Cancel remounts the grid so Syncfusion rebuilds from the saved rows.
      expect(getGridMountCount()).toBe(2);
    });

    it("restores the casher count from the last save", async () => {
      const {
        user,
        expectedCashers,
        numPlayers,
        triggerSaveComplete,
        triggerGridCancel,
      } = setup({ elimEntryFees: ENTRY_FEES });

      expect(numPlayers).toBeGreaterThan(expectedCashers);

      const savedCashers = expectedCashers + 1;
      await enterCashers(user, String(savedCashers));
      triggerSaveComplete(getLatestRows());

      // Unsaved edit after the save.
      await enterExpenses(user, String(NEW_EXPENSES));

      triggerGridCancel();

      expect(getInputs().cashers).toHaveValue(savedCashers);
      expect(getLatestRows()).toHaveLength(savedCashers);
    });

    it("restores the Expenses and Prize Fund from the last save", async () => {
      const { user, triggerSaveComplete, triggerGridCancel } = setup({
        elimEntryFees: ENTRY_FEES,
      });

      await enterExpenses(user, String(NEW_EXPENSES));
      triggerSaveComplete();

      // Unsaved edit after the save.
      await enterExpenses(user, String(LATER_EXPENSES));
      expect(getInputs().expenses).toHaveValue(LATER_EXPENSES.toFixed(2));

      triggerGridCancel();

      const { expenses, prizeFund } = getInputs();
      expect(expenses).toHaveValue(NEW_EXPENSES.toFixed(2));
      expect(prizeFund).toHaveValue(String(ENTRY_FEES - NEW_EXPENSES));
      expect(
        screen.getByTestId("mock-grid-total-prize-fund"),
      ).toHaveTextContent(String(ENTRY_FEES - NEW_EXPENSES));
    });

    it("restores the most recent of several saves", async () => {
      const { user, triggerSaveComplete, triggerGridCancel } = setup({
        elimEntryFees: ENTRY_FEES,
      });

      // First save.
      await enterExpenses(user, String(NEW_EXPENSES));
      triggerSaveComplete();

      // Second save replaces the first as the state Cancel restores.
      await enterExpenses(user, String(LATER_EXPENSES));
      triggerSaveComplete();

      // Unsaved edit after the second save.
      await enterExpenses(user, "75");

      triggerGridCancel();

      const { expenses, prizeFund } = getInputs();
      expect(expenses).toHaveValue(LATER_EXPENSES.toFixed(2));
      expect(prizeFund).toHaveValue(String(ENTRY_FEES - LATER_EXPENSES));
    });

    it("leaves no unsaved changes after Cancel restores the saved state", async () => {
      const { user, triggerSaveComplete, triggerGridCancel } = setup({
        elimEntryFees: ENTRY_FEES,
      });

      await enterExpenses(user, String(NEW_EXPENSES));
      triggerSaveComplete();

      await enterExpenses(user, String(LATER_EXPENSES));
      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(true);

      triggerGridCancel();

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);
    });
  });
});