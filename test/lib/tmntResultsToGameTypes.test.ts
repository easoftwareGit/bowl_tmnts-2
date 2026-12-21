// test/lib/tmntResultsToGameTypes.test.ts
// tests for src/lib/tmntResultsToGameTypes.ts
import { tmntResultsToGameTypes } from "@/lib/tmntResultsToGameTypes";
import type { tmntGameResult } from "@/lib/types/resultsTypes";
import type { gameType } from "@/lib/types/types";
import { dummySquadId } from "@/lib/validation/constants";
import {
  divId1,
  mockTmntFullData,
  playerId1,
  playerId2,
} from "../mocks/tmnts/tmntFullData/mockTmntFullData";

describe("tmntResultsToGameTypes", () => {
  const mockTmntResults: tmntGameResult[] = [
    {
      player_id: playerId1,
      div_id: divId1,
      div_name: "Division 1",
      sort_order: 1,
      tmnt_name: mockTmntFullData.tmnt.tmnt_name,
      start_date: "2025-09-01",

      full_name: "John Doe",
      average: 200,
      hdcp: 10,
      total: 645,

      "Game 1": 210,
      "Game 1 + Hdcp": 220,
      "Game 2": 215,
      "Game 2 + Hdcp": 225,
      "Game 3": 220,
      "Game 3 + Hdcp": 230,
      "total_hdcp": 30,
      "total + Hdcp": 675
    },
    {
      player_id: playerId2,
      div_id: divId1,
      div_name: "Division 1",
      sort_order: 1,
      tmnt_name: mockTmntFullData.tmnt.tmnt_name,
      start_date: "2025-09-01",

      full_name: "Jane Doe",
      average: 190,
      hdcp: 15,
      total: 600,

      "Game 1": 190,
      "Game 1 + Hdcp": 205,
      "Game 2": 200,
      "Game 2 + Hdcp": 215,
      "Game 3": 210,
      "Game 3 + Hdcp": 225,
      "total_hdcp": 45,
      "total + Hdcp": 645
    },
  ];

  /**
   * Returns a copy of the mock results with some of player 2's values replaced.
   * Player 1 is left complete, so the number of games is always 3.
   */
  const withPlayer2Values = (
    values: Record<string, number | null | undefined>,
  ): tmntGameResult[] => [
    mockTmntResults[0],
    { ...mockTmntResults[1], ...values } as unknown as tmntGameResult,
  ];

  const getPlayerScores = (games: gameType[], playerId: string) =>
    games
      .filter((game) => game.player_id === playerId)
      .map((game) => game.score);

  describe("conversion", () => {
    it("creates one gameType item per game per player, in order", () => {
      const result = tmntResultsToGameTypes(mockTmntResults);

      // id is generated, so it is tested separately
      expect(result).toEqual([
        { id: expect.any(String), squad_id: dummySquadId, player_id: playerId1, game_num: 1, score: 220 },
        { id: expect.any(String), squad_id: dummySquadId, player_id: playerId1, game_num: 2, score: 225 },
        { id: expect.any(String), squad_id: dummySquadId, player_id: playerId1, game_num: 3, score: 230 },
        { id: expect.any(String), squad_id: dummySquadId, player_id: playerId2, game_num: 1, score: 205 },
        { id: expect.any(String), squad_id: dummySquadId, player_id: playerId2, game_num: 2, score: 215 },
        { id: expect.any(String), squad_id: dummySquadId, player_id: playerId2, game_num: 3, score: 225 },
      ]);
    });

    it("creates a unique game id for each item", () => {
      const result = tmntResultsToGameTypes(mockTmntResults);
      const ids = result.map((game) => game.id);

      expect(new Set(ids).size).toBe(6);
      ids.forEach((id) => expect(id).toMatch(/^gam/));
    });
  });

  describe("score selection", () => {
    it("uses the score with handicap when both scores exist", () => {
      const result = tmntResultsToGameTypes(mockTmntResults);

      expect(getPlayerScores(result, playerId1)).toEqual([220, 225, 230]);
      expect(getPlayerScores(result, playerId2)).toEqual([205, 215, 225]);
    });

    it.each([undefined, null])(
      "falls back to the score without handicap when the handicap score is %s",
      (missing) => {
        const result = tmntResultsToGameTypes(
          withPlayer2Values({ "Game 2 + Hdcp": missing }),
        );

        expect(getPlayerScores(result, playerId2)).toEqual([205, 200, 225]);
      },
    );

    it.each([undefined, null])(
      "sets the score to null when both scores are %s",
      (missing) => {
        const result = tmntResultsToGameTypes(
          withPlayer2Values({ "Game 2": missing, "Game 2 + Hdcp": missing }),
        );

        expect(getPlayerScores(result, playerId2)).toEqual([205, null, 225]);
      },
    );

    it("keeps a handicap score of 0 instead of falling back", () => {
      // "Game 2" stays 200, so using || instead of ?? would return 200
      const result = tmntResultsToGameTypes(
        withPlayer2Values({ "Game 2 + Hdcp": 0 }),
      );

      expect(getPlayerScores(result, playerId2)).toEqual([205, 0, 225]);
    });
  });

  describe("data guard", () => {
    it.each([
      ["undefined", undefined],
      ["null", null],
      ["not an array", {}],
      ["an empty array", []],
    ])("returns an empty array when tmntResults is %s", (_label, value) => {
      const result = tmntResultsToGameTypes(
        value as unknown as tmntGameResult[],
      );

      expect(result).toEqual([]);
    });
  });
});
