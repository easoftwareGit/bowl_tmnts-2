// test/lib/db/results/dbResults.test.tsx
// Tests for src/lib/db/results/dbResults.ts using a mocked axios instance module.
// No database or server needed. Rows are built from mockTmntFullData + mockGames.
import { cloneDeep } from "lodash";
import { publicApi } from "@/lib/api/axios";
import { baseResultsApi } from "@/lib/api/apiPaths";
import { testBaseResultsApi } from "../../../testApi";
import { getGameResultsForTmnt } from "@/lib/db/results/dbResults";
import type { gameType } from "@/lib/types/types";
import type { tmntGameResult } from "@/lib/types/resultsTypes";
import {
  mockTmntFullData,
  mockGames,
  divId1,
  divId2,
  playerId1,
  playerId2,
  playerId3,
  playerId8,
  playerId10,
  tmntId,
  userId,
} from "../../../mocks/tmnts/tmntFullData/mockTmntFullData";

// Replace the axios instance with a mock function each test can control
jest.mock("@/lib/api/axios", () => ({
  publicApi: { get: jest.fn() },
}));
const mockGet = publicApi.get as jest.Mock;

// same url logic as dbResults.ts; only used to check what was called
const url = process.env.NODE_ENV === "test" && testBaseResultsApi
  ? testBaseResultsApi
  : baseResultsApi;
const gameTmntUrl = url + "/games/tmnt/";

// mock tmnt has max_score_300: true
const maxScore300 = mockTmntFullData.tmnt.max_score_300;

// Looks like the error axios rejects with for a non-2xx response.
// AxiosError extends Error, and its message is
// "Request failed with status code <status>".
const axiosError = (status: number) =>
  Object.assign(new Error(`Request failed with status code ${status}`), {
    name: "AxiosError",
    isAxiosError: true,
    code: status >= 500 ? "ERR_BAD_RESPONSE" : "ERR_BAD_REQUEST",
    response: { status, data: {} },
  });

type divType = (typeof mockTmntFullData.divs)[number];
type playerType = (typeof mockTmntFullData.players)[number];

// Handicap the API would send for a player in a div:
// (hdcp_from - average) * hdcp_per, as an integer, never below 0.
// Scratch (hdcp_per 0) is 0; HDCP div: avg 220 -> 9, 210 -> 18, ...
const calcHdcp = (div: divType, player: playerType): number => {
  const raw = Math.max(0, (div.hdcp_from - player.average) * div.hdcp_per);
  return div.int_hdcp ? Math.floor(raw) : raw;
};

// One row the way the API sends it back: the game scores and total, but
// none of the "+ Hdcp" fields, which getGameResultsForTmnt adds itself.
const apiRow = (
  player: playerType,
  div: divType,
  games: gameType[]
) => {
  const row: Record<string, unknown> = {
    player_id: player.id,
    div_id: div.id,
    div_name: div.div_name,
    sort_order: div.sort_order,
    full_name: `${player.first_name} ${player.last_name}`,
    average: player.average,
    hdcp: calcHdcp(div, player),
  };
  const playerGames = games
    .filter((g) => g.player_id === player.id)
    .sort((a, b) => a.game_num - b.game_num);
  playerGames.forEach((g) => {
    row[`Game ${g.game_num}`] = g.score;
  });
  row.total = playerGames.reduce<number>((sum, g) => sum + (g.score ?? 0), 0);
  return row;
};

// One row per div entry. getGameResultsForTmnt changes the rows it gets,
// so every test builds fresh rows instead of sharing one array.
const buildRows = (
  games: gameType[] = mockGames,
  divIds: string[] = [divId1, divId2]
) =>
  mockTmntFullData.divEntries
    .filter((de) => divIds.includes(de.div_id))
    .map((de) => {
      const player = mockTmntFullData.players.find((p) => p.id === de.player_id)!;
      const div = mockTmntFullData.divs.find((d) => d.id === de.div_id)!;
      return apiRow(player, div, games);
    });

const setScore = (
  games: gameType[],
  playerId: string,
  gameNum: number,
  score: number | null
) => {
  const game = games.find(
    (g) => g.player_id === playerId && g.game_num === gameNum
  );
  if (!game) throw new Error(`no game ${gameNum} for ${playerId}`);
  game.score = score as number;
};

