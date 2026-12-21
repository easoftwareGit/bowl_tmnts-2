// test/app/(private)/dataEntry/tmnts/tmntTools.test.tsx
// tests for src/app/(private)/dataEntry/tmntForm/tmntTools.tsx
import {
  getBlankTmntFullData,
  getSquadStage,
} from "@/app/(private)/dataEntry/tmntForm/tmntTools";
import { SquadStage } from "@prisma/client";
import { getJustStage } from "@/lib/db/stages/dbStages";
import {
  blankDiv,
  blankEvent,
  blankFullStage,
  blankSquad,
  blankTmnt,
  initDiv,
  initEvent,
  initSquad,
  initTmnt,
} from "@/lib/db/initVals";

// mock btDbUuid so ids are predictable: "<prefix>_<n>"
// (a plain function, not jest.fn, so a resetMocks setting can't wipe it)
jest.mock("@/lib/uuid", () => {
  let counters: Record<string, number> = {};
  let totalCalls = 0;

  return {
    __esModule: true,
    btDbUuid: (prefix: string) => {
      totalCalls++;
      counters[prefix] = (counters[prefix] ?? 0) + 1;
      return `${prefix}_${counters[prefix]}`;
    },
    // test helpers, not used in app code
    __resetCounters: () => {
      counters = {};
      totalCalls = 0;
    },
    __totalCalls: () => totalCalls,
  };
});

// mock getJustStage so getSquadStage doesn't hit the real DB layer
jest.mock("@/lib/db/stages/dbStages", () => ({
  __esModule: true,
  getJustStage: jest.fn(),
}));

const uuidMod = jest.requireMock("@/lib/uuid") as {
  __resetCounters: () => void;
  __totalCalls: () => number;
};

const mockGetJustStage = getJustStage as jest.MockedFunction<
  typeof getJustStage
>;
type JustStageResult = Awaited<ReturnType<typeof getJustStage>>;
const stageResult = (stage: SquadStage) =>
  ({ stage }) as unknown as JustStageResult;

