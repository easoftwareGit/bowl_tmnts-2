// test/app/(private)/dataEntry/[tmntId]/prizeFund/pot/potPfPage.afterSave.test.tsx
// after Save tests for src/app/(private)/dataEntry/[tmntId]/prizeFund/pot/[potId]/page.tsx

/*
 * Import the setup module first: it registers the jest.mock() calls.
 * Do not import page.tsx here; setup() renders it.
 */
import {
  balancePotExpenses,
  getCashersInput,
  getExpensesInput,
  getGridCancelButton,
  getGridMountCount,
  getLatestRows,
  getPrizeFundInput,
  mockPopulatePfRows,
  mockPush,
  mockUseUnsavedChangesGuard,
  mockWindowConfirm,
  setup,
  standardBeforeEach,
  triggerGridCancel,
} from "./potPfPage.testSetup";
import { screen, waitFor } from "@testing-library/react";

/** "true"/"false" shown by the mocked grid for its gridDataWasChanged prop */
const gridDataWasChangedText = (): string | null =>
  screen.getByTestId("mock-grid-data-was-changed").textContent;

/** Replaces Expenses and applies it with Tab. */
const enterExpenses = async (
  user: ReturnType<typeof setup>["user"],
  value: string,
): Promise<void> => {
  await user.clear(getExpensesInput());
  await user.type(getExpensesInput(), value);
  await user.tab();
};

/**
 * Returns an expenses value (10% or 20% of the fees, in cents) and the
 * values the page shows after it is applied and balanced.
 */
const expensesAt = (
  expected: ReturnType<typeof setup>["expected"],
  percent: number,
) => {
  const entered = Math.floor(expected.entryFees * percent) / 100;
  return {
    entered,
    ...balancePotExpenses(
      expected.entryFees,
      entered,
      expected.games,
      expected.isGamePot,
    ),
  };
};

