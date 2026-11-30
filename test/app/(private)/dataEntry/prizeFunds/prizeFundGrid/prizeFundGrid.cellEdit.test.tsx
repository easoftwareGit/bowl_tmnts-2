// test/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundGrid.cellEdit.test.tsx
// cellEdit tests for src/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundGrid.tsx

import { act } from "@testing-library/react";
import type { prizeFundEntryRow } from "@/lib/types/types";
import {
  defaultTotalPrizeFund,
  getLatestGridProps,
  makeRows,
  mockSetCellValue,
  setup,
  standardBeforeEach,
} from "./prizeFundGrid.testSetup";

/*
 * cellSaved fires after Syncfusion commits one edited cell. The component:
 *   1. writes the new value into rowData (Syncfusion's row object)
 *   2. recalculates that row's percentage = amount / truncated total
 *   3. pushes the percentage into the grid with setCellValue
 *   4. tells the parent the data changed
 *
 * rowData is mutated in place, so each test edits its own copy of a row.
 */

/** setup() plus a fresh copy of the first row (amount 100) to edit. */
const setupWithRow = (options?: Parameters<typeof setup>[0]) => {
  const result = setup(options);
  const row: prizeFundEntryRow = { ...result.rows[0] };

  return { ...result, row };
};

describe("PrizeFundGrid cell editing", () => {
  beforeEach(standardBeforeEach);

  /**************
   * Row update *
   **************/

  describe("row update", () => {
    it("writes the edited amount into the row", () => {
      const { row, triggerCellSaved } = setupWithRow();

      triggerCellSaved(row, "amount", 125);

      expect(row.amount).toBe(125);
    });

    it("writes the value into whichever column was edited", () => {
      const { row, triggerCellSaved } = setupWithRow();

      triggerCellSaved(row, "position", 9);

      expect(row.position).toBe(9);
      expect(row.amount).toBe(100);
    });

    it("does not change the rows prop when the grid's own row is edited", () => {
      const rows = makeRows();
      const { triggerCellSaved } = setup({ rows });

      // the object Syncfusion would pass: an item from the grid's dataSource
      const gridRow = getLatestGridProps()?.dataSource?.[0] as prizeFundEntryRow;

      triggerCellSaved(gridRow, "amount", 125);

      expect(gridRow.amount).toBe(125);
      expect(rows[0].amount).toBe(100);
    });
  });

  /**************************
   * Percentage calculation *
   **************************/

  describe("percentage", () => {
    it("recalculates the row percentage from the new amount", () => {
      const { row, triggerCellSaved } = setupWithRow(); // total 200

      triggerCellSaved(row, "amount", 125);

      expect(mockSetCellValue).toHaveBeenCalledTimes(1);
      expect(mockSetCellValue).toHaveBeenCalledWith(row.id, "percentage", 0.625);
    });

    it("recalculates from the row's existing amount when another column is edited", () => {
      const { row, triggerCellSaved } = setupWithRow();

      triggerCellSaved(row, "position", 9);

      expect(mockSetCellValue).toHaveBeenCalledWith(row.id, "percentage", 0.5);
    });

    it.each([
      ["a whole-number string", "125", 0.625],
      ["a decimal string", "125.5", 0.6275],
      ["a decimal number", 125.5, 0.6275],
    ])("accepts %s from the editor", (_label, value, expected) => {
      const { row, triggerCellSaved } = setupWithRow();

      triggerCellSaved(row, "amount", value);

      expect(mockSetCellValue).toHaveBeenCalledWith(
        row.id,
        "percentage",
        expected,
      );
    });

    it.each([
      ["zero", 0],
      ["empty", ""],
      ["null", null],
      ["non-numeric", "abc"],
    ])("sets the percentage to 0 when the amount is %s", (_label, value) => {
      const { row, triggerCellSaved } = setupWithRow();

      triggerCellSaved(row, "amount", value);

      expect(mockSetCellValue).toHaveBeenCalledWith(row.id, "percentage", 0);
    });

    it("allows a percentage above 1 when the amount exceeds the total", () => {
      // not capped, same as populatePfRows; Save validation catches it
      const { row, triggerCellSaved } = setupWithRow(); // total 200

      triggerCellSaved(row, "amount", 300);

      expect(mockSetCellValue).toHaveBeenCalledWith(row.id, "percentage", 1.5);
    });

    it.each([
      ["0", 0],
      ["NaN", NaN],
    ])(
      "sets the percentage to 0 instead of dividing when the total is %s",
      (_label, totalPrizeFund) => {
        // truncateToTwoDecimals turns NaN into 0, so both hit the 0 guard
        const { row, triggerCellSaved } = setupWithRow({ totalPrizeFund });

        triggerCellSaved(row, "amount", 125);

        expect(mockSetCellValue).toHaveBeenCalledWith(row.id, "percentage", 0);
      },
    );

    it("divides by the total truncated to two decimals", () => {
      const { row, triggerCellSaved } = setupWithRow({
        totalPrizeFund: defaultTotalPrizeFund + 0.009, // truncates to 200
      });

      triggerCellSaved(row, "amount", 125);

      expect(mockSetCellValue).toHaveBeenCalledWith(row.id, "percentage", 0.625);
    });

    it("uses the latest total after the total prize fund changes", () => {
      const { row, triggerCellSaved, rerenderWithTotalPrizeFund } =
        setupWithRow();

      rerenderWithTotalPrizeFund(250);
      triggerCellSaved(row, "amount", 125);

      expect(mockSetCellValue).toHaveBeenCalledWith(row.id, "percentage", 0.5);
    });

    it("does not set a percentage when the row has no id", () => {
      const { row, triggerCellSaved, onGridDataChanged } = setupWithRow();

      triggerCellSaved({ ...row, id: "" }, "amount", 125);

      expect(mockSetCellValue).not.toHaveBeenCalled();
      // the edit still counts as a change
      expect(onGridDataChanged).toHaveBeenCalledTimes(1);
    });
  });

  /***********************
   * Parent notification *
   ***********************/

  describe("parent notification", () => {
    it("notifies the parent once per saved cell", () => {
      const { row, triggerCellSaved, onGridDataChanged } = setupWithRow();

      triggerCellSaved(row, "amount", 125);
      triggerCellSaved(row, "amount", 110);

      expect(onGridDataChanged).toHaveBeenCalledTimes(2);
    });

    it("notifies the parent after the percentage is updated", () => {
      const { row, triggerCellSaved, onGridDataChanged } = setupWithRow();

      triggerCellSaved(row, "amount", 125);

      expect(mockSetCellValue.mock.invocationCallOrder[0]).toBeLessThan(
        onGridDataChanged.mock.invocationCallOrder[0],
      );
    });

    it("calls the latest onGridDataChanged after the parent passes a new one", () => {
      const { row, triggerCellSaved, onGridDataChanged, rerender } =
        setupWithRow();
      const newOnGridDataChanged = jest.fn();

      rerender({ onGridDataChanged: newOnGridDataChanged });
      triggerCellSaved(row, "amount", 125);

      expect(newOnGridDataChanged).toHaveBeenCalledTimes(1);
      expect(onGridDataChanged).not.toHaveBeenCalled();
    });

    it("does not push rows to the parent; edits stay in the grid until Save", () => {
      const { row, triggerCellSaved, setRows, onSave } = setupWithRow();

      triggerCellSaved(row, "amount", 125);

      expect(setRows).not.toHaveBeenCalled();
      expect(onSave).not.toHaveBeenCalled();
    });

    it("ignores a cellSaved event with no row data", () => {
      const { onGridDataChanged } = setupWithRow();

      act(() => {
        getLatestGridProps()?.cellSaved?.({ columnName: "amount", value: 125 });
      });

      expect(mockSetCellValue).not.toHaveBeenCalled();
      expect(onGridDataChanged).not.toHaveBeenCalled();
    });
  });
});