describe("tmntTools.tsx", () => {
  beforeEach(() => {
    uuidMod.__resetCounters();
    jest.clearAllMocks();
  });

  describe("getBlankTmntFullData - initialize = true (default)", () => {
    it("returns empty arrays for all entry and result data", () => {
      const blank = getBlankTmntFullData();

      expect(blank.brktEntries).toEqual([]);
      expect(blank.brktSeeds).toEqual([]);
      expect(blank.divEntries).toEqual([]);
      expect(blank.elimEntries).toEqual([]);
      expect(blank.oneBrkts).toEqual([]);
      expect(blank.players).toEqual([]);
      expect(blank.potEntries).toEqual([]);
      expect(blank.moneys).toEqual([]);
    });

    it("returns empty brkts, elims and pots", () => {
      const blank = getBlankTmntFullData();

      expect(blank.brkts).toEqual([]);
      expect(blank.elims).toEqual([]);
      expect(blank.pots).toEqual([]);
    });

    it("uses the initialize values for tmnt, event, div, squad and stage, plus ids", () => {
      const blank = getBlankTmntFullData();

      expect(blank.tmnt).toEqual({ ...initTmnt, id: blank.tmnt.id });
      expect(blank.events).toEqual([
        { ...initEvent, id: blank.events[0].id, tmnt_id: blank.tmnt.id },
      ]);
      expect(blank.divs).toEqual([
        { ...initDiv, id: blank.divs[0].id, tmnt_id: blank.tmnt.id },
      ]);
      expect(blank.squads).toEqual([
        { ...initSquad, id: blank.squads[0].id, event_id: blank.events[0].id },
      ]);
      expect(blank.stage).toEqual({
        ...blankFullStage,
        id: blank.stage.id,
        squad_id: blank.squads[0].id,
      });
    });

    it("creates lanes 1 and 2, both in use", () => {
      const blank = getBlankTmntFullData();

      expect(blank.lanes).toHaveLength(2);
      expect(blank.lanes.map((l) => l.lane_number)).toEqual([1, 2]);
      expect(blank.lanes.every((l) => l.in_use)).toBe(true);
    });

    it("assigns ids with the right prefixes", () => {
      const blank = getBlankTmntFullData();

      expect(blank.tmnt.id).toMatch(/^tmt_/);
      expect(blank.events[0].id).toMatch(/^evt_/);
      expect(blank.divs[0].id).toMatch(/^div_/);
      expect(blank.squads[0].id).toMatch(/^sqd_/);
      expect(blank.stage.id).toMatch(/^stg_/);
      blank.lanes.forEach((lane) => expect(lane.id).toMatch(/^lan_/));
    });

    it("gives every object a different id", () => {
      const blank = getBlankTmntFullData();
      const ids = [
        blank.tmnt.id,
        blank.events[0].id,
        blank.divs[0].id,
        blank.squads[0].id,
        blank.stage.id,
        ...blank.lanes.map((l) => l.id),
      ];

      expect(new Set(ids).size).toBe(ids.length);
    });

    it("links every foreign key to the matching parent id", () => {
      const blank = getBlankTmntFullData();
      const squadId = blank.squads[0].id;

      expect(blank.events[0].tmnt_id).toBe(blank.tmnt.id);
      expect(blank.divs[0].tmnt_id).toBe(blank.tmnt.id);
      expect(blank.squads[0].event_id).toBe(blank.events[0].id);
      // the old code set this before regenerating the squad id, leaving a stale id
      expect(blank.stage.squad_id).toBe(squadId);
      blank.lanes.forEach((lane) => expect(lane.squad_id).toBe(squadId));
    });

    it("returns new ids and new objects on each call", () => {
      const a = getBlankTmntFullData();
      const b = getBlankTmntFullData();

      expect(a.tmnt.id).not.toBe(b.tmnt.id);
      expect(a.events[0].id).not.toBe(b.events[0].id);
      expect(a.divs[0].id).not.toBe(b.divs[0].id);
      expect(a.squads[0].id).not.toBe(b.squads[0].id);
      expect(a.stage.id).not.toBe(b.stage.id);
      expect(a.lanes[0].id).not.toBe(b.lanes[0].id);

      expect(a.tmnt).not.toBe(b.tmnt);
      expect(a.stage).not.toBe(b.stage);
      expect(a.events[0]).not.toBe(b.events[0]);
      expect(a.divs[0]).not.toBe(b.divs[0]);
      expect(a.squads[0]).not.toBe(b.squads[0]);
      expect(a.lanes[0]).not.toBe(b.lanes[0]);
    });

    it("does not share brkts, elims or pots arrays between calls", () => {
      const a = getBlankTmntFullData();
      const b = getBlankTmntFullData();

      expect(a.brkts).not.toBe(b.brkts);
      expect(a.elims).not.toBe(b.elims);
      expect(a.pots).not.toBe(b.pots);
    });

    it("changing the result does not change initVals or the next result", () => {
      const tmntName = initTmnt.tmnt_name;
      const eventName = initEvent.event_name;

      const blank = getBlankTmntFullData();
      blank.tmnt.tmnt_name = "changed";
      blank.events[0].event_name = "changed";
      blank.pots.push({} as (typeof blank.pots)[number]);

      expect(initTmnt.tmnt_name).toBe(tmntName);
      expect(initEvent.event_name).toBe(eventName);
      expect(getBlankTmntFullData().pots).toEqual([]);
    });
  });

  describe("getBlankTmntFullData - initialize = false", () => {
    it("uses the blank values for tmnt, event, div, squad and stage", () => {
      const blank = getBlankTmntFullData(false);

      expect(blank.tmnt).toEqual(blankTmnt);
      expect(blank.events).toEqual([blankEvent]);
      expect(blank.divs).toEqual([blankDiv]);
      expect(blank.squads).toEqual([blankSquad]);
      expect(blank.stage).toEqual(blankFullStage);
    });

    it("leaves ids, foreign keys and dates blank", () => {
      const blank = getBlankTmntFullData(false);

      expect(blank.tmnt.id).toBe("");
      expect(blank.tmnt.start_date_str).toBe("");
      expect(blank.tmnt.end_date_str).toBe("");
      expect(blank.events[0].id).toBe("");
      expect(blank.events[0].tmnt_id).toBe("");
      expect(blank.divs[0].id).toBe("");
      expect(blank.divs[0].tmnt_id).toBe("");
      expect(blank.squads[0].id).toBe("");
      expect(blank.squads[0].event_id).toBe("");
      expect(blank.stage.id).toBe("");
      expect(blank.stage.squad_id).toBe("");
    });

    it("returns no lanes and empty entry arrays", () => {
      const blank = getBlankTmntFullData(false);

      expect(blank.lanes).toEqual([]);
      expect(blank.brktEntries).toEqual([]);
      expect(blank.brktSeeds).toEqual([]);
      expect(blank.divEntries).toEqual([]);
      expect(blank.elimEntries).toEqual([]);
      expect(blank.oneBrkts).toEqual([]);
      expect(blank.players).toEqual([]);
      expect(blank.potEntries).toEqual([]);
      expect(blank.moneys).toEqual([]);
    });

    it("does not generate any ids", () => {
      getBlankTmntFullData(false);
      expect(uuidMod.__totalCalls()).toBe(0);
    });

    it("does not share objects or arrays with initVals", () => {
      const blank = getBlankTmntFullData(false);

      expect(blank.tmnt).not.toBe(blankTmnt);
      expect(blank.events[0]).not.toBe(blankEvent);
      expect(blank.divs[0]).not.toBe(blankDiv);
      expect(blank.squads[0]).not.toBe(blankSquad);
      expect(blank.stage).not.toBe(blankFullStage);
    });

    it("returns empty brkts, elims and pots", () => {
      const blank = getBlankTmntFullData(false);

      expect(blank.brkts).toEqual([]);
      expect(blank.elims).toEqual([]);
      expect(blank.pots).toEqual([]);
    });
  });

  describe("getSquadStage", () => {
    it("calls getJustStage once with the squad id and returns its stage", async () => {
      mockGetJustStage.mockResolvedValueOnce(stageResult(SquadStage.ENTRIES));

      const result = await getSquadStage("sqd_123");

      expect(mockGetJustStage).toHaveBeenCalledTimes(1);
      expect(mockGetJustStage).toHaveBeenCalledWith("sqd_123");
      expect(result).toBe(SquadStage.ENTRIES);
    });

    it.each(Object.values(SquadStage))("returns %s unchanged", async (stage) => {
      mockGetJustStage.mockResolvedValueOnce(stageResult(stage));
      await expect(getSquadStage("sqd_123")).resolves.toBe(stage);
    });

    it.each([null, undefined])(
      "returns SquadStage.ERROR when getJustStage returns %p",
      async (value) => {
        mockGetJustStage.mockResolvedValueOnce(
          value as unknown as JustStageResult,
        );
        await expect(getSquadStage("sqd_456")).resolves.toBe(SquadStage.ERROR);
      },
    );

    it("passes on errors thrown by getJustStage", async () => {
      mockGetJustStage.mockRejectedValueOnce(new Error("DB failure"));
      await expect(getSquadStage("sqd_999")).rejects.toThrow("DB failure");
    });
  });
});
