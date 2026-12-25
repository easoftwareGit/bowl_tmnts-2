// test/lib/results/brackets/brktEarnings.test.tsx
// tests for src/lib/results/brackets/brktEarnings.ts
//
// calcPlayerBrktEarnings only uses a few parts of a BracketList:
// playerBracketIdsSorted(), bracketIndexMap, and each one bracket's
// winnerIds, runnerUpIds and playerEarnings(). The BracketList and its one
// brackets have their own tests, so here they are replaced with small fakes
// that have just those parts. That lets each test set exactly who won, who
// was runner up, and what each bracket pays.

import type { BracketList } from "@/components/brackets/bracketListClass";
import { calcPlayerBrktEarnings } from "@/lib/results/brackets/brktEarnings";

/*************
 * Test data *
 *************/

const playerId = "ply_00000000000000000000000000000001";
const otherPlayerId = "ply_00000000000000000000000000000002";

type FakeOneBrkt = {
  winnerIds: Set<string>;
  runnerUpIds: Set<string>;
  playerEarnings: jest.Mock;
};

type FakeOneBrktSpec = {
  id: string;
  winnerIds?: string[];
  runnerUpIds?: string[];
  /** what playerEarnings returns for each player */
  earnings?: Record<string, number>;
};

/** a one bracket with only the parts calcPlayerBrktEarnings uses */
const makeOneBrkt = ({
  winnerIds = [],
  runnerUpIds = [],
  earnings = {},
}: FakeOneBrktSpec): FakeOneBrkt => ({
  winnerIds: new Set(winnerIds),
  runnerUpIds: new Set(runnerUpIds),
  playerEarnings: jest.fn((id: string) => earnings[id] ?? 0),
});

type FakeBrktListOptions = {
  /** the one brackets in the list, in bracket index order */
  oneBrkts: FakeOneBrktSpec[];
  /** the one bracket ids playerBracketIdsSorted returns, for each player */
  playerOneBrktIds: Record<string, string[]>;
  /** set false to leave out bracketIndexMap */
  withIndexMap?: boolean;
};

/**
 * a BracketList with only the parts calcPlayerBrktEarnings uses; returns
 * the list and its one brackets, so tests can check the calls
 */
const makeBrktList = ({
  oneBrkts,
  playerOneBrktIds,
  withIndexMap = true,
}: FakeBrktListOptions) => {
  const brackets = oneBrkts.map(makeOneBrkt);
  const bracketIndexMap = withIndexMap
    ? new Map(oneBrkts.map((spec, index) => [spec.id, index]))
    : undefined;
  const playerBracketIdsSorted = jest.fn(
    (id: string) => playerOneBrktIds[id] ?? [],
  );

  const brktList = {
    brackets,
    bracketIndexMap,
    playerBracketIdsSorted,
  } as unknown as BracketList;

  return { brktList, brackets, playerBracketIdsSorted };
};

/*********
 * Tests *
 *********/

