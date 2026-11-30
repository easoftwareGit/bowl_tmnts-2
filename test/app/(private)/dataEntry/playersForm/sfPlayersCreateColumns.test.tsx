// test/app/(private)/dataEntry/playersForm/sfCreatePlayerColumns.test.tsx
// tests for src/app/(private)/dataEntry/playersForm/sfCreatePlayerColumns.ts

import {
  brktsColNameEnd,
  feeColNameEnd,
  hdcpColNameEnd,
  intHdcpColNameEnd,
  refundsColNameEnd,
  timeStampColNameEnd,
  validPosChars,
  feeColWidthNoTouch,
  feeColWidthTouch,
  entryFeeColName,
  divEntryHdcpColName,
  divEntryIntHdcpColName,
  entryNumBrktsColName,
  entryNumRefundsColName,
  timeStampColName,
  getBrktIdFromColName,
  getElimFee,
  getOnlyIntegerOrNull,
  getPotFee,
  isBrktsColumnName,
  isDivEntryFeeColumnName,
  isPotFeeColumnName,
  isElimFeeColumnName,
  isValidFee,
  valueGetterForMoney,
  valueParserForMoney,
  createStackedPlayerColumns,
  createOptionalMoneyEdit,
  createPositionEdit,
} from "@/app/(private)/dataEntry/playersForm/sfCreatePlayerColumns";
import { isTouchDevice } from "@/lib/mobileDevices/mobileDevices";
import { createOptionalIntegerEdit } from "@/lib/syncfusionTools";
import { maxAverage, maxBrackets, maxMoney } from "@/lib/validation/constants";

jest.mock("@/lib/mobileDevices/mobileDevices", () => ({
  isTouchDevice: jest.fn(),
}));

jest.mock("@/lib/getName", () => ({
  getBrktOrElimName: jest.fn((obj) => obj.name ?? obj.id),
  getPotShortName: jest.fn((obj) => obj.pot_name ?? obj.id),
}));

// keep the real integer editor, but record how it was created so the
// onCommit callbacks for average and bracket columns can be tested
jest.mock("@/lib/syncfusionTools", () => {
  const actual = jest.requireActual("@/lib/syncfusionTools");
  return {
    ...actual,
    createOptionalIntegerEdit: jest.fn(actual.createOptionalIntegerEdit),
  };
});

const mockAppendTo = jest.fn();
const mockDestroy = jest.fn();
const mockSetProperties = jest.fn();
const mockDataBind = jest.fn();

jest.mock("@syncfusion/ej2-inputs", () => {
  return {
    NumericTextBox: jest.fn().mockImplementation(function (
      this: Record<string, unknown>,
      options: Record<string, unknown>,
    ) {
      this.options = options;
      this.element = document.createElement("input");
      this.hiddenInput = document.createElement("input");
      this.appendTo = mockAppendTo;
      this.destroy = mockDestroy;
      this.setProperties = mockSetProperties;
      this.dataBind = mockDataBind;
    }),
  };
});

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

type ColDef = ReturnType<typeof createStackedPlayerColumns>[number]["columns"][number];
type RuleArgs = { value: unknown; element?: HTMLElement };
type Rule = (args: RuleArgs) => boolean;

const NumericTextBoxMock = () =>
  jest.requireMock("@syncfusion/ej2-inputs").NumericTextBox as jest.Mock;

// the NumericTextBox created by the most recent editor.write()
const lastNumeric = () => {
  const instances = NumericTextBoxMock().mock.instances;
  return instances[instances.length - 1] as {
    element: HTMLInputElement;
    hiddenInput: HTMLInputElement;
  };
};

const writeMoneyEditor = (
  columnData: "Div" | "Pot" | "Elim",
  value: unknown,
  onCommit?: () => void,
  allowZero?: boolean,
) => {
  const editor = createOptionalMoneyEdit({ feeLabel: "Label", columnData, onCommit, allowZero });
  const input = editor.create();
  editor.write({ rowData: { col_fee: value }, column: { field: "col_fee" } });
  return { editor, input, numeric: lastNumeric() };
};

const keydown = (el: HTMLElement, key: string) =>
  el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));

const allColumns = (groups: ReturnType<typeof createStackedPlayerColumns>) =>
  groups.flatMap((g) => g.columns);

const findCol = (
  groups: ReturnType<typeof createStackedPlayerColumns>,
  field: string,
): ColDef => {
  const col = allColumns(groups).find((c) => c.field === field);
  if (!col) throw new Error(`no column ${field}`);
  return col;
};

const rules = (col: ColDef) =>
  col.validationRules as unknown as Record<string, [Rule, string]>;

const ruleFn = (col: ColDef, name: string): Rule => rules(col)[name][0];
const ruleMsg = (col: ColDef, name: string): string => rules(col)[name][1];

// builds an edit row like Syncfusion does: one input per editable field.
// returns the input being validated.
const editRow = (
  divFeeValue: string | null,
  validateNow = true,
  divFeeField = "div1_fee",
): HTMLInputElement => {
  const tr = document.createElement("tr");
  if (divFeeValue !== null) {
    const divInput = document.createElement("input");
    divInput.name = divFeeField;
    divInput.value = divFeeValue;
    tr.appendChild(divInput);
  }
  const input = document.createElement("input");
  input.dataset.validateNow = validateNow ? "true" : "false";
  tr.appendChild(input);
  return input;
};

// an input that is not inside a table row
const looseInput = (validateNow = true): HTMLInputElement => {
  const input = document.createElement("input");
  input.dataset.validateNow = validateNow ? "true" : "false";
  return input;
};

// ---------------------------------------------------------------------------
// test data
// ---------------------------------------------------------------------------

const divs = [
  { id: "div1", div_name: "Scratch" },
  { id: "div2", div_name: "HDCP" },
] as never;

const pots = [
  { id: "pot1", pot_name: "Scratch Pot", div_id: "div1", fee: "20" },
] as never;

const brkts = [
  { id: "brk1", name: "Brackets", div_id: "div1", fee: "5" },
] as never;

const elims = [
  { id: "elm1", name: "Elim", div_id: "div1", fee: "5" },
] as never;

const minLane = 1;
const maxLane = 40;

const build = (callbacks: {
  onLaneOrPosChange?: () => void;
  onFeeChange?: () => void;
  onNumBrktChange?: (col: string) => void;
  onAverageChange?: () => void;
  zeroDivFeeAllowed?: boolean;
} = {}) =>
  createStackedPlayerColumns(
    divs,
    pots,
    brkts,
    elims,
    maxLane,
    minLane,
    callbacks.onLaneOrPosChange,
    callbacks.onFeeChange,
    callbacks.onNumBrktChange,
    callbacks.onAverageChange,
    callbacks.zeroDivFeeAllowed,
  );

// runs a column's money editor: create(), then write() with the cell value
const writeColumnEditor = (col: ColDef, value: unknown) => {
  const editor = col.edit as unknown as ReturnType<typeof createOptionalMoneyEdit>;
  editor.create();
  editor.write({ rowData: { [String(col.field)]: value }, column: { field: String(col.field) } });
  return { editor, numeric: lastNumeric() };
};

// ---------------------------------------------------------------------------
// tests
// ---------------------------------------------------------------------------

