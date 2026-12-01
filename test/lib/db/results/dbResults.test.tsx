// test/lib/db/results/dbResults.test.tsx
// Tests for src/lib/db/results/dbResults.ts using a mocked axios instance module.
// No database or server needed.
import { publicApi } from "@/lib/api/axios";
import { baseResultsApi } from "@/lib/api/apiPaths";
import { testBaseResultsApi } from "../../../testApi";
import { getGameResultsForTmnt } from "@/lib/db/results/dbResults";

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

const userId = "usr_01234567890123456789012345678901";
const tmntIdMultiDivs = "tmt_fe8ac53dad0f400abe6354210a8f4cd1";
const tmntIdOneDiv = "tmt_fd99387c33d9c78aba290286576ddce5";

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

const scratchDiv = {
  div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
  div_name: "Scratch",
  sort_order: 1,
};
const hdcpDiv = {
  div_id: "div_fe72ab97edf8407186c8e6df7f7fb741",
  div_name: "Hdcp",
  sort_order: 2,
};

const players = [
  {
    player_id: "ply_88be0472be3d476ea1caa99dd05953fa",
    full_name: "John Doe",
    average: 200,
    scores: [200, 210, 190, 220, 180, 200], // total 1200
    hdcp: 15,
  },
  {
    player_id: "ply_be57bef21fc64d199c2f6de4408bd136",
    full_name: "James Bennett",
    average: 180,
    scores: [180, 170, 190, 160, 200, 190], // total 1090
    hdcp: 25,
  },
  {
    player_id: "ply_8bc2b34cf25e4081ba6a365e89ff49d8",
    full_name: "Olivia Morgan",
    average: 225,
    scores: [220, 230, 210, 240, 200, 250], // total 1350
    hdcp: 5,
  },
  {
    player_id: "ply_8b0fd8bbd9e34d34a7fa90b4111c6e40",
    full_name: "William Harris",
    average: 155,
    scores: [150, 160, 170, 140, 150, 160], // total 930
    hdcp: 40,
  },
];

type rowDiv = typeof scratchDiv;
type rowPlayer = (typeof players)[number];

// One row the way the API sends it back: the game scores and total, but
// none of the "+ Hdcp" fields, which getGameResultsForTmnt adds itself.
const apiRow = (
  player: rowPlayer,
  div: rowDiv,
  hdcp: number,
  scores: (number | null)[] = player.scores
) => {
  const row: Record<string, unknown> = {
    player_id: player.player_id,
    ...div,
    full_name: player.full_name,
    average: player.average,
    hdcp,
  };
  scores.forEach((score, i) => {
    row[`Game ${i + 1}`] = score;
  });
  row.total = scores.reduce<number>((sum, s) => sum + (s ?? 0), 0);
  return row;
};

// getGameResultsForTmnt changes the rows it gets, so every test builds
// fresh rows instead of sharing one array.
const oneDivGames = () =>
  players.map((p) => apiRow(p, scratchDiv, 0));

