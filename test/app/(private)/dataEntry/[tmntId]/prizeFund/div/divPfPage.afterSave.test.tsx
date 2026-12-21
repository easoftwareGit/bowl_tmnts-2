// test/app/(private)/dataEntry/[tmntId]/prizeFund/div/divPfPage.afterSave.test.tsx
// after Save tests for src/app/(private)/dataEntry/[tmntId]/prizeFund/div/[divId]/page.tsx

import { act, screen, waitFor } from "@testing-library/react";
import {
  confirmRemoveCashers,
  enterCashers,
  enterRatio,
  getCalcCashersInput,
  getCashersInput,
  getDivNumPlayers,
  getLatestGridProps,
  getLatestRows,
  getRatioInput,
  mockPush,
  mockUseUnsavedChangesGuard,
  mockWindowConfirm,
  setup,
  standardBeforeEach,
  triggerBack,
  triggerGridCancel,
  triggerGridDataChanged,
  triggerNavigateAfterSave,
  triggerSaveComplete,
} from "./divPfPage.testSetup";

/*
 * What the page does after DivPrizeFundGrid reports a save:
 *   onSaveComplete(savedRows)  -> becomes the new "saved" state for Cancel,
 *                                 clears both changed flags
 *   onNavigateAfterSave()      -> turns the guard off and navigates once
 *                                 the page inputs have no pending changes
 *
 * The guard's basic on/off cases (input change, grid change, nothing
 * changed) are in infrastructure.test.
 */

