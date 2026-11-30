// test/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundGrid.saveValidation.test.tsx
// save validation tests for src/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundGrid.tsx

import { screen, within } from "@testing-library/react";
import type { prizeFundEntryRow } from "@/lib/types/types";
import {
  clickSave,
  clickSaveAndClose,
  closeErrorModal,
  defaultTotalPrizeFund,
  getLatestErrorModalProps,
  makeRows,
  mockBatchSave,
  mockSaveCell,
  setCurrentRows,
  setup,
  standardBeforeEach,
  validateErrorTitle,
  validateMessages,
} from "./prizeFundGrid.testSetup";
import { maxMoney } from "@/lib/validation/constants";

/*
 * Validation runs (after a setTimeout, which clickSave flushes) in this order:
 *   1. sum of amounts === total prize fund (both truncated to 2 decimals)
 *   2. at least one row
 *   3. each amount is between 1 and maxMoney
 *   4. amounts never increase from one position to the next
 *      (3 and 4 are checked row by row, so the first bad row decides)
 * The first failure shows the error modal and batchSave is not called.
 *
 * What happens after a successful batchSave is covered in
 * saveSuccessful.test and saveClose.test.
 */

/***************
 * Error texts *
 ***************/

// shared with the setup file so the text lives in one place
const MSG = {
  totalDiv: validateMessages.divTotalMismatch,
  totalGame: validateMessages.gameTotalMismatch,
  noRows: validateMessages.noRows,
  range: validateMessages.invalidAmount,
  sequence: validateMessages.invalidSequence,
};

/***********
 * Helpers *
 ***********/

/** Builds rows (position 1..n) with the given amounts. */
const rowsWithAmounts = (amounts: number[]): prizeFundEntryRow[] =>
  amounts.map((amount, index) => ({
    id: `dpf_${String(index + 1).padStart(32, "0")}`,
    parent_id: "div_00000000000000000000000000000001",
    position: index + 1,
    amount,
    percentage: 0,
  }));

const sumOf = (amounts: number[]): number =>
  amounts.reduce((sum, amount) => sum + amount, 0);

/**
 * Sets up the grid showing the given amounts. The total prize fund
 * defaults to their sum so only the check under test can fail.
 */
const setupWithAmounts = (
  amounts: number[],
  options: Parameters<typeof setup>[0] = {},
) => {
  const rows = rowsWithAmounts(amounts);

  return setup({
    rows,
    currentRows: rows,
    totalPrizeFund: sumOf(amounts),
    ...options,
  });
};

const expectValidationError = (message: string): void => {
  const alert = screen.getByRole("alert");

  expect(within(alert).getByText(validateErrorTitle)).toBeInTheDocument();
  expect(within(alert).getByText(message)).toBeInTheDocument();
  expect(getLatestErrorModalProps()?.show).toBe(true);
  expect(mockBatchSave).not.toHaveBeenCalled();
};

const expectSaveStarted = (): void => {
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(mockBatchSave).toHaveBeenCalledTimes(1);
};

