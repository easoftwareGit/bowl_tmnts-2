// test/app/(private)/dataEntry/prizeFunds/prizeFundGrid/sfCreatePfColumns.test.tsx
// tests for src/app/(private)/dataEntry/prizeFunds/prizeFundGrid/sfCreatePfColumns.tsx

import {
  createPfColumns,
  pfEntryAmountColName,
  pfEntryIdColName,
  pfEntryPercentColName,
  pfEntryPositionColName,
} from "@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/sfCreatePfColumns";
import { isTouchDevice } from "@/lib/mobileDevices/mobileDevices";
import { createMoneyEdit } from "@/lib/syncfusionTools";
import type { syncfusionColumnDef } from "@/lib/types/types";
import { maxMoney } from "@/lib/validation/constants";

jest.mock("@/lib/mobileDevices/mobileDevices", () => ({
  isTouchDevice: jest.fn(),
}));

jest.mock("@/lib/syncfusionTools", () => ({
  createMoneyEdit: jest.fn(),
}));

const mockIsTouchDevice = jest.mocked(isTouchDevice);
const mockCreateMoneyEdit = jest.mocked(createMoneyEdit);

type moneyRangeRule = [(args: { value: unknown }) => boolean, string];

const getColumn = (
  columns: syncfusionColumnDef[],
  field: string,
): syncfusionColumnDef => {
  const col = columns.find((c) => c.field === field);
  if (!col) {
    throw new Error(`column "${field}" not found`);
  }
  return col;
};

const getMoneyRange = (): moneyRangeRule => {
  const amountCol = getColumn(createPfColumns(), pfEntryAmountColName);
  return amountCol.validationRules?.moneyRange as moneyRangeRule;
};

describe("sfCreatePfColumns", () => {
  const mockMoneyEdit = {
    create: jest.fn(),
    write: jest.fn(),
    read: jest.fn(),
    destroy: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    mockIsTouchDevice.mockReturnValue(false);
    mockCreateMoneyEdit.mockReturnValue(mockMoneyEdit);
  });

  /********************
   * column constants *
   ********************/

  describe("column name constants", () => {
    it("match the prizeFundEntryRow field names", () => {
      expect(pfEntryIdColName).toBe("id");
      expect(pfEntryPositionColName).toBe("position");
      expect(pfEntryAmountColName).toBe("amount");
      expect(pfEntryPercentColName).toBe("percentage");
    });
  });

  /********************
   * createPfColumns  *
   ********************/

  describe("createPfColumns", () => {
    it("returns the columns in id, position, amount, percentage order", () => {
      const result = createPfColumns();

      expect(result.map((col) => col.field)).toEqual([
        pfEntryIdColName,
        pfEntryPositionColName,
        pfEntryAmountColName,
        pfEntryPercentColName,
      ]);
    });

    it("creates the hidden id column as the only primary key", () => {
      const result = createPfColumns();

      expect(getColumn(result, pfEntryIdColName)).toEqual({
        field: pfEntryIdColName,
        headerText: "ID",
        isPrimaryKey: true,
        visible: false,
      });
      expect(result.filter((col) => col.isPrimaryKey)).toHaveLength(1);
    });

    it("creates the read-only position column", () => {
      const result = createPfColumns();

      expect(getColumn(result, pfEntryPositionColName)).toEqual({
        field: pfEntryPositionColName,
        headerText: "Pos",
        width: "100",
        textAlign: "Center",
        allowEditing: false,
      });
    });

    it("creates the editable amount column", () => {
      const result = createPfColumns();

      expect(getColumn(result, pfEntryAmountColName)).toEqual({
        field: pfEntryAmountColName,
        headerText: "Amount",
        width: "110",
        textAlign: "Right",
        format: "C2",
        allowEditing: true,
        edit: mockMoneyEdit,
        validationRules: {
          moneyRange: [
            expect.any(Function),
            `Amount must be between 1 and ${maxMoney}`,
          ],
        },
      });
    });

    it("creates the read-only percent column with a percent format", () => {
      const result = createPfColumns();

      // "p2" multiplies by 100 for display, so percentage is stored as a
      // fraction (0.5 shows as 50.00%) - see populatePfRows
      expect(getColumn(result, pfEntryPercentColName)).toEqual({
        field: pfEntryPercentColName,
        headerText: "Percent",
        width: "80",
        textAlign: "Right",
        allowEditing: false,
        format: "p2",
        type: "number",
      });
    });

    it("only allows editing the amount column", () => {
      const result = createPfColumns();

      const editable = result
        .filter((col) => col.allowEditing === true)
        .map((col) => col.field);

      expect(editable).toEqual([pfEntryAmountColName]);
    });

    // touch and non-touch widths are the same for now; kept so this test
    // fails (and gets updated) when touch-specific widths are added
    it("uses the same widths on touch devices", () => {
      mockIsTouchDevice.mockReturnValue(true);

      const result = createPfColumns();

      expect(getColumn(result, pfEntryPositionColName).width).toBe("100");
      expect(getColumn(result, pfEntryAmountColName).width).toBe("110");
      expect(getColumn(result, pfEntryPercentColName).width).toBe("80");
    });

    it("returns a new array on each call", () => {
      const first = createPfColumns();
      const second = createPfColumns();

      expect(second).not.toBe(first);
      expect(second[0]).not.toBe(first[0]);
    });
  });

  /****************
   * money editor *
   ****************/

  describe("amount money editor", () => {
    it("creates the money editor with the correct settings", () => {
      const onHandleMoneyCellChange = jest.fn();

      createPfColumns(onHandleMoneyCellChange);

      expect(mockCreateMoneyEdit).toHaveBeenCalledTimes(1);
      expect(mockCreateMoneyEdit).toHaveBeenCalledWith({
        onCommit: onHandleMoneyCellChange,
        feeLabel: "Amount",
        min: 1,
        max: maxMoney,
      });
    });

    it("passes undefined onCommit when no callback is supplied", () => {
      createPfColumns();

      expect(mockCreateMoneyEdit).toHaveBeenCalledWith({
        onCommit: undefined,
        feeLabel: "Amount",
        min: 1,
        max: maxMoney,
      });
    });

    it("does not call the callback while building the columns", () => {
      const onHandleMoneyCellChange = jest.fn();

      createPfColumns(onHandleMoneyCellChange);

      expect(onHandleMoneyCellChange).not.toHaveBeenCalled();
    });
  });

  /***************************
   * amount validation rules *
   ***************************/

  describe("amount validation rule", () => {
    it("uses a message naming the range", () => {
      const [, message] = getMoneyRange();

      expect(message).toBe(`Amount must be between 1 and ${maxMoney}`);
    });

    it.each([1, 1.01, 25.5, maxMoney])("accepts %p", (value) => {
      const [isValid] = getMoneyRange();

      expect(isValid({ value })).toBe(true);
    });

    it.each([0, 0.99, -1, maxMoney + 1, "abc"])("rejects %p", (value) => {
      const [isValid] = getMoneyRange();

      expect(isValid({ value })).toBe(false);
    });

    it.each(["25", "25.5"])("accepts the numeric string %p", (value) => {
      const [isValid] = getMoneyRange();

      expect(isValid({ value })).toBe(true);
    });
  });
});
