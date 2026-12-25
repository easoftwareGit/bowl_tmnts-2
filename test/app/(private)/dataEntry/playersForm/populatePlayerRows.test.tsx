// test/app/(private)/dataEntry/playersForm/populatePlayerRows.test.tsx
// tests for src/app/(private)/dataEntry/playersForm/populatePlayerRows.ts

import type { tmntFullType } from "@/lib/types/types";
import {
  playerEntryData,
  populatePlayerRows,
} from "@/app/(private)/dataEntry/playersForm/populatePlayerRows";
import {
  entryFeeColName,
  divEntryHdcpColName,
  entryNumBrktsColName,
  timeStampColName,
} from "@/app/(private)/dataEntry/playersForm/sfCreatePlayerColumns";
import {
  mockTmntFullData,
  brktId1,
  brktId2,
  brktId3,
  brktId4,
  divId1,
  divId2,
  elimId1,
  elimId2,
  elimId3,
  elimId4,
  playerId1,
  playerId2,
  playerId3,
  playerId4,
  playerId5,
  playerId6,
  playerId7,
  playerId8,
  playerId9,
  playerId10,
  potId1,
  potId2,
  potId3,
  potId4,
  potId5,
  mockByePlayer,
  timeStampNumber,
} from "../../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import { cloneDeep } from "lodash";

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

const cloneTmnt = (): tmntFullType => cloneDeep(mockTmntFullData);

// Entry fees in mockTmntFullData (10 players):
//   divId1 (Scratch)  "85"  players 1-9
//   divId2 (Handicap) "64"  players 1-8, "85" player 10
//   potId1 / potId3   "20"  players 1-6
//   potId2 / potId4   "10"  players 1-6
//   potId5 (Series)   "5"   players 1-6
//   brktId1 / brktId2       player 1: 10 brackets, fee "50"; players 2-8: 8 brackets, fee "40"
//   brktId3 / brktId4       players 1-8: 8 brackets, fee "40"
//   elimId1 - elimId4 "5"   players 1-8
// Player 9 (Dave Johnson) is only in divId1, player 10 (Dana Williams) is
// only in divId2. Neither is in any pot, bracket or eliminator.
// "allPlayerIds" is players 1-8: the players in both divisions and every
// bracket and eliminator.
const allPlayerIds = [
  playerId1, playerId2, playerId3, playerId4,
  playerId5, playerId6, playerId7, playerId8,
];
const potPlayerIds = [
  playerId1, playerId2, playerId3, playerId4, playerId5, playerId6,
];
const noPotPlayerIds = [playerId7, playerId8];

const potIds = [potId1, potId2, potId3, potId4, potId5];
const brktIds = [brktId1, brktId2, brktId3, brktId4];
const elimIds = [elimId1, elimId2, elimId3, elimId4];

// pot fees for one player: 20 + 10 + 20 + 10 + 5
const allPotFees = 65;
// player 1: divs 85 + 64, pots 65, brkts 50 + 50 + 40 + 40, elims 4 x 5
const player1FeeTotal = 414;
// players 2-6: divs 85 + 64, pots 65, brkts 4 x 40, elims 4 x 5
const players2To6FeeTotal = 394;
// players 7-8 (no pots): divs 85 + 64, brkts 4 x 40, elims 4 x 5
const players7To8FeeTotal = 329;
// player 9: divId1 only; player 10: divId2 only
const player9FeeTotal = 85;
const player10FeeTotal = 85;

// $0 division fee rule:
// a $0 division fee is an entry only when the tournament has exactly one
// event and that event's entry fee is $0 (league night). Otherwise $0 is blank.
// mockTmntFullData has one $85 event, so $0 is blank there.

// one event with a $0 entry fee -> $0 is an entry
const cloneLeagueNightTmnt = (): tmntFullType => {
  const tmnt = cloneTmnt();
  tmnt.events = [{ ...tmnt.events[0], entry_fee: "0" }];
  return tmnt;
};

