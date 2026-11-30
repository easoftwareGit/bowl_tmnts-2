// test/app/(private)/dataEntry/prizeFunds/prizeFundGrid.prizeFundGrid.interactions.test.tsx
// interactions tests for src//app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundGrid.tsx

import { fireEvent, screen } from "@testing-library/react";
import type { prizeFundEntryRow } from "@/lib/types/types";
import {
  clickEdit,
  flushTimeouts,
  getCurrentRowsFromHandle,
  makeRows,
  mockEditCell,
  mockGetBatchChanges,
  mockGetCurrentViewRecords,
  mockGetVisibleColumns,
  mockSaveCell,
  mockSelectCell,
  savedRowsCopy,
  setBatchChanges,
  setup,
  standardBeforeEach,
} from "./prizeFundGrid.testSetup";

/*
 * Scope of this file:
 *   - the public handle the parent page uses: getCurrentRows()
 *   - Edit toolbar mechanics: column lookup, the deferred editCell, and the
 *     canEdit guard inside beginToolbarEdit
 *
 * Row choice for Edit lives in recordClick.test; toolbar enable/disable
 * and button routing live in toolbar.test.
 */

const withAmount = (
  row: prizeFundEntryRow,
  amount: number,
): prizeFundEntryRow => ({ ...row, amount });

