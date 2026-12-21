// test/app/(private)/dataEntry/tmnts/oneToNDivs/oneToNDivs.validate.test.tsx
// tests for src/app/(private)/dataEntry/tmntForm/oneToNDivs.tsx validateDivs()
import { validateDivs } from "@/app/(private)/dataEntry/tmntForm/oneToNDivs";
import type { divType, AcdnErrType } from "@/lib/types/types";
import {
  divId1,
  divId2,
  mockTmntFullData,
} from "../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import {
  acdnErrClassName,
  getAcdnErrMsg,
  noAcdnErr,
  objErrClassName,
} from "@/app/(private)/dataEntry/tmntForm/errors";
import {
  maxHdcpPer,
  maxHdcpFrom,
  minHdcpPer,
  minHdcpFrom,
} from "@/lib/validation/constants";
import { formatValuePercent2Dec } from "@/lib/currency/formatValue";
import { cloneDeep } from "lodash";

// ---------------------------------------------------------------------------
// expected messages, built the same way validateDivs builds them
// ---------------------------------------------------------------------------
const nameRequiredMsg = "Div Name is required";
const nameUsedMsg = (name: string) => `"${name}" has already been used.`;
const hdcpPerLowMsg =
  "Hdcp % cannot be less than " + formatValuePercent2Dec(minHdcpPer);
const hdcpPerHighMsg =
  "Hdcp % cannot be more than " + formatValuePercent2Dec(maxHdcpPer);
const hdcpFromLowMsg = "Hdcp From cannot be less than " + minHdcpFrom;
const hdcpFromHighMsg = "Hdcp From cannot be more than " + maxHdcpFrom;

const acdnErr = (objName: string, errMsg: string): AcdnErrType => ({
  errClassName: acdnErrClassName,
  message: getAcdnErrMsg(objName, errMsg),
});

const midHdcpPer = (minHdcpPer + maxHdcpPer) / 2;
const midHdcpFrom = Math.floor((minHdcpFrom + maxHdcpFrom) / 2);

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

/** a valid div with no errors; override any field */
const makeDiv = (overrides: Partial<divType> = {}): divType => ({
  ...mockTmntFullData.divs[0],
  hdcp_per: midHdcpPer,
  hdcp_from: midHdcpFrom,
  div_name_err: "",
  hdcp_per_err: "",
  hdcp_from_err: "",
  errClassName: "",
  ...overrides,
});

/** two valid divs with different ids, names and sort orders */
const makeTwoDivs = (
  first: Partial<divType> = {},
  second: Partial<divType> = {},
): [divType, divType] => [
  makeDiv({ id: divId1, div_name: "Scratch", sort_order: 1, ...first }),
  makeDiv({ id: divId2, div_name: "Hdcp", sort_order: 2, ...second }),
];

/** runs validateDivs and returns what it passed to its setters */
const runValidate = (divs: divType[]) => {
  const setDivs = jest.fn() as jest.Mock<void, [divType[]]>;
  const setAcdnErr = jest.fn() as jest.Mock<void, [AcdnErrType]>;

  const result = validateDivs(divs, setDivs, setAcdnErr);

  expect(setDivs).toHaveBeenCalledTimes(1);
  const updated = setDivs.mock.calls[0][0];
  return { result, updated, setAcdnErr };
};

// ---------------------------------------------------------------------------