// Temp copy of the mock games with a few scores near 300.
// HDCP div hdcps: playerId1 9, playerId3 27, playerId8 35, playerId10 54
//   playerId8  game 4: 290 + 35 = 325 -> capped to 300 (game hdcp 10)
//   playerId10 game 6: 279 + 54 = 333 -> capped to 300 (game hdcp 21)
//   playerId3  game 5: 273 + 27 = 300 -> exactly 300, not changed
//   playerId1  game 2: 300 +  9 = 309 -> capped to 300 (game hdcp 0)
// In the Scratch div (hdcp 0) none of these change.
const highGames = (): gameType[] => {
  const games = cloneDeep(mockGames);
  setScore(games, playerId8, 4, 290);
  setScore(games, playerId10, 6, 279);
  setScore(games, playerId3, 5, 273);
  setScore(games, playerId1, 2, 300);
  return games;
};

const findRow = (
  rows: tmntGameResult[],
  playerId: string,
  divId: string
): tmntGameResult => {
  const row = rows.find((r) => r.player_id === playerId && r.div_id === divId);
  if (!row) throw new Error(`no row for ${playerId} in ${divId}`);
  return row;
};

const gameResultProps = [
  "player_id",
  "div_id",
  "div_name",
  "sort_order",
  "full_name",
  "average",
  "hdcp",
  "Game 1",
  "Game 1 + Hdcp",
  "Game 2",
  "Game 2 + Hdcp",
  "Game 3",
  "Game 3 + Hdcp",
  "Game 4",
  "Game 4 + Hdcp",
  "Game 5",
  "Game 5 + Hdcp",
  "Game 6",
  "Game 6 + Hdcp",
  "total",
  "total_hdcp",
  "total + Hdcp",
];

