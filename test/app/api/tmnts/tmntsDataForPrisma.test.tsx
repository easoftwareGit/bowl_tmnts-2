// test/app/api/tmnts/tmntsDataForPrisma.test.tsx
// tests for tmntsDataForPrisma
import { mockTmntFullData } from "../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import {
  tmntDataForPrisma,
  tmntFullDataForPrisma,
} from "@/app/api/tmnts/tmntDataForPrisma";
import { startOfDayFromString } from "@/lib/dateTools";
import type {
  brktEntryType,
  tmntFullDataForPrismaType,
  tmntFullType,
  tmntMoneyType,
  tmntType,
  squadType,
} from "@/lib/types/types";
import { MoneyCategory, MoneyFlow } from "@prisma/client";

const mock = mockTmntFullData;

// Expected dates are computed with the same helper the source uses, so the
// tests do not depend on the time zone of the machine running Jest.
const expectedStartDate = startOfDayFromString(mock.tmnt.start_date_str);
const expectedEndDate = startOfDayFromString(mock.tmnt.end_date_str);

/** Runs the full conversion and fails the test if it did not succeed */
const convertFull = (data: tmntFullType = mock): tmntFullDataForPrismaType => {
  const result = tmntFullDataForPrisma(data);
  if (!result.ok) {
    throw new Error(`expected conversion to succeed, got: ${result.error}`);
  }
  return result.data;
};

/** Runs the full conversion and returns the error message, failing if it succeeded */
const convertError = (data: tmntFullType): string => {
  const result = tmntFullDataForPrisma(data);
  if (result.ok) {
    throw new Error("expected conversion to fail, but it succeeded");
  }
  return result.error;
};