// two events with $0 entry fees -> $0 is blank
const cloneTwoEventTmnt = (): tmntFullType => {
  const tmnt = cloneTmnt();
  tmnt.events = [
    { ...tmnt.events[0], entry_fee: "0" },
    { ...tmnt.events[0], id: "evt_00000000000000000000000000000099", entry_fee: "0" },
  ];
  return tmnt;
};

// sets player 1's division 1 entry fee
const setPlayer1DivFee = (tmnt: tmntFullType, fee: string): tmntFullType => {
  const entry = tmnt.divEntries.find(
    (d) => d.player_id === playerId1 && d.div_id === divId1,
  )!;
  entry.fee = fee;
  return tmnt;
};

const rowFor = (rows: ReturnType<typeof populatePlayerRows>, playerId: string) => {
  const row = rows.find((r) => r.player_id === playerId);
  if (!row) throw new Error(`no row for ${playerId}`);
  return row;
};

// total of every entry fee for one player, worked out from the tournament data
const expectedFeeTotal = (tmnt: tmntFullType, playerId: string): number =>
  [
    ...tmnt.divEntries,
    ...tmnt.potEntries,
    ...tmnt.brktEntries,
    ...tmnt.elimEntries,
  ]
    .filter((entry) => entry.player_id === playerId)
    .reduce((total, entry) => total + (Number(entry.fee) || 0), 0);

// ---------------------------------------------------------------------------
// tests
// ---------------------------------------------------------------------------