describe("sfCreatePlayerColumns", () => {

  beforeEach(() => {
    jest.clearAllMocks();
    (isTouchDevice as jest.Mock).mockReturnValue(false);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  // describe("constants", () => {

  //   it("exports correct suffix constants", () => {
  //     expect(brktsColNameEnd).toBe("_brkts");
  //     expect(feeColNameEnd).toBe("_fee");
  //     expect(hdcpColNameEnd).toBe("_hdcp");
  //     expect(intHdcpColNameEnd).toBe("_intHdcp");
  //     expect(refundsColNameEnd).toBe("_refunds");
  //     expect(timeStampColNameEnd).toBe("_timeStamp");
  //   });

  //   it.each<[string, boolean]>([
  //     ["A", true],
  //     ["z", true],
  //     ["9", true],
  //     ["0", false],
  //     ["@", false],
  //     ["", false],
  //   ])("validPosChars.test(%p) is %p", (value, expected) => {
  //     expect(validPosChars.test(value)).toBe(expected);
  //   });
  // });

  // describe("column name helpers", () => {

  //   it("creates column names from an id", () => {
  //     expect(entryFeeColName("div1")).toBe("div1_fee");
  //     expect(divEntryHdcpColName("div1")).toBe("div1_hdcp");
  //     expect(divEntryIntHdcpColName("div1")).toBe("div1_intHdcp");
  //     expect(entryNumBrktsColName("brk1")).toBe("brk1_brkts");
  //     expect(entryNumRefundsColName("brk1")).toBe("brk1_refunds");
  //     expect(timeStampColName("brk1")).toBe("brk1_timeStamp");
  //   });
  // });

  // describe("getBrktIdFromColName", () => {

  //   it("returns the bracket id", () => {
  //     expect(getBrktIdFromColName("brk123_brkts")).toBe("brk123");
  //   });

  //   it.each<[string, unknown]>([
  //     ["a non-bracket column", "div1_fee"],
  //     ["a bracket fee column", "brk1_fee"],
  //     ["text", "bad"],
  //     ["blank", ""],
  //     ["null", null],
  //   ])("returns an empty string for %s", (_label, value) => {
  //     expect(getBrktIdFromColName(value as string)).toBe("");
  //   });
  // });

  // describe("getElimFee", () => {

  //   const testElims = [{ id: "elm1", fee: "25" }] as never;

  //   it("returns the eliminator fee as a number", () => {
  //     expect(getElimFee(testElims, "elm1")).toBe(25);
  //   });

  //   it.each<[string, unknown, string]>([
  //     ["id not found", testElims, "missing"],
  //     ["empty array", [], "elm1"],
  //     ["null array", null, "elm1"],
  //     ["blank id", testElims, ""],
  //   ])("returns 0 when %s", (_label, list, id) => {
  //     expect(getElimFee(list as never, id)).toBe(0);
  //   });
  // });

  // describe("getPotFee", () => {

  //   const testPots = [{ id: "pot1", fee: "10" }] as never;

  //   it("returns the pot fee as a number", () => {
  //     expect(getPotFee(testPots, "pot1")).toBe(10);
  //   });

  //   it.each<[string, unknown, string]>([
  //     ["id not found", testPots, "missing"],
  //     ["empty array", [], "pot1"],
  //     ["null array", null, "pot1"],
  //     ["blank id", testPots, ""],
  //   ])("returns 0 when %s", (_label, list, id) => {
  //     expect(getPotFee(list as never, id)).toBe(0);
  //   });
  // });

  // describe("getOnlyIntegerOrNull", () => {

  //   it.each<[number, number]>([
  //     [12.9, 12],
  //     [-3.7, -3],
  //     [0, 0],
  //     [7, 7],
  //   ])("returns %p as %p", (value, expected) => {
  //     expect(getOnlyIntegerOrNull(value)).toBe(expected);
  //   });

  //   it.each<[string, unknown]>([
  //     ["NaN", NaN],
  //     ["null", null],
  //     ["undefined", undefined],
  //     ["a string", "5"],
  //   ])("returns null for %s", (_label, value) => {
  //     expect(getOnlyIntegerOrNull(value as number)).toBeNull();
  //   });
  // });

  // describe("column type checks", () => {

  //   it.each<[string, boolean, boolean, boolean, boolean]>([
  //     ["brk1_brkts", true, false, false, false],
  //     ["div1_fee", false, true, false, false],
  //     ["pot1_fee", false, false, true, false],
  //     ["elm1_fee", false, false, false, true],
  //     ["brk1_fee", false, false, false, false],
  //     ["div1_hdcp", false, false, false, false],
  //     ["abc", false, false, false, false],
  //     ["", false, false, false, false],
  //   ])("%p: brkts %p, div %p, pot %p, elim %p", (colName, brkt, div, pot, elim) => {
  //     expect(isBrktsColumnName(colName)).toBe(brkt);
  //     expect(isDivEntryFeeColumnName(colName)).toBe(div);
  //     expect(isPotFeeColumnName(colName)).toBe(pot);
  //     expect(isElimFeeColumnName(colName)).toBe(elim);
  //   });

  //   it("returns false for null", () => {
  //     const value = null as unknown as string;
  //     expect(isBrktsColumnName(value)).toBe(false);
  //     expect(isDivEntryFeeColumnName(value)).toBe(false);
  //     expect(isPotFeeColumnName(value)).toBe(false);
  //     expect(isElimFeeColumnName(value)).toBe(false);
  //   });
  // });

  // describe("isValidFee", () => {

  //   it.each<[string, unknown, boolean]>([
  //     ["matching fee", 10, true],
  //     ["matching fee as text", "10", true],
  //     ["zero", 0, true],
  //     ["null", null, true],
  //     ["undefined", undefined, true],
  //     ["wrong fee", 5, false],
  //     ["text", "abc", false],
  //     ["an object", {}, false],
  //   ])("returns the right result for %s", (_label, value, expected) => {
  //     expect(isValidFee(value as number, 10)).toBe(expected);
  //   });
  // });

  // describe("valueGetterForMoney", () => {

  //   it.each<[unknown, number]>([
  //     ["10.129", 10.13],
  //     [10.125, 10.13],
  //     [5, 5],
  //     ["abc", 0],
  //     [null, 0],
  //     [undefined, 0],
  //     ["", 0],
  //   ])("converts %p to %p", (value, expected) => {
  //     expect(valueGetterForMoney(value as never)).toBe(expected);
  //   });
  // });

  // describe("valueParserForMoney", () => {

  //   it.each<[unknown, number]>([
  //     ["$10.25", 10.25],
  //     [" 7.5 ", 7.5],
  //     [15, 15],
  //     ["abc", 0],
  //     [null, 0],
  //     [undefined, 0],
  //   ])("converts %p to %p", (value, expected) => {
  //     expect(valueParserForMoney(value as never)).toBe(expected);
  //   });
  // });

  describe("createStackedPlayerColumns", () => {

    describe("groups and columns", () => {

      it("creates the six stacked column groups in order", () => {
        expect(build().map((g) => g.headerText)).toEqual([
          "Players", "Divisions", "Pots", "Brackets", "Eliminators", "Total",
        ]);
      });

      it("creates the player columns in order, ending with the hidden id column", () => {
        expect(build()[0].columns.map((c) => c.field)).toEqual([
          "first_name", "last_name", "average", "lane", "position", "lanePos", "id",
        ]);
      });

      it("adds a hidden id column as the grid's primary key", () => {
        expect(findCol(build(), "id")).toEqual({
          field: "id",
          headerText: "ID",
          isPrimaryKey: true,
          visible: false,
        });
      });      

      it("creates a fee and HDCP column for each division, in division order", () => {
        expect(build()[1].columns.map((c) => c.field)).toEqual([
          "div1_fee", "div1_hdcp", "div2_fee", "div2_hdcp",
        ]);
      });

      it("creates a count and fee column for each bracket", () => {
        expect(build()[3].columns.map((c) => c.field)).toEqual([
          "brk1_brkts", "brk1_fee",
        ]);
      });

      it("creates pot, eliminator and total columns", () => {
        const groups = build();
        expect(groups[2].columns.map((c) => c.field)).toEqual(["pot1_fee"]);
        expect(groups[4].columns.map((c) => c.field)).toEqual(["elm1_fee"]);
        expect(groups[5].columns.map((c) => c.field)).toEqual(["feeTotal"]);
      });

      it("uses names for the headers", () => {
        const groups = build();
        expect(findCol(groups, "div1_fee").headerText).toBe("Scratch");
        expect(findCol(groups, "pot1_fee").headerText).toBe("Scratch Pot");
        expect(findCol(groups, "brk1_brkts").headerText).toBe("Brackets");
        expect(findCol(groups, "elm1_fee").headerText).toBe("Elim");
      });

      it("makes calculated columns read only", () => {
        const groups = build();
        ["lanePos", "div1_hdcp", "brk1_fee", "feeTotal"].forEach((field) => {
          expect(findCol(groups, field).allowEditing).toBe(false);
        });
      });

      it("formats money columns as currency", () => {
        const groups = build();
        ["div1_fee", "pot1_fee", "brk1_fee", "elm1_fee", "feeTotal"].forEach((field) => {
          expect(findCol(groups, field).format).toBe("C2");
        });
      });

      it("creates empty groups when there are no divisions, pots, brackets or eliminators", () => {
        const groups = createStackedPlayerColumns(
          [] as never, [] as never, [] as never, [] as never, maxLane, minLane,
        );

        expect(groups).toHaveLength(6);
        expect(groups[0].columns).toHaveLength(7);
        [1, 2, 3, 4].forEach((i) => expect(groups[i].columns).toHaveLength(0));
        expect(groups[5].columns).toHaveLength(1);
      });

      it.each([true, false])("sets fee column widths when touch device is %p", (isTouch) => {
        (isTouchDevice as jest.Mock).mockReturnValue(isTouch);

        const groups = build();

        expect(isTouchDevice).toHaveBeenCalled();
        expect(findCol(groups, "div1_fee").width).toBe(
          String(isTouch ? feeColWidthTouch : feeColWidthNoTouch),
        );
      });
    });

    // describe("callbacks", () => {

    //   it("passes onAverageChange to the average editor", () => {
    //     const onAverageChange = jest.fn();
    //     build({ onAverageChange });

    //     const call = (createOptionalIntegerEdit as jest.Mock).mock.calls.find(
    //       ([opts]) => opts.placeholder === "Average",
    //     );
    //     call![0].onCommit();

    //     expect(onAverageChange).toHaveBeenCalledTimes(1);
    //   });

    //   it("calls onNumBrktChange with the bracket column name", () => {
    //     const onNumBrktChange = jest.fn();
    //     build({ onNumBrktChange });

    //     const call = (createOptionalIntegerEdit as jest.Mock).mock.calls.find(
    //       ([opts]) => opts.placeholder === "Brackets",
    //     );
    //     call![0].onCommit();

    //     expect(onNumBrktChange).toHaveBeenCalledWith("brk1_brkts");
    //   });

    //   it.each<[string, boolean | undefined, number | undefined]>([
    //     ["allowed", true, 0],
    //     ["not allowed", false, undefined],
    //     ["not passed (default)", undefined, undefined],
    //   ])(
    //     "gives the division editors $0 when $0 is %s",
    //     (_label, zeroDivFeeAllowed, expected) => {
    //       const groups = build({ zeroDivFeeAllowed });

    //       ["div1_fee", "div2_fee"].forEach((field) => {
    //         NumericTextBoxMock().mockClear();
    //         writeColumnEditor(findCol(groups, field), 0);
    //         expect(NumericTextBoxMock()).toHaveBeenCalledWith(
    //           expect.objectContaining({ value: expected }),
    //         );
    //       });
    //     },
    //   );

    //   it("never gives the pot and eliminator editors $0, even when $0 is allowed", () => {
    //     const groups = build({ zeroDivFeeAllowed: true });

    //     ["pot1_fee", "elm1_fee"].forEach((field) => {
    //       NumericTextBoxMock().mockClear();
    //       writeColumnEditor(findCol(groups, field), 0);
    //       expect(NumericTextBoxMock()).toHaveBeenCalledWith(
    //         expect.objectContaining({ value: undefined }),
    //       );
    //     });
    //   });

    //   it("creates bracket editors with 0 to maxBrackets", () => {
    //     build();

    //     const call = (createOptionalIntegerEdit as jest.Mock).mock.calls.find(
    //       ([opts]) => opts.placeholder === "Brackets",
    //     );

    //     expect(call![0]).toMatchObject({ min: 0, max: maxBrackets });
    //   });
    // });

    // describe("player validation rules", () => {

    //   it.each<[unknown, boolean]>([
    //     [null, true],
    //     ["", true],
    //     [0, true],
    //     [200, true],
    //     [maxAverage, true],
    //     [maxAverage + 1, false],
    //     [-1, false],
    //     [200.5, false],
    //   ])("average %p is valid: %p", (value, expected) => {
    //     const col = findCol(build(), "average");
    //     expect(ruleFn(col, "averageRange")({ value })).toBe(expected);
    //   });

    //   it.each<[unknown, boolean]>([
    //     [null, true],
    //     ["", true],
    //     [minLane, true],
    //     [maxLane, true],
    //     [minLane - 1, false],
    //     [maxLane + 1, false],
    //     [2.5, false],
    //   ])("lane %p is valid: %p", (value, expected) => {
    //     const col = findCol(build(), "lane");
    //     expect(ruleFn(col, "laneRange")({ value })).toBe(expected);
    //   });

    //   it("shows the lane range in the lane message", () => {
    //     const col = findCol(build(), "lane");
    //     expect(ruleMsg(col, "laneRange")).toBe(
    //       `Lane must be an integer from ${minLane} to ${maxLane}`,
    //     );
    //   });

    //   it.each<[unknown, boolean]>([
    //     [null, true],
    //     ["", true],
    //     ["A", true],
    //     ["b", true],
    //     ["9", true],
    //     ["0", false],
    //     ["AB", false],
    //     ["@", false],
    //   ])("position %p is valid: %p", (value, expected) => {
    //     const col = findCol(build(), "position");
    //     expect(ruleFn(col, "positionRule")({ value })).toBe(expected);
    //   });
    // });

    // describe("division fee validation", () => {

    //   it.each<[unknown, boolean]>([
    //     [null, true],
    //     ["", true],
    //     [0, true],
    //     [85, true],
    //     [maxMoney, true],
    //     [maxMoney + 1, false],
    //     [-1, false],
    //     ["abc", false],
    //   ])("division fee %p is valid: %p", (value, expected) => {
    //     const col = findCol(build(), "div1_fee");
    //     expect(ruleFn(col, "moneyRange")({ value })).toBe(expected);
    //   });
    // });

    // // pots, brackets and eliminators share the same division-entry rule
    // describe.each<[string, string, string, number]>([
    //   ["pot", "pot1_fee", "potDivisionEntryRule", 20],
    //   ["bracket", "brk1_brkts", "brktDivisionEntryRule", 2],
    //   ["eliminator", "elm1_fee", "elimDivisionEntryRule", 5],
    // ])("%s division entry rule", (_label, field, ruleName, enteredValue) => {

    //   const check = (value: unknown, element: HTMLElement, zeroDivFeeAllowed?: boolean) =>
    //     ruleFn(findCol(build({ zeroDivFeeAllowed }), field), ruleName)({ value, element });

    //   it("passes while the user is still typing", () => {
    //     expect(check(enteredValue, editRow("", false))).toBe(true);
    //   });

    //   it.each<[string, unknown]>([
    //     ["blank", ""],
    //     ["null", null],
    //     ["0", 0],
    //   ])("passes when the value is %s (no entry)", (_l, value) => {
    //     expect(check(value, editRow(""))).toBe(true);
    //   });

    //   it("passes when the player is entered in the division", () => {
    //     expect(check(enteredValue, editRow("85.00"))).toBe(true);
    //   });

    //   it("fails when the player is not entered in the division", () => {
    //     expect(check(enteredValue, editRow(""))).toBe(false);
    //   });

    //   it("fails when the division input cannot be found", () => {
    //     expect(check(enteredValue, looseInput())).toBe(false);
    //     expect(check(enteredValue, editRow(null))).toBe(false);
    //   });

    //   // league night: a $0 division entry is an entry
    //   it.each(["0", "0.00", "$0.00"])(
    //     "passes when the division was entered for %p and $0 is allowed",
    //     (divFee) => {
    //       expect(check(enteredValue, editRow(divFee), true)).toBe(true);
    //     },
    //   );

    //   // otherwise a $0 division fee is the same as blank
    //   it.each<[string, boolean | undefined]>([
    //     ["not allowed", false],
    //     ["not passed (default)", undefined],
    //   ])("fails when the division is $0 and $0 is %s", (_l, zeroDivFeeAllowed) => {
    //     expect(check(enteredValue, editRow("0.00"), zeroDivFeeAllowed)).toBe(false);
    //   });

    //   it.each([true, false])(
    //     "passes for a paid division whether or not $0 is allowed (%p)",
    //     (zeroDivFeeAllowed) => {
    //       expect(check(enteredValue, editRow("85.00"), zeroDivFeeAllowed)).toBe(true);
    //     },
    //   );

    //   it("fails when the division fee is negative, even when $0 is allowed", () => {
    //     expect(check(enteredValue, editRow("-5"), true)).toBe(false);
    //   });

    //   it("passes when the division fee is shown with a thousands separator", () => {
    //     expect(check(enteredValue, editRow("1,085.00"))).toBe(true);
    //     expect(check(enteredValue, editRow("$1,085.00"))).toBe(true);
    //   });

    //   it("names the item in the message", () => {
    //     const col = findCol(build(), field);
    //     expect(ruleMsg(col, ruleName)).toMatch(
    //       /requires the player to be entered in its division\.$/,
    //     );
    //   });
    // });

    // describe.each<[string, string, string, number, string]>([
    //   ["pot", "pot1_fee", "potExactFeeRule", 20, "Scratch Pot must be blank or 20.00"],
    //   ["eliminator", "elm1_fee", "elimExactFeeRule", 5, "Elim must be blank or 5.00"],
    // ])("%s exact fee rule", (_label, field, ruleName, fee, message) => {

    //   const check = (value: unknown, validateNow = true) =>
    //     ruleFn(findCol(build(), field), ruleName)({ value, element: looseInput(validateNow) });

    //   it.each<[unknown, boolean]>([
    //     [null, true],
    //     ["", true],
    //     [0, true],
    //     [fee, true],
    //     [String(fee), true],
    //     [fee + 1, false],
    //     ["abc", false],
    //   ])("value %p is valid: %p", (value, expected) => {
    //     expect(check(value)).toBe(expected);
    //   });

    //   it("passes a wrong fee while the user is still typing", () => {
    //     expect(check(fee + 1, false)).toBe(true);
    //   });

    //   it("shows the required fee in the message", () => {
    //     expect(ruleMsg(findCol(build(), field), ruleName)).toBe(message);
    //   });
    // });

    // describe("bracket range rule", () => {

    //   const check = (value: unknown, validateNow = true) =>
    //     ruleFn(findCol(build(), "brk1_brkts"), "brktRangeRule")({
    //       value,
    //       element: looseInput(validateNow),
    //     });

    //   it.each<[unknown, boolean]>([
    //     [null, true],
    //     ["", true],
    //     [0, true],
    //     [maxBrackets, true],
    //     [maxBrackets + 1, false],
    //     [-1, false],
    //     [2.5, false],
    //   ])("bracket count %p is valid: %p", (value, expected) => {
    //     expect(check(value)).toBe(expected);
    //   });

    //   it("passes an out-of-range count while the user is still typing", () => {
    //     expect(check(maxBrackets + 1, false)).toBe(true);
    //   });
    // });
  });

  // describe("createOptionalMoneyEdit", () => {

  //   it("creates a text input", () => {
  //     const editor = createOptionalMoneyEdit({ feeLabel: "Singles", columnData: "Div" });
  //     const input = editor.create();

  //     expect(input).toBeInstanceOf(HTMLInputElement);
  //     expect(input.type).toBe("text");
  //   });

  //   it("creates the NumericTextBox with money options", () => {
  //     const { input } = writeMoneyEditor("Div", 25);

  //     expect(mockAppendTo).toHaveBeenCalledWith(input);
  //     expect(NumericTextBoxMock()).toHaveBeenCalledWith(
  //       expect.objectContaining({
  //         value: 25,
  //         decimals: 2,
  //         format: "n2",
  //         min: 0,
  //         max: maxMoney,
  //         strictMode: false,
  //         showSpinButton: false,
  //         validateDecimalOnType: true,
  //         placeholder: "Label",
  //       }),
  //     );
  //   });

  //   it.each(["Pot", "Elim"] as const)("uses strictMode for %s columns", (columnData) => {
  //     writeMoneyEditor(columnData, 5);
  //     expect(NumericTextBoxMock()).toHaveBeenCalledWith(
  //       expect.objectContaining({ strictMode: true }),
  //     );
  //   });

  //   it("does nothing in write() when create() was not called", () => {
  //     const editor = createOptionalMoneyEdit({ feeLabel: "Singles", columnData: "Div" });
  //     editor.write({ rowData: { col_fee: 25 }, column: { field: "col_fee" } });
  //     expect(NumericTextBoxMock()).not.toHaveBeenCalled();
  //   });

  //   describe("initial value", () => {

  //     it.each<[string, unknown]>([
  //       ["null", null],
  //       ["blank", ""],
  //     ])("starts empty when the cell is %s", (_label, value) => {
  //       writeMoneyEditor("Div", value);
  //       expect(NumericTextBoxMock()).toHaveBeenCalledWith(
  //         expect.objectContaining({ value: undefined }),
  //       );
  //     });

  //     // league night: a $0 division entry must still show as 0
  //     it.each<[string, unknown]>([
  //       ["the number 0", 0],
  //       ["the text 0", "0"],
  //     ])("keeps a $0 division entry as 0 when $0 is allowed (%s)", (_label, value) => {
  //       writeMoneyEditor("Div", value, undefined, true);
  //       expect(NumericTextBoxMock()).toHaveBeenCalledWith(
  //         expect.objectContaining({ value: 0 }),
  //       );
  //     });

  //     it.each<[string, boolean | undefined]>([
  //       ["not allowed", false],
  //       ["not passed (default)", undefined],
  //     ])("starts empty for a $0 division when $0 is %s", (_label, allowZero) => {
  //       writeMoneyEditor("Div", 0, undefined, allowZero);
  //       expect(NumericTextBoxMock()).toHaveBeenCalledWith(
  //         expect.objectContaining({ value: undefined }),
  //       );
  //     });

  //     // pots and eliminators: 0 is never an entry, even if allowZero is passed
  //     it.each<["Pot" | "Elim", boolean]>([
  //       ["Pot", false],
  //       ["Pot", true],
  //       ["Elim", false],
  //       ["Elim", true],
  //     ])("starts empty for a 0 %s fee (allowZero %p)", (columnData, allowZero) => {
  //       writeMoneyEditor(columnData, 0, undefined, allowZero);
  //       expect(NumericTextBoxMock()).toHaveBeenCalledWith(
  //         expect.objectContaining({ value: undefined }),
  //       );
  //     });

  //     it("starts empty for a text value", () => {
  //       writeMoneyEditor("Div", "abc", undefined, true);
  //       expect(NumericTextBoxMock()).toHaveBeenCalledWith(
  //         expect.objectContaining({ value: undefined }),
  //       );
  //     });

  //     it("converts a text value to a number", () => {
  //       writeMoneyEditor("Div", "85");
  //       expect(NumericTextBoxMock()).toHaveBeenCalledWith(
  //         expect.objectContaining({ value: 85 }),
  //       );
  //     });
  //   });

  //   describe("read()", () => {

  //     it.each<[string, number]>([
  //       ["$12.345", 12.35],
  //       ["1,000.00", 1000],
  //       [" 20 ", 20],
  //       ["85", 85],
  //     ])("reads %p as %p", (typed, expected) => {
  //       const { editor, numeric } = writeMoneyEditor("Div", "");
  //       numeric.element.value = typed;

  //       expect(editor.read()).toBe(expected);
  //       expect(mockSetProperties).toHaveBeenCalledWith({ value: expected }, true);
  //       expect(mockDataBind).toHaveBeenCalled();
  //     });

  //     it.each<[string, string]>([
  //       ["blank", ""],
  //       ["spaces", "   "],
  //       ["text", "abc"],
  //     ])("returns null and clears the box when the input is %s", (_label, typed) => {
  //       const { editor, numeric } = writeMoneyEditor("Div", 25);
  //       numeric.element.value = typed;

  //       expect(editor.read()).toBeNull();
  //       expect(mockSetProperties).toHaveBeenCalledWith({ value: null }, true);
  //       expect(numeric.element.value).toBe("");
  //       expect(numeric.hiddenInput.value).toBe("");
  //     });

  //     // league night: typing 0 in a division means "entered, paid nothing"
  //     it.each(["0", "0.00", "$0.00"])(
  //       "keeps %p as 0 for a division when $0 is allowed",
  //       (typed) => {
  //         const { editor, numeric } = writeMoneyEditor("Div", 25, undefined, true);
  //         numeric.element.value = typed;

  //         expect(editor.read()).toBe(0);
  //         expect(mockSetProperties).toHaveBeenCalledWith({ value: 0 }, true);
  //       },
  //     );

  //     it.each<[string, boolean | undefined]>([
  //       ["not allowed", false],
  //       ["not passed (default)", undefined],
  //     ])("clears a $0 division when $0 is %s", (_label, allowZero) => {
  //       const { editor, numeric } = writeMoneyEditor("Div", 25, undefined, allowZero);
  //       numeric.element.value = "0";

  //       expect(editor.read()).toBeNull();
  //       expect(mockSetProperties).toHaveBeenCalledWith({ value: null }, true);
  //     });

  //     it.each<["Pot" | "Elim", boolean]>([
  //       ["Pot", false],
  //       ["Pot", true],
  //       ["Elim", false],
  //       ["Elim", true],
  //     ])("treats 0 as no entry for %s (allowZero %p)", (columnData, allowZero) => {
  //       const { editor, numeric } = writeMoneyEditor(columnData, 5, undefined, allowZero);
  //       numeric.element.value = "0";

  //       expect(editor.read()).toBeNull();
  //     });

  //     it("normalizes $0 on Enter for a division when $0 is allowed", () => {
  //       const onCommit = jest.fn();
  //       const { numeric } = writeMoneyEditor("Div", "", onCommit, true);
  //       numeric.element.value = "0";

  //       keydown(numeric.element, "Enter");

  //       expect(mockSetProperties).toHaveBeenCalledWith({ value: 0 }, true);
  //       expect(onCommit).toHaveBeenCalledTimes(1);
  //     });

  //     it("sets validateNow on both inputs", () => {
  //       const { editor, numeric } = writeMoneyEditor("Div", 25);
  //       numeric.element.value = "25";

  //       editor.read();

  //       expect(numeric.element.dataset.validateNow).toBe("true");
  //       expect(numeric.hiddenInput.dataset.validateNow).toBe("true");
  //     });

  //     it("returns null when write() was never called", () => {
  //       const editor = createOptionalMoneyEdit({ feeLabel: "Singles", columnData: "Div" });
  //       editor.create();
  //       expect(editor.read()).toBeNull();
  //     });
  //   });

  //   describe("keyboard and blur", () => {

  //     it("starts with validateNow false", () => {
  //       const { numeric } = writeMoneyEditor("Div", "");
  //       expect(numeric.element.dataset.validateNow).toBe("false");
  //       expect(numeric.hiddenInput.dataset.validateNow).toBe("false");
  //     });

  //     it.each(["Enter", "Tab"])("sets validateNow, normalizes and calls onCommit on %s", (key) => {
  //       const onCommit = jest.fn();
  //       const { numeric } = writeMoneyEditor("Div", "", onCommit);
  //       numeric.element.value = "$10";

  //       keydown(numeric.element, key);

  //       expect(numeric.element.dataset.validateNow).toBe("true");
  //       expect(numeric.hiddenInput.dataset.validateNow).toBe("true");
  //       expect(mockSetProperties).toHaveBeenCalledWith({ value: 10 }, true);
  //       expect(onCommit).toHaveBeenCalledTimes(1);
  //     });

  //     it.each(["1", "Backspace", "Delete"])("sets validateNow false on %s", (key) => {
  //       const { numeric } = writeMoneyEditor("Div", "");
  //       numeric.element.dataset.validateNow = "true";

  //       keydown(numeric.element, key);

  //       expect(numeric.element.dataset.validateNow).toBe("false");
  //     });

  //     it("does not change validateNow or commit on arrow keys", () => {
  //       const onCommit = jest.fn();
  //       const { numeric } = writeMoneyEditor("Div", "", onCommit);
  //       numeric.element.dataset.validateNow = "true";

  //       keydown(numeric.element, "ArrowLeft");

  //       expect(numeric.element.dataset.validateNow).toBe("true");
  //       expect(onCommit).not.toHaveBeenCalled();
  //     });

  //     it("works without an onCommit callback", () => {
  //       const { numeric } = writeMoneyEditor("Div", "");
  //       numeric.element.value = "10";
  //       expect(() => keydown(numeric.element, "Enter")).not.toThrow();
  //     });

  //     it("sets validateNow on blur and commits after formatting finishes", () => {
  //       jest.useFakeTimers();
  //       const onCommit = jest.fn();
  //       const { numeric } = writeMoneyEditor("Div", "", onCommit);
  //       numeric.element.value = "10";

  //       numeric.element.dispatchEvent(new FocusEvent("blur"));

  //       expect(numeric.element.dataset.validateNow).toBe("true");
  //       expect(onCommit).not.toHaveBeenCalled();

  //       jest.runOnlyPendingTimers();

  //       expect(onCommit).toHaveBeenCalledTimes(1);
  //       expect(mockSetProperties).toHaveBeenCalledWith({ value: 10 }, true);
  //     });
  //   });

  //   describe("destroy()", () => {

  //     it("destroys the NumericTextBox", () => {
  //       const { editor } = writeMoneyEditor("Div", 25);
  //       editor.destroy();
  //       expect(mockDestroy).toHaveBeenCalled();
  //     });

  //     it("removes the keydown and blur listeners", () => {
  //       jest.useFakeTimers();
  //       const onCommit = jest.fn();
  //       const { editor, numeric } = writeMoneyEditor("Div", 25, onCommit);
  //       const element = numeric.element;

  //       editor.destroy();
  //       keydown(element, "Enter");
  //       element.dispatchEvent(new FocusEvent("blur"));
  //       jest.runOnlyPendingTimers();

  //       expect(onCommit).not.toHaveBeenCalled();
  //     });

  //     it("returns null from read() after destroy", () => {
  //       const { editor } = writeMoneyEditor("Div", 25);
  //       editor.destroy();
  //       expect(editor.read()).toBeNull();
  //     });

  //     it("does not throw when destroyed before write()", () => {
  //       const editor = createOptionalMoneyEdit({ feeLabel: "Singles", columnData: "Div" });
  //       editor.create();
  //       expect(() => editor.destroy()).not.toThrow();
  //     });
  //   });
  // });

  // describe("createPositionEdit", () => {

  //   const writePosition = (value: unknown, onChange?: () => void) => {
  //     const editor = createPositionEdit(onChange);
  //     const input = editor.create();
  //     editor.write({ rowData: { position: value }, column: { field: "position" } });
  //     return { editor, input };
  //   };

  //   it("creates the position input", () => {
  //     const input = createPositionEdit().create();

  //     expect(input).toBeInstanceOf(HTMLInputElement);
  //     expect(input.type).toBe("text");
  //     expect(input.name).toBe("position");
  //     expect(input.maxLength).toBe(1);
  //     expect(input.autocomplete).toBe("off");
  //     expect(input.spellcheck).toBe(false);
  //     expect(input).toHaveStyle({ textTransform: "uppercase" });
  //   });

  //   it.each<[unknown, string]>([
  //     ["b@", "B"],
  //     ["a", "A"],
  //     ["7", "7"],
  //     ["0", ""],
  //     ["@", ""],
  //     ["XY", "X"],
  //     [null, ""],
  //     [undefined, ""],
  //   ])("write() turns %p into %p", (value, expected) => {
  //     const { input } = writePosition(value);
  //     expect(input.value).toBe(expected);
  //   });

  //   it.each<[string, string]>([
  //     ["@c2", "C"],
  //     ["d", "D"],
  //     ["0", ""],
  //     ["!!", ""],
  //   ])("input event turns %p into %p", (typed, expected) => {
  //     const { input } = writePosition("");
  //     input.value = typed;
  //     input.dispatchEvent(new Event("input"));
  //     expect(input.value).toBe(expected);
  //   });

  //   it("read() returns the current value", () => {
  //     const { editor, input } = writePosition("");
  //     input.value = "D";
  //     expect(editor.read()).toBe("D");
  //   });

  //   it("read() returns blank before create()", () => {
  //     expect(createPositionEdit().read()).toBe("");
  //   });

  //   it("does not call onChange while typing", () => {
  //     const onChange = jest.fn();
  //     const { input } = writePosition("", onChange);

  //     input.value = "a";
  //     input.dispatchEvent(new Event("input"));
  //     keydown(input, "A");

  //     expect(onChange).not.toHaveBeenCalled();
  //   });

  //   it("calls onChange on blur", () => {
  //     const onChange = jest.fn();
  //     const { input } = writePosition("", onChange);
  //     input.dispatchEvent(new FocusEvent("blur"));
  //     expect(onChange).toHaveBeenCalledTimes(1);
  //   });

  //   it.each(["Enter", "Tab"])("calls onChange on %s", (key) => {
  //     const onChange = jest.fn();
  //     const { input } = writePosition("", onChange);
  //     keydown(input, key);
  //     expect(onChange).toHaveBeenCalledTimes(1);
  //   });

  //   it("works without an onChange callback", () => {
  //     const { input } = writePosition("");
  //     expect(() => keydown(input, "Enter")).not.toThrow();
  //     expect(() => input.dispatchEvent(new FocusEvent("blur"))).not.toThrow();
  //   });

  //   it("removes event listeners on destroy", () => {
  //     const onChange = jest.fn();
  //     const { editor, input } = writePosition("", onChange);

  //     editor.destroy();
  //     input.dispatchEvent(new FocusEvent("blur"));
  //     keydown(input, "Enter");
  //     input.value = "@";
  //     input.dispatchEvent(new Event("input"));

  //     expect(onChange).not.toHaveBeenCalled();
  //     // input handler removed, so the invalid character is not cleaned
  //     expect(input.value).toBe("@");
  //   });

  //   it("read() returns blank after destroy", () => {
  //     const { editor } = writePosition("A");
  //     editor.destroy();
  //     expect(editor.read()).toBe("");
  //   });
  // });
});

// // test/app/(private)/dataEntry/playersForm/sfCreatePlayerColumns.test.tsx
// // tests for src/app/(private)/dataEntry/playersForm/sfCreatePlayerColumns.ts

// import {
//   brktsColNameEnd,
//   feeColNameEnd,
//   hdcpColNameEnd,
//   intHdcpColNameEnd,
//   refundsColNameEnd,
//   timeStampColNameEnd,
//   validPosChars,
//   feeColWidthNoTouch,
//   feeColWidthTouch,
//   entryFeeColName,
//   divEntryHdcpColName,
//   divEntryIntHdcpColName,
//   entryNumBrktsColName,
//   entryNumRefundsColName,
//   timeStampColName,
//   getBrktIdFromColName,
//   getElimFee,
//   getOnlyIntegerOrNull,
//   getPotFee,
//   isBrktsColumnName,
//   isDivEntryFeeColumnName,
//   isPotFeeColumnName,
//   isElimFeeColumnName,
//   isValidFee,
//   valueGetterForMoney,
//   valueParserForMoney,
//   createStackedPlayerColumns,
//   createOptionalMoneyEdit,
//   createPositionEdit,
// } from "@/app/(private)/dataEntry/playersForm/sfCreatePlayerColumns";
// import { isTouchDevice } from "@/lib/mobileDevices/mobileDevices";
// import { createOptionalIntegerEdit } from "@/lib/syncfusionTools";
// import { maxAverage, maxBrackets, maxMoney } from "@/lib/validation/constants";

// jest.mock("@/lib/mobileDevices/mobileDevices", () => ({
//   isTouchDevice: jest.fn(),
// }));

// jest.mock("@/lib/getName", () => ({
//   getBrktOrElimName: jest.fn((obj) => obj.name ?? obj.id),
//   getPotShortName: jest.fn((obj) => obj.pot_name ?? obj.id),
// }));

// // keep the real integer editor, but record how it was created so the
// // onCommit callbacks for average and bracket columns can be tested
// jest.mock("@/lib/syncfusionTools", () => {
//   const actual = jest.requireActual("@/lib/syncfusionTools");
//   return {
//     ...actual,
//     createOptionalIntegerEdit: jest.fn(actual.createOptionalIntegerEdit),
//   };
// });

// const mockAppendTo = jest.fn();
// const mockDestroy = jest.fn();
// const mockSetProperties = jest.fn();
// const mockDataBind = jest.fn();

// jest.mock("@syncfusion/ej2-inputs", () => {
//   return {
//     NumericTextBox: jest.fn().mockImplementation(function (
//       this: Record<string, unknown>,
//       options: Record<string, unknown>,
//     ) {
//       this.options = options;
//       this.element = document.createElement("input");
//       this.hiddenInput = document.createElement("input");
//       this.appendTo = mockAppendTo;
//       this.destroy = mockDestroy;
//       this.setProperties = mockSetProperties;
//       this.dataBind = mockDataBind;
//     }),
//   };
// });

// // ---------------------------------------------------------------------------
// // helpers
// // ---------------------------------------------------------------------------

// type ColDef = ReturnType<typeof createStackedPlayerColumns>[number]["columns"][number];
// type RuleArgs = { value: unknown; element?: HTMLElement };
// type Rule = (args: RuleArgs) => boolean;

// const NumericTextBoxMock = () =>
//   jest.requireMock("@syncfusion/ej2-inputs").NumericTextBox as jest.Mock;

// // the NumericTextBox created by the most recent editor.write()
// const lastNumeric = () => {
//   const instances = NumericTextBoxMock().mock.instances;
//   return instances[instances.length - 1] as {
//     element: HTMLInputElement;
//     hiddenInput: HTMLInputElement;
//   };
// };

// const writeMoneyEditor = (
//   columnData: "Div" | "Pot" | "Elim",
//   value: unknown,
//   onCommit?: () => void,
// ) => {
//   const editor = createOptionalMoneyEdit({ feeLabel: "Label", columnData, onCommit });
//   const input = editor.create();
//   editor.write({ rowData: { col_fee: value }, column: { field: "col_fee" } });
//   return { editor, input, numeric: lastNumeric() };
// };

// const keydown = (el: HTMLElement, key: string) =>
//   el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));

// const allColumns = (groups: ReturnType<typeof createStackedPlayerColumns>) =>
//   groups.flatMap((g) => g.columns);

// const findCol = (
//   groups: ReturnType<typeof createStackedPlayerColumns>,
//   field: string,
// ): ColDef => {
//   const col = allColumns(groups).find((c) => c.field === field);
//   if (!col) throw new Error(`no column ${field}`);
//   return col;
// };

// const rules = (col: ColDef) =>
//   col.validationRules as unknown as Record<string, [Rule, string]>;

// const ruleFn = (col: ColDef, name: string): Rule => rules(col)[name][0];
// const ruleMsg = (col: ColDef, name: string): string => rules(col)[name][1];

// // builds an edit row like Syncfusion does: one input per editable field.
// // returns the input being validated.
// const editRow = (
//   divFeeValue: string | null,
//   validateNow = true,
//   divFeeField = "div1_fee",
// ): HTMLInputElement => {
//   const tr = document.createElement("tr");
//   if (divFeeValue !== null) {
//     const divInput = document.createElement("input");
//     divInput.name = divFeeField;
//     divInput.value = divFeeValue;
//     tr.appendChild(divInput);
//   }
//   const input = document.createElement("input");
//   input.dataset.validateNow = validateNow ? "true" : "false";
//   tr.appendChild(input);
//   return input;
// };

// // an input that is not inside a table row
// const looseInput = (validateNow = true): HTMLInputElement => {
//   const input = document.createElement("input");
//   input.dataset.validateNow = validateNow ? "true" : "false";
//   return input;
// };

// // ---------------------------------------------------------------------------
// // test data
// // ---------------------------------------------------------------------------

// const divs = [
//   { id: "div1", div_name: "Scratch" },
//   { id: "div2", div_name: "HDCP" },
// ] as never;

// const pots = [
//   { id: "pot1", pot_name: "Scratch Pot", div_id: "div1", fee: "20" },
// ] as never;

// const brkts = [
//   { id: "brk1", name: "Brackets", div_id: "div1", fee: "5" },
// ] as never;

// const elims = [
//   { id: "elm1", name: "Elim", div_id: "div1", fee: "5" },
// ] as never;

// const minLane = 1;
// const maxLane = 40;

// const build = (callbacks: {
//   onLaneOrPosChange?: () => void;
//   onFeeChange?: () => void;
//   onNumBrktChange?: (col: string) => void;
//   onAverageChange?: () => void;
// } = {}) =>
//   createStackedPlayerColumns(
//     divs,
//     pots,
//     brkts,
//     elims,
//     maxLane,
//     minLane,
//     callbacks.onLaneOrPosChange,
//     callbacks.onFeeChange,
//     callbacks.onNumBrktChange,
//     callbacks.onAverageChange,
//   );

// // ---------------------------------------------------------------------------
// // tests
// // ---------------------------------------------------------------------------

// describe("sfCreatePlayerColumns", () => {

//   beforeEach(() => {
//     jest.clearAllMocks();
//     (isTouchDevice as jest.Mock).mockReturnValue(false);
//   });

//   afterEach(() => {
//     jest.useRealTimers();
//   });

//   describe("constants", () => {

//     it("exports correct suffix constants", () => {
//       expect(brktsColNameEnd).toBe("_brkts");
//       expect(feeColNameEnd).toBe("_fee");
//       expect(hdcpColNameEnd).toBe("_hdcp");
//       expect(intHdcpColNameEnd).toBe("_intHdcp");
//       expect(refundsColNameEnd).toBe("_refunds");
//       expect(timeStampColNameEnd).toBe("_timeStamp");
//     });

//     it.each<[string, boolean]>([
//       ["A", true],
//       ["z", true],
//       ["9", true],
//       ["0", false],
//       ["@", false],
//       ["", false],
//     ])("validPosChars.test(%p) is %p", (value, expected) => {
//       expect(validPosChars.test(value)).toBe(expected);
//     });
//   });

//   describe("column name helpers", () => {

//     it("creates column names from an id", () => {
//       expect(entryFeeColName("div1")).toBe("div1_fee");
//       expect(divEntryHdcpColName("div1")).toBe("div1_hdcp");
//       expect(divEntryIntHdcpColName("div1")).toBe("div1_intHdcp");
//       expect(entryNumBrktsColName("brk1")).toBe("brk1_brkts");
//       expect(entryNumRefundsColName("brk1")).toBe("brk1_refunds");
//       expect(timeStampColName("brk1")).toBe("brk1_timeStamp");
//     });
//   });

//   describe("getBrktIdFromColName", () => {

//     it("returns the bracket id", () => {
//       expect(getBrktIdFromColName("brk123_brkts")).toBe("brk123");
//     });

//     it.each<[string, unknown]>([
//       ["a non-bracket column", "div1_fee"],
//       ["a bracket fee column", "brk1_fee"],
//       ["text", "bad"],
//       ["blank", ""],
//       ["null", null],
//     ])("returns an empty string for %s", (_label, value) => {
//       expect(getBrktIdFromColName(value as string)).toBe("");
//     });
//   });

//   describe("getElimFee", () => {

//     const testElims = [{ id: "elm1", fee: "25" }] as never;

//     it("returns the eliminator fee as a number", () => {
//       expect(getElimFee(testElims, "elm1")).toBe(25);
//     });

//     it.each<[string, unknown, string]>([
//       ["id not found", testElims, "missing"],
//       ["empty array", [], "elm1"],
//       ["null array", null, "elm1"],
//       ["blank id", testElims, ""],
//     ])("returns 0 when %s", (_label, list, id) => {
//       expect(getElimFee(list as never, id)).toBe(0);
//     });
//   });

//   describe("getPotFee", () => {

//     const testPots = [{ id: "pot1", fee: "10" }] as never;

//     it("returns the pot fee as a number", () => {
//       expect(getPotFee(testPots, "pot1")).toBe(10);
//     });

//     it.each<[string, unknown, string]>([
//       ["id not found", testPots, "missing"],
//       ["empty array", [], "pot1"],
//       ["null array", null, "pot1"],
//       ["blank id", testPots, ""],
//     ])("returns 0 when %s", (_label, list, id) => {
//       expect(getPotFee(list as never, id)).toBe(0);
//     });
//   });

//   describe("getOnlyIntegerOrNull", () => {

//     it.each<[number, number]>([
//       [12.9, 12],
//       [-3.7, -3],
//       [0, 0],
//       [7, 7],
//     ])("returns %p as %p", (value, expected) => {
//       expect(getOnlyIntegerOrNull(value)).toBe(expected);
//     });

//     it.each<[string, unknown]>([
//       ["NaN", NaN],
//       ["null", null],
//       ["undefined", undefined],
//       ["a string", "5"],
//     ])("returns null for %s", (_label, value) => {
//       expect(getOnlyIntegerOrNull(value as number)).toBeNull();
//     });
//   });

//   describe("column type checks", () => {

//     it.each<[string, boolean, boolean, boolean, boolean]>([
//       ["brk1_brkts", true, false, false, false],
//       ["div1_fee", false, true, false, false],
//       ["pot1_fee", false, false, true, false],
//       ["elm1_fee", false, false, false, true],
//       ["brk1_fee", false, false, false, false],
//       ["div1_hdcp", false, false, false, false],
//       ["abc", false, false, false, false],
//       ["", false, false, false, false],
//     ])("%p: brkts %p, div %p, pot %p, elim %p", (colName, brkt, div, pot, elim) => {
//       expect(isBrktsColumnName(colName)).toBe(brkt);
//       expect(isDivEntryFeeColumnName(colName)).toBe(div);
//       expect(isPotFeeColumnName(colName)).toBe(pot);
//       expect(isElimFeeColumnName(colName)).toBe(elim);
//     });

//     it("returns false for null", () => {
//       const value = null as unknown as string;
//       expect(isBrktsColumnName(value)).toBe(false);
//       expect(isDivEntryFeeColumnName(value)).toBe(false);
//       expect(isPotFeeColumnName(value)).toBe(false);
//       expect(isElimFeeColumnName(value)).toBe(false);
//     });
//   });

//   describe("isValidFee", () => {

//     it.each<[string, unknown, boolean]>([
//       ["matching fee", 10, true],
//       ["matching fee as text", "10", true],
//       ["zero", 0, true],
//       ["null", null, true],
//       ["undefined", undefined, true],
//       ["wrong fee", 5, false],
//       ["text", "abc", false],
//       ["an object", {}, false],
//     ])("returns the right result for %s", (_label, value, expected) => {
//       expect(isValidFee(value as number, 10)).toBe(expected);
//     });
//   });

//   describe("valueGetterForMoney", () => {

//     it.each<[unknown, number]>([
//       ["10.129", 10.13],
//       [10.125, 10.13],
//       [5, 5],
//       ["abc", 0],
//       [null, 0],
//       [undefined, 0],
//       ["", 0],
//     ])("converts %p to %p", (value, expected) => {
//       expect(valueGetterForMoney(value as never)).toBe(expected);
//     });
//   });

//   describe("valueParserForMoney", () => {

//     it.each<[unknown, number]>([
//       ["$10.25", 10.25],
//       [" 7.5 ", 7.5],
//       [15, 15],
//       ["abc", 0],
//       [null, 0],
//       [undefined, 0],
//     ])("converts %p to %p", (value, expected) => {
//       expect(valueParserForMoney(value as never)).toBe(expected);
//     });
//   });

//   describe("createStackedPlayerColumns", () => {

//     describe("groups and columns", () => {

//       it("creates the six stacked column groups in order", () => {
//         expect(build().map((g) => g.headerText)).toEqual([
//           "Players", "Divisions", "Pots", "Brackets", "Eliminators", "Total",
//         ]);
//       });

//       it("creates the player columns in order", () => {
//         expect(build()[0].columns.map((c) => c.field)).toEqual([
//           "first_name", "last_name", "average", "lane", "position", "lanePos",
//         ]);
//       });

//       it("creates a fee and HDCP column for each division, in division order", () => {
//         expect(build()[1].columns.map((c) => c.field)).toEqual([
//           "div1_fee", "div1_hdcp", "div2_fee", "div2_hdcp",
//         ]);
//       });

//       it("creates a count and fee column for each bracket", () => {
//         expect(build()[3].columns.map((c) => c.field)).toEqual([
//           "brk1_brkts", "brk1_fee",
//         ]);
//       });

//       it("creates pot, eliminator and total columns", () => {
//         const groups = build();
//         expect(groups[2].columns.map((c) => c.field)).toEqual(["pot1_fee"]);
//         expect(groups[4].columns.map((c) => c.field)).toEqual(["elm1_fee"]);
//         expect(groups[5].columns.map((c) => c.field)).toEqual(["feeTotal"]);
//       });

//       it("uses names for the headers", () => {
//         const groups = build();
//         expect(findCol(groups, "div1_fee").headerText).toBe("Scratch");
//         expect(findCol(groups, "pot1_fee").headerText).toBe("Scratch Pot");
//         expect(findCol(groups, "brk1_brkts").headerText).toBe("Brackets");
//         expect(findCol(groups, "elm1_fee").headerText).toBe("Elim");
//       });

//       it("makes calculated columns read only", () => {
//         const groups = build();
//         ["lanePos", "div1_hdcp", "brk1_fee", "feeTotal"].forEach((field) => {
//           expect(findCol(groups, field).allowEditing).toBe(false);
//         });
//       });

//       it("formats money columns as currency", () => {
//         const groups = build();
//         ["div1_fee", "pot1_fee", "brk1_fee", "elm1_fee", "feeTotal"].forEach((field) => {
//           expect(findCol(groups, field).format).toBe("C2");
//         });
//       });

//       it("creates empty groups when there are no divisions, pots, brackets or eliminators", () => {
//         const groups = createStackedPlayerColumns(
//           [] as never, [] as never, [] as never, [] as never, maxLane, minLane,
//         );

//         expect(groups).toHaveLength(6);
//         expect(groups[0].columns).toHaveLength(6);
//         [1, 2, 3, 4].forEach((i) => expect(groups[i].columns).toHaveLength(0));
//         expect(groups[5].columns).toHaveLength(1);
//       });

//       it.each([true, false])("sets fee column widths when touch device is %p", (isTouch) => {
//         (isTouchDevice as jest.Mock).mockReturnValue(isTouch);

//         const groups = build();

//         expect(isTouchDevice).toHaveBeenCalled();
//         expect(findCol(groups, "div1_fee").width).toBe(
//           String(isTouch ? feeColWidthTouch : feeColWidthNoTouch),
//         );
//       });
//     });

//     describe("callbacks", () => {

//       it("passes onAverageChange to the average editor", () => {
//         const onAverageChange = jest.fn();
//         build({ onAverageChange });

//         const call = (createOptionalIntegerEdit as jest.Mock).mock.calls.find(
//           ([opts]) => opts.placeholder === "Average",
//         );
//         call![0].onCommit();

//         expect(onAverageChange).toHaveBeenCalledTimes(1);
//       });

//       it("calls onNumBrktChange with the bracket column name", () => {
//         const onNumBrktChange = jest.fn();
//         build({ onNumBrktChange });

//         const call = (createOptionalIntegerEdit as jest.Mock).mock.calls.find(
//           ([opts]) => opts.placeholder === "Brackets",
//         );
//         call![0].onCommit();

//         expect(onNumBrktChange).toHaveBeenCalledWith("brk1_brkts");
//       });

//       it("creates bracket editors with 0 to maxBrackets", () => {
//         build();

//         const call = (createOptionalIntegerEdit as jest.Mock).mock.calls.find(
//           ([opts]) => opts.placeholder === "Brackets",
//         );

//         expect(call![0]).toMatchObject({ min: 0, max: maxBrackets });
//       });
//     });

//     describe("player validation rules", () => {

//       it.each<[unknown, boolean]>([
//         [null, true],
//         ["", true],
//         [0, true],
//         [200, true],
//         [maxAverage, true],
//         [maxAverage + 1, false],
//         [-1, false],
//         [200.5, false],
//       ])("average %p is valid: %p", (value, expected) => {
//         const col = findCol(build(), "average");
//         expect(ruleFn(col, "averageRange")({ value })).toBe(expected);
//       });

//       it.each<[unknown, boolean]>([
//         [null, true],
//         ["", true],
//         [minLane, true],
//         [maxLane, true],
//         [minLane - 1, false],
//         [maxLane + 1, false],
//         [2.5, false],
//       ])("lane %p is valid: %p", (value, expected) => {
//         const col = findCol(build(), "lane");
//         expect(ruleFn(col, "laneRange")({ value })).toBe(expected);
//       });

//       it("shows the lane range in the lane message", () => {
//         const col = findCol(build(), "lane");
//         expect(ruleMsg(col, "laneRange")).toBe(
//           `Lane must be an integer from ${minLane} to ${maxLane}`,
//         );
//       });

//       it.each<[unknown, boolean]>([
//         [null, true],
//         ["", true],
//         ["A", true],
//         ["b", true],
//         ["9", true],
//         ["0", false],
//         ["AB", false],
//         ["@", false],
//       ])("position %p is valid: %p", (value, expected) => {
//         const col = findCol(build(), "position");
//         expect(ruleFn(col, "positionRule")({ value })).toBe(expected);
//       });
//     });

//     describe("division fee validation", () => {

//       it.each<[unknown, boolean]>([
//         [null, true],
//         ["", true],
//         [0, true],
//         [85, true],
//         [maxMoney, true],
//         [maxMoney + 1, false],
//         [-1, false],
//         ["abc", false],
//       ])("division fee %p is valid: %p", (value, expected) => {
//         const col = findCol(build(), "div1_fee");
//         expect(ruleFn(col, "moneyRange")({ value })).toBe(expected);
//       });
//     });

//     // pots, brackets and eliminators share the same division-entry rule
//     describe.each<[string, string, string, number]>([
//       ["pot", "pot1_fee", "potDivisionEntryRule", 20],
//       ["bracket", "brk1_brkts", "brktDivisionEntryRule", 2],
//       ["eliminator", "elm1_fee", "elimDivisionEntryRule", 5],
//     ])("%s division entry rule", (_label, field, ruleName, enteredValue) => {

//       const check = (value: unknown, element: HTMLElement) =>
//         ruleFn(findCol(build(), field), ruleName)({ value, element });

//       it("passes while the user is still typing", () => {
//         expect(check(enteredValue, editRow("", false))).toBe(true);
//       });

//       it.each<[string, unknown]>([
//         ["blank", ""],
//         ["null", null],
//         ["0", 0],
//       ])("passes when the value is %s (no entry)", (_l, value) => {
//         expect(check(value, editRow(""))).toBe(true);
//       });

//       it("passes when the player is entered in the division", () => {
//         expect(check(enteredValue, editRow("85.00"))).toBe(true);
//       });

//       it("fails when the player is not entered in the division", () => {
//         expect(check(enteredValue, editRow(""))).toBe(false);
//       });

//       it("fails when the division input cannot be found", () => {
//         expect(check(enteredValue, looseInput())).toBe(false);
//         expect(check(enteredValue, editRow(null))).toBe(false);
//       });

//       // league night: a $0 division entry is still an entry
//       it("passes when the division was entered for $0", () => {
//         expect(check(enteredValue, editRow("0.00"))).toBe(true);
//       });

//       it("passes when the division fee is shown with a thousands separator", () => {
//         expect(check(enteredValue, editRow("1,085.00"))).toBe(true);
//       });

//       it("names the item in the message", () => {
//         const col = findCol(build(), field);
//         expect(ruleMsg(col, ruleName)).toMatch(
//           /requires the player to be entered in its division\.$/,
//         );
//       });
//     });

//     describe.each<[string, string, string, number, string]>([
//       ["pot", "pot1_fee", "potExactFeeRule", 20, "Scratch Pot must be blank or 20.00"],
//       ["eliminator", "elm1_fee", "elimExactFeeRule", 5, "Elim must be blank or 5.00"],
//     ])("%s exact fee rule", (_label, field, ruleName, fee, message) => {

//       const check = (value: unknown, validateNow = true) =>
//         ruleFn(findCol(build(), field), ruleName)({ value, element: looseInput(validateNow) });

//       it.each<[unknown, boolean]>([
//         [null, true],
//         ["", true],
//         [0, true],
//         [fee, true],
//         [String(fee), true],
//         [fee + 1, false],
//         ["abc", false],
//       ])("value %p is valid: %p", (value, expected) => {
//         expect(check(value)).toBe(expected);
//       });

//       it("passes a wrong fee while the user is still typing", () => {
//         expect(check(fee + 1, false)).toBe(true);
//       });

//       it("shows the required fee in the message", () => {
//         expect(ruleMsg(findCol(build(), field), ruleName)).toBe(message);
//       });
//     });

//     describe("bracket range rule", () => {

//       const check = (value: unknown, validateNow = true) =>
//         ruleFn(findCol(build(), "brk1_brkts"), "brktRangeRule")({
//           value,
//           element: looseInput(validateNow),
//         });

//       it.each<[unknown, boolean]>([
//         [null, true],
//         ["", true],
//         [0, true],
//         [maxBrackets, true],
//         [maxBrackets + 1, false],
//         [-1, false],
//         [2.5, false],
//       ])("bracket count %p is valid: %p", (value, expected) => {
//         expect(check(value)).toBe(expected);
//       });

//       it("passes an out-of-range count while the user is still typing", () => {
//         expect(check(maxBrackets + 1, false)).toBe(true);
//       });
//     });
//   });

//   describe("createOptionalMoneyEdit", () => {

//     it("creates a text input", () => {
//       const editor = createOptionalMoneyEdit({ feeLabel: "Singles", columnData: "Div" });
//       const input = editor.create();

//       expect(input).toBeInstanceOf(HTMLInputElement);
//       expect(input.type).toBe("text");
//     });

//     it("creates the NumericTextBox with money options", () => {
//       const { input } = writeMoneyEditor("Div", 25);

//       expect(mockAppendTo).toHaveBeenCalledWith(input);
//       expect(NumericTextBoxMock()).toHaveBeenCalledWith(
//         expect.objectContaining({
//           value: 25,
//           decimals: 2,
//           format: "n2",
//           min: 0,
//           max: maxMoney,
//           strictMode: false,
//           showSpinButton: false,
//           validateDecimalOnType: true,
//           placeholder: "Label",
//         }),
//       );
//     });

//     it.each(["Pot", "Elim"] as const)("uses strictMode for %s columns", (columnData) => {
//       writeMoneyEditor(columnData, 5);
//       expect(NumericTextBoxMock()).toHaveBeenCalledWith(
//         expect.objectContaining({ strictMode: true }),
//       );
//     });

//     it("does nothing in write() when create() was not called", () => {
//       const editor = createOptionalMoneyEdit({ feeLabel: "Singles", columnData: "Div" });
//       editor.write({ rowData: { col_fee: 25 }, column: { field: "col_fee" } });
//       expect(NumericTextBoxMock()).not.toHaveBeenCalled();
//     });

//     describe("initial value", () => {

//       it.each<[string, unknown]>([
//         ["null", null],
//         ["blank", ""],
//       ])("starts empty when the cell is %s", (_label, value) => {
//         writeMoneyEditor("Div", value);
//         expect(NumericTextBoxMock()).toHaveBeenCalledWith(
//           expect.objectContaining({ value: undefined }),
//         );
//       });

//       // league night: a $0 division entry must still show as 0
//       it("keeps a $0 division entry as 0", () => {
//         writeMoneyEditor("Div", 0);
//         expect(NumericTextBoxMock()).toHaveBeenCalledWith(
//           expect.objectContaining({ value: 0 }),
//         );
//       });

//       it.each(["Pot", "Elim"] as const)("starts empty for a 0 %s fee", (columnData) => {
//         writeMoneyEditor(columnData, 0);
//         expect(NumericTextBoxMock()).toHaveBeenCalledWith(
//           expect.objectContaining({ value: undefined }),
//         );
//       });

//       it("converts a text value to a number", () => {
//         writeMoneyEditor("Div", "85");
//         expect(NumericTextBoxMock()).toHaveBeenCalledWith(
//           expect.objectContaining({ value: 85 }),
//         );
//       });
//     });

//     describe("read()", () => {

//       it.each<[string, number]>([
//         ["$12.345", 12.35],
//         ["1,000.00", 1000],
//         [" 20 ", 20],
//         ["85", 85],
//       ])("reads %p as %p", (typed, expected) => {
//         const { editor, numeric } = writeMoneyEditor("Div", "");
//         numeric.element.value = typed;

//         expect(editor.read()).toBe(expected);
//         expect(mockSetProperties).toHaveBeenCalledWith({ value: expected }, true);
//         expect(mockDataBind).toHaveBeenCalled();
//       });

//       it.each<[string, string]>([
//         ["blank", ""],
//         ["spaces", "   "],
//         ["text", "abc"],
//       ])("returns null and clears the box when the input is %s", (_label, typed) => {
//         const { editor, numeric } = writeMoneyEditor("Div", 25);
//         numeric.element.value = typed;

//         expect(editor.read()).toBeNull();
//         expect(mockSetProperties).toHaveBeenCalledWith({ value: null }, true);
//         expect(numeric.element.value).toBe("");
//         expect(numeric.hiddenInput.value).toBe("");
//       });

//       // league night: typing 0 in a division means "entered, paid nothing"
//       it("keeps 0 for a division", () => {
//         const { editor, numeric } = writeMoneyEditor("Div", 25);
//         numeric.element.value = "0";

//         expect(editor.read()).toBe(0);
//         expect(mockSetProperties).toHaveBeenCalledWith({ value: 0 }, true);
//       });

//       it.each(["Pot", "Elim"] as const)("treats 0 as no entry for %s", (columnData) => {
//         const { editor, numeric } = writeMoneyEditor(columnData, 5);
//         numeric.element.value = "0";

//         expect(editor.read()).toBeNull();
//       });

//       it("sets validateNow on both inputs", () => {
//         const { editor, numeric } = writeMoneyEditor("Div", 25);
//         numeric.element.value = "25";

//         editor.read();

//         expect(numeric.element.dataset.validateNow).toBe("true");
//         expect(numeric.hiddenInput.dataset.validateNow).toBe("true");
//       });

//       it("returns null when write() was never called", () => {
//         const editor = createOptionalMoneyEdit({ feeLabel: "Singles", columnData: "Div" });
//         editor.create();
//         expect(editor.read()).toBeNull();
//       });
//     });

//     describe("keyboard and blur", () => {

//       it("starts with validateNow false", () => {
//         const { numeric } = writeMoneyEditor("Div", "");
//         expect(numeric.element.dataset.validateNow).toBe("false");
//         expect(numeric.hiddenInput.dataset.validateNow).toBe("false");
//       });

//       it.each(["Enter", "Tab"])("sets validateNow, normalizes and calls onCommit on %s", (key) => {
//         const onCommit = jest.fn();
//         const { numeric } = writeMoneyEditor("Div", "", onCommit);
//         numeric.element.value = "$10";

//         keydown(numeric.element, key);

//         expect(numeric.element.dataset.validateNow).toBe("true");
//         expect(numeric.hiddenInput.dataset.validateNow).toBe("true");
//         expect(mockSetProperties).toHaveBeenCalledWith({ value: 10 }, true);
//         expect(onCommit).toHaveBeenCalledTimes(1);
//       });

//       it.each(["1", "Backspace", "Delete"])("sets validateNow false on %s", (key) => {
//         const { numeric } = writeMoneyEditor("Div", "");
//         numeric.element.dataset.validateNow = "true";

//         keydown(numeric.element, key);

//         expect(numeric.element.dataset.validateNow).toBe("false");
//       });

//       it("does not change validateNow or commit on arrow keys", () => {
//         const onCommit = jest.fn();
//         const { numeric } = writeMoneyEditor("Div", "", onCommit);
//         numeric.element.dataset.validateNow = "true";

//         keydown(numeric.element, "ArrowLeft");

//         expect(numeric.element.dataset.validateNow).toBe("true");
//         expect(onCommit).not.toHaveBeenCalled();
//       });

//       it("works without an onCommit callback", () => {
//         const { numeric } = writeMoneyEditor("Div", "");
//         numeric.element.value = "10";
//         expect(() => keydown(numeric.element, "Enter")).not.toThrow();
//       });

//       it("sets validateNow on blur and commits after formatting finishes", () => {
//         jest.useFakeTimers();
//         const onCommit = jest.fn();
//         const { numeric } = writeMoneyEditor("Div", "", onCommit);
//         numeric.element.value = "10";

//         numeric.element.dispatchEvent(new FocusEvent("blur"));

//         expect(numeric.element.dataset.validateNow).toBe("true");
//         expect(onCommit).not.toHaveBeenCalled();

//         jest.runOnlyPendingTimers();

//         expect(onCommit).toHaveBeenCalledTimes(1);
//         expect(mockSetProperties).toHaveBeenCalledWith({ value: 10 }, true);
//       });
//     });

//     describe("destroy()", () => {

//       it("destroys the NumericTextBox", () => {
//         const { editor } = writeMoneyEditor("Div", 25);
//         editor.destroy();
//         expect(mockDestroy).toHaveBeenCalled();
//       });

//       it("removes the keydown and blur listeners", () => {
//         jest.useFakeTimers();
//         const onCommit = jest.fn();
//         const { editor, numeric } = writeMoneyEditor("Div", 25, onCommit);
//         const element = numeric.element;

//         editor.destroy();
//         keydown(element, "Enter");
//         element.dispatchEvent(new FocusEvent("blur"));
//         jest.runOnlyPendingTimers();

//         expect(onCommit).not.toHaveBeenCalled();
//       });

//       it("returns null from read() after destroy", () => {
//         const { editor } = writeMoneyEditor("Div", 25);
//         editor.destroy();
//         expect(editor.read()).toBeNull();
//       });

//       it("does not throw when destroyed before write()", () => {
//         const editor = createOptionalMoneyEdit({ feeLabel: "Singles", columnData: "Div" });
//         editor.create();
//         expect(() => editor.destroy()).not.toThrow();
//       });
//     });
//   });

//   describe("createPositionEdit", () => {

//     const writePosition = (value: unknown, onChange?: () => void) => {
//       const editor = createPositionEdit(onChange);
//       const input = editor.create();
//       editor.write({ rowData: { position: value }, column: { field: "position" } });
//       return { editor, input };
//     };

//     it("creates the position input", () => {
//       const input = createPositionEdit().create();

//       expect(input).toBeInstanceOf(HTMLInputElement);
//       expect(input.type).toBe("text");
//       expect(input.name).toBe("position");
//       expect(input.maxLength).toBe(1);
//       expect(input.autocomplete).toBe("off");
//       expect(input.spellcheck).toBe(false);
//       expect(input).toHaveStyle({ textTransform: "uppercase" });
//     });

//     it.each<[unknown, string]>([
//       ["b@", "B"],
//       ["a", "A"],
//       ["7", "7"],
//       ["0", ""],
//       ["@", ""],
//       ["XY", "X"],
//       [null, ""],
//       [undefined, ""],
//     ])("write() turns %p into %p", (value, expected) => {
//       const { input } = writePosition(value);
//       expect(input.value).toBe(expected);
//     });

//     it.each<[string, string]>([
//       ["@c2", "C"],
//       ["d", "D"],
//       ["0", ""],
//       ["!!", ""],
//     ])("input event turns %p into %p", (typed, expected) => {
//       const { input } = writePosition("");
//       input.value = typed;
//       input.dispatchEvent(new Event("input"));
//       expect(input.value).toBe(expected);
//     });

//     it("read() returns the current value", () => {
//       const { editor, input } = writePosition("");
//       input.value = "D";
//       expect(editor.read()).toBe("D");
//     });

//     it("read() returns blank before create()", () => {
//       expect(createPositionEdit().read()).toBe("");
//     });

//     it("does not call onChange while typing", () => {
//       const onChange = jest.fn();
//       const { input } = writePosition("", onChange);

//       input.value = "a";
//       input.dispatchEvent(new Event("input"));
//       keydown(input, "A");

//       expect(onChange).not.toHaveBeenCalled();
//     });

//     it("calls onChange on blur", () => {
//       const onChange = jest.fn();
//       const { input } = writePosition("", onChange);
//       input.dispatchEvent(new FocusEvent("blur"));
//       expect(onChange).toHaveBeenCalledTimes(1);
//     });

//     it.each(["Enter", "Tab"])("calls onChange on %s", (key) => {
//       const onChange = jest.fn();
//       const { input } = writePosition("", onChange);
//       keydown(input, key);
//       expect(onChange).toHaveBeenCalledTimes(1);
//     });

//     it("works without an onChange callback", () => {
//       const { input } = writePosition("");
//       expect(() => keydown(input, "Enter")).not.toThrow();
//       expect(() => input.dispatchEvent(new FocusEvent("blur"))).not.toThrow();
//     });

//     it("removes event listeners on destroy", () => {
//       const onChange = jest.fn();
//       const { editor, input } = writePosition("", onChange);

//       editor.destroy();
//       input.dispatchEvent(new FocusEvent("blur"));
//       keydown(input, "Enter");
//       input.value = "@";
//       input.dispatchEvent(new Event("input"));

//       expect(onChange).not.toHaveBeenCalled();
//       // input handler removed, so the invalid character is not cleaned
//       expect(input.value).toBe("@");
//     });

//     it("read() returns blank after destroy", () => {
//       const { editor } = writePosition("A");
//       editor.destroy();
//       expect(editor.read()).toBe("");
//     });
//   });
// });