describe("Pot Prize Fund web page after save", () => {
  beforeEach(standardBeforeEach);

  /**************
   * Navigation *
   **************/

  describe("navigation", () => {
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

    it("does not ask to leave the page when navigating after save", async () => {
      const {
        runTmntUrl,
        triggerGridDataChanged,
        triggerNavigateAfterSave,
        triggerSaveComplete,
      } = setup();

      triggerGridDataChanged();
      triggerSaveComplete();
      triggerNavigateAfterSave();

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
      });
      expect(mockWindowConfirm).not.toHaveBeenCalled();
    });

    it("waits for page input changes to be saved before navigating", async () => {
      const {
        user,
        runTmntUrl,
        triggerNavigateAfterSave,
        triggerSaveComplete,
      } = setup();

      // typing in Expenses marks the page inputs as changed
      await user.type(getExpensesInput(), "1");

      triggerNavigateAfterSave();
      expect(mockPush).not.toHaveBeenCalled();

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

  /**************************
   * Unsaved-changes guard *
   **************************/

  describe("unsaved changes guard", () => {
    it("turns the guard off when save completes", () => {
      const {
        triggerGridDataChanged,
        triggerSaveComplete,
      } = setup();

      triggerGridDataChanged();
      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(true);

      triggerSaveComplete();
      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);
    });

    it("turns the guard back on for edits made after a save", async () => {
      const { user, triggerSaveComplete } = setup();

      await user.type(getExpensesInput(), "1");
      triggerSaveComplete();
      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);

      await user.type(getExpensesInput(), "2");

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(true);
    });

    it("disables the unsaved changes guard while navigating after save", async () => {
      const {
        triggerGridDataChanged,
        triggerSaveComplete,
        triggerNavigateAfterSave,
        runTmntUrl,
      } = setup();

      triggerGridDataChanged();

      expect(mockUseUnsavedChangesGuard)
        .toHaveBeenLastCalledWith(true);

      triggerSaveComplete();
      triggerNavigateAfterSave();

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
      });

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);
    });

    it("disables the guard while navigating, even before page input changes are saved", async () => {
      const { user, triggerNavigateAfterSave } = setup();

      await user.type(getExpensesInput(), "1");
      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(true);

      triggerNavigateAfterSave();
      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);
    });
  });

  /*******************
   * Page state      *
   *******************/

  describe("page state", () => {
    it("passes the saved rows to the grid", () => {
      const {
        populatedRows,
        triggerSaveComplete,
      } = setup();

      const savedRows = populatedRows.map((row) => ({
        ...row,
        amount: row.amount + 10,
      }));

      triggerSaveComplete(savedRows);

      expect(getLatestRows()).toEqual(savedRows);
      expect(screen.getByTestId("mock-grid-row-count"))
        .toHaveTextContent(String(savedRows.length));
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("does not remount the grid or reinitialize the page when save completes", () => {
      const { triggerSaveComplete } = setup();

      triggerSaveComplete();

      // Only Cancel changes gridKey.
      expect(getGridMountCount()).toBe(1);
      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);
    });

    it("clears the grid change flag when save completes", () => {
      const {
        triggerGridDataChanged,
        triggerSaveComplete,
      } = setup();

      triggerGridDataChanged();
      expect(gridDataWasChangedText()).toBe("true");

      triggerSaveComplete();
      expect(gridDataWasChangedText()).toBe("false");
    });

    it("clears the page input change flag when save completes", async () => {
      const { user, triggerSaveComplete } = setup();

      // only the page inputs changed, not the grid cells
      await user.type(getExpensesInput(), "1");
      expect(gridDataWasChangedText()).toBe("true");

      triggerSaveComplete();
      expect(gridDataWasChangedText()).toBe("false");
    });

    it("keeps the applied expenses and prize fund after save", async () => {
      const { user, expected, triggerSaveComplete } = setup();

      expect(expected.entryFees).toBeGreaterThan(0);
      const tenPercent = expensesAt(expected, 10);

      await enterExpenses(user, String(tenPercent.entered));

      triggerSaveComplete();

      expect(getExpensesInput()).toHaveValue(tenPercent.expenses.toFixed(2));
      expect(getPrizeFundInput()).toHaveValue(String(tenPercent.prizeFund));
    });

    it("keeps the entered casher count after save", async () => {
      const { user, expected, triggerSaveComplete } = setup();

      const newCashers = expected.numCashers + 1;
      expect(expected.numPlayers).toBeGreaterThanOrEqual(newCashers);

      await user.clear(getCashersInput());
      await user.type(getCashersInput(), String(newCashers));
      await user.keyboard("{Enter}");

      triggerSaveComplete(getLatestRows());

      expect(getCashersInput()).toHaveValue(newCashers);
      expect(screen.getByTestId("mock-grid-row-count"))
        .toHaveTextContent(String(newCashers));
    });
  });

  /****************
   * Back after save *
   ****************/

  describe("Back after save", () => {
    it("returns to Run Tournament without a confirm prompt after edits are saved", async () => {
      const { user, runTmntUrl, triggerSaveComplete, triggerBack } = setup();

      await user.type(getExpensesInput(), "1");
      triggerSaveComplete();

      triggerBack();

      expect(mockWindowConfirm).not.toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("prompts again for edits made after a save", async () => {
      const { user, triggerSaveComplete, triggerBack } = setup({
        confirmLeavePage: false,
      });

      await user.type(getExpensesInput(), "1");
      triggerSaveComplete();

      await user.type(getExpensesInput(), "2");
      triggerBack();

      expect(mockWindowConfirm).toHaveBeenCalledTimes(1);
      // The user chose to stay.
      expect(mockPush).not.toHaveBeenCalled();
    });
  });

  /*********************************
   * Saved state used by Cancel    *
   *********************************/

  /*
   * onSaveComplete updates savedRowsRef, savedCashersRef and
   * savedExpensesRef, so Cancel restores the last SAVED state rather
   * than the state loaded with the page.
   */
  describe("cancel after save", () => {
    it("restores the saved rows, not the rows from when the page loaded", () => {
      const {
        populatedRows,
        triggerGridDataChanged,
        triggerSaveComplete,
      } = setup();

      const savedRows = populatedRows.map((row) => ({
        ...row,
        amount: row.amount + 10,
      }));

      triggerSaveComplete(savedRows);

      // a later grid edit, then Cancel
      triggerGridDataChanged();
      triggerGridCancel();

      expect(getLatestRows()).toEqual(savedRows);
      expect(gridDataWasChangedText()).toBe("false");
    });

    it("restores the saved casher count after cashers were added and saved", async () => {
      const {
        user,
        expected,
        triggerGridDataChanged,
        triggerSaveComplete,
      } = setup();

      const savedCashers = expected.numCashers + 1;
      expect(expected.numPlayers).toBeGreaterThanOrEqual(savedCashers);

      // add one casher
      await user.clear(getCashersInput());
      await user.type(getCashersInput(), String(savedCashers));
      await user.keyboard("{Enter}");
      expect(getLatestRows()).toHaveLength(savedCashers);

      triggerSaveComplete(getLatestRows());

      const mountsBeforeCancel = getGridMountCount();

      triggerGridDataChanged();
      await user.click(getGridCancelButton());

      expect(getLatestRows()).toHaveLength(savedCashers);
      expect(getCashersInput()).toHaveValue(savedCashers);
      // Cancel remounts the grid so Syncfusion rebuilds from the saved rows
      expect(getGridMountCount()).toBe(mountsBeforeCancel + 1);
    });

    it("restores the saved expenses after expenses were changed and saved", async () => {
      const { user, expected, triggerSaveComplete } = setup();

      expect(expected.entryFees).toBeGreaterThan(0);
      const saved = expensesAt(expected, 10);

      // change expenses and save
      await enterExpenses(user, String(saved.entered));
      triggerSaveComplete();

      // type a different value, then click Cancel; the typed value is
      // discarded and the saved expenses come back
      await user.clear(getExpensesInput());
      await user.type(getExpensesInput(), "1");
      await user.click(getGridCancelButton());

      expect(getExpensesInput()).toHaveValue(saved.expenses.toFixed(2));
      expect(getPrizeFundInput()).toHaveValue(String(saved.prizeFund));
      expect(gridDataWasChangedText()).toBe("false");
    });

    it("restores the most recent of several saves", async () => {
      const { user, expected, triggerSaveComplete } = setup();

      expect(expected.entryFees).toBeGreaterThan(0);
      const first = expensesAt(expected, 10);
      const second = expensesAt(expected, 20);

      // First save.
      await enterExpenses(user, String(first.entered));
      triggerSaveComplete();

      // Second save replaces the first as the state Cancel restores.
      await enterExpenses(user, String(second.entered));
      triggerSaveComplete();

      // Unsaved edit after the second save, then Cancel.
      await enterExpenses(user, "1");
      triggerGridCancel();

      expect(getExpensesInput()).toHaveValue(second.expenses.toFixed(2));
      expect(getPrizeFundInput()).toHaveValue(String(second.prizeFund));
    });

    it("leaves no unsaved changes after Cancel restores the saved state", async () => {
      const { user, triggerSaveComplete } = setup();

      await user.type(getExpensesInput(), "1");
      triggerSaveComplete();

      await user.type(getExpensesInput(), "2");
      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(true);

      triggerGridCancel();

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);
    });
  });
});