describe("Division Prize Fund web page after save", () => {
  beforeEach(standardBeforeEach);

  describe("navigation", () => {
    it("navigates to the Run Tournament page when save completes and navigation is requested", async () => {
      const { runTmntUrl } = setup();

      triggerSaveComplete();
      triggerNavigateAfterSave();

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
      });
      expect(mockPush).toHaveBeenCalledTimes(1);
    });

    it("does not navigate when save completes without a navigation request", () => {
      setup();

      triggerSaveComplete();

      expect(mockPush).not.toHaveBeenCalled();
    });

    it("navigates once when the grid reports save complete and then navigate in the same tick (Save and Close)", async () => {
      const { user, populatedRows, runTmntUrl } = setup();

      // Unsaved page-input and grid changes before Save and Close.
      await enterCashers(user, String(populatedRows.length), "none");
      triggerGridDataChanged();
      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(true);

      // Mirrors PrizeFundGrid.handleActionComplete after onSave resolves:
      // onSaveComplete(savedRows) then onNavigateAfterSave(), same tick.
      act(() => {
        const props = getLatestGridProps()!;
        props.onSaveComplete(props.rows.map((row) => ({ ...row })));
        props.onNavigateAfterSave();
      });

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
      });
      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);
    });

    // Defensive: the real grid never requests navigation before save
    // completes, but the page's effect must not navigate with pending changes.
    it("waits for save to complete when navigation is requested while page inputs have unsaved changes", async () => {
      const { user, populatedRows, runTmntUrl } = setup();

      // Typing (without committing) marks the page inputs as changed.
      await enterCashers(user, String(populatedRows.length), "none");

      triggerNavigateAfterSave();

      expect(mockPush).not.toHaveBeenCalled();

      triggerSaveComplete();

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
      });
      expect(mockPush).toHaveBeenCalledTimes(1);
    });
  });

  describe("unsaved changes guard", () => {
    it("is disabled as soon as navigation after save is requested", async () => {
      const { user, populatedRows } = setup();

      await enterCashers(user, String(populatedRows.length), "none");
      triggerGridDataChanged();

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(true);

      // Save not yet complete: changes still pending, but guard must be off.
      triggerNavigateAfterSave();

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);
    });

    it("turns back on for an edit made after the save", async () => {
      const { user, populatedRows } = setup();

      triggerGridDataChanged();
      triggerSaveComplete();
      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);

      await enterCashers(user, String(populatedRows.length), "none");

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(true);
    });

    it("is cleared when save completes", async () => {
      const { user, populatedRows } = setup();

      await enterCashers(user, String(populatedRows.length), "none");
      triggerGridDataChanged();

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(true);
      expect(screen.getByTestId("mock-grid-data-was-changed")).toHaveTextContent(
        "true",
      );

      triggerSaveComplete();

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);
      expect(screen.getByTestId("mock-grid-data-was-changed")).toHaveTextContent(
        "false",
      );
    });
  });

  describe("saved state", () => {
    it("passes the saved rows to the grid", () => {
      const { populatedRows } = setup();

      const savedRows = populatedRows.map((row) => ({
        ...row,
        amount: row.amount + 10,
      }));

      triggerSaveComplete(savedRows);

      expect(getLatestRows()).toEqual(savedRows);
      expect(screen.getByTestId("mock-grid-row-count")).toHaveTextContent(
        String(savedRows.length),
      );
    });

    it("Back asks for confirmation again for an edit made after the save", async () => {
      const { user, populatedRows } = setup();

      triggerSaveComplete();
      await enterCashers(user, String(populatedRows.length), "none");

      triggerBack();

      expect(mockWindowConfirm).toHaveBeenCalledTimes(1);
    });

    it("Back does not ask for confirmation after changes are saved", async () => {
      const { user, populatedRows, runTmntUrl } = setup();

      await enterCashers(user, String(populatedRows.length), "none");
      triggerGridDataChanged();
      triggerSaveComplete();

      triggerBack();

      expect(mockWindowConfirm).not.toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("Cancel restores the last saved rows, cashers and ratio, not the initially loaded ones", async () => {
      const { user, populatedRows, tmntData, divId } = setup();

      const originalCount = populatedRows.length;
      const savedCount = originalCount + 1;
      const numPlayers = getDivNumPlayers(tmntData, divId);

      // Precondition: mock data must allow one more casher.
      expect(numPlayers).toBeGreaterThanOrEqual(savedCount);

      // Add a casher, then save that state.
      await enterCashers(user, String(savedCount));
      expect(getLatestRows()).toHaveLength(savedCount);

      triggerSaveComplete();
      const savedIds = getLatestRows().map((row) => row.id);

      // Change again after the save: remove the added casher.
      await enterCashers(user, String(originalCount));
      await confirmRemoveCashers(user);
      expect(getLatestRows()).toHaveLength(originalCount);

      triggerGridCancel();

      expect(getLatestRows().map((row) => row.id)).toEqual(savedIds);
      expect(getCashersInput()).toHaveValue(savedCount);
      expect(getRatioInput()).toHaveValue(
        Number((numPlayers / savedCount).toFixed(2)),
      );
    });

    it("Cancel restores a saved ratio change", async () => {
      const { user, populatedRows, tmntData, divId } = setup();
      const numPlayers = getDivNumPlayers(tmntData, divId);
      const savedCount = populatedRows.length + 1;
      expect(numPlayers).toBeGreaterThanOrEqual(savedCount); // precondition

      // a ratio that gives exactly one more casher. Truncated, not rounded:
      // rounding up (e.g. 20 / 3 -> 6.67) would give floor(20 / 6.67) = 2.
      const savedRatio = Math.floor((numPlayers / savedCount) * 100) / 100;
      await enterRatio(user, savedRatio.toFixed(2));
      expect(getLatestRows()).toHaveLength(savedCount);

      triggerSaveComplete();

      // change the cashers after the save, then cancel
      await enterCashers(user, String(populatedRows.length));
      await confirmRemoveCashers(user);
      triggerGridCancel();

      expect(getRatioInput()).toHaveValue(Number(savedRatio.toFixed(2)));
      expect(getCalcCashersInput()).toHaveValue(
        Number((numPlayers / savedRatio).toFixed(2)),
      );
      expect(getCashersInput()).toHaveValue(savedCount);
    });

    it("keeps the saved rows when Redux prize funds or tournament data update after the save", () => {
      const { rerenderWithState, populatedRows, divPfs, tmntData } = setup();

      const savedRows = populatedRows.map((row) => ({
        ...row,
        amount: row.amount + 10,
      }));
      triggerSaveComplete(savedRows);

      // A save may update the divPfs slice, and the layout may refresh the
      // tournament. Neither should re-run initialization over the saved rows.
      rerenderWithState({ divPfs: { divPfs: [...divPfs] } });
      rerenderWithState({
        tmntFullData: { tmntFullData: { ...tmntData }, loadStatus: "succeeded" },
      });

      expect(getLatestRows()).toEqual(savedRows);
    });

    it("keeps its own copy of the saved rows", async () => {
      const { user, populatedRows } = setup();
      const savedRows = populatedRows.map((row) => ({ ...row }));

      // called directly: triggerSaveComplete() would pass a copy
      act(() => {
        getLatestGridProps()!.onSaveComplete(savedRows);
      });
      // changing the rows the grid handed over must not change the saved state
      savedRows[0].amount = 999;

      await enterCashers(user, String(populatedRows.length + 1));
      triggerGridCancel();

      expect(getLatestRows()[0].amount).toBe(populatedRows[0].amount);
    });
  });
});
