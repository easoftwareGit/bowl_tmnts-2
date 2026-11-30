// test/app/(private)/dataEntry/[tmntId]/prizeFund/elim/elimPfPage.gridCallbacks.test.tsx
// grid Callbacks tests for src/app/(private)/dataEntry/[tmntId]/prizeFund/elim/[elimId]/page.tsx

/*
 * Import the setup module first: it registers the jest.mock() calls.
 * Do not import page.tsx here; setup() renders it.
 */
import {
  getInputs,
  getLatestGridProps,
  getLatestRows,
  mockUseUnsavedChangesGuard,
  setup,
  standardBeforeEach,
  triggerGridDataChanged,
  triggerGridDataReset,
} from "./elimPfPage.testSetup";
import { act } from "@testing-library/react";
import type { prizeFundEntryRow } from "@/lib/types/types";

/**
 * Returns the latest grid props, failing clearly if the grid
 * has not rendered.
 */
const gridProps = () => {
  const props = getLatestGridProps();
  if (!props) {
    throw new Error("ElimPrizeFundGrid has not rendered");
  }
  return props;
};

/**
 * Makes a page edit: typing in Expenses sets dataWasChanged.
 */
const editExpenses = async (
  user: ReturnType<typeof setup>["user"],
): Promise<void> => {
  const { expenses } = getInputs();
  await user.clear(expenses);
  await user.type(expenses, "10");
};

describe("Eliminator Prize Fund web page grid callbacks", () => {
  beforeEach(standardBeforeEach);

  /*********************************
   * Props passed to the grid      *
   *********************************/

  describe("props passed to ElimPrizeFundGrid", () => {
    it("passes the route eliminator, initial rows and prize fund", () => {
      const { elimId, populatedRows, expectedPrizeFund } = setup();

      const props = gridProps();
      expect(props.elimId).toBe(elimId);
      expect(props.rows).toEqual(populatedRows);
      expect(props.totalPrizeFund).toBe(expectedPrizeFund);
    });

    it("enables editing and starts with no grid changes", () => {
      setup();

      const props = gridProps();
      expect(props.enableEditing).toBe(true);
      expect(props.gridDataWasChanged).toBe(false);
    });

    it("passes all callbacks as functions", () => {
      setup();

      const props = gridProps();
      expect(props.setRows).toEqual(expect.any(Function));
      expect(props.onGridDataChanged).toEqual(expect.any(Function));
      expect(props.onGridDataReset).toEqual(expect.any(Function));
      expect(props.onNavigateAfterSave).toEqual(expect.any(Function));
      expect(props.onBack).toEqual(expect.any(Function));
      expect(props.onCancel).toEqual(expect.any(Function));
      expect(props.onSaveComplete).toEqual(expect.any(Function));
    });
  });

  /*********************************
   * gridDataWasChanged prop       *
   *********************************/

  /*
   * The page passes gridDataWasChanged={dataWasChanged || gridDataWasChanged},
   * so the grid enables its Save and Cancel buttons for page edits
   * (Cashers, Expenses) as well as its own cell edits.
   */
  describe("gridDataWasChanged prop", () => {
    it("is true when only the page has unsaved edits", async () => {
      const { user } = setup();

      await editExpenses(user);

      expect(gridProps().gridDataWasChanged).toBe(true);
    });

    it("is true when only the grid has unsaved edits", () => {
      setup();

      triggerGridDataChanged();

      expect(gridProps().gridDataWasChanged).toBe(true);
    });
  });

  /*********************************
   * onGridDataChanged             *
   *********************************/

  describe("onGridDataChanged", () => {
    it("sets gridDataWasChanged to true", () => {
      setup();

      triggerGridDataChanged();

      expect(gridProps().gridDataWasChanged).toBe(true);
    });

    it("arms the unsaved changes guard", () => {
      setup();
      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);

      triggerGridDataChanged();

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(true);
    });

    it("does not change the rows", () => {
      const { populatedRows } = setup();

      triggerGridDataChanged();

      expect(getLatestRows()).toEqual(populatedRows);
    });
  });

  /*********************************
   * onGridDataReset               *
   *********************************/

  describe("onGridDataReset", () => {
    it("sets gridDataWasChanged back to false", () => {
      setup();

      triggerGridDataChanged();
      triggerGridDataReset();

      expect(gridProps().gridDataWasChanged).toBe(false);
    });

    it("disarms the unsaved changes guard when the page has no edits", () => {
      setup();

      triggerGridDataChanged();
      triggerGridDataReset();

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);
    });

    it("keeps the guard armed when the page itself has unsaved edits", async () => {
      const { user } = setup();

      await editExpenses(user);

      triggerGridDataChanged();
      triggerGridDataReset();

      /*
       * Resetting the grid flag must not clear the page's own flag.
       * The prop combines both flags, so it stays true too.
       */
      expect(gridProps().gridDataWasChanged).toBe(true);
      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(true);
    });
  });

  /*********************************
   * setRows                       *
   *********************************/

  describe("setRows", () => {
    it("updates the rows the page passes back to the grid", () => {
      const { populatedRows } = setup();

      const updatedRows: prizeFundEntryRow[] = populatedRows.map((row) => ({
        ...row,
        amount: row.amount + 5,
      }));

      act(() => {
        gridProps().setRows(updatedRows);
      });

      expect(getLatestRows()).toEqual(updatedRows);
    });

    it("accepts an updater function, like a React state setter", () => {
      const { populatedRows } = setup();

      act(() => {
        gridProps().setRows((prev) =>
          prev.map((row) => ({ ...row, amount: row.amount + 1 })),
        );
      });

      expect(getLatestRows().map((row) => row.amount)).toEqual(
        populatedRows.map((row) => row.amount + 1),
      );
    });

    it("does not arm the unsaved changes guard by itself", () => {
      const { populatedRows } = setup();

      act(() => {
        gridProps().setRows(populatedRows.map((row) => ({ ...row })));
      });

      /*
       * The grid reports edits through onGridDataChanged; setRows
       * only syncs the rows into page state.
       */
      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);
    });

    /*
     * Current behavior: setRows only syncs rows. The Cashers count
     * changes only through the Cashers input, Cancel, or onSaveComplete
     * (which updates the saved count, not the input).
     */
    it("does not change the Cashers count", () => {
      const { populatedRows, expectedCashers } = setup();

      // Precondition: there is a row to drop.
      expect(populatedRows.length).toBeGreaterThan(1);

      act(() => {
        gridProps().setRows(populatedRows.slice(0, 1));
      });

      expect(getLatestRows()).toHaveLength(1);
      expect(getInputs().cashers).toHaveValue(expectedCashers);
    });
  });
});