describe("PrizeFundGrid interactions", () => {
  beforeEach(standardBeforeEach);

  /*******************************
   * getCurrentRows (the handle) *
   *******************************/

  describe("getCurrentRows()", () => {
    it("returns the current grid rows when there are no batch changes", () => {
      const { gridHandleRef, rows } = setup();

      expect(getCurrentRowsFromHandle(gridHandleRef)).toEqual(rows);
    });

    it("commits the open cell before reading the grid", () => {
      const { gridHandleRef } = setup();

      getCurrentRowsFromHandle(gridHandleRef);

      expect(mockSaveCell).toHaveBeenCalledTimes(1);
      expect(mockSaveCell.mock.invocationCallOrder[0]).toBeLessThan(
        mockGetCurrentViewRecords.mock.invocationCallOrder[0],
      );
    });

    it("merges changed records into their rows", () => {
      const currentRows = makeRows();
      const { gridHandleRef } = setup({
        currentRows,
        changedRecords: [withAmount(currentRows[1], 80)],
      });

      expect(getCurrentRowsFromHandle(gridHandleRef)).toEqual([
        currentRows[0],
        withAmount(currentRows[1], 80),
        currentRows[2],
      ]);
    });

    it("keeps the row's other fields when a changed record is partial", () => {
      const currentRows = makeRows();
      const partialChange = {
        id: currentRows[1].id,
        amount: 80,
      } as prizeFundEntryRow;

      const { gridHandleRef } = setup({
        currentRows,
        changedRecords: [partialChange],
      });

      expect(getCurrentRowsFromHandle(gridHandleRef)[1]).toEqual(
        withAmount(currentRows[1], 80),
      );
    });

    it("ignores changed records whose id is not in the grid", () => {
      const currentRows = makeRows();
      const strayRow = { ...currentRows[0], id: "dpf_not_in_grid", amount: 999 };

      const { gridHandleRef } = setup({
        currentRows,
        changedRecords: [strayRow],
      });

      expect(getCurrentRowsFromHandle(gridHandleRef)).toEqual(currentRows);
    });

    it("appends added rows after the existing rows", () => {
      const allRows = makeRows();
      const currentRows = allRows.slice(0, 2);
      const addedRow = allRows[2];

      const { gridHandleRef } = setup({
        rows: currentRows,
        currentRows,
        addedRecords: [addedRow],
      });

      expect(getCurrentRowsFromHandle(gridHandleRef)).toEqual([
        currentRows[0],
        currentRows[1],
        addedRow,
      ]);
    });

    it("removes deleted rows", () => {
      const currentRows = makeRows();

      const { gridHandleRef } = setup({
        currentRows,
        deletedRecords: [currentRows[1]],
      });

      expect(getCurrentRowsFromHandle(gridHandleRef)).toEqual([
        currentRows[0],
        currentRows[2],
      ]);
    });

    it("keeps a row deleted even when it also has a pending change", () => {
      const currentRows = makeRows();

      const { gridHandleRef } = setup({
        currentRows,
        changedRecords: [withAmount(currentRows[1], 80)],
        deletedRecords: [currentRows[1]],
      });

      const result = getCurrentRowsFromHandle(gridHandleRef);

      expect(result.map((row) => row.id)).toEqual([
        currentRows[0].id,
        currentRows[2].id,
      ]);
    });

    it("applies changed, added, and deleted records together", () => {
      const allRows = makeRows();
      const currentRows = allRows.slice(0, 2);
      const addedRow = withAmount(allRows[2], 30);

      const { gridHandleRef } = setup({
        rows: currentRows,
        currentRows,
        changedRecords: [withAmount(currentRows[0], 120)],
        deletedRecords: [currentRows[1]],
        addedRecords: [addedRow],
      });

      expect(getCurrentRowsFromHandle(gridHandleRef)).toEqual([
        withAmount(currentRows[0], 120),
        addedRow,
      ]);
    });

    it("handles a batch-changes object with missing lists", () => {
      const { gridHandleRef, rows } = setup();

      mockGetBatchChanges.mockReturnValue({});

      expect(getCurrentRowsFromHandle(gridHandleRef)).toEqual(rows);
    });

    it("returns an empty array when the grid has no rows", () => {
      const { gridHandleRef } = setup({ rows: [], currentRows: [] });

      expect(getCurrentRowsFromHandle(gridHandleRef)).toEqual([]);
    });

    it("returns copies, so changing the result does not change the grid's rows", () => {
      const currentRows = makeRows();
      const addedRow = withAmount(makeRows()[2], 30);

      const { gridHandleRef } = setup({
        currentRows,
        addedRecords: [addedRow],
      });

      const result = getCurrentRowsFromHandle(gridHandleRef);
      result[0].amount = 1;
      result[result.length - 1].amount = 1;

      expect(currentRows[0].amount).toBe(100);
      expect(addedRow.amount).toBe(30);
    });

    it("reflects the grid's latest batch changes on each call", () => {
      const currentRows = makeRows();
      const { gridHandleRef } = setup({ currentRows });

      expect(getCurrentRowsFromHandle(gridHandleRef)[1].amount).toBe(60);

      setBatchChanges({ changedRecords: [withAmount(currentRows[1], 55)] });

      expect(getCurrentRowsFromHandle(gridHandleRef)[1].amount).toBe(55);
    });

    it("does not notify the parent that data changed", () => {
      const { gridHandleRef, onGridDataChanged, setRows } = setup();

      getCurrentRowsFromHandle(gridHandleRef);

      expect(onGridDataChanged).not.toHaveBeenCalled();
      expect(setRows).not.toHaveBeenCalled();
    });

    it("still works after the rows prop changes", () => {
      const newRows = makeRows().map((row) => withAmount(row, row.amount * 2));
      const { gridHandleRef, rerender } = setup();

      rerender({ rows: newRows });
      mockGetCurrentViewRecords.mockReturnValue(savedRowsCopy(newRows));

      expect(getCurrentRowsFromHandle(gridHandleRef)).toEqual(newRows);
    });
  });

  /******************
   * Edit mechanics *
   ******************/

  describe("Edit mechanics", () => {
    it("selects the cell right away and opens the editor only after a tick", async () => {
      setup();

      /*
       * fireEvent, not user.click: user-event waits a macrotask after the
       * click, which would let the component's setTimeout(0) run before
       * the "not yet" check below.
       */
      fireEvent.click(screen.getByRole("button", { name: "Edit" }));

      expect(mockSelectCell).toHaveBeenCalledTimes(1);
      expect(mockEditCell).not.toHaveBeenCalled();

      await flushTimeouts();

      expect(mockEditCell).toHaveBeenCalledTimes(1);
    });

    it("uses the amount column's position among the visible columns", async () => {
      const { user } = setup({
        visibleColumns: [{ field: "position" }, { field: "amount" }],
      });

      await clickEdit(user);

      expect(mockSelectCell).toHaveBeenCalledWith({ rowIndex: 0, cellIndex: 1 });
      expect(mockEditCell).toHaveBeenCalledWith(0, "amount");
    });

    it("looks up the amount column again on each click", async () => {
      const { user } = setup({
        visibleColumns: [{ field: "position" }, { field: "amount" }],
      });

      await clickEdit(user);

      mockGetVisibleColumns.mockReturnValue([
        { field: "position" },
        { field: "percentage" },
        { field: "amount" },
      ]);

      await clickEdit(user);

      expect(mockSelectCell).toHaveBeenNthCalledWith(1, {
        rowIndex: 0,
        cellIndex: 1,
      });
      expect(mockSelectCell).toHaveBeenNthCalledWith(2, {
        rowIndex: 0,
        cellIndex: 2,
      });
      expect(mockEditCell).toHaveBeenCalledTimes(2);
    });

    it("does nothing when the amount column is not visible", async () => {
      const { user } = setup({
        visibleColumns: [{ field: "position" }, { field: "percentage" }],
      });

      await clickEdit(user);

      expect(mockSelectCell).not.toHaveBeenCalled();
      expect(mockEditCell).not.toHaveBeenCalled();
    });

    /*
     * The real toolbar disables Edit in these cases, but beginToolbarEdit
     * also guards with canEdit. The mocked toolbar ignores enableItems, so
     * these clicks reach the handler and test that guard.
     */
    it("does nothing when editing is disabled", async () => {
      const { user } = setup({ enableEditing: false });

      await clickEdit(user);

      expect(mockSelectCell).not.toHaveBeenCalled();
      expect(mockEditCell).not.toHaveBeenCalled();
    });

    it("does nothing when there are no rows", async () => {
      const { user } = setup({ rows: [], currentRows: [] });

      await clickEdit(user);

      expect(mockSelectCell).not.toHaveBeenCalled();
      expect(mockEditCell).not.toHaveBeenCalled();
    });

    it("does not mark the data as changed just by starting an edit", async () => {
      const { user, onGridDataChanged } = setup();

      await clickEdit(user);

      expect(onGridDataChanged).not.toHaveBeenCalled();
    });

    it("does not commit or save anything when starting an edit", async () => {
      const { user, onSave } = setup();

      await clickEdit(user);

      expect(mockSaveCell).not.toHaveBeenCalled();
      expect(onSave).not.toHaveBeenCalled();
    });
  });
});