describe("populatePlayerRows()", () => {

  describe("input handling", () => {

    it.each<[string, tmntFullType]>([
      ["tmntFullData is null", null as unknown as tmntFullType],
      ["tmntFullData is undefined", undefined as unknown as tmntFullType],
      ["players is empty", { ...cloneTmnt(), players: [] }],
      ["players is missing", { ...cloneTmnt(), players: undefined as unknown as tmntFullType["players"] }],
    ])("returns an empty array when %s", (_label, tmnt) => {
      expect(populatePlayerRows(tmnt)).toEqual([]);
    });

    it("creates rows with no entry columns when entry arrays are missing", () => {
      const tmnt = {
        ...cloneTmnt(),
        divEntries: undefined,
        potEntries: undefined,
        brktEntries: undefined,
        elimEntries: undefined,
      } as unknown as tmntFullType;

      const rows = populatePlayerRows(tmnt);

      expect(rows).toHaveLength(mockTmntFullData.players.length);
      rows.forEach((row) => {
        expect(Object.keys(row).sort()).toEqual(Object.keys(playerEntryData).sort());
        expect(row.feeTotal).toBe(0);
      });
    });

    it("does not mutate the tournament data", () => {
      const tmnt = cloneTmnt();
      populatePlayerRows(tmnt);
      expect(tmnt).toEqual(mockTmntFullData);
    });
  });

  describe("player rows", () => {

    it("creates a row for each of the 10 mock players", () => {
      const rows = populatePlayerRows(mockTmntFullData);

      expect(rows).toHaveLength(10);
      expect(rowFor(rows, playerId9)).toMatchObject({
        first_name: "Dave",
        last_name: "Johnson",
        average: 180,
        lanePos: "29-C",
      });
      expect(rowFor(rows, playerId10)).toMatchObject({
        first_name: "Dana",
        last_name: "Williams",
        average: 170,
        lanePos: "31-C",
      });
    });

    it("creates one row per player, in player order", () => {
      const rows = populatePlayerRows(mockTmntFullData);

      expect(rows.map((r) => r.id)).toEqual(
        mockTmntFullData.players.map((p) => p.id),
      );
    });

    it("populates core fields including lanePos", () => {
      const rows = populatePlayerRows(mockTmntFullData);

      // playerId1 in the mock is lane 29 position A
      expect(rowFor(rows, playerId1)).toMatchObject({
        id: playerId1,
        player_id: playerId1,
        first_name: "John",
        last_name: "Doe",
        average: 220,
        lane: 29,
        position: "A",
        lanePos: "29-A",
      });

      expect(rowFor(rows, playerId2)).toMatchObject({
        id: playerId2,
        player_id: playerId2,
        first_name: "Jane",
        last_name: "Doe",
        average: 210,
        lane: 29,
        position: "B",
        lanePos: "29-B",
      });
    });

    it("ignores the bye player", () => {
      const tmnt = cloneTmnt();
      tmnt.players.push(mockByePlayer);

      const rows = populatePlayerRows(tmnt);

      expect(rows).toHaveLength(mockTmntFullData.players.length);
      expect(rows.find((r) => r.player_id === mockByePlayer.id)).toBeUndefined();
    });

    it("ignores players with an invalid id", () => {
      const tmnt = cloneTmnt();
      tmnt.players.push({ ...tmnt.players[0], id: "bad_player_id" });

      const rows = populatePlayerRows(tmnt);

      expect(rows).toHaveLength(mockTmntFullData.players.length);
      expect(rows.find((r) => r.id === "bad_player_id")).toBeUndefined();
    });

    it("does not mutate the playerEntryData template and rows do not share references", () => {
      const templateBefore = cloneDeep(playerEntryData);

      const rows = populatePlayerRows(mockTmntFullData);

      expect(rows[0]).not.toBe(rows[1]);
      rows[0].first_name = "CHANGED";
      expect(rows[1].first_name).not.toBe("CHANGED");
      expect(playerEntryData).toEqual(templateBefore);
    });
  });

  describe("division entries", () => {

    it("populates division fee and hdcp as numbers", () => {
      const rows = populatePlayerRows(mockTmntFullData);

      // mock divEntries set fee "85" for players 1-9 in divId1
      expect(rowFor(rows, playerId1)[entryFeeColName(divId1)]).toBe(85);
      expect(rowFor(rows, playerId2)[entryFeeColName(divId1)]).toBe(85);
      expect(rowFor(rows, playerId1)[divEntryHdcpColName(divId1)]).toBe(0);
      expect(rowFor(rows, playerId2)[divEntryHdcpColName(divId1)]).toBe(0);
    });

    it("copies a non-zero handicap", () => {
      const tmnt = cloneTmnt();
      const entry = tmnt.divEntries.find((d) => d.player_id === playerId1)!;
      entry.hdcp = 18;

      const rows = populatePlayerRows(tmnt);

      expect(rowFor(rows, playerId1)[divEntryHdcpColName(entry.div_id)]).toBe(18);
    });

    it("populates the Handicap division fee for players 1-8 and 10", () => {
      const rows = populatePlayerRows(mockTmntFullData);

      allPlayerIds.forEach((playerId) => {
        expect(rowFor(rows, playerId)[entryFeeColName(divId2)]).toBe(64);
      });
      expect(rowFor(rows, playerId10)[entryFeeColName(divId2)]).toBe(85);
    });

    it("leaves the division cells unset for a mock player not in that division", () => {
      const rows = populatePlayerRows(mockTmntFullData);

      // player 9 is only in Scratch (divId1)
      const r9 = rowFor(rows, playerId9);
      expect(r9[entryFeeColName(divId1)]).toBe(85);
      expect(r9[entryFeeColName(divId2)]).toBeUndefined();
      expect(r9[divEntryHdcpColName(divId2)]).toBeUndefined();

      // player 10 is only in Handicap (divId2)
      const r10 = rowFor(rows, playerId10);
      expect(r10[entryFeeColName(divId2)]).toBe(85);
      expect(r10[entryFeeColName(divId1)]).toBeUndefined();
      expect(r10[divEntryHdcpColName(divId1)]).toBeUndefined();
    });

    // blank (no column) = not in the division; finalizeValidation and
    // extractData both rely on this
    it("leaves the fee and hdcp cells unset when the player is not in the division", () => {
      const tmnt = cloneTmnt();
      tmnt.divEntries = tmnt.divEntries.filter(
        (d) => !(d.player_id === playerId1 && d.div_id === divId1),
      );

      const rows = populatePlayerRows(tmnt);
      const r1 = rowFor(rows, playerId1);

      expect(r1[entryFeeColName(divId1)]).toBeUndefined();
      expect(r1[divEntryHdcpColName(divId1)]).toBeUndefined();
    });

    it.each<[string, string, number]>([
      ["decimal text", "85.50", 85.5],
      ["formatted text", "$1,085.00", 1085],
    ])("converts a %s division fee to a number", (_label, fee, expected) => {
      const tmnt = setPlayer1DivFee(cloneTmnt(), fee);

      const rows = populatePlayerRows(tmnt);

      expect(rowFor(rows, playerId1)[entryFeeColName(divId1)]).toBe(expected);
    });

    // a bad saved fee is not an entry, so the cells stay blank
    it.each<[string, string]>([
      ["non-numeric text", "bogus"],
      ["blank", ""],
      ["negative", "-5"],
    ])("leaves the fee and hdcp cells unset for a %s division fee", (_label, fee) => {
      const tmnt = setPlayer1DivFee(cloneLeagueNightTmnt(), fee);

      const rows = populatePlayerRows(tmnt);
      const r1 = rowFor(rows, playerId1);

      expect(r1[entryFeeColName(divId1)]).toBeUndefined();
      expect(r1[divEntryHdcpColName(divId1)]).toBeUndefined();
    });
  });

  describe("division $0 rule", () => {

    // league night: in the division, paid nothing
    it.each(["0", "0.00"])(
      "sets the fee cell to 0 for a %p division entry on league night",
      (fee) => {
        const tmnt = setPlayer1DivFee(cloneLeagueNightTmnt(), fee);

        const rows = populatePlayerRows(tmnt);
        const r1 = rowFor(rows, playerId1);

        expect(r1[entryFeeColName(divId1)]).toBe(0);
        expect(r1[divEntryHdcpColName(divId1)]).toBe(0);
      },
    );

    it("keeps the handicap for a $0 division entry on league night", () => {
      const tmnt = setPlayer1DivFee(cloneLeagueNightTmnt(), "0");
      tmnt.divEntries.find((d) => d.player_id === playerId1)!.hdcp = 18;

      const rows = populatePlayerRows(tmnt);

      expect(rowFor(rows, playerId1)[divEntryHdcpColName(divId1)]).toBe(18);
    });

    it.each<[string, () => tmntFullType]>([
      ["the event has an entry fee", cloneTmnt],
      ["there are two events", cloneTwoEventTmnt],
    ])("leaves the fee and hdcp cells unset for a $0 division entry when %s", (_label, makeTmnt) => {
      const tmnt = setPlayer1DivFee(makeTmnt(), "0");

      const rows = populatePlayerRows(tmnt);
      const r1 = rowFor(rows, playerId1);

      expect(r1[entryFeeColName(divId1)]).toBeUndefined();
      expect(r1[divEntryHdcpColName(divId1)]).toBeUndefined();
    });

    it("still populates paid division entries on league night", () => {
      const rows = populatePlayerRows(cloneLeagueNightTmnt());

      allPlayerIds.forEach((playerId) => {
        expect(rowFor(rows, playerId)[entryFeeColName(divId1)]).toBe(85);
      });
    });

    it("leaves the other players' division entries alone when one is $0 and not allowed", () => {
      const tmnt = setPlayer1DivFee(cloneTmnt(), "0");

      const rows = populatePlayerRows(tmnt);

      allPlayerIds.slice(1).forEach((playerId) => {
        expect(rowFor(rows, playerId)[entryFeeColName(divId1)]).toBe(85);
      });
    });

    it.each<[string, () => tmntFullType]>([
      ["league night", cloneLeagueNightTmnt],
      ["a paid event", cloneTmnt],
    ])("removes the division fee from the fee total for a $0 entry (%s)", (_label, makeTmnt) => {
      const tmnt = setPlayer1DivFee(makeTmnt(), "0");

      const rows = populatePlayerRows(tmnt);

      // player 1's total without the 85 Scratch division fee
      expect(rowFor(rows, playerId1).feeTotal).toBe(player1FeeTotal - 85);
    });
  });

  describe("pot entries", () => {

    it("populates pot entry fees as numbers", () => {
      const rows = populatePlayerRows(mockTmntFullData);

      potPlayerIds.forEach((playerId) => {
        expect(rowFor(rows, playerId)[entryFeeColName(potId1)]).toBe(20);
        expect(rowFor(rows, playerId)[entryFeeColName(potId2)]).toBe(10);
        expect(rowFor(rows, playerId)[entryFeeColName(potId3)]).toBe(20);
        expect(rowFor(rows, playerId)[entryFeeColName(potId4)]).toBe(10);
        expect(rowFor(rows, playerId)[entryFeeColName(potId5)]).toBe(5);
      });
    });

    it("leaves the pot fee cells unset for players who did not enter the pots", () => {
      const rows = populatePlayerRows(mockTmntFullData);

      // players 7-10 are not in any pot
      [...noPotPlayerIds, playerId9, playerId10].forEach((playerId) => {
        potIds.forEach((potId) => {
          expect(rowFor(rows, playerId)[entryFeeColName(potId)]).toBeUndefined();
        });
      });
    });

    it("leaves only one pot cell unset when the player skipped one pot", () => {
      const tmnt = cloneTmnt();
      tmnt.potEntries = tmnt.potEntries.filter(
        (p) => !(p.player_id === playerId3 && p.pot_id === potId1),
      );

      const r3 = rowFor(populatePlayerRows(tmnt), playerId3);

      expect(r3[entryFeeColName(potId1)]).toBeUndefined();
      expect(r3[entryFeeColName(potId2)]).toBe(10);
      expect(r3[entryFeeColName(potId3)]).toBe(20);
      expect(r3[entryFeeColName(potId4)]).toBe(10);
      expect(r3[entryFeeColName(potId5)]).toBe(5);
    });
  });

  describe("bracket entries", () => {

    it("populates num_brackets, fee and timestamp for each bracket entry", () => {
      const rows = populatePlayerRows(mockTmntFullData);
      const r1 = rowFor(rows, playerId1);

      brktIds.forEach((brktId) => {
        // player 1: 10 brackets, fee "50" in brkt 1 & 2; 8 brackets, fee "40" in brkt 3 & 4
        const isScratch = brktId === brktId1 || brktId === brktId2;
        expect(r1[entryNumBrktsColName(brktId)]).toBe(isScratch ? 10 : 8);
        expect(r1[entryFeeColName(brktId)]).toBe(isScratch ? 50 : 40);
        expect(r1[timeStampColName(brktId)]).toBe(timeStampNumber);

        // players 2-8: 8 brackets, fee "40"
        allPlayerIds.slice(1).forEach((playerId) => {
          const row = rowFor(rows, playerId);
          expect(row[entryNumBrktsColName(brktId)]).toBe(8);
          expect(row[entryFeeColName(brktId)]).toBe(40);
          expect(row[timeStampColName(brktId)]).toBe(timeStampNumber);
        });
      });
    });

    it("leaves bracket cells unset for players 9 and 10, who are in no brackets", () => {
      const rows = populatePlayerRows(mockTmntFullData);

      [playerId9, playerId10].forEach((playerId) => {
        const row = rowFor(rows, playerId);
        brktIds.forEach((brktId) => {
          expect(row[entryNumBrktsColName(brktId)]).toBeUndefined();
          expect(row[entryFeeColName(brktId)]).toBeUndefined();
          expect(row[timeStampColName(brktId)]).toBeUndefined();
        });
      });
    });

    // players 1-8 are in every bracket, so remove one entry first
    it("leaves bracket cells unset when the player did not enter brackets", () => {
      const tmnt = cloneTmnt();
      tmnt.brktEntries = tmnt.brktEntries.filter(
        (b) => !(b.player_id === playerId3 && b.brkt_id === brktId1),
      );

      const rows = populatePlayerRows(tmnt);
      const r3 = rowFor(rows, playerId3);

      expect(r3[entryNumBrktsColName(brktId1)]).toBeUndefined();
      expect(r3[entryFeeColName(brktId1)]).toBeUndefined();
      expect(r3[timeStampColName(brktId1)]).toBeUndefined();
    });

    describe("timestamp", () => {

      const isoTime = "2026-11-19T18:30:00.000Z";
      const isoMs = Date.parse(isoTime);
      const nowMs = 1_800_000_000_000;

      beforeEach(() => {
        jest.spyOn(Date, "now").mockReturnValue(nowMs);
      });

      afterEach(() => {
        jest.restoreAllMocks();
      });

      const timeStampFor = (value: unknown): number => {
        const tmnt = cloneTmnt();
        const entry = tmnt.brktEntries.find(
          (b) => b.player_id === playerId1 && b.brkt_id === brktId1,
        )!;
        entry.time_stamp = value as typeof entry.time_stamp;

        const rows = populatePlayerRows(tmnt);
        return rowFor(rows, playerId1)[timeStampColName(brktId1)];
      };

      it.each<[string, unknown, number]>([
        ["a number (milliseconds)", isoMs, isoMs],
        ["a Date", new Date(isoTime), isoMs],
        ["an ISO date string", isoTime, isoMs],
        ["a numeric string", String(isoMs), isoMs],
        ["a bigint", BigInt(isoMs), isoMs],
      ])("converts %s to milliseconds", (_label, value, expected) => {
        expect(timeStampFor(value)).toBe(expected);
      });

      it.each<[string, unknown]>([
        ["null", null],
        ["undefined", undefined],
        ["blank", ""],
        ["0", 0],
        ["non-date text", "not a date"],
        ["an invalid Date", new Date("not a date")],
      ])("uses the current time when the timestamp is %s", (_label, value) => {
        expect(timeStampFor(value)).toBe(nowMs);
      });
    });

    it("stores the bracket fee as a plain number (not formatted text)", () => {
      const rows = populatePlayerRows(mockTmntFullData);
      expect(typeof rowFor(rows, playerId1)[entryFeeColName(brktId1)]).toBe("number");
    });
  });

  describe("eliminator entries", () => {

    it("populates eliminator entry fees as numbers", () => {
      const rows = populatePlayerRows(mockTmntFullData);

      // every eliminator has fee "5" for players 1-8
      allPlayerIds.forEach((playerId) => {
        elimIds.forEach((elimId) => {
          expect(rowFor(rows, playerId)[entryFeeColName(elimId)]).toBe(5);
        });
      });
    });

    it("leaves eliminator cells unset for players 9 and 10, who are in no eliminators", () => {
      const rows = populatePlayerRows(mockTmntFullData);

      [playerId9, playerId10].forEach((playerId) => {
        elimIds.forEach((elimId) => {
          expect(rowFor(rows, playerId)[entryFeeColName(elimId)]).toBeUndefined();
        });
      });
    });

    // players 1-8 are in every eliminator, so remove one entry first
    it("leaves eliminator cells unset when the player did not enter", () => {
      const tmnt = cloneTmnt();
      tmnt.elimEntries = tmnt.elimEntries.filter(
        (e) => !(e.player_id === playerId3 && e.elim_id === elimId1),
      );

      const rows = populatePlayerRows(tmnt);
      expect(rowFor(rows, playerId3)[entryFeeColName(elimId1)]).toBeUndefined();
    });
  });

  describe("feeTotal", () => {

    it("sums every division, pot, bracket and eliminator fee for the player", () => {
      const rows = populatePlayerRows(mockTmntFullData);

      expect(rowFor(rows, playerId1).feeTotal).toBe(player1FeeTotal);
      potPlayerIds.slice(1).forEach((playerId) => {
        expect(rowFor(rows, playerId).feeTotal).toBe(players2To6FeeTotal);
      });
      noPotPlayerIds.forEach((playerId) => {
        expect(rowFor(rows, playerId).feeTotal).toBe(players7To8FeeTotal);
      });
      expect(rowFor(rows, playerId9).feeTotal).toBe(player9FeeTotal);
      expect(rowFor(rows, playerId10).feeTotal).toBe(player10FeeTotal);
    });

    it("matches the total of the player's entry fees for every player", () => {
      const rows = populatePlayerRows(mockTmntFullData);

      rows.forEach((row) => {
        expect(row.feeTotal).toBe(expectedFeeTotal(mockTmntFullData, row.id));
      });
    });

    it("does not count bracket counts, timestamps or handicaps", () => {
      const tmnt = cloneTmnt();
      tmnt.brktEntries
        .filter((b) => b.player_id === playerId1)
        .forEach((b) => {
          b.num_brackets = 1000;
          b.time_stamp = 999999;
        });
      tmnt.divEntries
        .filter((d) => d.player_id === playerId1)
        .forEach((d) => { d.hdcp = 500; });

      const rows = populatePlayerRows(tmnt);

      expect(rowFor(rows, playerId1).feeTotal).toBe(player1FeeTotal);
    });

    it("stays a finite number when an entry fee is not numeric", () => {
      const tmnt = cloneTmnt();
      tmnt.potEntries
        .filter((p) => p.player_id === playerId1)
        .forEach((p) => { p.fee = "bogus"; });

      const rows = populatePlayerRows(tmnt);

      const r1 = rowFor(rows, playerId1);
      expect(Number.isFinite(r1.feeTotal)).toBe(true);
      // all 5 pot fees count as 0
      expect(r1.feeTotal).toBe(player1FeeTotal - allPotFees);
    });

    it("is 0 for a player with no entries", () => {
      const tmnt = cloneTmnt();
      const ids = (e: { player_id: string }) => e.player_id !== playerId1;
      tmnt.divEntries = tmnt.divEntries.filter(ids);
      tmnt.potEntries = tmnt.potEntries.filter(ids);
      tmnt.brktEntries = tmnt.brktEntries.filter(ids);
      tmnt.elimEntries = tmnt.elimEntries.filter(ids);

      const rows = populatePlayerRows(tmnt);

      expect(rowFor(rows, playerId1).feeTotal).toBe(0);
    });
  });

  describe("entries for unknown players", () => {

    it("ignores entries for a player that is not in players", () => {
      const tmnt = cloneTmnt();
      const ghost = "ply_DOES_NOT_EXIST";

      tmnt.divEntries.push({ ...tmnt.divEntries[0], id: "den_nonexistent", player_id: ghost, fee: "999", hdcp: 99 });
      tmnt.potEntries.push({ ...tmnt.potEntries[0], id: "pen_nonexistent", player_id: ghost, fee: "999" });
      tmnt.brktEntries.push({ ...tmnt.brktEntries[0], id: "ben_nonexistent", player_id: ghost, num_brackets: 99, fee: "999", time_stamp: 999 });
      tmnt.elimEntries.push({ ...tmnt.elimEntries[0], id: "een_nonexistent", player_id: ghost, fee: "999" });

      const rows = populatePlayerRows(tmnt);

      expect(rows).toHaveLength(mockTmntFullData.players.length);
      expect(rows.find((r) => r.player_id === ghost)).toBeUndefined();

      const r1 = rowFor(rows, playerId1);
      expect(r1[entryFeeColName(divId1)]).toBe(85);
      expect(r1[entryFeeColName(potId1)]).toBe(20);
      expect(r1[entryFeeColName(brktId1)]).toBe(50);
      expect(r1[entryFeeColName(elimId1)]).toBe(5);
      expect(r1.feeTotal).toBe(player1FeeTotal);
    });

    it("ignores entries for the bye player", () => {
      const tmnt = cloneTmnt();
      tmnt.players.push(mockByePlayer);
      tmnt.potEntries.push({ ...tmnt.potEntries[0], id: "pen_bye", player_id: mockByePlayer.id, fee: "999" });

      const rows = populatePlayerRows(tmnt);

      expect(rows.find((r) => r.player_id === mockByePlayer.id)).toBeUndefined();
      expect(rowFor(rows, playerId1).feeTotal).toBe(player1FeeTotal);
    });
  });
});
