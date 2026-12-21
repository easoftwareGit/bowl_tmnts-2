// test/app/components/tmnts/calcPrizes.test.tsx
// tests for src/app/components/tmnts/calcPrizes.ts
import { calcPositions, calcPrizesForDiv } from "@/components/tmnts/prizes";
import { calcNumGames, getLastGameWithScores } from "@/components/tmnts/games";
import { formatValueSymbSep2Dec } from "@/lib/currency/formatValue";
import { localConfig } from "@/lib/currency/const";
import type { tmntGameResult } from "@/lib/types/resultsTypes";
import type { divPfType } from "@/lib/types/types";
import {
  mockTmntFullData,
  mockGames,
  mockDivPfs,
  divId1,
} from "../../../mocks/tmnts/tmntFullData/mockTmntFullData";

// calcNumGames and getLastGameWithScores have their own tests in games.ts.
// Mocking them here lets each test choose "all games bowled" or
// "still bowling" without building full game-by-game result rows.
jest.mock("@/components/tmnts/games", () => ({
  calcNumGames: jest.fn(),
  getLastGameWithScores: jest.fn(),
}));

const mockCalcNumGames = calcNumGames as jest.Mock;
const mockGetLastGameWithScores = getLastGameWithScores as jest.Mock;

/** number of games in the mock tournament (6 per player in mockGames) */
const numMockGames = Math.max(...mockGames.map((g) => g.game_num));

/** format a number the same way prizes.ts does */
const fmt = (amount: number): string =>
  formatValueSymbSep2Dec(amount.toString(), localConfig);

/**
 * The mock players entered in the Scratch division (divId1): players 1 - 9.
 * Player 10 (Dana Williams) is only in the HDCP division.
 */
const scratchPlayerIds = new Set(
  mockTmntFullData.divEntries
    .filter((entry) => entry.div_id === divId1)
    .map((entry) => entry.player_id)
);
const scratchPlayers = mockTmntFullData.players.filter((player) =>
  scratchPlayerIds.has(player.id)
);

/**
 * Build one result row per Scratch division mock player, with "total + Hdcp"
 * set to the sum of that player's mock games (Scratch, so no handicap).
 * Returned in player order, NOT sorted by score.
 */
const buildMockResults = (): tmntGameResult[] =>
  scratchPlayers.map((player: { id: string; first_name: string; last_name: string }) => {
    const total = mockGames
      .filter((g) => g.player_id === player.id)
      .reduce((sum, g) => sum + (g.score ?? 0), 0);
    return {
      player_id: player.id,
      first_name: player.first_name,
      last_name: player.last_name,
      "total + Hdcp": total,
    } as unknown as tmntGameResult;
  });

/** Build result rows from a list of totals. */
const resultsFromTotals = (totals: number[]): tmntGameResult[] =>
  totals.map(
    (total, i) =>
      ({
        player_id: `player${i + 1}`,
        "total + Hdcp": total,
      }) as unknown as tmntGameResult
  );

/** Build division prize fund rows from a list of amounts, positions 1..n. */
const divPfsFromAmounts = (amounts: number[]): divPfType[] =>
  amounts.map((amount, i) => ({
    ...mockDivPfs[0],
    id: `dpf_test_${i + 1}`,
    div_id: divId1,
    position: i + 1,
    amount,
  }));

/**
 * The Scratch division (divId1) prize funds: 273, 150 and 90 (513 total).
 * mockDivPfs has prize funds for both divisions, so it is filtered here.
 */
const scratchDivPfs: divPfType[] = mockDivPfs.filter((pf) => pf.div_id === divId1);

/** Make the mocked games helpers report that all games have been bowled. */
const setAllGamesBowled = (numGames = numMockGames) => {
  mockCalcNumGames.mockReturnValue(numGames);
  mockGetLastGameWithScores.mockReturnValue(numGames);
};

/** Make the mocked games helpers report that bowling is still in progress. */
const setGamesInProgress = (numGames = numMockGames, lastGame = numGames - 1) => {
  mockCalcNumGames.mockReturnValue(numGames);
  mockGetLastGameWithScores.mockReturnValue(lastGame);
};

