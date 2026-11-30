import { notFound } from "next/navigation";
import { isValidBtDbId } from "@/lib/validation/validation";
import { getRunTmntUrl } from "@/app/(private)/dataEntry/[tmntId]/runTmnt/runTmntUrl";

// test/app/(private)/dataEntry/[tmntId]/runTmnt/runTmntUrl.test.tsx

// notFound() throws a special error in Next.js; mimic that so the
// function stops at the same point it would in the app
jest.mock("next/navigation", () => ({
  ...jest.requireActual("next/navigation"),
  notFound: jest.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

// keep the real validation, but wrap it so calls can be checked
jest.mock("@/lib/validation/validation", () => {
  const actual = jest.requireActual("@/lib/validation/validation");
  return {
    ...actual,
    isValidBtDbId: jest.fn(actual.isValidBtDbId),
  };
});

const mockNotFound = notFound as unknown as jest.Mock;
const mockIsValidBtDbId = isValidBtDbId as unknown as jest.Mock;

describe("getRunTmntUrl", () => {
  const validTmntId = "tmt_d237a388a8fc4641a2e37233f1d6bebd";

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("valid tmntId", () => {
    it("returns the run tournament url", () => {
      expect(getRunTmntUrl(validTmntId)).toBe(
        `/dataEntry/${validTmntId}/runTmnt`
      );
    });

    it("does not call notFound", () => {
      getRunTmntUrl(validTmntId);
      expect(mockNotFound).not.toHaveBeenCalled();
    });

    it("validates the id with the 'tmt' prefix", () => {
      getRunTmntUrl(validTmntId);
      expect(mockIsValidBtDbId).toHaveBeenCalledTimes(1);
      expect(mockIsValidBtDbId).toHaveBeenCalledWith(validTmntId, "tmt");
    });

    it("returns a url without a trailing slash", () => {
      expect(getRunTmntUrl(validTmntId).endsWith("/")).toBe(false);
    });
  });

  describe("invalid tmntId", () => {
    const invalidIds: [string, string][] = [
      ["empty string", ""],
      ["random text", "bad"],
      ["prefix only", "tmt_"],
      ["wrong prefix", "usr_d237a388a8fc4641a2e37233f1d6bebd"],
      ["too short", "tmt_d237a388a8fc4641a2e37233f1d6beb"],
      ["too long", "tmt_d237a388a8fc4641a2e37233f1d6bebd1"],
      ["leading space", " tmt_d237a388a8fc4641a2e37233f1d6bebd"],
      ["trailing space", "tmt_d237a388a8fc4641a2e37233f1d6bebd "],
      ["contains a slash", "tmt_d237a388a8fc4641a2e37233f1d6/ebd"],
    ];

    it.each(invalidIds)("calls notFound for %s", (_label, badId) => {
      expect(() => getRunTmntUrl(badId)).toThrow("NEXT_NOT_FOUND");
      expect(mockNotFound).toHaveBeenCalledTimes(1);
    });

    it("does not return a url", () => {
      let result: string | undefined;
      try {
        result = getRunTmntUrl("bad");
      } catch {
        // expected
      }
      expect(result).toBeUndefined();
    });
  });
});