describe("OneToNDivs - validateDivs", () => {
  describe("all valid", () => {
    it("returns true, leaves every error blank and clears the accordion error once", () => {
      const { result, updated, setAcdnErr } = runValidate(makeTwoDivs());

      expect(result).toBe(true);
      updated.forEach((div) => {
        expect(div.div_name_err).toBe("");
        expect(div.hdcp_per_err).toBe("");
        expect(div.hdcp_from_err).toBe("");
        expect(div.errClassName).toBe("");
      });
      expect(setAcdnErr).toHaveBeenCalledTimes(1);
      expect(setAcdnErr).toHaveBeenCalledWith(noAcdnErr);
    });

    it("returns true for an empty array", () => {
      const { result, updated, setAcdnErr } = runValidate([]);

      expect(result).toBe(true);
      expect(updated).toEqual([]);
      expect(setAcdnErr).toHaveBeenCalledWith(noAcdnErr);
    });

    it("clears stale errors and the red highlight from a div that is now valid", () => {
      const divs = [
        makeDiv({
          div_name_err: nameRequiredMsg,
          hdcp_per_err: hdcpPerLowMsg,
          hdcp_from_err: hdcpFromHighMsg,
          errClassName: objErrClassName,
        }),
      ];

      const { result, updated, setAcdnErr } = runValidate(divs);

      expect(result).toBe(true);
      expect(updated[0].div_name_err).toBe("");
      expect(updated[0].hdcp_per_err).toBe("");
      expect(updated[0].hdcp_from_err).toBe("");
      expect(updated[0].errClassName).toBe("");
      expect(setAcdnErr).toHaveBeenCalledWith(noAcdnErr);
    });

    it("accepts a div name with spaces around it", () => {
      const { result, updated } = runValidate([
        makeDiv({ div_name: "  Scratch  " }),
      ]);

      expect(result).toBe(true);
      expect(updated[0].div_name_err).toBe("");
    });

    it.each([
      ["minimum", minHdcpPer, minHdcpFrom],
      ["maximum", maxHdcpPer, maxHdcpFrom],
    ])(
      "accepts hdcp_per and hdcp_from exactly at the %s",
      (_label, hdcpPer, hdcpFrom) => {
        const { result, updated } = runValidate([
          makeDiv({ hdcp_per: hdcpPer, hdcp_from: hdcpFrom }),
        ]);

        expect(result).toBe(true);
        expect(updated[0].hdcp_per_err).toBe("");
        expect(updated[0].hdcp_from_err).toBe("");
        expect(updated[0].errClassName).toBe("");
      },
    );
  });

  describe("div name", () => {
    it.each([
      ["empty", ""],
      ["only spaces", "   "],
    ])("sets the required error when the name is %s", (_label, name) => {
      const { result, updated, setAcdnErr } = runValidate([
        makeDiv({ div_name: name }),
      ]);

      expect(result).toBe(false);
      expect(updated[0].div_name_err).toBe(nameRequiredMsg);
      expect(updated[0].errClassName).toBe(objErrClassName);
      // a blank name has nothing to show, so the accordion says "Divisions"
      expect(setAcdnErr).toHaveBeenCalledWith(
        acdnErr("Divisions", nameRequiredMsg),
      );
    });

    it("sets the duplicate error on the later div only", () => {
      const divs = makeTwoDivs(
        { div_name: "Doubles" },
        { div_name: "Doubles" },
      );

      const { result, updated, setAcdnErr } = runValidate(divs);

      expect(result).toBe(false);
      expect(updated[0].div_name_err).toBe("");
      expect(updated[0].errClassName).toBe("");
      expect(updated[1].div_name_err).toBe(nameUsedMsg("Doubles"));
      expect(updated[1].errClassName).toBe(objErrClassName);
      expect(setAcdnErr).toHaveBeenCalledWith(
        acdnErr("Doubles", nameUsedMsg("Doubles")),
      );
    });

    it("finds duplicates regardless of case and extra spaces", () => {
      const divs = makeTwoDivs(
        { div_name: "Senior Scratch" },
        { div_name: "  senior   SCRATCH " },
      );

      const { updated } = runValidate(divs);

      expect(updated[1].div_name_err).toBe(
        nameUsedMsg("  senior   SCRATCH "),
      );
    });
  });

  describe("hdcp % and hdcp from", () => {
    it("sets both 'less than' errors when both values are below the minimum", () => {
      const { result, updated, setAcdnErr } = runValidate([
        makeDiv({
          div_name: "Low",
          hdcp_per: minHdcpPer - 0.01,
          hdcp_from: minHdcpFrom - 1,
        }),
      ]);

      expect(result).toBe(false);
      expect(updated[0].hdcp_per_err).toBe(hdcpPerLowMsg);
      expect(updated[0].hdcp_from_err).toBe(hdcpFromLowMsg);
      expect(updated[0].errClassName).toBe(objErrClassName);
      // the accordion shows the first error found
      expect(setAcdnErr).toHaveBeenCalledTimes(1);
      expect(setAcdnErr).toHaveBeenCalledWith(acdnErr("Low", hdcpPerLowMsg));
    });

    it("sets both 'more than' errors when both values are above the maximum", () => {
      const { result, updated, setAcdnErr } = runValidate([
        makeDiv({
          div_name: "High",
          hdcp_per: maxHdcpPer + 0.01,
          hdcp_from: maxHdcpFrom + 1,
        }),
      ]);

      expect(result).toBe(false);
      expect(updated[0].hdcp_per_err).toBe(hdcpPerHighMsg);
      expect(updated[0].hdcp_from_err).toBe(hdcpFromHighMsg);
      expect(updated[0].errClassName).toBe(objErrClassName);
      expect(setAcdnErr).toHaveBeenCalledWith(acdnErr("High", hdcpPerHighMsg));
    });

    it("checks hdcp from on its own when hdcp % is valid", () => {
      const { updated, setAcdnErr } = runValidate([
        makeDiv({ div_name: "From", hdcp_from: maxHdcpFrom + 1 }),
      ]);

      expect(updated[0].hdcp_per_err).toBe("");
      expect(updated[0].hdcp_from_err).toBe(hdcpFromHighMsg);
      expect(setAcdnErr).toHaveBeenCalledWith(acdnErr("From", hdcpFromHighMsg));
    });
  });

  describe("several errors", () => {
    it("sets every error on a div, and the accordion shows the name error first", () => {
      const { updated, setAcdnErr } = runValidate([
        makeDiv({
          div_name: "",
          hdcp_per: maxHdcpPer + 0.01,
          hdcp_from: minHdcpFrom - 1,
        }),
      ]);

      expect(updated[0].div_name_err).toBe(nameRequiredMsg);
      expect(updated[0].hdcp_per_err).toBe(hdcpPerHighMsg);
      expect(updated[0].hdcp_from_err).toBe(hdcpFromLowMsg);
      expect(setAcdnErr).toHaveBeenCalledTimes(1);
      expect(setAcdnErr).toHaveBeenCalledWith(
        acdnErr("Divisions", nameRequiredMsg),
      );
    });

    it("sets errors on every invalid div, and the accordion shows the first div's error", () => {
      const divs = makeTwoDivs(
        { div_name: "" },
        { div_name: "Hdcp Too Big", hdcp_per: maxHdcpPer + 0.01 },
      );

      const { result, updated, setAcdnErr } = runValidate(divs);

      expect(result).toBe(false);
      expect(updated[0].div_name_err).toBe(nameRequiredMsg);
      expect(updated[0].errClassName).toBe(objErrClassName);
      expect(updated[1].hdcp_per_err).toBe(hdcpPerHighMsg);
      expect(updated[1].errClassName).toBe(objErrClassName);
      expect(setAcdnErr).toHaveBeenCalledTimes(1);
      expect(setAcdnErr).toHaveBeenCalledWith(
        acdnErr("Divisions", nameRequiredMsg),
      );
    });

    it("clears a fixed div's stale errors while reporting another div's error", () => {
      const divs = makeTwoDivs(
        { div_name_err: nameRequiredMsg, errClassName: objErrClassName },
        { div_name: "Still Invalid", hdcp_per: maxHdcpPer + 0.01 },
      );

      const { result, updated, setAcdnErr } = runValidate(divs);

      expect(result).toBe(false);
      expect(updated[0].div_name_err).toBe("");
      expect(updated[0].errClassName).toBe("");
      expect(updated[1].hdcp_per_err).toBe(hdcpPerHighMsg);
      expect(updated[1].errClassName).toBe(objErrClassName);
      expect(setAcdnErr).toHaveBeenCalledTimes(1);
      expect(setAcdnErr).toHaveBeenCalledWith(
        acdnErr("Still Invalid", hdcpPerHighMsg),
      );
    });

    it("only highlights the divs that have errors", () => {
      const divs = makeTwoDivs({ hdcp_per: maxHdcpPer + 0.01 }, {});

      const { updated } = runValidate(divs);

      expect(updated[0].errClassName).toBe(objErrClassName);
      expect(updated[1].errClassName).toBe("");
    });
  });

  describe("what it passes to setDivs", () => {
    it("keeps every div, in order, with its other fields unchanged", () => {
      const divs = makeTwoDivs({ hdcp_per: maxHdcpPer + 0.01 }, {});

      const { updated } = runValidate(divs);

      expect(updated.map((d) => d.id)).toEqual([divId1, divId2]);
      // only the 4 error fields may differ
      updated.forEach((div, i) =>
        expect(div).toEqual({
          ...divs[i],
          div_name_err: expect.any(String),
          hdcp_per_err: expect.any(String),
          hdcp_from_err: expect.any(String),
          errClassName: expect.any(String),
        }),
      );
    });

    it("does not change the divs passed in", () => {
      const divs = makeTwoDivs({ div_name: "" }, {});
      const before = cloneDeep(divs);

      const { updated } = runValidate(divs);

      expect(divs).toEqual(before);
      expect(updated[0]).not.toBe(divs[0]);
    });
  });
});