describe("PrizeFundGrid save validation", () => {
  beforeEach(standardBeforeEach);

  /*********************
   * 1. Total matching *
   *********************/

  describe("total prize fund", () => {
    it("shows the Total Prize Fund message for division prize funds", async () => {
      const { user } = setup({ prizeFundType: "div", totalPrizeFund: 300 });

      await clickSave(user);

      expectValidationError(MSG.totalDiv);
    });

    it.each(["pot", "elm"] as const)(
      "shows the Game Prize Fund message for %s prize funds",
      async (prizeFundType) => {
        const { user } = setup({ prizeFundType, totalPrizeFund: 300 });

        await clickSave(user);

        expectValidationError(MSG.totalGame);
      },
    );

    it.each([
      ["over", 0.01],
      ["under", -0.01],
    ])("fails when the total is one cent %s", async (_label, delta) => {
      const { user } = setup({ totalPrizeFund: defaultTotalPrizeFund + delta });

      await clickSave(user);

      expectValidationError(MSG.totalDiv);
    });

    it.each([
      // 2 + 1.55 + 1.18 === 4.7299999999999995 in JavaScript
      ["below", [2, 1.55, 1.18], 4.73],
      // 1.1 + 1.1 + 1.1 === 3.3000000000000003 in JavaScript
      ["above", [1.1, 1.1, 1.1], 3.3],
    ])(
      "passes when floating-point error leaves the sum just %s the total",
      async (_label, amounts, totalPrizeFund) => {
        expect(sumOf(amounts)).not.toBe(totalPrizeFund); // really noisy

        const { user } = setupWithAmounts(amounts, { totalPrizeFund });

        await clickSave(user);

        expectSaveStarted();
      },
    );

    it("truncates the total prize fund prop before comparing", async () => {
      // 200.009 truncates to 200; rounding would give 200.01 and fail
      const { user } = setup({ totalPrizeFund: defaultTotalPrizeFund + 0.009 });

      await clickSave(user);

      expectSaveStarted();
    });

    it("uses changed batch records when summing the amounts", async () => {
      const rows = makeRows();
      const { user } = setup({
        currentRows: rows,
        changedRecords: [{ ...rows[2], amount: 30 }], // sum is now 190
      });

      await clickSave(user);

      expectValidationError(MSG.totalDiv);
    });

    it("is checked before the other rules", async () => {
      // ascending AND wrong total: the total message wins
      const { user } = setupWithAmounts([40, 60, 100], { totalPrizeFund: 300 });

      await clickSave(user);

      expectValidationError(MSG.totalDiv);
    });
  });

  /**************
   * 2. No rows *
   **************/

  describe("no rows", () => {
    it("shows the no-rows message when there are no rows and the total is 0", async () => {
      const { user } = setup({ rows: [], currentRows: [], totalPrizeFund: 0 });

      await clickSave(user);

      expectValidationError(MSG.noRows);
    });

    it("shows the total message instead when there are no rows but a total is set", async () => {
      // the sum of no rows (0) fails the total check first
      const { user } = setup({ rows: [], currentRows: [], totalPrizeFund: 200 });

      await clickSave(user);

      expectValidationError(MSG.totalDiv);
    });
  });

  /*******************
   * 3. Amount range *
   *******************/

  describe("amount range", () => {
    it.each([
      ["0", [100, 60, 0]],
      ["0.99", [100, 60, 0.99]],
      ["negative", [100, 60, -5]],
      ["above maxMoney", [maxMoney + 1]],
    ])("rejects an amount that is %s", async (_label, amounts) => {
      const { user } = setupWithAmounts(amounts);

      await clickSave(user);

      expectValidationError(MSG.range);
    });

    it.each([
      ["non-numeric", "abc"],
      ["empty", ""],
      ["null", null],
    ])("treats a %s amount as 0 and rejects it", async (_label, badAmount) => {
      const rows = rowsWithAmounts([100, 60]);
      const badRow = { ...rows[1], amount: badAmount } as unknown as prizeFundEntryRow;
      const { user } = setup({
        rows,
        currentRows: [rows[0], badRow],
        totalPrizeFund: 100, // the bad amount sums as 0 too
      });

      await clickSave(user);

      expectValidationError(MSG.range);
    });

    it("accepts numeric strings from the editor", async () => {
      const rows = rowsWithAmounts([100, 60]);
      const stringRows = rows.map(
        (row) => ({ ...row, amount: String(row.amount) }) as unknown as prizeFundEntryRow,
      );
      const { user } = setup({ rows, currentRows: stringRows, totalPrizeFund: 160 });

      await clickSave(user);

      expectSaveStarted();
    });

    it("checks every row, including the first", async () => {
      const { user } = setupWithAmounts([0, 60, 40]);

      await clickSave(user);

      expectValidationError(MSG.range);
    });

    it.each([
      ["exactly 1", [1]],
      ["exactly maxMoney", [maxMoney]],
    ])("accepts an amount of %s", async (_label, amounts) => {
      const { user } = setupWithAmounts(amounts);

      await clickSave(user);

      expectSaveStarted();
    });
  });

  /*************************
   * 4. Descending amounts *
   *************************/

  describe("descending amounts", () => {
    it("rejects a lower position receiving more than the one above it", async () => {
      const { user } = setupWithAmounts([100, 101]);

      await clickSave(user);

      expectValidationError(MSG.sequence);
    });

    it("catches an increase further down the list", async () => {
      const { user } = setupWithAmounts([100, 60, 70]);

      await clickSave(user);

      expectValidationError(MSG.sequence);
    });

    it("accepts amounts in descending order", async () => {
      const { user } = setupWithAmounts([100, 60, 40]);

      await clickSave(user);

      expectSaveStarted();
    });

    it("accepts equal amounts for consecutive positions", async () => {
      const { user } = setupWithAmounts([100, 60, 60]);

      await clickSave(user);

      expectSaveStarted();
    });

    it("accepts a single row", async () => {
      const { user } = setupWithAmounts([200]);

      await clickSave(user);

      expectSaveStarted();
    });

    it("compares cents, not just dollars", async () => {
      const { user } = setupWithAmounts([100.49, 100.5]);

      await clickSave(user);

      expectValidationError(MSG.sequence);
    });
  });

  /******************************
   * Which error is shown first *
   ******************************/

  describe("row-by-row order", () => {
    it("reports an earlier order problem before a later range problem", async () => {
      // row 2 goes up (order), row 3 is 0 (range): row 2 is reached first
      const { user } = setupWithAmounts([100, 120, 0]);

      await clickSave(user);

      expectValidationError(MSG.sequence);
    });

    it("reports an earlier range problem before a later order problem", async () => {
      // row 2 is 0.5 (range), row 3 goes up (order): row 2 is reached first
      const { user } = setupWithAmounts([100, 0.5, 60]);

      await clickSave(user);

      expectValidationError(MSG.range);
    });
  });

  /*************************
   * Changed batch records *
   *************************/

  describe("changed batch records", () => {
    it("validates the edited amounts instead of the original rows", async () => {
      const rows = makeRows(); // 100, 60, 40
      const { user } = setup({
        currentRows: rows,
        changedRecords: [
          { ...rows[1], amount: 40 },
          { ...rows[2], amount: 60 },
        ], // 100, 40, 60 - same total, wrong order
      });

      await clickSave(user);

      expectValidationError(MSG.sequence);
    });

    it("passes when the edits fix an invalid order", async () => {
      const rows = rowsWithAmounts([100, 120]);
      const { user } = setup({
        rows,
        currentRows: rows,
        changedRecords: [{ ...rows[1], amount: 80 }], // 100, 80
        totalPrizeFund: 180,
      });

      await clickSave(user);

      expectSaveStarted();
    });
  });

  /************************
   * Error modal behavior *
   ************************/

  describe("after a validation error", () => {
    it("Save and Close shows the same errors and does not navigate", async () => {
      const { user, onNavigateAfterSave } = setup({ totalPrizeFund: 300 });

      await clickSaveAndClose(user);

      expectValidationError(MSG.totalDiv);
      expect(onNavigateAfterSave).not.toHaveBeenCalled();
    });

    it("still commits the open cell before validating", async () => {
      const { user } = setup({ totalPrizeFund: 300 });

      await clickSave(user);

      expect(mockSaveCell).toHaveBeenCalledTimes(1);
    });

    it("closes the error modal when the user dismisses it", async () => {
      const { user } = setup({ totalPrizeFund: 300 });

      await clickSave(user);
      await closeErrorModal(user);

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(getLatestErrorModalProps()?.show).toBe(false);
    });

    it("lets the user save after fixing the problem", async () => {
      const { user } = setupWithAmounts([100, 60, 70], {
        totalPrizeFund: 230,
      });

      await clickSave(user);
      expectValidationError(MSG.sequence);
      await closeErrorModal(user);

      setCurrentRows(rowsWithAmounts([100, 70, 60]));
      await clickSave(user);

      expectSaveStarted();
    });

    it("ignores a batchsave event that follows a failed validation", async () => {
      const { user, triggerActionComplete, onSave, setRows, onSaveComplete } =
        setup({ totalPrizeFund: 300 });

      await clickSave(user);
      await triggerActionComplete("batchsave");

      expect(onSave).not.toHaveBeenCalled();
      expect(onSaveComplete).not.toHaveBeenCalled();
      expect(setRows).not.toHaveBeenCalled();
    });
  });
});