describe("prizes", () => {
  describe("sanity check of the mock data", () => {
    it("has 10 players, 9 of them in the Scratch division", () => {
      expect(mockTmntFullData.players).toHaveLength(10);
      expect(scratchPlayers).toHaveLength(9);
    });

    it("has 9 Scratch players with 6 games each and no tied totals", () => {
      const results = buildMockResults();
      expect(results).toHaveLength(9);
      expect(numMockGames).toBe(6);
      const totals = results.map((r) => r["total + Hdcp"]);
      expect(new Set(totals).size).toBe(totals.length);
    });

    it("has a 3 position Scratch division prize fund: 273, 150 and 90", () => {
      expect(mockDivPfs).toHaveLength(6); // 3 per division
      expect(scratchDivPfs).toHaveLength(3);
      expect(scratchDivPfs.map((pf) => [pf.position, pf.amount])).toEqual([
        [1, 273],
        [2, 150],
        [3, 90],
      ]);
    });
  });

  describe("calcPositions", () => {
    describe("empty or invalid input", () => {
      it("returns [] for an empty array", () => {
        expect(calcPositions([])).toEqual([]);
      });
      it("returns [] for null", () => {
        expect(calcPositions(null as unknown as tmntGameResult[])).toEqual([]);
      });
      it("returns [] for undefined", () => {
        expect(calcPositions(undefined as unknown as tmntGameResult[])).toEqual([]);
      });
      it("returns [] for a non-array value", () => {
        expect(calcPositions({} as unknown as tmntGameResult[])).toEqual([]);
        expect(calcPositions("results" as unknown as tmntGameResult[])).toEqual([]);
      });
    });

    it("returns [1] for a single player", () => {
      expect(calcPositions(resultsFromTotals([1200]))).toEqual([1]);
    });

    it("returns 1..9 for the Scratch mock players (no ties)", () => {
      expect(calcPositions(buildMockResults())).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    });

    it("returns one position per result", () => {
      const results = buildMockResults();
      expect(calcPositions(results)).toHaveLength(results.length);
    });

    it("gives tied players the same position and skips the next positions", () => {
      // example from the doc comment
      expect(calcPositions(resultsFromTotals([1400, 1350, 1350, 1300]))).toEqual([
        1, 2, 2, 4,
      ]);
    });

    it("handles a tie for first", () => {
      expect(calcPositions(resultsFromTotals([1400, 1400, 1300]))).toEqual([1, 1, 3]);
    });

    it("handles a tie for last", () => {
      expect(calcPositions(resultsFromTotals([1400, 1300, 1200, 1200]))).toEqual([
        1, 2, 3, 3,
      ]);
    });

    it("handles a three way tie", () => {
      expect(
        calcPositions(resultsFromTotals([1400, 1350, 1350, 1350, 1300]))
      ).toEqual([1, 2, 2, 2, 5]);
    });

    it("handles more than one tie", () => {
      expect(
        calcPositions(resultsFromTotals([1400, 1400, 1350, 1300, 1300, 1250]))
      ).toEqual([1, 1, 3, 4, 4, 6]);
    });

    it("handles every player tied", () => {
      expect(calcPositions(resultsFromTotals([1300, 1300, 1300, 1300]))).toEqual([
        1, 1, 1, 1,
      ]);
    });

    it("handles a tie in the mock data", () => {
      // tie the 2nd and 3rd best mock players
      const results = buildMockResults();
      const sorted = [...results].sort((a, b) => (b["total + Hdcp"] ?? 0) - (a["total + Hdcp"] ?? 0));
      sorted[2]["total + Hdcp"] = sorted[1]["total + Hdcp"];
      expect(calcPositions(results)).toEqual([1, 2, 2, 4, 5, 6, 7, 8, 9]);
    });

    it("sorts unsorted input before calculating positions", () => {
      expect(calcPositions(resultsFromTotals([1300, 1350, 1400, 1350]))).toEqual([
        1, 2, 2, 4,
      ]);
    });

    it("treats a missing total as 0 and places it last", () => {
      const results = resultsFromTotals([1300, 1400]);
      results.push({ player_id: "noTotal" } as unknown as tmntGameResult);
      expect(calcPositions(results)).toEqual([1, 2, 3]);
    });

    it("does not change the order of the input array", () => {
      const results = buildMockResults();
      const before = results.map((r) => r.player_id);
      calcPositions(results);
      expect(results.map((r) => r.player_id)).toEqual(before);
    });
  });

  describe("calcPrizesForDiv", () => {
    beforeEach(() => {
      jest.clearAllMocks();
      setAllGamesBowled();
    });

    describe("empty or invalid input", () => {
      it("returns [] when results is empty", () => {
        expect(calcPrizesForDiv([], scratchDivPfs)).toEqual([]);
      });
      it("returns [] when results is null or undefined", () => {
        expect(calcPrizesForDiv(null as unknown as tmntGameResult[], scratchDivPfs)).toEqual([]);
        expect(
          calcPrizesForDiv(undefined as unknown as tmntGameResult[], scratchDivPfs)
        ).toEqual([]);
      });
      it("returns [] when results is not an array", () => {
        expect(calcPrizesForDiv({} as unknown as tmntGameResult[], scratchDivPfs)).toEqual([]);
      });
      it("returns [] when divPfs is empty", () => {
        expect(calcPrizesForDiv(buildMockResults(), [])).toEqual([]);
      });
      it("returns [] when divPfs is null or undefined", () => {
        expect(calcPrizesForDiv(buildMockResults(), null as unknown as divPfType[])).toEqual([]);
        expect(
          calcPrizesForDiv(buildMockResults(), undefined as unknown as divPfType[])
        ).toEqual([]);
      });
      it("returns [] when divPfs is not an array", () => {
        expect(calcPrizesForDiv(buildMockResults(), {} as unknown as divPfType[])).toEqual([]);
      });
      it("does not call the games helpers when input is invalid", () => {
        calcPrizesForDiv([], scratchDivPfs);
        calcPrizesForDiv(buildMockResults(), []);
        expect(mockCalcNumGames).not.toHaveBeenCalled();
        expect(mockGetLastGameWithScores).not.toHaveBeenCalled();
      });
      it("returns [] when there are no games", () => {
        mockCalcNumGames.mockReturnValue(0);
        expect(calcPrizesForDiv(buildMockResults(), scratchDivPfs)).toEqual([]);
        expect(mockGetLastGameWithScores).not.toHaveBeenCalled();
      });
    });

    describe("all games bowled, no ties", () => {
      it("pays the mock prize fund to the top 3 mock players", () => {
        expect(calcPrizesForDiv(buildMockResults(), scratchDivPfs)).toEqual([fmt(273), fmt(150), fmt(90)]);
      });

      it("returns one prize per prize position, not one per player", () => {
        const prizes = calcPrizesForDiv(buildMockResults(), scratchDivPfs);
        expect(prizes).toHaveLength(scratchDivPfs.length);
      });

      it("returns prizes formatted as currency", () => {
        const prizes = calcPrizesForDiv(buildMockResults(), scratchDivPfs);
        prizes.forEach((prize) => expect(typeof prize).toBe("string"));
        expect(prizes[0]).toBe(formatValueSymbSep2Dec("273", localConfig));
      });

      it("sorts unsorted divPfs by position", () => {
        const reversed = [...scratchDivPfs].reverse();
        expect(calcPrizesForDiv(buildMockResults(), reversed)).toEqual([fmt(273), fmt(150), fmt(90)]);
      });

      it("pays only as many prizes as there are players", () => {
        const results = resultsFromTotals([1400, 1300]);
        const divPfs = divPfsFromAmounts([300, 200, 100]);
        expect(calcPrizesForDiv(results, divPfs)).toEqual([fmt(300), fmt(200)]);
      });

      it("treats a missing amount as 0", () => {
        const divPfs = divPfsFromAmounts([212, 120]);
        delete (divPfs[1] as Partial<divPfType>).amount;
        expect(calcPrizesForDiv(buildMockResults(), divPfs)).toEqual([fmt(212), fmt(0)]);
      });

      it("passes the sorted results to the games helpers", () => {
        calcPrizesForDiv(buildMockResults(), scratchDivPfs);
        const passed: tmntGameResult[] = mockCalcNumGames.mock.calls[0][0];
        const totals = passed.map((r) => r["total + Hdcp"] ?? 0);
        expect(totals).toEqual([...totals].sort((a, b) => b - a));
        expect(mockGetLastGameWithScores).toHaveBeenCalledWith(passed);
      });

      it("does not change the order of the input arrays", () => {
        const results = buildMockResults();
        const divPfs = [...scratchDivPfs].reverse();
        const resultIds = results.map((r) => r.player_id);
        const pfIds = divPfs.map((pf) => pf.id);
        calcPrizesForDiv(results, divPfs);
        expect(results.map((r) => r.player_id)).toEqual(resultIds);
        expect(divPfs.map((pf) => pf.id)).toEqual(pfIds);
      });
    });

    describe("all games bowled, with ties", () => {
      it("splits 1st and 2nd evenly when two players tie for 1st", () => {
        // (273 + 150) / 2 = 211.50, 3rd place still gets 90
        const results = resultsFromTotals([1400, 1400, 1300, 1200]);
        expect(calcPrizesForDiv(results, scratchDivPfs)).toEqual([
          fmt(211.5),
          fmt(211.5),
          fmt(90),
        ]);
      });

      it("splits 2nd and 3rd when two players tie for 2nd", () => {
        // (200 + 100) / 2 = 150
        const results = resultsFromTotals([1400, 1350, 1350, 1300]);
        const divPfs = divPfsFromAmounts([300, 200, 100]);
        expect(calcPrizesForDiv(results, divPfs)).toEqual([
          fmt(300),
          fmt(150),
          fmt(150),
        ]);
      });

      it("splits prizes for a tie in the mock data", () => {
        // tie the top 2 mock players
        const results = buildMockResults();
        const sorted = [...results].sort((a, b) => (b["total + Hdcp"] ?? 0) - (a["total + Hdcp"] ?? 0));
        sorted[1]["total + Hdcp"] = sorted[0]["total + Hdcp"];
        expect(calcPrizesForDiv(results, scratchDivPfs)).toEqual([
          fmt(211.5),
          fmt(211.5),
          fmt(90),
        ]);
      });

      it("pays nothing extra for a tie just below the paid positions", () => {
        // 3 paid places; the tie is for 4th
        const results = resultsFromTotals([1400, 1350, 1300, 1250, 1250]);
        expect(calcPrizesForDiv(results, scratchDivPfs)).toEqual([
          fmt(273),
          fmt(150),
          fmt(90),
        ]);
      });

      it("handles two separate ties", () => {
        // 1st: (400 + 300) / 2 = 350; 3rd: (200 + 100) / 2 = 150
        const results = resultsFromTotals([1400, 1400, 1300, 1300, 1200]);
        const divPfs = divPfsFromAmounts([400, 300, 200, 100]);
        expect(calcPrizesForDiv(results, divPfs)).toEqual([
          fmt(350),
          fmt(350),
          fmt(150),
          fmt(150),
        ]);
      });

      it("works with unsorted results that contain a tie", () => {
        const results = resultsFromTotals([1300, 1400, 1200, 1400]);
        expect(calcPrizesForDiv(results, scratchDivPfs)).toEqual([
          fmt(211.5),
          fmt(211.5),
          fmt(90),
        ]);
      });
    });

    describe("more tied players than prize positions", () => {
      it("splits the last prize among players tied for the last paid position", () => {
        // 1st: 273; 2nd: 150; three tied for 3rd share 90 / 3 = 30
        const results = resultsFromTotals([1400, 1350, 1300, 1300, 1300, 1200]);
        expect(calcPrizesForDiv(results, scratchDivPfs)).toEqual([
          fmt(273),
          fmt(150),
          fmt(30),
          fmt(30),
          fmt(30),
        ]);
      });

      it("splits all prizes among four players tied for 1st with 3 prizes", () => {
        // (273 + 150 + 90) / 4 = 128.25
        const results = resultsFromTotals([1400, 1400, 1400, 1400, 1300]);
        const prizes = calcPrizesForDiv(results, scratchDivPfs);
        expect(prizes).toHaveLength(4);
        expect(prizes).toEqual([fmt(128.25), fmt(128.25), fmt(128.25), fmt(128.25)]);
      });

      it("splits all prizes when every Scratch mock player is tied", () => {
        // (273 + 150 + 90) / 9 = 57
        const results = buildMockResults().map(
          (r) => ({ ...r, "total + Hdcp": 1300 }) as tmntGameResult
        );
        const prizes = calcPrizesForDiv(results, scratchDivPfs);
        expect(prizes).toHaveLength(9);
        prizes.forEach((prize) => expect(prize).toBe(fmt(57)));
      });

      it("splits all prizes evenly when 6 players are tied", () => {
        // (273 + 150 + 90) / 6 = 85.5
        const results = resultsFromTotals(Array<number>(6).fill(1300));
        const prizes = calcPrizesForDiv(results, scratchDivPfs);
        expect(prizes).toHaveLength(6);
        prizes.forEach((prize) => expect(prize).toBe(fmt(85.5)));
      });

      it("returns more prizes than prize positions when the tie runs past the end", () => {
        const results = resultsFromTotals([1400, 1350, 1350, 1350]);
        const prizes = calcPrizesForDiv(results, scratchDivPfs);
        expect(prizes.length).toBeGreaterThan(scratchDivPfs.length);
      });
    });

    describe("not all games bowled (numGames > lastGameWithScore)", () => {
      beforeEach(() => {
        setGamesInProgress(6, 3);
      });

      it("returns the prize fund amounts in position order", () => {
        expect(calcPrizesForDiv(buildMockResults(), scratchDivPfs)).toEqual([fmt(273), fmt(150), fmt(90)]);
      });

      it("does not split prizes for tied players", () => {
        const results = resultsFromTotals([1400, 1400, 1300]);
        expect(calcPrizesForDiv(results, scratchDivPfs)).toEqual([fmt(273), fmt(150), fmt(90)]);
      });

      it("does not split prizes when more players are tied than prizes", () => {
        const results = resultsFromTotals([1400, 1400, 1400, 1400]);
        expect(calcPrizesForDiv(results, scratchDivPfs)).toEqual([fmt(273), fmt(150), fmt(90)]);
      });

      it("returns one prize per prize position, even with fewer players", () => {
        const results = resultsFromTotals([1400]);
        const divPfs = divPfsFromAmounts([300, 200, 100]);
        expect(calcPrizesForDiv(results, divPfs)).toEqual([
          fmt(300),
          fmt(200),
          fmt(100),
        ]);
      });

      it("sorts unsorted divPfs by position", () => {
        const reversed = [...scratchDivPfs].reverse();
        expect(calcPrizesForDiv(buildMockResults(), reversed)).toEqual([fmt(273), fmt(150), fmt(90)]);
      });

      it("treats a missing amount as 0", () => {
        const divPfs = divPfsFromAmounts([212, 120]);
        delete (divPfs[0] as Partial<divPfType>).amount;
        expect(calcPrizesForDiv(buildMockResults(), divPfs)).toEqual([fmt(0), fmt(120)]);
      });

      it("treats no scores yet (last game 0) as in progress", () => {
        setGamesInProgress(6, 0);
        const results = resultsFromTotals([0, 0, 0]);
        expect(calcPrizesForDiv(results, scratchDivPfs)).toEqual([fmt(273), fmt(150), fmt(90)]);
      });

      it("splits ties once the last game has scores", () => {
        const results = resultsFromTotals([1400, 1400, 1300]);
        setGamesInProgress(6, 5);
        expect(calcPrizesForDiv(results, scratchDivPfs)).toEqual([fmt(273), fmt(150), fmt(90)]);
        setAllGamesBowled(6);
        expect(calcPrizesForDiv(results, scratchDivPfs)).toEqual([
          fmt(211.5),
          fmt(211.5),
          fmt(90),
        ]);
      });
    });
  });
});
