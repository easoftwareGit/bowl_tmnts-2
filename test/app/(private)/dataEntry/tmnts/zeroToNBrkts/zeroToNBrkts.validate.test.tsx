// test/app/(private)/dataEntry/tmnts/zeroToNBrkts/zeroToNBrkts.validate.test.tsx
// tests for src/app/(private)/dataEntry/tmntForm/zeroToNBrkts.tsx
// validateBrkt() and validateBrkts()
import { cloneDeep } from "lodash";
import {
  exportedForTesting,
  validateBrkts,
} from "@/app/(private)/dataEntry/tmntForm/zeroToNBrkts";
import type { brktType, AcdnErrType } from "@/lib/types/types";
import {
  mockTmntFullData,
  divId1,
  brktId1,
  brktId2,
} from "../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import { maxGames, maxMoney, minFee } from "@/lib/validation/constants";
import { defaultBrktGames } from "@/lib/db/initVals";
import {
  maxMoneyText,
  minFeeText,
} from "@/components/currency/eaCurrencyInput";
import { getBrktOrElimName } from "@/lib/getName";
import {
  acdnErrClassName,
  getAcdnErrMsg,
  noAcdnErr,
  objErrClassName,
} from "@/app/(private)/dataEntry/tmntForm/errors";

const { validateBrkt } = exportedForTesting;

// ---------------------------------------------------------------------------
// data and expected messages, built the same way the component builds them
// ---------------------------------------------------------------------------
const divs = mockTmntFullData.divs;
const squadGames = mockTmntFullData.squads[0].games;
// same rule the component uses
const maxStartGame = squadGames - (defaultBrktGames - 1);

const divRequiredMsg = "Division is required";
const invalidFeeMsg = "Invalid Fee";
const feeLowMsg = "Fee cannot be less than " + minFeeText;
const feeHighMsg = "Fee cannot be more than " + maxMoneyText;
const startLowMsg = "Start cannot be less than 1";
const startHighMsg = (max: number) => "Start cannot be more than " + max;
const tooFewGamesMsg =
  "Squad needs at least " + defaultBrktGames + " games for a bracket";
const duplicateMsg = "Bracket - Division & Start already exists";

const acdnErr = (brkt: brktType, errMsg: string): AcdnErrType => ({
  errClassName: acdnErrClassName,
  message: getAcdnErrMsg(getBrktOrElimName(brkt, divs), errMsg),
});

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

/** a valid brkt with no errors; override any field */
const makeBrkt = (overrides: Partial<brktType> = {}): brktType => ({
  ...mockTmntFullData.brkts[0],
  id: brktId1,
  div_id: divId1,
  start: 1,
  fee: String(minFee),
  div_err: "",
  start_err: "",
  fee_err: "",
  errClassName: "",
  ...overrides,
});

/** two valid brkts with different ids and starts */
const makeTwoBrkts = (
  first: Partial<brktType> = {},
  second: Partial<brktType> = {},
): [brktType, brktType] => [
  makeBrkt({ id: brktId1, start: 1, ...first }),
  makeBrkt({ id: brktId2, start: 2, ...second }),
];

/** runs validateBrkts and returns what it passed to its setters */
const runValidate = (brkts: brktType[], games = squadGames) => {
  const setBrkts = jest.fn() as jest.Mock<void, [brktType[]]>;
  const setAcdnErr = jest.fn() as jest.Mock<void, [AcdnErrType]>;

  const result = validateBrkts(brkts, setBrkts, divs, games, setAcdnErr);

  return {
    result,
    setBrkts,
    setAcdnErr,
    updated: setBrkts.mock.calls[0]?.[0] ?? [],
  };
};

// ---------------------------------------------------------------------------