describe("calcPlayerBrktEarnings", () => {
  describe("brackets that pay", () => {
    it("adds the earnings for a bracket the player won", () => {
      const { brktList } = makeBrktList({
        oneBrkts: [{ id: "obk_1", winnerIds: [playerId], earnings: { [playerId]: 25 } }],
        playerOneBrktIds: { [playerId]: ["obk_1"] },
      });

      expect(calcPlayerBrktEarnings(brktList, playerId)).toBe(25);
    });

    it("adds the earnings for a bracket the player was runner up in", () => {
      const { brktList } = makeBrktList({
        oneBrkts: [{ id: "obk_1", runnerUpIds: [playerId], earnings: { [playerId]: 10 } }],
        playerOneBrktIds: { [playerId]: ["obk_1"] },
      });

      expect(calcPlayerBrktEarnings(brktList, playerId)).toBe(10);
    });

    it("adds up the earnings for every bracket the player won or was runner up in", () => {
      const { brktList } = makeBrktList({
        oneBrkts: [
          { id: "obk_1", winnerIds: [playerId], earnings: { [playerId]: 25 } },
          { id: "obk_2", runnerUpIds: [playerId], earnings: { [playerId]: 10 } },
          { id: "obk_3", winnerIds: [playerId], earnings: { [playerId]: 25 } },
        ],
        playerOneBrktIds: { [playerId]: ["obk_1", "obk_2", "obk_3"] },
      });

      expect(calcPlayerBrktEarnings(brktList, playerId)).toBe(60);
    });

    it("asks each bracket for this player's earnings", () => {
      const { brktList, brackets } = makeBrktList({
        oneBrkts: [
          { id: "obk_1", winnerIds: [playerId], earnings: { [playerId]: 25 } },
          { id: "obk_2", runnerUpIds: [playerId], earnings: { [playerId]: 10 } },
        ],
        playerOneBrktIds: { [playerId]: ["obk_1", "obk_2"] },
      });

      calcPlayerBrktEarnings(brktList, playerId);

      expect(brackets[0].playerEarnings).toHaveBeenCalledWith(playerId);
      expect(brackets[1].playerEarnings).toHaveBeenCalledWith(playerId);
    });

    // a shared bracket (ties) pays a share, which can be a fraction of a cent
    it("does not round the total", () => {
      const share = 25 / 3; // 8.333...
      const { brktList } = makeBrktList({
        oneBrkts: [
          { id: "obk_1", winnerIds: [playerId], earnings: { [playerId]: share } },
          { id: "obk_2", winnerIds: [playerId], earnings: { [playerId]: share } },
        ],
        playerOneBrktIds: { [playerId]: ["obk_1", "obk_2"] },
      });

      expect(calcPlayerBrktEarnings(brktList, playerId)).toBeCloseTo(50 / 3, 10);
    });

    it("counts a bracket the player is both winner and runner up in once", () => {
      const { brktList, brackets } = makeBrktList({
        oneBrkts: [
          {
            id: "obk_1",
            winnerIds: [playerId],
            runnerUpIds: [playerId],
            earnings: { [playerId]: 35 },
          },
        ],
        playerOneBrktIds: { [playerId]: ["obk_1"] },
      });

      expect(calcPlayerBrktEarnings(brktList, playerId)).toBe(35);
      expect(brackets[0].playerEarnings).toHaveBeenCalledTimes(1);
    });
  });

  describe("brackets that do not pay", () => {
    it("does not count a bracket the player neither won nor was runner up in", () => {
      const { brktList, brackets } = makeBrktList({
        oneBrkts: [
          { id: "obk_1", winnerIds: [otherPlayerId], earnings: { [playerId]: 99 } },
        ],
        playerOneBrktIds: { [playerId]: ["obk_1"] },
      });

      expect(calcPlayerBrktEarnings(brktList, playerId)).toBe(0);
      // the bracket is not even asked
      expect(brackets[0].playerEarnings).not.toHaveBeenCalled();
    });

    it("only counts the brackets the player won or was runner up in", () => {
      const { brktList } = makeBrktList({
        oneBrkts: [
          { id: "obk_1", winnerIds: [playerId], earnings: { [playerId]: 25 } },
          { id: "obk_2", winnerIds: [otherPlayerId] },
          { id: "obk_3", runnerUpIds: [playerId], earnings: { [playerId]: 10 } },
          { id: "obk_4", runnerUpIds: [otherPlayerId] },
        ],
        playerOneBrktIds: { [playerId]: ["obk_1", "obk_2", "obk_3", "obk_4"] },
      });

      expect(calcPlayerBrktEarnings(brktList, playerId)).toBe(35);
    });

    // the bracket list knows which one brackets the player is in
    it("only looks at the player's own brackets", () => {
      const { brktList, brackets } = makeBrktList({
        oneBrkts: [
          { id: "obk_1", winnerIds: [playerId], earnings: { [playerId]: 25 } },
          { id: "obk_2", winnerIds: [playerId], earnings: { [playerId]: 25 } },
        ],
        // the player is only in obk_1
        playerOneBrktIds: { [playerId]: ["obk_1"] },
      });

      expect(calcPlayerBrktEarnings(brktList, playerId)).toBe(25);
      expect(brackets[1].playerEarnings).not.toHaveBeenCalled();
    });

    it("asks the bracket list for this player's brackets", () => {
      const { brktList, playerBracketIdsSorted } = makeBrktList({
        oneBrkts: [],
        playerOneBrktIds: {},
      });

      calcPlayerBrktEarnings(brktList, playerId);

      expect(playerBracketIdsSorted).toHaveBeenCalledWith(playerId);
    });
  });

  describe("returns 0", () => {
    it("when the player is in no brackets", () => {
      const { brktList } = makeBrktList({
        oneBrkts: [{ id: "obk_1", winnerIds: [otherPlayerId] }],
        playerOneBrktIds: { [otherPlayerId]: ["obk_1"] },
      });

      expect(calcPlayerBrktEarnings(brktList, playerId)).toBe(0);
    });

    it("when the player won nothing", () => {
      const { brktList } = makeBrktList({
        oneBrkts: [
          { id: "obk_1", winnerIds: [otherPlayerId] },
          { id: "obk_2", runnerUpIds: [otherPlayerId] },
        ],
        playerOneBrktIds: { [playerId]: ["obk_1", "obk_2"] },
      });

      expect(calcPlayerBrktEarnings(brktList, playerId)).toBe(0);
    });

    it("when the bracket list has no bracket index map", () => {
      const { brktList } = makeBrktList({
        oneBrkts: [{ id: "obk_1", winnerIds: [playerId], earnings: { [playerId]: 25 } }],
        playerOneBrktIds: { [playerId]: ["obk_1"] },
        withIndexMap: false,
      });

      expect(calcPlayerBrktEarnings(brktList, playerId)).toBe(0);
    });
  });

  describe("missing brackets are skipped", () => {
    it("skips a one bracket id that is not in the bracket index map", () => {
      const { brktList } = makeBrktList({
        oneBrkts: [{ id: "obk_1", winnerIds: [playerId], earnings: { [playerId]: 25 } }],
        playerOneBrktIds: { [playerId]: ["obk_missing", "obk_1"] },
      });

      expect(calcPlayerBrktEarnings(brktList, playerId)).toBe(25);
    });

    it("skips an index that has no bracket", () => {
      const { brktList } = makeBrktList({
        oneBrkts: [{ id: "obk_1", winnerIds: [playerId], earnings: { [playerId]: 25 } }],
        playerOneBrktIds: { [playerId]: ["obk_1", "obk_gone"] },
      });
      // the map points at an index past the end of brackets
      (brktList.bracketIndexMap as Map<string, number>).set("obk_gone", 5);

      expect(calcPlayerBrktEarnings(brktList, playerId)).toBe(25);
    });
  });

  it("does not change the bracket list", () => {
    const { brktList, brackets } = makeBrktList({
      oneBrkts: [
        { id: "obk_1", winnerIds: [playerId], earnings: { [playerId]: 25 } },
        { id: "obk_2", runnerUpIds: [playerId], earnings: { [playerId]: 10 } },
      ],
      playerOneBrktIds: { [playerId]: ["obk_1", "obk_2"] },
    });

    calcPlayerBrktEarnings(brktList, playerId);

    expect(brktList.brackets).toBe(brackets);
    expect(brktList.brackets).toHaveLength(2);
    expect([...brackets[0].winnerIds]).toEqual([playerId]);
    expect([...brackets[1].runnerUpIds]).toEqual([playerId]);
  });
});