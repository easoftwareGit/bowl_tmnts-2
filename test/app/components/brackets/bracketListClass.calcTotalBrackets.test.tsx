import { cloneDeep } from "lodash";
import { BracketList } from "@/components/brackets/bracketListClass";
import {
  entryNumBrktsColName,
  timeStampColName,
} from "@/app/(private)/dataEntry/playersForm/sfCreatePlayerColumns";
import {
  populatePlayerRows,
  type playerEntryRow,
} from "@/app/(private)/dataEntry/playersForm/populatePlayerRows";
import { maxBrackets } from "@/lib/validation/constants";
import type { tmntFullType } from "@/lib/types/types";
import {
  mockTmntFullData,
  brktId1,
  brktId2,
  brktId3,
  brktId4,
  playerId1,
  playerId2,
  playerId3,
  playerId4,
  playerId5,
  playerId6,
  playerId7,
  playerId8,
  timeStampNumber,
} from "../../../mocks/tmnts/tmntFullData/mockTmntFullData";

const playersPerMatch = 2;
const games = 3;
const numCol1 = entryNumBrktsColName(brktId1);
const numCol2 = entryNumBrktsColName(brktId2);
const tsCol1 = timeStampColName(brktId1);

const playerIds = [
  playerId1,
  playerId2,
  playerId3,
  playerId4,
  playerId5,
  playerId6,
  playerId7,
  playerId8,
];

/**
 * Clones mockTmntFullData. For the two brktEntries with num_brackets: 10
 * (playerId1 in brktId1 and brktId2): removes num_refunds and, if given,
 * sets num_brackets to newNumBrkts.
 */
const cloneMockWithChanges = (newNumBrkts?: number): tmntFullType => {
  const data = cloneDeep(mockTmntFullData);
  data.brktEntries.forEach((entry) => {
    if (entry.num_brackets === 10) {
      delete (entry as Partial<typeof entry>).num_refunds;
      if (newNumBrkts !== undefined) entry.num_brackets = newNumBrkts;
    }
  });
  return data;
};

const findRow = (rows: playerEntryRow[], playerId: string): playerEntryRow => {
  const row = rows.find((r) => r.player_id === playerId);
  if (!row) throw new Error(`row not found for player ${playerId}`);
  return row;
};

/**
 * Rows built from the cloned mock, with brktId1 entries set from numBrkts.
 * numBrkts[i] is the number of brackets for playerIds[i].
 */
const rowsWithBrkt1Entries = (numBrkts: number[]): playerEntryRow[] => {
  const rows = populatePlayerRows(cloneMockWithChanges());
  numBrkts.forEach((n, i) => {
    findRow(rows, playerIds[i])[numCol1] = n;
  });
  return rows;
};

const newList = (brktId: string = brktId1): BracketList =>
  new BracketList(brktId, playersPerMatch, games);

const calcForBrkt = (brktId: string, rows: playerEntryRow[]): BracketList => {
  const list = newList(brktId);
  list.calcTotalBrkts(rows);
  return list;
};

