// test/lib/valildation/vallidate_divEntryFee.test.tsx
// tests for src/lib/validation/divEntryFee.ts

import {
  isDivEntered,
  isZeroDivFeeAllowed,
  parseDivEntryFee,
} from "@/lib/validation/divEntryFee";
import { initEvent } from "@/lib/db/initVals";
import type { eventType } from "@/lib/types/types";

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

const makeEvent = (entryFee: unknown): eventType =>
  ({ ...initEvent, entry_fee: entryFee }) as eventType;

// ---------------------------------------------------------------------------
// tests
// ---------------------------------------------------------------------------

describe("divEntryFee", () => {

  describe("isZeroDivFeeAllowed()", () => {

    it.each<[string, unknown]>([
      ['"0"', "0"],
      ['"0.00"', "0.00"],
      ["the number 0", 0],
    ])("returns true for one event with an entry fee of %s", (_label, entryFee) => {
      expect(isZeroDivFeeAllowed([makeEvent(entryFee)])).toBe(true);
    });

    it.each<[string, unknown]>([
      ['"85"', "85"],
      ['"0.01"', "0.01"],
      ["the number 85", 85],
    ])("returns false for one event with an entry fee of %s", (_label, entryFee) => {
      expect(isZeroDivFeeAllowed([makeEvent(entryFee)])).toBe(false);
    });

    it("returns false for two events, even when both entry fees are $0", () => {
      expect(isZeroDivFeeAllowed([makeEvent("0"), makeEvent("0")])).toBe(false);
    });

    it("returns false for two events with paid entry fees", () => {
      expect(isZeroDivFeeAllowed([makeEvent("85"), makeEvent("60")])).toBe(false);
    });

    it("returns false for two events when only one entry fee is $0", () => {
      expect(isZeroDivFeeAllowed([makeEvent("0"), makeEvent("85")])).toBe(false);
    });

    it.each<[string, unknown]>([
      ["an empty array", []],
      ["null", null],
      ["undefined", undefined],
      ["not an array", {}],
    ])("returns false for %s", (_label, events) => {
      expect(isZeroDivFeeAllowed(events as eventType[])).toBe(false);
    });

    it("returns false when the entry fee is not a number", () => {
      expect(isZeroDivFeeAllowed([makeEvent("abc")])).toBe(false);
    });

    // Current behavior: Number("") is 0, so a blank event entry fee counts as $0.
    // Change this test if a blank event fee should not allow a $0 division fee.
    it("treats a blank event entry fee as $0", () => {
      expect(isZeroDivFeeAllowed([makeEvent("")])).toBe(true);
    });
  });

  describe("parseDivEntryFee()", () => {

    describe.each([true, false])("when zeroAllowed is %p", (zeroAllowed) => {

      it.each<[unknown, number]>([
        ["85", 85],
        [85, 85],
        ["12.50", 12.5],
        [" 20 ", 20],
        ["$85", 85],
        ["$1,085.00", 1085],
        ["1,000", 1000],
      ])("returns %p as %p", (raw, expected) => {
        expect(parseDivEntryFee(raw, zeroAllowed)).toBe(expected);
      });

      it.each<[string, unknown]>([
        ["null", null],
        ["undefined", undefined],
        ["blank", ""],
        ["only spaces", "   "],
        ["text", "abc"],
        ["a negative number", -5],
        ["a negative string", "-5"],
        ["NaN", NaN],
        ["Infinity", Infinity],
        ["an object", {}],
      ])("returns null for %s", (_label, raw) => {
        expect(parseDivEntryFee(raw, zeroAllowed)).toBeNull();
      });
    });

    describe("$0 fees", () => {

      const zeroValues: [string, unknown][] = [
        ["the number 0", 0],
        ['"0"', "0"],
        ['"0.00"', "0.00"],
        ['"$0.00"', "$0.00"],
      ];

      it.each(zeroValues)("returns 0 for %s when $0 is allowed", (_label, raw) => {
        expect(parseDivEntryFee(raw, true)).toBe(0);
      });

      it.each(zeroValues)("returns null for %s when $0 is not allowed", (_label, raw) => {
        expect(parseDivEntryFee(raw, false)).toBeNull();
      });
    });
  });

  describe("isDivEntered()", () => {

    it.each<[unknown, boolean, boolean]>([
      ["85", true, true],
      ["85", false, true],
      [0, true, true],
      [0, false, false],
      ["0.00", true, true],
      ["0.00", false, false],
      ["", true, false],
      [null, true, false],
      [undefined, false, false],
      ["abc", true, false],
      [-5, true, false],
    ])("isDivEntered(%p, %p) is %p", (raw, zeroAllowed, expected) => {
      expect(isDivEntered(raw, zeroAllowed)).toBe(expected);
    });

    it("agrees with parseDivEntryFee", () => {
      const values: unknown[] = ["85", 0, "0", "", null, "abc", -1, "$1,085.00"];

      [true, false].forEach((zeroAllowed) => {
        values.forEach((raw) => {
          expect(isDivEntered(raw, zeroAllowed)).toBe(
            parseDivEntryFee(raw, zeroAllowed) !== null,
          );
        });
      });
    });
  });

  describe("the rule end to end", () => {

    const entered = (events: eventType[], fee: unknown) =>
      isDivEntered(fee, isZeroDivFeeAllowed(events));

    it("allows a $0 division fee for one event with a $0 entry fee (league night)", () => {
      expect(entered([makeEvent("0")], 0)).toBe(true);
    });

    it("treats a $0 division fee as blank for one event with a paid entry fee", () => {
      expect(entered([makeEvent("85")], 0)).toBe(false);
    });

    it("treats a $0 division fee as blank when there are multiple events", () => {
      expect(entered([makeEvent("0"), makeEvent("0")], 0)).toBe(false);
    });

    it("accepts a paid division fee whatever the events are", () => {
      expect(entered([makeEvent("0")], 85)).toBe(true);
      expect(entered([makeEvent("85")], 85)).toBe(true);
      expect(entered([makeEvent("85"), makeEvent("60")], 85)).toBe(true);
    });

    it("treats a blank division fee as not entered whatever the events are", () => {
      expect(entered([makeEvent("0")], "")).toBe(false);
      expect(entered([makeEvent("85")], "")).toBe(false);
    });
  });
});