describe("zeroToNBrkts - validate", () => {
  describe("validateBrkt() - one bracket", () => {
    it("returns the brkt with every error blank when it is valid", () => {
      const brkt = makeBrkt({ id: "brk_new" });

      const vBrkt = validateBrkt(brkt, [], maxStartGame);

      expect(vBrkt.div_err).toBe("");
      expect(vBrkt.start_err).toBe("");
      expect(vBrkt.fee_err).toBe("");
    });

    it("clears stale errors and keeps every other field", () => {
      const brkt = makeBrkt({
        div_err: "old",
        start_err: "old",
        fee_err: "old",
      });

      const vBrkt = validateBrkt(brkt, [brkt], maxStartGame);

      expect(vBrkt).toEqual({ ...brkt, div_err: "", start_err: "", fee_err: "" });
    });

    it("does not change the brkt passed in", () => {
      const brkt = makeBrkt({ div_id: "" });
      const before = cloneDeep(brkt);

      validateBrkt(brkt, [], maxStartGame);

      expect(brkt).toEqual(before);
    });

    it("sets the division error when no division is picked", () => {
      expect(validateBrkt(makeBrkt({ div_id: "" }), [], maxStartGame).div_err).toBe(
        divRequiredMsg,
      );
    });

    it.each([
      ["not a number", "abc", invalidFeeMsg],
      ["blank, which counts as 0", "", feeLowMsg],
      ["below the minimum", (minFee - 0.01).toFixed(2), feeLowMsg],
      ["above the maximum", String(maxMoney + 1), feeHighMsg],
    ])("sets the right fee error when the fee is %s", (_label, fee, msg) => {
      expect(validateBrkt(makeBrkt({ fee }), [], maxStartGame).fee_err).toBe(msg);
    });

    it("accepts a fee exactly at the minimum and the maximum", () => {
      expect(validateBrkt(makeBrkt({ fee: String(minFee) }), [], maxStartGame).fee_err).toBe("");
      expect(validateBrkt(makeBrkt({ fee: String(maxMoney) }), [], maxStartGame).fee_err).toBe("");
    });

    it.each([
      ["below 1", 0, startLowMsg],
      ["above the last start game", maxStartGame + 1, startHighMsg(maxStartGame)],
    ])("sets the right start error when the start is %s", (_label, start, msg) => {
      expect(validateBrkt(makeBrkt({ start }), [], maxStartGame).start_err).toBe(msg);
    });

    it("accepts a start of 1 and of the last start game", () => {
      expect(validateBrkt(makeBrkt({ start: 1 }), [], maxStartGame).start_err).toBe("");
      expect(
        validateBrkt(makeBrkt({ start: maxStartGame }), [], maxStartGame).start_err,
      ).toBe("");
    });

    it.each([0, -1])(
      "sets the 'too few games' start error when maxStartGame is %s",
      (max) => {
        // before the fix this returned null, and the caller crashed
        const vBrkt = validateBrkt(makeBrkt(), [], max);

        expect(vBrkt).not.toBeNull();
        expect(vBrkt.start_err).toBe(tooFewGamesMsg);
      },
    );

    it("sets the duplicate error when another brkt has the same division and start", () => {
      const existing = makeBrkt({ id: brktId1 });
      const copy = makeBrkt({ id: brktId2 });

      expect(validateBrkt(copy, [existing], maxStartGame).start_err).toBe(duplicateMsg);
    });

    it.each([
      ["a different start", { start: 2 }],
      ["a different division", { div_id: "div_other" }],
    ])("does not set the duplicate error for %s", (_label, change) => {
      const existing = makeBrkt({ id: brktId1 });
      const other = makeBrkt({ id: brktId2, ...change });

      expect(validateBrkt(other, [existing], maxStartGame).start_err).toBe("");
    });

    it("does not count the brkt itself as a duplicate", () => {
      const brkt = makeBrkt();
      expect(validateBrkt(brkt, [brkt], maxStartGame).start_err).toBe("");
    });

    it("only checks for duplicates when there are no other errors", () => {
      const existing = makeBrkt({ id: brktId1 });
      const copy = makeBrkt({ id: brktId2, fee: "0" });

      const vBrkt = validateBrkt(copy, [existing], maxStartGame);

      expect(vBrkt.fee_err).toBe(feeLowMsg);
      expect(vBrkt.start_err).toBe("");
    });

    it("sets every error at once", () => {
      const vBrkt = validateBrkt(
        makeBrkt({ div_id: "", fee: "abc", start: 0 }),
        [],
        maxStartGame,
      );

      expect(vBrkt.div_err).toBe(divRequiredMsg);
      expect(vBrkt.fee_err).toBe(invalidFeeMsg);
      expect(vBrkt.start_err).toBe(startLowMsg);
    });

    it("returns null when brkt or brkts is missing", () => {
      const brkt = makeBrkt();
      expect(validateBrkt(null as any, [], maxStartGame)).toBeNull();
      expect(validateBrkt(undefined as any, [], maxStartGame)).toBeNull();
      expect(validateBrkt(brkt, null as any, maxStartGame)).toBeNull();
      expect(validateBrkt(brkt, undefined as any, maxStartGame)).toBeNull();
    });

    it.each([
      ["null", null],
      ["undefined", undefined],
      ["NaN", NaN],
      ["a string", "abc"],
      ["more than maxGames", maxGames + 1],
    ])("returns null when maxStartGame is %s", (_label, max) => {
      expect(validateBrkt(makeBrkt(), [], max as any)).toBeNull();
    });
  });

  describe("validateBrkts() - all brackets", () => {
    it("returns true, leaves every error blank and clears the accordion error once", () => {
      const { result, updated, setBrkts, setAcdnErr } = runValidate(makeTwoBrkts());

      expect(result).toBe(true);
      expect(setBrkts).toHaveBeenCalledTimes(1);
      updated.forEach((brkt) => {
        expect(brkt.div_err).toBe("");
        expect(brkt.start_err).toBe("");
        expect(brkt.fee_err).toBe("");
        expect(brkt.errClassName).toBe("");
      });
      expect(setAcdnErr).toHaveBeenCalledTimes(1);
      expect(setAcdnErr).toHaveBeenCalledWith(noAcdnErr);
    });

    it("returns true for the mock brkts", () => {
      expect(runValidate(cloneDeep(mockTmntFullData.brkts)).result).toBe(true);
    });

    it("returns true for no brkts", () => {
      const { result, setAcdnErr } = runValidate([]);

      expect(result).toBe(true);
      expect(setAcdnErr).toHaveBeenCalledWith(noAcdnErr);
    });

    it("clears stale errors and red tabs from brkts that are now valid", () => {
      const { result, updated } = runValidate(
        makeTwoBrkts(
          { fee_err: "old", start_err: "old", div_err: "old", errClassName: objErrClassName },
          { fee_err: "old", errClassName: objErrClassName },
        ),
      );

      expect(result).toBe(true);
      updated.forEach((brkt) => {
        expect(brkt.fee_err).toBe("");
        expect(brkt.start_err).toBe("");
        expect(brkt.div_err).toBe("");
        expect(brkt.errClassName).toBe("");
      });
    });

    it.each([
      ["no division", { div_id: "" }, "div_err", divRequiredMsg],
      ["a fee below the minimum", { fee: "0" }, "fee_err", feeLowMsg],
      ["a fee above the maximum", { fee: String(maxMoney + 1) }, "fee_err", feeHighMsg],
      ["a start below 1", { start: 0 }, "start_err", startLowMsg],
      [
        "a start above the last start game",
        { start: maxStartGame + 1 },
        "start_err",
        startHighMsg(maxStartGame),
      ],
    ] as const)(
      "with %s, sets that error, the red tab and the accordion error",
      (_label, change, errField, msg) => {
        const brkt = makeBrkt(change);
        const { result, updated, setAcdnErr } = runValidate([brkt]);

        expect(result).toBe(false);
        expect(updated[0][errField]).toBe(msg);
        expect(updated[0].errClassName).toBe(objErrClassName);
        expect(setAcdnErr).toHaveBeenCalledWith(acdnErr(brkt, msg));
      },
    );

    it("sets the duplicate error on both brkts that share a division and start", () => {
      const [first, second] = makeTwoBrkts({}, { start: 1 });

      const { result, updated } = runValidate([first, second]);

      expect(result).toBe(false);
      // unlike duplicate names elsewhere, both brkts get the error
      expect(updated[0].start_err).toBe(duplicateMsg);
      expect(updated[1].start_err).toBe(duplicateMsg);
      expect(updated[0].errClassName).toBe(objErrClassName);
      expect(updated[1].errClassName).toBe(objErrClassName);
    });

    it("uses squadGames to work out the last start game", () => {
      // with 4 squad games, a 3-game bracket can start in game 1 or 2
      const games = defaultBrktGames + 1;
      const { updated } = runValidate([makeBrkt({ start: 3 })], games);

      expect(updated[0].start_err).toBe(startHighMsg(2));
    });

    it("sets the 'too few games' error instead of crashing when the squad has too few games", () => {
      const brkt = makeBrkt();
      // before the fix, validateBrkt returned null and this threw
      const { result, updated } = runValidate([brkt], defaultBrktGames - 1);

      expect(result).toBe(false);
      expect(updated[0].start_err).toBe(tooFewGamesMsg);
    });

    it("returns true with no brkts even when the squad has too few games", () => {
      expect(runValidate([], defaultBrktGames - 1).result).toBe(true);
    });

    it("only highlights the brkts that have errors", () => {
      const { updated } = runValidate(makeTwoBrkts({ fee: "0" }, {}));

      expect(updated[0].errClassName).toBe(objErrClassName);
      expect(updated[1].errClassName).toBe("");
    });

    it("sets the accordion error from the first invalid brkt, once", () => {
      const brkts = [
        makeBrkt({ id: "brk_a", start: 1 }),
        makeBrkt({ id: "brk_b", start: 2, fee: "0" }),
        makeBrkt({ id: "brk_c", start: maxStartGame + 1 }),
      ];

      const { updated, setAcdnErr } = runValidate(brkts);

      expect(updated[1].fee_err).toBe(feeLowMsg);
      expect(updated[2].start_err).toBe(startHighMsg(maxStartGame));
      expect(setAcdnErr).toHaveBeenCalledTimes(1);
      expect(setAcdnErr).toHaveBeenCalledWith(acdnErr(brkts[1], feeLowMsg));
    });

    it("puts the fee error ahead of the start error in the accordion", () => {
      // getBrktErrMsg, used while editing, ranks start ahead of fee instead
      const brkt = makeBrkt({ fee: "0", start: 0 });

      const { setAcdnErr } = runValidate([brkt]);

      expect(setAcdnErr).toHaveBeenCalledWith(acdnErr(brkt, feeLowMsg));
    });

    it("does not set or clear the accordion error when the first brkt already had an error", () => {
      // this is how the newBrktErrMsg check behaves today: if brkts[0] had an
      // error before validating, the accordion error is left as it was, even
      // though other brkts are invalid
      const { result, updated, setAcdnErr } = runValidate(
        makeTwoBrkts(
          { start: 0, start_err: startLowMsg, errClassName: objErrClassName },
          { fee: "0" },
        ),
      );

      expect(result).toBe(false);
      expect(updated[0].start_err).toBe(startLowMsg);
      expect(updated[1].fee_err).toBe(feeLowMsg);
      expect(setAcdnErr).not.toHaveBeenCalled();
    });

    it("keeps every brkt, in order, with only its error fields changed", () => {
      const brkts = makeTwoBrkts({ fee: "0" }, {});

      const { updated } = runValidate(brkts);

      expect(updated.map((b) => b.id)).toEqual([brktId1, brktId2]);
      updated.forEach((brkt, i) =>
        expect(brkt).toEqual({
          ...brkts[i],
          div_err: expect.any(String),
          start_err: expect.any(String),
          fee_err: expect.any(String),
          errClassName: expect.any(String),
        }),
      );
    });

    it("does not change the brkts passed in", () => {
      const brkts = makeTwoBrkts({ div_id: "" }, {});
      const before = cloneDeep(brkts);

      runValidate(brkts);

      expect(brkts).toEqual(before);
    });

    it.each([
      ["brkts", 0],
      ["setBrkts", 1],
      ["divs", 2],
      ["squadGames", 3],
      ["setAcdnErr", 4],
    ])("returns false without calling anything when %s is missing", (_label, index) => {
      const setBrkts = jest.fn();
      const setAcdnErr = jest.fn();
      const args: unknown[] = [makeTwoBrkts(), setBrkts, divs, squadGames, setAcdnErr];
      args[index] = null;

      const result = (validateBrkts as (...a: unknown[]) => boolean)(...args);

      expect(result).toBe(false);
      expect(setBrkts).not.toHaveBeenCalled();
      expect(setAcdnErr).not.toHaveBeenCalled();
    });

    it("returns false without calling anything when there are no divisions", () => {
      const setBrkts = jest.fn();
      const setAcdnErr = jest.fn();

      expect(validateBrkts(makeTwoBrkts(), setBrkts, [], squadGames, setAcdnErr)).toBe(false);
      expect(setBrkts).not.toHaveBeenCalled();
      expect(setAcdnErr).not.toHaveBeenCalled();
    });

    it.each([
      ["0", 0],
      ["NaN", NaN],
      ["a string", "abc"],
      ["more than maxGames", maxGames + 1],
    ])("returns false without calling anything when squadGames is %s", (_label, games) => {
      const setBrkts = jest.fn();
      const setAcdnErr = jest.fn();

      expect(
        validateBrkts(makeTwoBrkts(), setBrkts, divs, games as any, setAcdnErr),
      ).toBe(false);
      expect(setBrkts).not.toHaveBeenCalled();
      expect(setAcdnErr).not.toHaveBeenCalled();
    });
  });
});