describe("BracketList.calcTotalBrkts", () => {
  it("uses 8 players per bracket (2 players per match, 3 games)", () => {
    expect(newList().playersPerBrkt).toBe(8);
  });

  describe("totalNumRefunds - mock data, num_refunds removed from the num_brackets: 10 entries", () => {
    // per-bracket results; the total refunds are the sum over brktId1 and brktId2
    const cases = [
      {
        label: "a) num_brackets stays 10",
        newNumBrkts: undefined,
        refundsPerBrkt: 1,
        totalRefunds: 2,
        full: 2,
        oneBye: 7,
        entries: 65,
        withRefunds: true,
      },
      {
        label: "b) num_brackets set to 8",
        newNumBrkts: 8,
        refundsPerBrkt: 0,
        totalRefunds: 0,
        full: 8,
        oneBye: 0,
        entries: 64,
        withRefunds: false,
      },
      {
        label: "c) num_brackets set to 9",
        newNumBrkts: 9,
        refundsPerBrkt: 0,
        totalRefunds: 0,
        full: 2,
        oneBye: 7,
        entries: 65,
        withRefunds: false,
      },
      {
        label: "d) num_brackets set to 11",
        newNumBrkts: 11,
        refundsPerBrkt: 2,
        totalRefunds: 4,
        full: 2,
        oneBye: 7,
        entries: 65,
        withRefunds: true,
      },
    ];

    it.each(cases)(
      "$label: totalNumRefunds = $totalRefunds",
      ({ newNumBrkts, refundsPerBrkt, totalRefunds, full, oneBye, entries, withRefunds }) => {
        const rows = populatePlayerRows(cloneMockWithChanges(newNumBrkts));
        const list1 = calcForBrkt(brktId1, rows);
        const list2 = calcForBrkt(brktId2, rows);

        expect(list1.totalNumRefunds + list2.totalNumRefunds).toBe(totalRefunds);

        [list1, list2].forEach((list) => {
          expect(list.totalNumRefunds).toBe(refundsPerBrkt);
          expect(list.playersWithRefunds).toBe(withRefunds);
          expect(list.fullCount).toBe(full);
          expect(list.oneByeCount).toBe(oneBye);
          expect(list.totalBrackets).toBe(full + oneBye);
          expect(list.totalEntries).toBe(entries);
          expect(list.errorCode).toBe(BracketList.noError);
          expect(list.canRandomize()).toBe(true);
        });
      },
    );

    it("a) lowers playerId1 from 10 to 9 brackets in brktEntries", () => {
      const rows = populatePlayerRows(cloneMockWithChanges());
      const list = calcForBrkt(brktId1, rows);
      expect(list.brktEntries[0].player_id).toBe(playerId1);
      expect(list.brktEntries[0][numCol1]).toBe(9);
    });

    it("d) lowers playerId1 from 11 to 9 brackets in brktEntries", () => {
      const rows = populatePlayerRows(cloneMockWithChanges(11));
      const list = calcForBrkt(brktId1, rows);
      expect(list.brktEntries[0].player_id).toBe(playerId1);
      expect(list.brktEntries[0][numCol1]).toBe(9);
    });

    it("does not change the original mockTmntFullData", () => {
      const before = cloneDeep(mockTmntFullData);
      cloneMockWithChanges(11);
      expect(mockTmntFullData).toEqual(before);
    });

    it("does not change the playerEntries passed in", () => {
      const rows = populatePlayerRows(cloneMockWithChanges());
      calcForBrkt(brktId1, rows);
      expect(findRow(rows, playerId1)[numCol1]).toBe(10);
    });
  });

  describe("mock data, not changed", () => {
    it("playerId1 enters 10 scratch brackets (1 refund) and 8 handicap brackets (no refunds)", () => {
      const p1Entries = mockTmntFullData.brktEntries.filter(
        (e) => e.player_id === playerId1,
      );
      expect(
        p1Entries.map((e) => [e.brkt_id, e.num_brackets, e.num_refunds]),
      ).toEqual([
        [brktId1, 10, 1],
        [brktId2, 10, 1],
        [brktId3, 8, 0],
        [brktId4, 8, 0],
      ]);
    });

    // scratch: 66 entries - 1 refund = 65 = (2 full * 8) + (7 one bye * 7)
    // handicap: 64 entries = 8 full * 8
    it.each([
      { label: "brktId1 (scratch, games 1-3)", brktId: brktId1, full: 2, oneBye: 7, entries: 65 },
      { label: "brktId2 (scratch, games 4-6)", brktId: brktId2, full: 2, oneBye: 7, entries: 65 },
      { label: "brktId3 (handicap, games 1-3)", brktId: brktId3, full: 8, oneBye: 0, entries: 64 },
      { label: "brktId4 (handicap, games 4-6)", brktId: brktId4, full: 8, oneBye: 0, entries: 64 },
    ])(
      "$label: $full full and $oneBye one-bye brackets, refunds match num_refunds",
      ({ brktId, full, oneBye, entries }) => {
        const list = calcForBrkt(brktId, populatePlayerRows(mockTmntFullData));
        expect(list.fullCount).toBe(full);
        expect(list.oneByeCount).toBe(oneBye);
        expect(list.totalBrackets).toBe(full + oneBye);
        expect(list.totalEntries).toBe(entries);
        expect(list.canRandomize()).toBe(true);

        const mockRefunds = mockTmntFullData.brktEntries
          .filter((e) => e.brkt_id === brktId)
          .reduce((sum, e) => sum + e.num_refunds, 0);
        expect(list.totalNumRefunds).toBe(mockRefunds);
      },
    );
  });

  describe("not enough data", () => {
    const expectZeros = (list: BracketList) => {
      expect(list.fullCount).toBe(0);
      expect(list.oneByeCount).toBe(0);
      expect(list.totalBrackets).toBe(0);
      expect(list.totalEntries).toBe(0);
      expect(list.totalNumRefunds).toBe(0);
      expect(list.playersWithRefunds).toBe(false);
    };

    it("empty array", () => {
      const list = calcForBrkt(brktId1, []);
      expectZeros(list);
      expect(list.brktEntries).toHaveLength(0);
      expect(list.errorCode).toBe(BracketList.noError);
    });

    it("null and undefined", () => {
      const list = newList();
      list.calcTotalBrkts(null as unknown as playerEntryRow[]);
      expectZeros(list);
      list.calcTotalBrkts(undefined as unknown as playerEntryRow[]);
      expectZeros(list);
      expect(list.errorCode).toBe(BracketList.noError);
    });

    it("no players entered in this bracket", () => {
      const list = calcForBrkt(brktId1, rowsWithBrkt1Entries([0, 0, 0, 0, 0, 0, 0, 0]));
      expectZeros(list);
      expect(list.brktEntries).toHaveLength(0);
      expect(list.errorCode).toBe(BracketList.noError);
    });

    it("only 6 players (less than playersPerBrkt - 1)", () => {
      const list = calcForBrkt(brktId1, rowsWithBrkt1Entries([8, 8, 8, 8, 8, 8, 0, 0]));
      expectZeros(list);
      expect(list.brktEntries).toHaveLength(6);
      expect(list.errorCode).toBe(BracketList.noError);
      expect(list.canRandomize()).toBe(false);
      expect(list.errorMessage).toBe("Not enough players for brackets");
    });
  });

  describe("invalid bracket entries", () => {
    const expectInvalid = (rows: playerEntryRow[]) => {
      const list = calcForBrkt(brktId1, rows);
      expect(list.errorCode).toBe(BracketList.errInvalidBrktEntries);
      expect(list.fullCount).toBe(0);
      expect(list.oneByeCount).toBe(0);
      expect(list.totalEntries).toBe(0);
      expect(list.totalNumRefunds).toBe(0);
      expect(list.canRandomize()).toBe(false);
      expect(list.errorMessage).toBe("Invalid bracket entries");
    };

    it("non-integer number of brackets", () => {
      expectInvalid(rowsWithBrkt1Entries([8.5, 8, 8, 8, 8, 8, 8, 8]));
    });

    it("number of brackets > maxBrackets", () => {
      expectInvalid(rowsWithBrkt1Entries([maxBrackets + 1, 8, 8, 8, 8, 8, 8, 8]));
    });

    it("missing time stamp", () => {
      const rows = rowsWithBrkt1Entries([8, 8, 8, 8, 8, 8, 8, 8]);
      findRow(rows, playerId3)[tsCol1] = 0;
      expectInvalid(rows);
    });

    it("blank player_id", () => {
      const rows = rowsWithBrkt1Entries([8, 8, 8, 8, 8, 8, 8, 8]);
      findRow(rows, playerId4).player_id = "";
      expectInvalid(rows);
    });

    it("negative number of brackets is filtered out, not an error", () => {
      const list = calcForBrkt(brktId1, rowsWithBrkt1Entries([8, 8, 8, 8, 8, 8, 8, -1]));
      expect(list.errorCode).toBe(BracketList.noError);
      expect(list.brktEntries).toHaveLength(7);
      expect(list.fullCount).toBe(0);
      expect(list.oneByeCount).toBe(8);
    });
  });

  describe("exactly playersPerBrkt - 1 players (7)", () => {
    it("all with 8 brackets: 8 one-bye brackets", () => {
      const list = calcForBrkt(brktId1, rowsWithBrkt1Entries([8, 8, 8, 8, 8, 8, 8, 0]));
      expect(list.fullCount).toBe(0);
      expect(list.oneByeCount).toBe(8);
      expect(list.totalEntries).toBe(56);
      expect(list.totalNumRefunds).toBe(0);
      expect(list.playersWithRefunds).toBe(false);
      expect(list.canRandomize()).toBe(true);
    });

    it("one player with 10, others with 8: refunds 2", () => {
      const list = calcForBrkt(brktId1, rowsWithBrkt1Entries([10, 8, 8, 8, 8, 8, 8, 0]));
      expect(list.fullCount).toBe(0);
      expect(list.oneByeCount).toBe(8);
      expect(list.totalEntries).toBe(56);
      expect(list.totalNumRefunds).toBe(2);
      expect(list.playersWithRefunds).toBe(true);
      expect(findRow(list.brktEntries, playerId1)[numCol1]).toBe(8);
      expect(list.canRandomize()).toBe(true);
    });
  });

  describe("low number of entries per player", () => {
    it("8 players with 1 bracket each: 1 full bracket", () => {
      const list = calcForBrkt(brktId1, rowsWithBrkt1Entries([1, 1, 1, 1, 1, 1, 1, 1]));
      expect(list.fullCount).toBe(1);
      expect(list.oneByeCount).toBe(0);
      expect(list.totalEntries).toBe(8);
      expect(list.totalNumRefunds).toBe(0);
      expect(list.canRandomize()).toBe(true);
    });

    it("entries fit exactly into one-bye brackets (14 entries): 2 one-bye brackets", () => {
      const list = calcForBrkt(brktId1, rowsWithBrkt1Entries([2, 2, 2, 2, 2, 2, 1, 1]));
      expect(list.fullCount).toBe(0);
      expect(list.oneByeCount).toBe(2);
      expect(list.totalEntries).toBe(14);
      expect(list.totalNumRefunds).toBe(0);
      expect(list.canRandomize()).toBe(true);
    });

    it("9 entries: 1 full bracket and 1 refund", () => {
      const list = calcForBrkt(brktId1, rowsWithBrkt1Entries([2, 1, 1, 1, 1, 1, 1, 1]));
      expect(list.fullCount).toBe(1);
      expect(list.oneByeCount).toBe(0);
      expect(list.totalEntries).toBe(8);
      expect(list.totalNumRefunds).toBe(1);
      expect(list.playersWithRefunds).toBe(true);
      expect(findRow(list.brktEntries, playerId1)[numCol1]).toBe(1);
    });
  });

  describe("players with more brackets than total brackets", () => {
    it("two players with 11: both lowered to 9, refunds 4", () => {
      const list = calcForBrkt(brktId1, rowsWithBrkt1Entries([11, 11, 8, 8, 8, 8, 8, 8]));
      expect(list.fullCount).toBe(3);
      expect(list.oneByeCount).toBe(6);
      expect(list.totalBrackets).toBe(9);
      expect(list.totalEntries).toBe(66);
      expect(list.totalNumRefunds).toBe(4);
      expect(list.playersWithRefunds).toBe(true);
      expect(findRow(list.brktEntries, playerId1)[numCol1]).toBe(9);
      expect(findRow(list.brktEntries, playerId2)[numCol1]).toBe(9);
      expect(list.canRandomize()).toBe(true);
    });

    // Documents current behavior: when the first calculation gives a negative
    // oneBye count, adjustPlayersNumBrkts only fixes full/oneBye and returns.
    // Player numBrkts are not lowered and no refunds are counted, so the
    // entries do not fit the brackets.
    it("negative oneBye path: full reduced, no refunds counted", () => {
      const list = calcForBrkt(brktId1, rowsWithBrkt1Entries([6, 2, 2, 2, 2, 2, 2, 2]));
      expect(list.fullCount).toBe(2);
      expect(list.oneByeCount).toBe(0);
      expect(list.totalEntries).toBe(20);
      expect(list.totalNumRefunds).toBe(0);
      expect(list.playersWithRefunds).toBe(false);
      expect(list.canRandomize()).toBe(false);
      expect(list.errorMessage).toBe(
        "Not all entries can be assigned to brackets. Adjust entries",
      );
    });
  });

  describe("brktEntries", () => {
    it("removes players without entries for this bracket", () => {
      const rows = populatePlayerRows(cloneMockWithChanges(8));
      const list = calcForBrkt(brktId1, rows);
      expect(list.brktEntries).toHaveLength(8);
      list.brktEntries.forEach((e) => expect(e[numCol1]).toBeGreaterThan(0));
    });

    it("sorts by # brackets DESC, then time stamp ASC", () => {
      const rows = rowsWithBrkt1Entries([9, 8, 8, 8, 8, 8, 8, 8]);
      findRow(rows, playerId8)[tsCol1] = timeStampNumber - 1000;
      const list = calcForBrkt(brktId1, rows);
      expect(list.brktEntries[0].player_id).toBe(playerId1);
      expect(list.brktEntries[1].player_id).toBe(playerId8);
    });
  });

  it("only uses the entries for its own bracket", () => {
    const rows = populatePlayerRows(cloneMockWithChanges(8));
    findRow(rows, playerId1)[numCol2] = 11;

    const list1 = calcForBrkt(brktId1, rows);
    expect(list1.fullCount).toBe(8);
    expect(list1.oneByeCount).toBe(0);
    expect(list1.totalNumRefunds).toBe(0);

    const list2 = calcForBrkt(brktId2, rows);
    expect(list2.fullCount).toBe(2);
    expect(list2.oneByeCount).toBe(7);
    expect(list2.totalNumRefunds).toBe(2);
  });

  describe("recalculating", () => {
    it("resets totalNumRefunds and playersWithRefunds", () => {
      const list = newList();
      list.calcTotalBrkts(populatePlayerRows(cloneMockWithChanges(11)));
      expect(list.totalNumRefunds).toBe(2);
      expect(list.playersWithRefunds).toBe(true);

      list.calcTotalBrkts(populatePlayerRows(cloneMockWithChanges(8)));
      expect(list.totalNumRefunds).toBe(0);
      expect(list.playersWithRefunds).toBe(false);
      expect(list.fullCount).toBe(8);
      expect(list.oneByeCount).toBe(0);
    });

    it("clears a previous error", () => {
      const list = newList();
      list.calcTotalBrkts(rowsWithBrkt1Entries([8.5, 8, 8, 8, 8, 8, 8, 8]));
      expect(list.errorCode).toBe(BracketList.errInvalidBrktEntries);

      list.calcTotalBrkts(rowsWithBrkt1Entries([8, 8, 8, 8, 8, 8, 8, 8]));
      expect(list.errorCode).toBe(BracketList.noError);
      expect(list.fullCount).toBe(8);
    });
  });
});
