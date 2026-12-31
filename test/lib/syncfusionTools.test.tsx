// test/lib/syncfusionTools.test.tsx
// tests for src/lib/syncfusionTools.ts

import {
  createOptionalIntegerEdit,
  createMoneyEdit,
  isOptionalIntegerValid,
  setNumericNull,
  sfGridBorderWidth,
  sfGridScrollbarWidth,
  sfRowHeight,
} from "@/lib/syncfusionTools";
import { maxBrackets, maxMoney } from "@/lib/validation/constants";

const mockAppendTo = jest.fn();
const mockSetProperties = jest.fn();
const mockDestroy = jest.fn();
// stands in for Syncfusion's own keydown listener, which changes the value on
// the up and down arrow keys
const mockSyncfusionKeydown = jest.fn();

jest.mock("@syncfusion/ej2-inputs", () => ({
  NumericTextBox: jest.fn().mockImplementation((options: Record<string, unknown>) => {
    const element = document.createElement("input");
    // like the real control, added before the editor adds its own listeners
    element.addEventListener("keydown", (e) => mockSyncfusionKeydown(e.key));

    return {
      options,
      element,
      hiddenInput: document.createElement("input"),
      appendTo: mockAppendTo,
      setProperties: mockSetProperties,
      dataBind: jest.fn(),
      destroy: mockDestroy,
    };
  }),
}));

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

type MockNumeric = {
  options: Record<string, unknown>;
  element: HTMLInputElement;
  hiddenInput: HTMLInputElement;
  dataBind: jest.Mock;
};

const NumericTextBoxMock = () =>
  jest.requireMock("@syncfusion/ej2-inputs").NumericTextBox as jest.Mock;

// the NumericTextBox created by the most recent editor.write()
const lastNumeric = (): MockNumeric => {
  const results = NumericTextBoxMock().mock.results;
  return results[results.length - 1].value as MockNumeric;
};

type Editor = ReturnType<typeof createOptionalIntegerEdit>;

// create + write an editor, return the editor, its input and the NumericTextBox
const openEditor = (editor: Editor, value: unknown = "") => {
  const input = editor.create();
  editor.write({ rowData: { col: value }, column: { field: "col" } });
  return { editor, input, numeric: lastNumeric() };
};

// returns the event, so a test can check defaultPrevented
const keydown = (
  el: HTMLElement,
  key: string,
  options: KeyboardEventInit = {},
): KeyboardEvent => {
  const event = new KeyboardEvent("keydown", {
    key,
    bubbles: true,
    cancelable: true,
    ...options,
  });
  el.dispatchEvent(event);
  return event;
};

const typeValue = (el: HTMLInputElement, value: string) => {
  el.value = value;
  el.dispatchEvent(new Event("input", { bubbles: true }));
};

const blur = (el: HTMLElement) => el.dispatchEvent(new FocusEvent("blur"));

// a plain object that looks enough like a NumericTextBox for setNumericNull.
// Returns the inputs and dataBind mock separately, because NumericTextBox
// declares hiddenInput as private and cannot be combined with a public type.
const fakeControl = (visible = "225", hidden: string | null = "225") => {
  const element = document.createElement("input");
  element.value = visible;

  const hiddenInput = hidden === null ? undefined : document.createElement("input");
  if (hiddenInput && hidden !== null) hiddenInput.value = hidden;

  const dataBind = jest.fn();

  const control = {
    element,
    setProperties: mockSetProperties,
    dataBind,
    ...(hiddenInput ? { hiddenInput } : {}),
  } as unknown as Parameters<typeof setNumericNull>[0];

  return { control, element, hiddenInput, dataBind };
};

// ---------------------------------------------------------------------------
// tests
// ---------------------------------------------------------------------------