describe("dbResults", () => {
  beforeEach(() => {
    // jest config does not auto-reset mocks
    mockGet.mockReset();
  });

  describe("test data", () => {
    it("mock tmnt has max_score_300 set", () => {
      expect(maxScore300).toBe(true);
    });

    it("no score + hdcp in the mock data is over 300", () => {
      buildRows().forEach((row) => {
        for (let g = 1; g <= 6; g++) {
          expect((row[`Game ${g}`] as number) + (row.hdcp as number))
            .toBeLessThanOrEqual(300);
        }
      });
    });

    it("highGames does not change the shared mockGames", () => {
      highGames();
      const game = mockGames.find(
        (g) => g.player_id === playerId8 && g.game_num === 4
      );
      expect(game?.score).toBe(263);
    });
  });

  describe("getGameResultsForTmnt", () => {
    it("should return game results for tmnt with multiple divs", async () => {
      mockGet.mockResolvedValue({ data: { games: buildRows() } });

      const gameResults = await getGameResultsForTmnt(tmntId, maxScore300);

      expect(gameResults).toBeInstanceOf(Array);
      if (!gameResults) return;
      // 9 Scratch entries + 9 HDCP entries
      expect(gameResults.length).toBe(18);

      gameResultProps.forEach((prop) => {
        expect(gameResults[0]).toHaveProperty(prop);
      });

      // top row: Terri Smith in the HDCP div, 1456 + (35 * 6) = 1666
      const top = gameResults[0];
      expect(top.player_id).toBe(playerId8);
      expect(top.div_id).toBe(divId2);
      expect(top.full_name).toBe("Terri Smith");
      expect(top.hdcp).toBe(35);
      expect(Number.isInteger(top.hdcp)).toBe(true);
      expect(top["Game 1 + Hdcp"]).toBe(265);
      expect(top["Game 4 + Hdcp"]).toBe(298);
      expect(top["Game 1 + Hdcp"]).toBe(top["Game 1"] + top.hdcp);
      expect(top.total).toBe(1456);
      expect(top.total_hdcp).toBe(210);
      expect(top.total_hdcp).toBe(top.hdcp * 6);
      expect(top["total + Hdcp"]).toBe(1666);
      expect(top["total + Hdcp"]).toBe(top.total + top.hdcp * 6);
    });

    it("should add the hdcp to every game for every row", async () => {
      mockGet.mockResolvedValue({ data: { games: buildRows() } });

      const gameResults = await getGameResultsForTmnt(tmntId, maxScore300);

      if (!gameResults) throw new Error("expected game results");
      gameResults.forEach((row) => {
        for (let g = 1; g <= 6; g++) {
          expect(row[`Game ${g} + Hdcp`]).toBe(row[`Game ${g}`] + row.hdcp);
        }
        expect(row.total_hdcp).toBe(row.hdcp * 6);
        expect(row["total + Hdcp"]).toBe(row.total + row.hdcp * 6);
      });
    });

    it("should return game results for tmnt with one div", async () => {
      mockGet.mockResolvedValue({
        data: { games: buildRows(mockGames, [divId1]) },
      });

      const gameResults = await getGameResultsForTmnt(tmntId, maxScore300);

      expect(gameResults).toBeInstanceOf(Array);
      if (!gameResults) return;
      expect(gameResults.length).toBe(9); // 9 Scratch entries

      gameResultProps.forEach((prop) => {
        expect(gameResults[0]).toHaveProperty(prop);
      });

      const top = gameResults[0];
      expect(top.player_id).toBe(playerId8);
      expect(top.hdcp).toBe(0);
      expect(Number.isInteger(top.hdcp)).toBe(true);
      expect(top["Game 1 + Hdcp"]).toBe(top["Game 1"] + top.hdcp);
      expect(top.total_hdcp).toBe(0);
      expect(top["total + Hdcp"]).toBe(top.total);
    });

    it("should return sorted game results", async () => {
      mockGet.mockResolvedValue({
        data: { games: buildRows(mockGames, [divId1]) },
      });

      const gameResults = await getGameResultsForTmnt(tmntId, maxScore300);

      if (!gameResults) throw new Error("expected game results");
      expect(gameResults.map((r) => r["total + Hdcp"])).toEqual([
        1456, 1312, 1301, 1286, 1280, 1225, 1193, 1182, 1150,
      ]);
    });

    it("should sort by total + hdcp across divs", async () => {
      mockGet.mockResolvedValue({ data: { games: buildRows() } });

      const gameResults = await getGameResultsForTmnt(tmntId, maxScore300);

      if (!gameResults) throw new Error("expected game results");
      expect(gameResults.map((r) => r["total + Hdcp"])).toEqual([
        1666, 1613, 1463, 1456, 1398, 1394, 1382, 1360, 1349,
        1312, 1301, 1286, 1280, 1279, 1225, 1193, 1182, 1150,
      ]);
    });

    it("should only add the hdcp for games that have a score", async () => {
      const games = cloneDeep(mockGames);
      // playerId2 has not bowled game 6 yet: 1286 - 186 = 1100
      setScore(games, playerId2, 6, null);
      mockGet.mockResolvedValue({ data: { games: buildRows(games) } });

      const gameResults = await getGameResultsForTmnt(tmntId, maxScore300);

      if (!gameResults) throw new Error("expected game results");
      const partial = findRow(gameResults, playerId2, divId2);
      expect(partial.hdcp).toBe(18);
      expect(partial["Game 5 + Hdcp"]).toBe(220); // 202 + 18
      expect(partial["Game 6 + Hdcp"]).toBeUndefined();
      expect(partial.total).toBe(1100);
      expect(partial.total_hdcp).toBe(90); // 18 * 5 games
      expect(partial["total + Hdcp"]).toBe(1190);
    });

    it("should give the same results with maxScore300 when no game is over 300", async () => {
      mockGet.mockResolvedValueOnce({ data: { games: buildRows() } });
      mockGet.mockResolvedValueOnce({ data: { games: buildRows() } });

      const noMax = await getGameResultsForTmnt(tmntId, false);
      const withMax = await getGameResultsForTmnt(tmntId, maxScore300);

      expect(withMax).toEqual(noMax);
    });

    describe("maxScore300", () => {
      it("should not cap score + hdcp when maxScore300 is false", async () => {
        mockGet.mockResolvedValue({ data: { games: buildRows(highGames()) } });

        const gameResults = await getGameResultsForTmnt(tmntId, false);

        if (!gameResults) throw new Error("expected game results");
        const terri = findRow(gameResults, playerId8, divId2);
        expect(terri["Game 4 + Hdcp"]).toBe(325);
        expect(terri.total_hdcp).toBe(210);
        expect(terri["total + Hdcp"]).toBe(1693);

        const dana = findRow(gameResults, playerId10, divId2);
        expect(dana["Game 6 + Hdcp"]).toBe(333);
        expect(dana.total_hdcp).toBe(324);

        const john = findRow(gameResults, playerId1, divId2);
        expect(john["Game 2 + Hdcp"]).toBe(309);
        expect(john.total_hdcp).toBe(54);
      });

      it("should cap score + hdcp at 300 and lower the game hdcp", async () => {
        mockGet.mockResolvedValue({ data: { games: buildRows(highGames()) } });

        const gameResults = await getGameResultsForTmnt(tmntId, maxScore300);

        if (!gameResults) throw new Error("expected game results");
        // 290 + 35 > 300, so game hdcp is 10
        const terri = findRow(gameResults, playerId8, divId2);
        expect(terri.hdcp).toBe(35); // row hdcp is not changed
        expect(terri["Game 4"]).toBe(290);
        expect(terri["Game 4 + Hdcp"]).toBe(300);
        expect(terri["Game 3 + Hdcp"]).toBe(267); // 232 + 35, not capped
        expect(terri.total).toBe(1483);
        expect(terri.total_hdcp).toBe(185); // (35 * 5) + 10
        expect(terri["total + Hdcp"]).toBe(1668);

        // 279 + 54 > 300, so game hdcp is 21
        const dana = findRow(gameResults, playerId10, divId2);
        expect(dana["Game 6"]).toBe(279);
        expect(dana["Game 6 + Hdcp"]).toBe(300);
        expect(dana.total).toBe(1333);
        expect(dana.total_hdcp).toBe(291); // (54 * 5) + 21
        expect(dana["total + Hdcp"]).toBe(1624);
      });

      it("should give 0 game hdcp for a 300 game", async () => {
        mockGet.mockResolvedValue({ data: { games: buildRows(highGames()) } });

        const gameResults = await getGameResultsForTmnt(tmntId, maxScore300);

        if (!gameResults) throw new Error("expected game results");
        const john = findRow(gameResults, playerId1, divId2);
        expect(john["Game 2"]).toBe(300);
        expect(john["Game 2 + Hdcp"]).toBe(300);
        expect(john.total_hdcp).toBe(45); // 9 * 5, game 2 adds 0
        expect(john["total + Hdcp"]).toBe(1323 + 45);
      });

      it("should not change score + hdcp that is exactly 300", async () => {
        mockGet.mockResolvedValue({ data: { games: buildRows(highGames()) } });

        const gameResults = await getGameResultsForTmnt(tmntId, maxScore300);

        if (!gameResults) throw new Error("expected game results");
        const joe = findRow(gameResults, playerId3, divId2);
        expect(joe["Game 5 + Hdcp"]).toBe(300); // 273 + 27
        expect(joe.total_hdcp).toBe(162); // 27 * 6
        expect(joe["total + Hdcp"]).toBe(joe.total + 162);
      });

      it("should not change scratch rows", async () => {
        mockGet.mockResolvedValue({ data: { games: buildRows(highGames()) } });

        const gameResults = await getGameResultsForTmnt(tmntId, maxScore300);

        if (!gameResults) throw new Error("expected game results");
        gameResults
          .filter((r) => r.div_id === divId1)
          .forEach((row) => {
            expect(row.total_hdcp).toBe(0);
            expect(row["total + Hdcp"]).toBe(row.total);
          });
        const john = findRow(gameResults, playerId1, divId1);
        expect(john["Game 2 + Hdcp"]).toBe(300);
      });

      it("should keep every score + hdcp at or under 300", async () => {
        mockGet.mockResolvedValue({ data: { games: buildRows(highGames()) } });

        const gameResults = await getGameResultsForTmnt(tmntId, maxScore300);

        if (!gameResults) throw new Error("expected game results");
        gameResults.forEach((row) => {
          let totalHdcp = 0;
          for (let g = 1; g <= 6; g++) {
            const plusHdcp = row[`Game ${g} + Hdcp`];
            expect(plusHdcp).toBeLessThanOrEqual(300);
            expect(plusHdcp).toBeGreaterThanOrEqual(row[`Game ${g}`]);
            totalHdcp += plusHdcp - row[`Game ${g}`];
          }
          expect(row.total_hdcp).toBe(totalHdcp);
          expect(row["total + Hdcp"]).toBe(row.total + totalHdcp);
        });
      });

      it("should sort by the capped total + hdcp", async () => {
        mockGet.mockResolvedValue({ data: { games: buildRows(highGames()) } });

        const gameResults = await getGameResultsForTmnt(tmntId, maxScore300);

        if (!gameResults) throw new Error("expected game results");
        expect(gameResults.map((r) => r["total + Hdcp"])).toEqual([
          1668, 1624, 1494, 1483, 1398, 1394, 1382, 1368, 1360,
          1349, 1332, 1323, 1312, 1286, 1280, 1193, 1182, 1150,
        ]);
      });

      it("should cap only games that have a score", async () => {
        const games = highGames();
        // playerId10 has not bowled game 5: 1333 - 214 = 1119
        setScore(games, playerId10, 5, null);
        mockGet.mockResolvedValue({ data: { games: buildRows(games) } });

        const gameResults = await getGameResultsForTmnt(tmntId, maxScore300);

        if (!gameResults) throw new Error("expected game results");
        const dana = findRow(gameResults, playerId10, divId2);
        expect(dana["Game 5 + Hdcp"]).toBeUndefined();
        expect(dana["Game 6 + Hdcp"]).toBe(300);
        expect(dana.total).toBe(1119);
        expect(dana.total_hdcp).toBe(237); // (54 * 4) + 21
        expect(dana["total + Hdcp"]).toBe(1356);
      });
    });

    it("should call the games tmnt url once with the public api", async () => {
      mockGet.mockResolvedValue({ data: { games: buildRows() } });

      await getGameResultsForTmnt(tmntId, maxScore300);

      expect(mockGet).toHaveBeenCalledTimes(1);
      expect(mockGet).toHaveBeenCalledWith(gameTmntUrl + tmntId);
    });

    it("should call the same url when maxScore300 is false", async () => {
      mockGet.mockResolvedValue({ data: { games: buildRows() } });

      await getGameResultsForTmnt(tmntId, false);

      expect(mockGet).toHaveBeenCalledTimes(1);
      expect(mockGet).toHaveBeenCalledWith(gameTmntUrl + tmntId);
    });

    it("should return empty game results for tmnt with no games", async () => {
      mockGet.mockResolvedValue({ data: { games: [] } });
      const noGamesTmntId = "tmt_01234567890123456789012345678901";

      const gameResults = await getGameResultsForTmnt(noGamesTmntId, maxScore300);

      expect(gameResults).toEqual([]);
      expect(mockGet).toHaveBeenCalledWith(gameTmntUrl + noGamesTmntId);
    });

    it("should throw when the response has no games", async () => {
      mockGet.mockResolvedValue({ data: {} });

      await expect(getGameResultsForTmnt(tmntId, maxScore300)).rejects.toThrow(
        new Error(
          "getGameResultsForTmnt failed: Invalid API response: missing games"
        )
      );
    });

    it("should throw when the response has no data", async () => {
      mockGet.mockResolvedValue({});

      await expect(getGameResultsForTmnt(tmntId, maxScore300)).rejects.toThrow(
        new Error(
          "getGameResultsForTmnt failed: Invalid API response: missing games"
        )
      );
    });

    it("should throw when the API call fails", async () => {
      mockGet.mockRejectedValue(axiosError(500));

      await expect(getGameResultsForTmnt(tmntId, maxScore300)).rejects.toThrow(
        new Error(
          "getGameResultsForTmnt failed: Request failed with status code 500"
        )
      );
    });

    it("should throw error if tmnt id is invalid", async () => {
      await expect(getGameResultsForTmnt("test", maxScore300)).rejects.toThrow(
        new Error("Invalid tmnt id")
      );
      expect(mockGet).not.toHaveBeenCalled();
    });

    it("should throw error if tmnt id is valid, but not a tmnt id", async () => {
      await expect(getGameResultsForTmnt(userId, maxScore300)).rejects.toThrow(
        new Error("Invalid tmnt id")
      );
      expect(mockGet).not.toHaveBeenCalled();
    });

    it("should throw error if tmnt id is null", async () => {
      await expect(
        getGameResultsForTmnt(null as unknown as string, maxScore300)
      ).rejects.toThrow(new Error("Invalid tmnt id"));
      expect(mockGet).not.toHaveBeenCalled();
    });
  });
});