const multiDivGames = () => [
  ...players.map((p) => apiRow(p, scratchDiv, 0)),
  ...players.map((p) => apiRow(p, hdcpDiv, p.hdcp)),
];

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

  describe("getGameResultsForTmnt", () => {
    it("should return game results for tmnt with multiple divs", async () => {
      mockGet.mockResolvedValue({ data: { games: multiDivGames() } });

      const gameResults = await getGameResultsForTmnt(tmntIdMultiDivs);

      expect(gameResults).toBeInstanceOf(Array);
      if (!gameResults) return;
      expect(gameResults.length).toBe(8); // 4 players, 2 divs

      gameResultProps.forEach((prop) => {
        expect(gameResults[0]).toHaveProperty(prop);
      });

      // top row: Olivia Morgan in the Hdcp div, 1350 + (5 * 6) = 1380
      const top = gameResults[0];
      expect(top.player_id).toBe(players[2].player_id);
      expect(top.div_id).toBe(hdcpDiv.div_id);
      expect(top.hdcp).toBe(5);
      expect(Number.isInteger(top.hdcp)).toBe(true);
      expect(top["Game 1 + Hdcp"]).toBe(225);
      expect(top["Game 6 + Hdcp"]).toBe(255);
      expect(top["Game 1 + Hdcp"]).toBe(top["Game 1"] + top.hdcp);
      expect(top.total).toBe(1350);
      expect(top.total_hdcp).toBe(30);
      expect(top.total_hdcp).toBe(top.hdcp * 6);
      expect(top["total + Hdcp"]).toBe(1380);
      expect(top["total + Hdcp"]).toBe(top.total + top.hdcp * 6);
    });

    it("should add the hdcp to every game for every row", async () => {
      mockGet.mockResolvedValue({ data: { games: multiDivGames() } });

      const gameResults = await getGameResultsForTmnt(tmntIdMultiDivs);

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
      mockGet.mockResolvedValue({ data: { games: oneDivGames() } });

      const gameResults = await getGameResultsForTmnt(tmntIdOneDiv);

      expect(gameResults).toBeInstanceOf(Array);
      if (!gameResults) return;
      expect(gameResults.length).toBe(4); // 4 players, 1 div

      gameResultProps.forEach((prop) => {
        expect(gameResults[0]).toHaveProperty(prop);
      });

      const top = gameResults[0];
      expect(top.hdcp).toBe(0);
      expect(Number.isInteger(top.hdcp)).toBe(true);
      expect(top["Game 1 + Hdcp"]).toBe(top["Game 1"] + top.hdcp);
      expect(top.total_hdcp).toBe(0);
      expect(top["total + Hdcp"]).toBe(top.total);
    });

    it("should return sorted game results", async () => {
      // api order: 1200, 1090, 1350, 930
      mockGet.mockResolvedValue({ data: { games: oneDivGames() } });

      const gameResults = await getGameResultsForTmnt(tmntIdOneDiv);

      if (!gameResults) throw new Error("expected game results");
      expect(gameResults.length).toBe(4);
      expect(gameResults.map((r) => r["total + Hdcp"])).toEqual([
        1350, 1200, 1090, 930,
      ]);
      expect(gameResults.map((r) => r.player_id)).toEqual([
        players[2].player_id,
        players[0].player_id,
        players[1].player_id,
        players[3].player_id,
      ]);
    });

    it("should sort by total + hdcp across divs", async () => {
      mockGet.mockResolvedValue({ data: { games: multiDivGames() } });

      const gameResults = await getGameResultsForTmnt(tmntIdMultiDivs);

      if (!gameResults) throw new Error("expected game results");
      expect(gameResults.map((r) => r["total + Hdcp"])).toEqual([
        1380, 1350, 1290, 1240, 1200, 1170, 1090, 930,
      ]);
    });

    it("should only add the hdcp for games that have a score", async () => {
      const games = [
        apiRow(players[0], hdcpDiv, 10),
        // 6th game not bowled yet: 200 * 5 = 1000
        apiRow(players[1], hdcpDiv, 10, [200, 200, 200, 200, 200, null]),
      ];
      mockGet.mockResolvedValue({ data: { games } });

      const gameResults = await getGameResultsForTmnt(tmntIdOneDiv);

      if (!gameResults) throw new Error("expected game results");
      const partial = gameResults.find(
        (r) => r.player_id === players[1].player_id
      );
      if (!partial) throw new Error("expected partial row");
      expect(partial["Game 5 + Hdcp"]).toBe(210);
      expect(partial["Game 6 + Hdcp"]).toBeUndefined();
      expect(partial.total).toBe(1000);
      expect(partial.total_hdcp).toBe(50); // 10 * 5 games
      expect(partial["total + Hdcp"]).toBe(1050);
    });

    it("should call the games tmnt url once with the public api", async () => {
      mockGet.mockResolvedValue({ data: { games: oneDivGames() } });

      await getGameResultsForTmnt(tmntIdOneDiv);

      expect(mockGet).toHaveBeenCalledTimes(1);
      expect(mockGet).toHaveBeenCalledWith(gameTmntUrl + tmntIdOneDiv);
    });

    it("should return empty game results for tmnt with no games", async () => {
      mockGet.mockResolvedValue({ data: { games: [] } });
      const noGamesTmntId = "tmt_01234567890123456789012345678901";

      const gameResults = await getGameResultsForTmnt(noGamesTmntId);

      expect(gameResults).toEqual([]);
      expect(mockGet).toHaveBeenCalledWith(gameTmntUrl + noGamesTmntId);
    });

    it("should throw when the response has no games", async () => {
      mockGet.mockResolvedValue({ data: {} });

      await expect(getGameResultsForTmnt(tmntIdOneDiv)).rejects.toThrow(
        new Error(
          "getGameResultsForTmnt failed: Invalid API response: missing games"
        )
      );
    });

    it("should throw when the response has no data", async () => {
      mockGet.mockResolvedValue({});

      await expect(getGameResultsForTmnt(tmntIdOneDiv)).rejects.toThrow(
        new Error(
          "getGameResultsForTmnt failed: Invalid API response: missing games"
        )
      );
    });

    it("should throw when the API call fails", async () => {
      mockGet.mockRejectedValue(axiosError(500));

      await expect(getGameResultsForTmnt(tmntIdOneDiv)).rejects.toThrow(
        new Error(
          "getGameResultsForTmnt failed: Request failed with status code 500"
        )
      );
    });

    it("should throw error if tmnt id is invalid", async () => {
      await expect(getGameResultsForTmnt("test")).rejects.toThrow(
        new Error("Invalid tmnt id")
      );
      expect(mockGet).not.toHaveBeenCalled();
    });

    it("should throw error if tmnt id is valid, but not a tmnt id", async () => {
      await expect(getGameResultsForTmnt(userId)).rejects.toThrow(
        new Error("Invalid tmnt id")
      );
      expect(mockGet).not.toHaveBeenCalled();
    });

    it("should throw error if tmnt id is null", async () => {
      await expect(
        getGameResultsForTmnt(null as unknown as string)
      ).rejects.toThrow(new Error("Invalid tmnt id"));
      expect(mockGet).not.toHaveBeenCalled();
    });
  });
});