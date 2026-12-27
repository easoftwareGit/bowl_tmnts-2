// test/app/(private)/reports/[tmntId]/components/getRecapDiv.test.tsx
// tests for src/app/(private)/reports/[tmntId]/components/getRecapDiv.ts

import { getRecapDiv } from "@/app/(private)/reports/[tmntId]/components/getRecapDiv";
import {
  mockTmntFullData,
  playerId1,
} from "../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import type { divEntryType, divType } from "@/lib/types/types";

/** a division, only the id and hdcp_per matter to getRecapDiv */
const makeDiv = (id: string, hdcp_per: number): divType => ({
  ...mockTmntFullData.divs[0],
  id,
  hdcp_per,
});

const scratch1 = makeDiv("div_scratch1", 0);
const scratch2 = makeDiv("div_scratch2", 0);
const hdcp1 = makeDiv("div_hdcp1", 0.9);
const hdcp2 = makeDiv("div_hdcp2", 0.9);

/** all divisions, in sort order */
const divs = [scratch1, hdcp1, scratch2, hdcp2];

/** player 1's division entries, one for each division id */
const enter = (...divIds: string[]): divEntryType[] =>
  divIds.map((divId, i) => ({
    ...mockTmntFullData.divEntries[0],
    id: `den_${i + 1}`,
    player_id: playerId1,
    div_id: divId,
  }));

describe("getRecapDiv", () => {
  describe("player in one division", () => {
    it("returns the scratch division", () => {
      expect(getRecapDiv(divs, enter(scratch1.id))).toBe(scratch1);
    });

    it("returns the handicap division", () => {
      expect(getRecapDiv(divs, enter(hdcp1.id))).toBe(hdcp1);
    });

    it("returns the entered division, not the first division", () => {
      expect(getRecapDiv(divs, enter(scratch2.id))).toBe(scratch2);
      expect(getRecapDiv(divs, enter(hdcp2.id))).toBe(hdcp2);
    });
  });

  describe("player in scratch and handicap divisions", () => {
    it("returns the handicap division when scratch is sorted first", () => {
      expect(
        getRecapDiv([scratch1, hdcp1], enter(scratch1.id, hdcp1.id)),
      ).toBe(hdcp1);
    });

    it("returns the handicap division when handicap is sorted first", () => {
      expect(
        getRecapDiv([hdcp1, scratch1], enter(scratch1.id, hdcp1.id)),
      ).toBe(hdcp1);
    });

    it("returns the handicap division when there is only one among many", () => {
      expect(
        getRecapDiv(divs, enter(scratch1.id, scratch2.id, hdcp2.id)),
      ).toBe(hdcp2);
    });
  });

  describe("player in more than one division of the same kind", () => {
    it("returns the first scratch division in sort order, not entry order", () => {
      expect(getRecapDiv(divs, enter(scratch2.id, scratch1.id))).toBe(scratch1);
    });

    it("returns the first handicap division in sort order, not entry order", () => {
      // like under age 50 and age 50+
      expect(getRecapDiv(divs, enter(hdcp2.id, hdcp1.id))).toBe(hdcp1);
    });
  });

  describe("hdcp_per", () => {
    it("treats any hdcp_per over 0 as handicap", () => {
      const smallHdcp = makeDiv("div_small", 0.01);
      expect(
        getRecapDiv([scratch1, smallHdcp], enter(scratch1.id, smallHdcp.id)),
      ).toBe(smallHdcp);
    });

    it("treats a negative hdcp_per as scratch", () => {
      const negative = makeDiv("div_negative", -0.5);
      expect(
        getRecapDiv([scratch1, negative], enter(scratch1.id, negative.id)),
      ).toBe(scratch1);
    });
  });

  describe("no division", () => {
    it("returns undefined when the player has no division entries", () => {
      expect(getRecapDiv(divs, [])).toBeUndefined();
    });

    it("returns undefined when there are no divisions", () => {
      expect(getRecapDiv([], enter(scratch1.id))).toBeUndefined();
    });

    it("returns undefined when the entered division does not exist", () => {
      expect(getRecapDiv(divs, enter("div_unknown"))).toBeUndefined();
    });

    it("skips an entry for a division that does not exist", () => {
      expect(getRecapDiv(divs, enter("div_unknown", scratch1.id))).toBe(scratch1);
    });
  });

  it("does not change the divisions or the division entries", () => {
    const testDivs = [...divs];
    const entries = enter(hdcp2.id, scratch1.id);
    const entriesBefore = [...entries];

    getRecapDiv(testDivs, entries);

    expect(testDivs).toEqual(divs);
    expect(entries).toEqual(entriesBefore);
  });
});