describe("syncfusionTools", () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe("constants", () => {

    it("exports grid size constants", () => {
      expect(sfGridBorderWidth).toBe(2);
      expect(sfGridScrollbarWidth).toBe(17);
      expect(sfRowHeight).toBe(22);
    });
  });

  describe("setNumericNull", () => {

    it("sets the NumericTextBox value to null without triggering change events", () => {
      const { control } = fakeControl();

      setNumericNull(control);

      expect(mockSetProperties).toHaveBeenCalledWith({ value: null }, true);
    });

    it("clears the visible and hidden inputs", () => {
      const { control, element, hiddenInput } = fakeControl("225", "225");

      setNumericNull(control);

      expect(element.value).toBe("");
      expect(hiddenInput?.value).toBe("");
    });

    it("does not fail when hiddenInput does not exist", () => {
      const { control, element } = fakeControl("225", null);

      expect(() => setNumericNull(control)).not.toThrow();
      expect(element.value).toBe("");
    });

    it("calls dataBind once, after the inputs are cleared", () => {
      const { control, element, hiddenInput, dataBind } = fakeControl("225", "225");
      const valuesAtDataBind: string[] = [];
      dataBind.mockImplementation(() => {
        valuesAtDataBind.push(element.value, hiddenInput?.value ?? "missing");
      });

      setNumericNull(control);

      expect(dataBind).toHaveBeenCalledTimes(1);
      expect(valuesAtDataBind).toEqual(["", ""]);
    });
  });

  describe("isOptionalIntegerValid", () => {

    it.each<[string, unknown, boolean]>([
      ["null", null, true],
      ["undefined", undefined, true],
      ["empty string", "", true],
      ["integer in range", 5, true],
      ["integer string in range", "5", true],
      ["min boundary", 0, true],
      ["max boundary", 10, true],
      ["decimal number", 5.5, false],
      ["decimal string", "5.5", false],
      ["below min", -1, false],
      ["above max", 11, false],
      ["non-numeric string", "abc", false],
      ["NaN", NaN, false],
      ["Infinity", Infinity, false],
      ["comma formatted number", "1,000", false],
    ])("returns the right result for %s", (_label, value, expected) => {
      expect(isOptionalIntegerValid(value, 0, 10)).toBe(expected);
    });

    it("uses the min and max it is given", () => {
      expect(isOptionalIntegerValid(5, 6, 10)).toBe(false);
      expect(isOptionalIntegerValid(6, 6, 10)).toBe(true);
    });
  });

  describe("createOptionalIntegerEdit", () => {

    describe("create() and write()", () => {

      it("creates a text input", () => {
        const input = createOptionalIntegerEdit({ placeholder: "Average" }).create();

        expect(input).toBeInstanceOf(HTMLInputElement);
        expect(input.type).toBe("text");
      });

      it("creates the NumericTextBox with integer options", () => {
        const { input } = openEditor(
          createOptionalIntegerEdit({ placeholder: "Average", min: 0, max: 300 }),
          210,
        );

        expect(mockAppendTo).toHaveBeenCalledWith(input);
        expect(NumericTextBoxMock()).toHaveBeenCalledWith(
          expect.objectContaining({
            value: 210,
            decimals: 0,
            format: "n0",
            min: 0,
            max: 300,
            strictMode: false,
            showSpinButton: false,
            allowMouseWheel: false,
            validateDecimalOnType: true,
            placeholder: "Average",
          }),
        );
      });

      it("defaults to min 0 and max maxBrackets", () => {
        openEditor(createOptionalIntegerEdit({}));

        expect(NumericTextBoxMock()).toHaveBeenCalledWith(
          expect.objectContaining({ min: 0, max: maxBrackets }),
        );
      });

      it.each<[string, unknown, number | undefined]>([
        ["blank", "", undefined],
        ["null", null, undefined],
        ["undefined", undefined, undefined],
        ["0", 0, 0],
        ["a number", 210, 210],
        ["a numeric string", "210", 210],
      ])("sets the initial value for %s", (_label, value, expected) => {
        openEditor(createOptionalIntegerEdit({}), value);

        expect(NumericTextBoxMock()).toHaveBeenCalledWith(
          expect.objectContaining({ value: expected }),
        );
      });

      it("starts with validateNow false on both inputs", () => {
        const { numeric } = openEditor(createOptionalIntegerEdit({}));

        expect(numeric.element.dataset.validateNow).toBe("false");
        expect(numeric.hiddenInput.dataset.validateNow).toBe("false");
      });

      it("does nothing when create() was not called", () => {
        const editor = createOptionalIntegerEdit({});
        editor.write({ rowData: { col: 5 }, column: { field: "col" } });

        expect(NumericTextBoxMock()).not.toHaveBeenCalled();
      });
    });

    describe("read()", () => {

      it.each<[string, number]>([
        ["225", 225],
        [" 12 ", 12],
        ["0", 0],
        ["-5", -5],
      ])("reads %p as %p", (typed, expected) => {
        const { editor, numeric } = openEditor(createOptionalIntegerEdit({}));
        numeric.element.value = typed;

        expect(editor.read()).toBe(expected);
        expect(mockSetProperties).toHaveBeenCalledWith({ value: expected }, true);
        expect(numeric.dataBind).toHaveBeenCalled();
      });

      it.each<[string, string]>([
        ["blank", ""],
        ["spaces", "   "],
        ["a decimal", "225.5"],
        ["text", "abc"],
        ["a comma formatted number", "1,000"],
      ])("returns null and clears the box for %s", (_label, typed) => {
        const { editor, numeric } = openEditor(createOptionalIntegerEdit({}), 200);
        numeric.element.value = typed;

        expect(editor.read()).toBeNull();
        expect(mockSetProperties).toHaveBeenCalledWith({ value: null }, true);
        expect(numeric.element.value).toBe("");
        expect(numeric.hiddenInput.value).toBe("");
      });

      it("sets validateNow true on both inputs", () => {
        const { editor, numeric } = openEditor(createOptionalIntegerEdit({}));
        numeric.element.value = "5";

        editor.read();

        expect(numeric.element.dataset.validateNow).toBe("true");
        expect(numeric.hiddenInput.dataset.validateNow).toBe("true");
      });

      it("returns null when write() was never called", () => {
        const editor = createOptionalIntegerEdit({});
        editor.create();

        expect(editor.read()).toBeNull();
      });
    });

    describe("keyboard and blur", () => {

      it.each(["Enter", "Tab"])("sets validateNow, normalizes and calls onCommit on %s", (key) => {
        const onCommit = jest.fn();
        const { numeric } = openEditor(createOptionalIntegerEdit({ onCommit }));
        numeric.element.value = "4";

        keydown(numeric.element, key);

        expect(onCommit).toHaveBeenCalledTimes(1);
        expect(mockSetProperties).toHaveBeenCalledWith({ value: 4 }, true);
        expect(numeric.element.dataset.validateNow).toBe("true");
        expect(numeric.hiddenInput.dataset.validateNow).toBe("true");
      });

      it.each(["5", "Backspace", "Delete"])("sets validateNow false on %s", (key) => {
        const { numeric } = openEditor(createOptionalIntegerEdit({}));
        numeric.element.dataset.validateNow = "true";

        keydown(numeric.element, key);

        expect(numeric.element.dataset.validateNow).toBe("false");
      });

      it("does not change validateNow or commit on the left arrow key", () => {
        const onCommit = jest.fn();
        const { numeric } = openEditor(createOptionalIntegerEdit({ onCommit }));
        numeric.element.dataset.validateNow = "true";

        keydown(numeric.element, "ArrowLeft");

        expect(numeric.element.dataset.validateNow).toBe("true");
        expect(onCommit).not.toHaveBeenCalled();
      });

      it("works without an onCommit callback", () => {
        const { numeric } = openEditor(createOptionalIntegerEdit({}));
        numeric.element.value = "4";

        expect(() => keydown(numeric.element, "Enter")).not.toThrow();
      });

      it("sets validateNow on blur and commits after formatting finishes", () => {
        jest.useFakeTimers();
        const onCommit = jest.fn();
        const { numeric } = openEditor(createOptionalIntegerEdit({ onCommit }));
        numeric.element.value = "4";

        blur(numeric.element);

        expect(numeric.element.dataset.validateNow).toBe("true");
        expect(onCommit).not.toHaveBeenCalled();

        jest.runOnlyPendingTimers();

        expect(onCommit).toHaveBeenCalledTimes(1);
        expect(mockSetProperties).toHaveBeenCalledWith({ value: 4 }, true);
      });
    });

    describe("auto-commit", () => {

      const openAuto = (min = 0, max = 300) => {
        const onCommit = jest.fn();
        const onAutoCommit = jest.fn();
        const opened = openEditor(
          createOptionalIntegerEdit({ min, max, onCommit, onAutoCommit }),
        );
        return { ...opened, onCommit, onAutoCommit };
      };

      it("commits immediately and calls onAutoCommit after exactly three digits", () => {
        jest.useFakeTimers();
        const { numeric, onCommit, onAutoCommit } = openAuto();

        typeValue(numeric.element, "234");

        // commit happens now, onAutoCommit on the next tick
        expect(onCommit).toHaveBeenCalledTimes(1);
        expect(onAutoCommit).not.toHaveBeenCalled();
        expect(numeric.element.dataset.validateNow).toBe("true");
        expect(mockSetProperties).toHaveBeenCalledWith({ value: 234 }, true);

        jest.runOnlyPendingTimers();

        expect(onAutoCommit).toHaveBeenCalledTimes(1);
      });

      it.each<[string, number]>([
        ["001", 1],
        ["099", 99],
        ["300", 300],
      ])("auto-commits %p as %p", (typed, expected) => {
        jest.useFakeTimers();
        const { numeric, onAutoCommit } = openAuto();

        typeValue(numeric.element, typed);
        jest.runOnlyPendingTimers();

        expect(mockSetProperties).toHaveBeenCalledWith({ value: expected }, true);
        expect(onAutoCommit).toHaveBeenCalledTimes(1);
      });

      it.each<[string, string]>([
        ["one digit", "5"],
        ["two digits", "99"],
        ["four digits", "1234"],
        ["three digits above max", "999"],
      ])("does not auto-commit for %s", (_label, typed) => {
        jest.useFakeTimers();
        const { numeric, onCommit, onAutoCommit } = openAuto();

        typeValue(numeric.element, typed);
        jest.runOnlyPendingTimers();

        expect(onCommit).not.toHaveBeenCalled();
        expect(onAutoCommit).not.toHaveBeenCalled();
        expect(numeric.element.dataset.validateNow).toBe("false");
      });

      it("does not auto-commit three digits below min", () => {
        jest.useFakeTimers();
        const { numeric, onAutoCommit } = openAuto(100, 300);

        typeValue(numeric.element, "050");
        jest.runOnlyPendingTimers();

        expect(onAutoCommit).not.toHaveBeenCalled();
      });

      it("ignores non-digit characters when counting digits", () => {
        jest.useFakeTimers();
        const { numeric, onAutoCommit } = openAuto();

        typeValue(numeric.element, "2,34");
        jest.runOnlyPendingTimers();

        expect(numeric.element.value).toBe("234");
        expect(onAutoCommit).toHaveBeenCalledTimes(1);
      });

      it("auto-commits only once while a commit is in progress", () => {
        jest.useFakeTimers();
        const { numeric, onCommit, onAutoCommit } = openAuto();

        typeValue(numeric.element, "234");
        typeValue(numeric.element, "234");
        jest.runOnlyPendingTimers();

        expect(onCommit).toHaveBeenCalledTimes(1);
        expect(onAutoCommit).toHaveBeenCalledTimes(1);
      });

      it("can auto-commit again after the previous one finishes", () => {
        jest.useFakeTimers();
        const { numeric, onAutoCommit } = openAuto();

        typeValue(numeric.element, "234");
        jest.runOnlyPendingTimers();
        typeValue(numeric.element, "245");
        jest.runOnlyPendingTimers();

        expect(onAutoCommit).toHaveBeenCalledTimes(2);
      });

      it("works without an onAutoCommit callback", () => {
        jest.useFakeTimers();
        const onCommit = jest.fn();
        const { numeric } = openEditor(createOptionalIntegerEdit({ max: 300, onCommit }));

        typeValue(numeric.element, "234");

        expect(() => jest.runOnlyPendingTimers()).not.toThrow();
        expect(onCommit).toHaveBeenCalledTimes(1);
      });
    });

    describe("destroy()", () => {

      it("destroys the NumericTextBox", () => {
        const { editor } = openEditor(createOptionalIntegerEdit({}), 200);
        editor.destroy();
        expect(mockDestroy).toHaveBeenCalled();
      });

      it("removes the keydown, input and blur listeners", () => {
        jest.useFakeTimers();
        const onCommit = jest.fn();
        const onAutoCommit = jest.fn();
        const { editor, numeric } = openEditor(
          createOptionalIntegerEdit({ max: 300, onCommit, onAutoCommit }),
        );
        const element = numeric.element;

        editor.destroy();
        keydown(element, "Enter");
        typeValue(element, "234");
        blur(element);
        jest.runOnlyPendingTimers();

        expect(onCommit).not.toHaveBeenCalled();
        expect(onAutoCommit).not.toHaveBeenCalled();
      });

      it("returns null from read() after destroy", () => {
        const { editor } = openEditor(createOptionalIntegerEdit({}), 200);
        editor.destroy();
        expect(editor.read()).toBeNull();
      });

      it("does not throw when destroyed before write()", () => {
        const editor = createOptionalIntegerEdit({});
        editor.create();
        expect(() => editor.destroy()).not.toThrow();
      });
    });
  });

  describe("createMoneyEdit", () => {

    describe("create() and write()", () => {

      it("creates a text input", () => {
        const input = createMoneyEdit({ feeLabel: "Fee" }).create();

        expect(input).toBeInstanceOf(HTMLInputElement);
        expect(input.type).toBe("text");
      });

      it("creates the NumericTextBox with money options", () => {
        const { input } = openEditor(
          createMoneyEdit({ feeLabel: "Fee", min: 1, max: 500 }),
          25.5,
        );

        expect(mockAppendTo).toHaveBeenCalledWith(input);
        expect(NumericTextBoxMock()).toHaveBeenCalledWith(
          expect.objectContaining({
            value: 25.5,
            decimals: 2,
            format: "n2",
            min: 1,
            max: 500,
            strictMode: false,
            showSpinButton: false,
            allowMouseWheel: false,
            validateDecimalOnType: true,
            placeholder: "Fee",
          }),
        );
      });

      it("defaults to min 1 and max maxMoney", () => {
        openEditor(createMoneyEdit({ feeLabel: "Fee" }));

        expect(NumericTextBoxMock()).toHaveBeenCalledWith(
          expect.objectContaining({ min: 1, max: maxMoney }),
        );
      });

      it.each<[string, unknown, number | undefined]>([
        ["blank", "", undefined],
        ["null", null, undefined],
        ["0", 0, 0],
        ["a number", 25.5, 25.5],
        ["a numeric string", "25.50", 25.5],
      ])("sets the initial value for %s", (_label, value, expected) => {
        openEditor(createMoneyEdit({ feeLabel: "Fee" }), value);

        expect(NumericTextBoxMock()).toHaveBeenCalledWith(
          expect.objectContaining({ value: expected }),
        );
      });

      it("starts with validateNow false on both inputs", () => {
        const { numeric } = openEditor(createMoneyEdit({ feeLabel: "Fee" }));

        expect(numeric.element.dataset.validateNow).toBe("false");
        expect(numeric.hiddenInput.dataset.validateNow).toBe("false");
      });

      it("does nothing when create() was not called", () => {
        const editor = createMoneyEdit({ feeLabel: "Fee" });
        editor.write({ rowData: { col: 5 }, column: { field: "col" } });

        expect(NumericTextBoxMock()).not.toHaveBeenCalled();
      });
    });

    describe("read()", () => {

      it.each<[string, number]>([
        ["25.75", 25.75],
        ["12.345", 12.35],
        ["$1,234.50", 1234.5],
        [" 10 ", 10],
        // 0 and out-of-range values are kept so validation rules can reject them
        ["0", 0],
        ["-5", -5],
      ])("reads %p as %p", (typed, expected) => {
        const { editor, numeric } = openEditor(createMoneyEdit({ feeLabel: "Fee" }));
        numeric.element.value = typed;

        expect(editor.read()).toBe(expected);
        expect(mockSetProperties).toHaveBeenCalledWith({ value: expected }, true);
      });

      it.each<[string, string]>([
        ["blank", ""],
        ["spaces", "   "],
        ["text", "abc"],
      ])("returns null and clears the box for %s", (_label, typed) => {
        const { editor, numeric } = openEditor(createMoneyEdit({ feeLabel: "Fee" }), 25);
        numeric.element.value = typed;

        expect(editor.read()).toBeNull();
        expect(mockSetProperties).toHaveBeenCalledWith({ value: null }, true);
        expect(numeric.element.value).toBe("");
        expect(numeric.hiddenInput.value).toBe("");
      });

      it("sets validateNow true on both inputs", () => {
        const { editor, numeric } = openEditor(createMoneyEdit({ feeLabel: "Fee" }));
        numeric.element.value = "25";

        editor.read();

        expect(numeric.element.dataset.validateNow).toBe("true");
        expect(numeric.hiddenInput.dataset.validateNow).toBe("true");
      });

      it("returns null when write() was never called", () => {
        const editor = createMoneyEdit({ feeLabel: "Fee" });
        editor.create();

        expect(editor.read()).toBeNull();
      });
    });

    describe("keyboard and blur", () => {

      it.each(["Enter", "Tab"])("sets validateNow, normalizes and calls onCommit on %s", (key) => {
        const onCommit = jest.fn();
        const { numeric } = openEditor(createMoneyEdit({ feeLabel: "Fee", onCommit }));
        numeric.element.value = "$25.50";

        keydown(numeric.element, key);

        expect(onCommit).toHaveBeenCalledTimes(1);
        expect(mockSetProperties).toHaveBeenCalledWith({ value: 25.5 }, true);
        expect(numeric.element.dataset.validateNow).toBe("true");
        expect(numeric.hiddenInput.dataset.validateNow).toBe("true");
      });

      it.each(["5", "Backspace", "Delete"])("sets validateNow false on %s", (key) => {
        const { numeric } = openEditor(createMoneyEdit({ feeLabel: "Fee" }));
        numeric.element.dataset.validateNow = "true";

        keydown(numeric.element, key);

        expect(numeric.element.dataset.validateNow).toBe("false");
      });

      it("does not change validateNow or commit on the right arrow key", () => {
        const onCommit = jest.fn();
        const { numeric } = openEditor(createMoneyEdit({ feeLabel: "Fee", onCommit }));
        numeric.element.dataset.validateNow = "true";

        keydown(numeric.element, "ArrowRight");

        expect(numeric.element.dataset.validateNow).toBe("true");
        expect(onCommit).not.toHaveBeenCalled();
      });

      describe.each(["ArrowUp", "ArrowDown"])("%s", (key) => {

        it("never reaches Syncfusion, so the value cannot change", () => {
          const { numeric } = openEditor(createMoneyEdit({ feeLabel: "Fee" }), 25);

          const event = keydown(numeric.element, key);

          expect(mockSyncfusionKeydown).not.toHaveBeenCalled();
          expect(event.defaultPrevented).toBe(true);
        });

        it("is also blocked with the Shift key held down", () => {
          const { numeric } = openEditor(createMoneyEdit({ feeLabel: "Fee" }), 25);

          keydown(numeric.element, key, { shiftKey: true });

          expect(mockSyncfusionKeydown).not.toHaveBeenCalled();
        });

        it("does not change the typed text, validateNow or commit", () => {
          const onCommit = jest.fn();
          const { numeric } = openEditor(createMoneyEdit({ feeLabel: "Fee", onCommit }));
          numeric.element.value = "25.50";
          numeric.element.dataset.validateNow = "true";

          keydown(numeric.element, key);

          expect(numeric.element.value).toBe("25.50");
          expect(numeric.element.dataset.validateNow).toBe("true");
          expect(mockSetProperties).not.toHaveBeenCalled();
          expect(onCommit).not.toHaveBeenCalled();
        });
      });

      it.each(["5", "Backspace", "ArrowLeft", "ArrowRight", "Enter", "Tab"])(
        "still lets Syncfusion handle %s",
        (key) => {
          const { numeric } = openEditor(createMoneyEdit({ feeLabel: "Fee" }), 25);

          const event = keydown(numeric.element, key);

          expect(mockSyncfusionKeydown).toHaveBeenCalledWith(key);
          expect(event.defaultPrevented).toBe(false);
        },
      );

      it("sets validateNow on blur and commits after formatting finishes", () => {
        jest.useFakeTimers();
        const onCommit = jest.fn();
        const { numeric } = openEditor(createMoneyEdit({ feeLabel: "Fee", onCommit }));
        numeric.element.value = "25.50";

        blur(numeric.element);

        expect(numeric.element.dataset.validateNow).toBe("true");
        expect(onCommit).not.toHaveBeenCalled();

        jest.runOnlyPendingTimers();

        expect(onCommit).toHaveBeenCalledTimes(1);
      });

      it("works without an onCommit callback", () => {
        const { numeric } = openEditor(createMoneyEdit({ feeLabel: "Fee" }));
        numeric.element.value = "10";

        expect(() => keydown(numeric.element, "Enter")).not.toThrow();
      });
    });

    describe("destroy()", () => {

      it("destroys the NumericTextBox", () => {
        const { editor } = openEditor(createMoneyEdit({ feeLabel: "Fee" }), 10);
        editor.destroy();
        expect(mockDestroy).toHaveBeenCalled();
      });

      it("removes the keydown and blur listeners", () => {
        jest.useFakeTimers();
        const onCommit = jest.fn();
        const { editor, numeric } = openEditor(createMoneyEdit({ feeLabel: "Fee", onCommit }));
        const element = numeric.element;

        editor.destroy();
        keydown(element, "Enter");
        blur(element);
        jest.runOnlyPendingTimers();

        expect(onCommit).not.toHaveBeenCalled();
      });

      it("returns null from read() after destroy", () => {
        const { editor } = openEditor(createMoneyEdit({ feeLabel: "Fee" }), 10);
        editor.destroy();
        expect(editor.read()).toBeNull();
      });

      it("does not throw when destroyed before write()", () => {
        const editor = createMoneyEdit({ feeLabel: "Fee" });
        editor.create();
        expect(() => editor.destroy()).not.toThrow();
      });
    });
  });
});