describe("tmntDataForPrisma", () => {
  describe("mock data sanity", () => {
    // If any of these arrays is empty, the per-item checks below would pass
    // without checking anything.
    it("has at least one item in every converted collection", () => {
      expect(mock.events.length).toBeGreaterThan(0);
      expect(mock.divs.length).toBeGreaterThan(0);
      expect(mock.squads.length).toBeGreaterThan(0);
      expect(mock.pots.length).toBeGreaterThan(0);
      expect(mock.brkts.length).toBeGreaterThan(0);
      expect(mock.elims.length).toBeGreaterThan(0);
      expect(mock.players.length).toBeGreaterThan(0);
      expect(mock.divEntries.length).toBeGreaterThan(0);
      expect(mock.potEntries.length).toBeGreaterThan(0);
      expect(mock.brktEntries.length).toBeGreaterThan(0);
      expect(mock.elimEntries.length).toBeGreaterThan(0);
      expect(mock.moneys.length).toBeGreaterThan(0);
    });

    it("has a boolean max_score_300 on the tmnt", () => {
      expect(typeof mock.tmnt.max_score_300).toBe("boolean");
    });

    it("has valid tmnt dates", () => {
      expect(expectedStartDate).toBeInstanceOf(Date);
      expect(expectedEndDate).toBeInstanceOf(Date);
    });
  });

  describe("tmntDataForPrisma()", () => {
    it("converts a valid tmnt", () => {
      const result = tmntDataForPrisma(mock.tmnt);
      expect(result).toEqual({
        id: mock.tmnt.id,
        tmnt_name: mock.tmnt.tmnt_name,
        start_date: expectedStartDate,
        end_date: expectedEndDate,
        user_id: mock.tmnt.user_id,
        bowl_id: mock.tmnt.bowl_id,
        max_score_300: mock.tmnt.max_score_300,
      });
    });

    it.each([true, false])("converts max_score_300 when it is %p", (maxScore300) => {
      const tmnt: tmntType = { ...mock.tmnt, max_score_300: maxScore300 };
      expect(tmntDataForPrisma(tmnt)?.max_score_300).toBe(maxScore300);
    });

    it.each([
      ["null", null],
      ["undefined", undefined],
      ["a string", "true"],
      ["a number", 1],
    ])("returns null when max_score_300 is %s", (_label, maxScore300) => {
      const tmnt = { ...mock.tmnt, max_score_300: maxScore300 } as unknown as tmntType;
      expect(tmntDataForPrisma(tmnt)).toBeNull();
    });

    it("returns Date objects for start_date and end_date", () => {
      const result = tmntDataForPrisma(mock.tmnt);
      expect(result?.start_date).toBeInstanceOf(Date);
      expect(result?.end_date).toBeInstanceOf(Date);
    });

    it("does not include the date string fields", () => {
      const result = tmntDataForPrisma(mock.tmnt);
      expect(result).not.toHaveProperty("start_date_str");
      expect(result).not.toHaveProperty("end_date_str");
    });

    it("does not include UI-only fields (error messages, bowl object)", () => {
      const result = tmntDataForPrisma(mock.tmnt);
      expect(result).not.toHaveProperty("tmnt_name_err");
      expect(result).not.toHaveProperty("bowl_id_err");
      expect(result).not.toHaveProperty("start_date_err");
      expect(result).not.toHaveProperty("end_date_err");
      expect(result).not.toHaveProperty("bowl");
    });

    it("returns null for null or undefined", () => {
      expect(tmntDataForPrisma(null as unknown as tmntType)).toBeNull();
      expect(tmntDataForPrisma(undefined as unknown as tmntType)).toBeNull();
    });

    it("returns null for a non-object", () => {
      expect(tmntDataForPrisma("tmnt" as unknown as tmntType)).toBeNull();
    });

    it("returns null when start_date_str is invalid", () => {
      const tmnt = { ...mock.tmnt, start_date_str: "not-a-date" };
      expect(tmntDataForPrisma(tmnt)).toBeNull();
    });

    it("returns null when end_date_str is invalid", () => {
      const tmnt = { ...mock.tmnt, end_date_str: "" };
      expect(tmntDataForPrisma(tmnt)).toBeNull();
    });

    it("returns null when a date string is not a string", () => {
      const noStart = { ...mock.tmnt, start_date_str: undefined } as unknown as tmntType;
      const numEnd = { ...mock.tmnt, end_date_str: 20250901 } as unknown as tmntType;
      expect(tmntDataForPrisma(noStart)).toBeNull();
      expect(tmntDataForPrisma(numEnd)).toBeNull();
    });
  });

  describe("tmntFullDataForPrisma()", () => {
    describe("valid data", () => {
      it("returns ok: true", () => {
        expect(tmntFullDataForPrisma(mock).ok).toBe(true);
      });

      it("converts tmnt", () => {
        const result = convertFull();
        expect(result.tmntData).toEqual(tmntDataForPrisma(mock.tmnt));
      });

      it.each([true, false])("carries tmnt max_score_300 = %p through", (maxScore300) => {
        const data: tmntFullType = {
          ...mock,
          tmnt: { ...mock.tmnt, max_score_300: maxScore300 },
        };
        expect(convertFull(data).tmntData.max_score_300).toBe(maxScore300);
      });

      it("converts every event", () => {
        const result = convertFull();
        expect(result.eventsData).toHaveLength(mock.events.length);
        mock.events.forEach((event, i) => {
          expect(result.eventsData[i]).toEqual({
            id: event.id,
            tmnt_id: event.tmnt_id,
            event_name: event.event_name,
            team_size: event.team_size,
            games: event.games,
            entry_fee: event.entry_fee,
            lineage: event.lineage,
            prize_fund: event.prize_fund,
            other: event.other,
            expenses: event.expenses,
            added_money: event.added_money,
            sort_order: event.sort_order,
          });
        });
      });

      it("converts every div", () => {
        const result = convertFull();
        expect(result.divsData).toHaveLength(mock.divs.length);
        mock.divs.forEach((div, i) => {
          expect(result.divsData[i]).toEqual({
            id: div.id,
            tmnt_id: div.tmnt_id,
            div_name: div.div_name,
            hdcp_per: div.hdcp_per,
            hdcp_from: div.hdcp_from,
            int_hdcp: div.int_hdcp,
            hdcp_for: div.hdcp_for,
            sort_order: div.sort_order,
          });
        });
      });

      it("converts every squad, with squad_date as a Date", () => {
        const result = convertFull();
        expect(result.squadsData).toHaveLength(mock.squads.length);
        mock.squads.forEach((squad, i) => {
          expect(result.squadsData[i]).toEqual({
            id: squad.id,
            event_id: squad.event_id,
            squad_name: squad.squad_name,
            games: squad.games,
            lane_count: squad.lane_count,
            starting_lane: squad.starting_lane,
            squad_date: startOfDayFromString(squad.squad_date_str),
            squad_time: squad.squad_time,
            sort_order: squad.sort_order,
          });
          expect(result.squadsData[i].squad_date).toBeInstanceOf(Date);
          expect(result.squadsData[i]).not.toHaveProperty("squad_date_str");
        });
      });

      it("converts every pot", () => {
        const result = convertFull();
        expect(result.potsData).toHaveLength(mock.pots.length);
        mock.pots.forEach((pot, i) => {
          expect(result.potsData[i]).toEqual({
            id: pot.id,
            squad_id: pot.squad_id,
            div_id: pot.div_id,
            fee: pot.fee,
            pot_type: pot.pot_type,
            sort_order: pot.sort_order,
          });
        });
      });

      it("converts every brkt, without fsa", () => {
        const result = convertFull();
        expect(result.brktsData).toHaveLength(mock.brkts.length);
        mock.brkts.forEach((brkt, i) => {
          expect(result.brktsData[i]).toEqual({
            id: brkt.id,
            div_id: brkt.div_id,
            squad_id: brkt.squad_id,
            fee: brkt.fee,
            start: brkt.start,
            games: brkt.games,
            players: brkt.players,
            first: brkt.first,
            second: brkt.second,
            admin: brkt.admin,
            sort_order: brkt.sort_order,
          });
          expect(result.brktsData[i]).not.toHaveProperty("fsa");
        });
      });

      it("converts every elim", () => {
        const result = convertFull();
        expect(result.elimsData).toHaveLength(mock.elims.length);
        mock.elims.forEach((elim, i) => {
          expect(result.elimsData[i]).toEqual({
            id: elim.id,
            div_id: elim.div_id,
            squad_id: elim.squad_id,
            start: elim.start,
            games: elim.games,
            fee: elim.fee,
            sort_order: elim.sort_order,
          });
        });
      });

      it("converts every player", () => {
        const result = convertFull();
        expect(result.playersData).toHaveLength(mock.players.length);
        mock.players.forEach((player, i) => {
          expect(result.playersData[i]).toEqual({
            id: player.id,
            squad_id: player.squad_id,
            first_name: player.first_name,
            last_name: player.last_name,
            average: player.average,
            lane: player.lane,
            position: player.position,
          });
        });
      });

      it("converts every divEntry", () => {
        const result = convertFull();
        expect(result.divEntriesData).toHaveLength(mock.divEntries.length);
        mock.divEntries.forEach((divEntry, i) => {
          expect(result.divEntriesData[i]).toEqual({
            id: divEntry.id,
            squad_id: divEntry.squad_id,
            div_id: divEntry.div_id,
            player_id: divEntry.player_id,
            fee: divEntry.fee,
          });
        });
      });

      it("converts every potEntry", () => {
        const result = convertFull();
        expect(result.potEntriesData).toHaveLength(mock.potEntries.length);
        mock.potEntries.forEach((potEntry, i) => {
          expect(result.potEntriesData[i]).toEqual({
            id: potEntry.id,
            pot_id: potEntry.pot_id,
            player_id: potEntry.player_id,
            fee: potEntry.fee,
          });
        });
      });

      it("converts every brktEntry, without fee and with time_stamp as a Date", () => {
        const result = convertFull();
        expect(result.brktEntriesData).toHaveLength(mock.brktEntries.length);
        mock.brktEntries.forEach((brktEntry, i) => {
          expect(result.brktEntriesData[i]).toEqual({
            id: brktEntry.id,
            brkt_id: brktEntry.brkt_id,
            player_id: brktEntry.player_id,
            num_brackets: brktEntry.num_brackets,
            num_refunds: brktEntry.num_refunds,
            time_stamp: new Date(brktEntry.time_stamp),
          });
          expect(result.brktEntriesData[i]).not.toHaveProperty("fee");
          expect(result.brktEntriesData[i].time_stamp).toBeInstanceOf(Date);
        });
      });

      it("converts every elimEntry", () => {
        const result = convertFull();
        expect(result.elimEntriesData).toHaveLength(mock.elimEntries.length);
        mock.elimEntries.forEach((elimEntry, i) => {
          expect(result.elimEntriesData[i]).toEqual({
            id: elimEntry.id,
            elim_id: elimEntry.elim_id,
            player_id: elimEntry.player_id,
            fee: elimEntry.fee,
          });
        });
      });

      it("converts every money", () => {
        const result = convertFull();
        expect(result.moneysData).toHaveLength(mock.moneys.length);
        mock.moneys.forEach((money, i) => {
          expect(result.moneysData[i]).toEqual({
            id: money.id,
            event_id: money.event_id,
            squad_id: money.squad_id,            
            div_id: money.div_id,
            category: money.category,
            flow: money.flow,
            amount: money.amount || 0,
            pot_id: money.pot_id ?? null,
            brkt_id: money.brkt_id ?? null,
            elim_id: money.elim_id ?? null,
            sort_order: money.sort_order,
          });
        });
      });

      it("passes stage, lanes, oneBrkts and brktSeeds through unchanged", () => {
        const result = convertFull();
        expect(result.stageData).toBe(mock.stage);
        expect(result.lanesData).toBe(mock.lanes);
        expect(result.oneBrktsData).toBe(mock.oneBrkts);
        expect(result.brktSeedsData).toBe(mock.brktSeeds);
      });
    });

    describe("moneys", () => {
      // converts one money row and returns the converted row
      const convertMoney = (money: tmntMoneyType) =>
        convertFull({ ...mock, moneys: [money] }).moneysData[0];

      it("mock data has money rows for a pot, a bracket and an eliminator", () => {
        expect(mock.moneys.some((m) => m.pot_id)).toBe(true);
        expect(mock.moneys.some((m) => m.brkt_id)).toBe(true);
        expect(mock.moneys.some((m) => m.elim_id)).toBe(true);
      });

      it.each([undefined, null, 0])("sets amount to 0 when amount is %p", (amount) => {
        const money = { ...mock.moneys[0], amount } as unknown as tmntMoneyType;
        expect(convertMoney(money).amount).toBe(0);
      });

      it("keeps a decimal amount", () => {
        expect(convertMoney({ ...mock.moneys[0], amount: 12.5 }).amount).toBe(12.5);
      });

      it.each(Object.values(MoneyCategory))("carries category %s through", (category) => {
        expect(convertMoney({ ...mock.moneys[0], category }).category).toBe(category);
      });

      it.each(Object.values(MoneyFlow))("carries flow %s through", (flow) => {
        expect(convertMoney({ ...mock.moneys[0], flow }).flow).toBe(flow);
      });

      it.each([
        ["pot_id", "pot_11111111111111111111111111111111"],
        ["brkt_id", "brk_11111111111111111111111111111111"],
        ["elim_id", "elm_11111111111111111111111111111111"],
      ] as const)("carries %s through", (key, value) => {
        const money: tmntMoneyType = {
          ...mock.moneys[0],
          pot_id: null,
          brkt_id: null,
          elim_id: null,
          [key]: value,
        };
        const converted = convertMoney(money);
        expect(converted[key]).toBe(value);
      });

      it("sets missing pot_id, brkt_id and elim_id to null", () => {
        const money: Partial<tmntMoneyType> = { ...mock.moneys[0] };
        delete money.pot_id;
        delete money.brkt_id;
        delete money.elim_id;

        const converted = convertMoney(money as tmntMoneyType);

        expect(converted.pot_id).toBeNull();
        expect(converted.brkt_id).toBeNull();
        expect(converted.elim_id).toBeNull();
      });

      it("writes exactly the money columns, with no descrip or extra fields", () => {
        const money = {
          ...mock.moneys[0],
          descrip: "old description",
          extraField: "ignore me",
        } as unknown as tmntMoneyType;

        expect(Object.keys(convertMoney(money)).sort()).toEqual(
          [
            "id", "event_id", "squad_id", "div_id", "category", "flow",
            "amount", "pot_id", "brkt_id", "elim_id", "sort_order",
          ].sort(),
        );
      });

    });

    describe("empty collections", () => {
      it("converts a tmnt with no events, divs, squads, entries or moneys", () => {
        const data: tmntFullType = {
          ...mock,
          events: [],
          divs: [],
          squads: [],
          pots: [],
          brkts: [],
          elims: [],
          players: [],
          divEntries: [],
          potEntries: [],
          brktEntries: [],
          elimEntries: [],
          moneys: [],
        };
        const result = convertFull(data);
        expect(result.tmntData).toEqual(tmntDataForPrisma(mock.tmnt));
        expect(result.eventsData).toEqual([]);
        expect(result.squadsData).toEqual([]);
        expect(result.brktEntriesData).toEqual([]);
        expect(result.moneysData).toEqual([]);
      });
    });

    describe("invalid top-level input", () => {
      it.each([
        ["null", null],
        ["undefined", undefined],
        ["a string", "tmnt"],
        ["a number", 123],
      ])("fails for %s", (_label, value) => {
        expect(convertError(value as unknown as tmntFullType)).toBe(
          "tmnt full data: not an object"
        );
      });

      it("fails when tmnt is null", () => {
        const data = { ...mock, tmnt: null } as unknown as tmntFullType;
        expect(convertError(data)).toBe("tmnt: not an object");
      });

      it("fails when tmnt is missing", () => {
        const noTmnt: Partial<tmntFullType> = { ...mock };
        delete noTmnt.tmnt;
        expect(convertError(noTmnt as tmntFullType)).toBe(
          "tmnt: not an object"
        );
      });

      it.each([
        ["null", null, "missing max_score_300"],
        ["undefined", undefined, "missing max_score_300"],
        ["a string", "true", "max_score_300 is not a boolean"],
        ["a number", 1, "max_score_300 is not a boolean"],
      ])("fails with the tmnt id when max_score_300 is %s", (_label, maxScore300, message) => {
        const data = {
          ...mock,
          tmnt: { ...mock.tmnt, max_score_300: maxScore300 },
        } as unknown as tmntFullType;
        expect(convertError(data)).toBe(`tmnt (id ${mock.tmnt.id}): ${message}`);
      });

      it("fails when max_score_300 is missing from the tmnt", () => {
        const tmnt: Partial<tmntType> = { ...mock.tmnt };
        delete tmnt.max_score_300;
        const data = { ...mock, tmnt } as unknown as tmntFullType;
        expect(convertError(data)).toBe(
          `tmnt (id ${mock.tmnt.id}): missing max_score_300`
        );
      });

      it("leaves the id out of the error when the tmnt id is not a string", () => {
        const data = {
          ...mock,
          tmnt: { ...mock.tmnt, id: 123, start_date_str: "not-a-date" },
        } as unknown as tmntFullType;
        expect(convertError(data)).toBe("tmnt: invalid start_date_str");
      });

      it("fails with the tmnt id when start_date_str is invalid", () => {
        const data = { ...mock, tmnt: { ...mock.tmnt, start_date_str: "not-a-date" } };
        expect(convertError(data)).toBe(
          `tmnt (id ${mock.tmnt.id}): invalid start_date_str`
        );
      });

      it("fails with the tmnt id when end_date_str is invalid", () => {
        const data = { ...mock, tmnt: { ...mock.tmnt, end_date_str: "" } };
        expect(convertError(data)).toBe(
          `tmnt (id ${mock.tmnt.id}): invalid end_date_str`
        );
      });
    });

    describe("invalid items inside collections (all-or-nothing)", () => {
      const collectionKeys = [
        "events",
        "divs",
        "squads",
        "pots",
        "brkts",
        "elims",
        "players",
        "divEntries",
        "potEntries",
        "brktEntries",
        "elimEntries",
        "moneys",
      ] as const;

      it.each(collectionKeys)("fails when %s is missing", (key) => {
        const data = { ...mock, [key]: undefined } as unknown as tmntFullType;
        expect(convertError(data)).toBe(`${key}: not an array`);
      });

      it.each(collectionKeys)("fails when %s is not an array", (key) => {
        const data = { ...mock, [key]: {} } as unknown as tmntFullType;
        expect(convertError(data)).toBe(`${key}: not an array`);
      });

      it.each(collectionKeys)("fails with the index when %s has a null item", (key) => {
        const source = mock[key] as unknown[];
        const data = { ...mock, [key]: [...source, null] } as unknown as tmntFullType;
        expect(convertError(data)).toBe(`${key}[${source.length}]: not an object`);
      });

      it.each(collectionKeys)("fails with the index when %s has an undefined item", (key) => {
        const source = mock[key] as unknown[];
        const data = { ...mock, [key]: [undefined, ...source] } as unknown as tmntFullType;
        expect(convertError(data)).toBe(`${key}[0]: not an object`);
      });

      it.each(collectionKeys)("fails with the index when %s has a non-object item", (key) => {
        const source = mock[key] as unknown[];
        const data = { ...mock, [key]: [...source, "bad item"] } as unknown as tmntFullType;
        expect(convertError(data)).toBe(`${key}[${source.length}]: not an object`);
      });

      it("fails with index and id when a squad has an invalid squad_date_str", () => {
        const badSquad: squadType = { ...mock.squads[0], squad_date_str: "not-a-date" };
        const data = { ...mock, squads: [...mock.squads, badSquad] };
        expect(convertError(data)).toBe(
          `squads[${mock.squads.length}] (id ${badSquad.id}): invalid squad_date_str`
        );
      });

      it("fails when a squad_date_str is not a string", () => {
        const badSquad = { ...mock.squads[0], squad_date_str: 20250901 } as unknown as squadType;
        const data = { ...mock, squads: [badSquad] };
        expect(convertError(data)).toBe(
          `squads[0] (id ${badSquad.id}): squad_date_str is not a string`
        );
      });

      it.each([
        ["an unparseable string", "garbage", "invalid time_stamp"],
        ["NaN", NaN, "invalid time_stamp"],
        ["null", null, "missing time_stamp"],
        ["undefined", undefined, "missing time_stamp"],
      ])("fails when a brktEntry time_stamp is %s", (_label, timeStamp, message) => {
        const badEntry = {
          ...mock.brktEntries[0],
          time_stamp: timeStamp,
        } as unknown as brktEntryType;
        const data = { ...mock, brktEntries: [...mock.brktEntries, badEntry] };
        expect(convertError(data)).toBe(
          `brktEntries[${mock.brktEntries.length}] (id ${badEntry.id}): ${message}`
        );
      });

      it("accepts a brktEntry time_stamp of 0 (epoch) as a valid date", () => {
        const entry = { ...mock.brktEntries[0], time_stamp: 0 } as unknown as brktEntryType;
        const result = convertFull({ ...mock, brktEntries: [entry] });
        expect(result.brktEntriesData[0].time_stamp).toEqual(new Date(0));
      });

      it("reports the first failure when several collections are bad", () => {
        // squads are converted before brktEntries, so the squad error wins
        const data = {
          ...mock,
          squads: [null],
          brktEntries: [null],
        } as unknown as tmntFullType;
        expect(convertError(data)).toBe("squads[0]: not an object");
      });
    });

    describe("input is not mutated", () => {
      it("leaves the source tmnt and arrays unchanged", () => {
        const tmntBefore = { ...mock.tmnt };
        const eventsLength = mock.events.length;
        const brktBefore = { ...mock.brkts[0] };
        const brktEntryBefore = { ...mock.brktEntries[0] };
        convertFull();
        expect(mock.tmnt).toEqual(tmntBefore);
        expect(mock.events).toHaveLength(eventsLength);
        expect(mock.brkts[0]).toEqual(brktBefore);
        expect(mock.brktEntries[0]).toEqual(brktEntryBefore);
      });
    });
  });
});
