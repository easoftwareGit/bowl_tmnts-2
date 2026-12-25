// test/app/(private)/reports/[tmntId]/components/getPlayerPayoutRows.test.tsx
// tests for src/app/(private)/reports/[tmntId]/components/getPlayerPayoutRows.ts
//
// The tournament, prize funds and scores come from mockTmntFullData. The game
// results (tmntGameResult[]) are built here from mockGames, one row per
// division entry, so each test can change a score.
//
// populateStandingsRows is mocked: it has its own tests, and the division and
// series pot tests only check what getDivPlayerPayoutRows and
// getPotSeriesPlayerPayoutRows add. The "Game" and "Last Game" pot tests use
// the real buildPotResultsRows, potGameResults, calcPrizes and calcPositions,
// so their expected payouts are worked out from the mock scores.
//
// For brackets, calcPlayerBrktEarnings is mocked (it has its own tests), and
// the bracket list is a fake with only allBracketsCompleted().
//
// The eliminator tests use the real buildElimResultsRows, calcPrizes and
// calcPositions, so their expected payouts are also worked out from the mock
// scores.
//
// getPotShortName and getBrktOrElimName are mocked so descriptions do not
// depend on how names are built. getPlayerName is mocked because
// buildElimResultsRows uses it; the payout rows do not use the name.

import { cloneDeep } from "lodash";
import type {
  divPfType,
  elimPfType,
  potPfType,
  potType,
  tmntFullType,
} from "@/lib/types/types";
import {
  tgrGameKey,
  tgrHdcpKey,
  type tmntGameResult,
  type tmntStandingsTableRow,
} from "@/lib/types/resultsTypes";
import { ptSeries } from "@/lib/validation/constants";
import {
  brktId1,
  brktId2,
  divId1,
  divId2,
  elimId1,
  elimId2,
  elimId3,
  elimId4,
  mockDivPfs,
  mockElimPfs,
  mockGames,
  mockPotPfs,
  mockTmntFullData,
  playerId1,
  playerId2,
  playerId3,
  playerId4,
  playerId5,
  playerId6,
  playerId7,
  playerId8,
  playerId9,
  potId1,
  potId2,
  potId3,
  potId4,
  potPfId1,
} from "../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

/*********
 * Mocks *
 *********/

jest.mock("@/app/results/tmnt/[tmntId]/standings/populateStandingsRows", () => ({
  __esModule: true,
  populateStandingsRows: jest.fn(),
}));

jest.mock("@/lib/getName", () => ({
  __esModule: true,
  getPotShortName: jest.fn((pot: { sort_order: number }) => `Pot ${pot.sort_order}`),
  getBrktOrElimName: jest.fn(
    ({ id, sort_order }: { id: string; sort_order: number }) =>
      `${id.startsWith("elm") ? "Elim" : "Brkt"} ${sort_order}`,
  ),
  getPlayerName: jest.fn((_players: unknown, playerId: string) => `Name ${playerId}`),
}));

// calcPlayerBrktEarnings has its own tests; mockEarningsByPlayer sets what it
// returns for each player
let mockEarningsByPlayer: Record<string, number> = {};
jest.mock("@/lib/results/brackets/brktEarnings", () => ({
  __esModule: true,
  calcPlayerBrktEarnings: jest.fn(
    (_brktList: unknown, playerId: string) => mockEarningsByPlayer[playerId] ?? 0,
  ),
}));

// Imports after mocks
import {
  getBrktPlayerPayoutRows,
  getDivPlayerPayoutRows,
  getElimPlayerPayoutRows,
  getPotGamePlayerPayoutRows,
  getPotSeriesPlayerPayoutRows,
  isDivComplete,
  noSortOrder,
} from "@/app/(private)/reports/[tmntId]/components/getPlayerPayoutRows";
import { populateStandingsRows } from "@/app/results/tmnt/[tmntId]/standings/populateStandingsRows";
import { getBrktOrElimName, getPotShortName } from "@/lib/getName";
import { calcPlayerBrktEarnings } from "@/lib/results/brackets/brktEarnings";
import type { BracketList } from "@/components/brackets/bracketListClass";

const mockPopulateStandingsRows = jest.mocked(populateStandingsRows);
const mockCalcPlayerBrktEarnings = jest.mocked(calcPlayerBrktEarnings);

/*************
 * Test data *
 *************/

// 6 games in the mock squad
const numGames = mockTmntFullData.squads[0].games;

/** a player's 6 scores from mockGames, in game order */
const scoresFor = (playerId: string): (number | null)[] =>
  mockGames
    .filter((game) => game.player_id === playerId)
    .sort((a, b) => a.game_num - b.game_num)
    .map((game) => game.score);

/**
 * a per game handicap for the handicap division (90% of 230, rounded down);
 * only used to build the test data, the functions read the results as given
 */
const hdcpFor = (playerId: string): number => {
  const average = mockTmntFullData.players.find((p) => p.id === playerId)!.average;
  return Math.max(0, Math.floor((230 - average) * 0.9));
};

/** a result with a score (or null) and a handicap for each game */
const makeResult = (
  player_id: string,
  div_id: string,
  scores: (number | null)[],
  hdcp: number,
): tmntGameResult => {
  const result: Record<string, unknown> = {
    player_id,
    div_id,
    full_name: `Name ${player_id}`,
  };
  scores.forEach((score, i) => {
    result[tgrGameKey(i + 1)] = score;
    result[tgrHdcpKey(i + 1)] = score == null ? null : score + hdcp;
  });
  return result as unknown as tmntGameResult;
};

type ScoreChange = { playerId: string; gameNum: number; score: number | null };

/**
 * One result per division entry in mockTmntFullData, with the mockGames
 * scores. A player's changed score is changed in every division they are in.
 */
const buildResults = (changes: ScoreChange[] = []): tmntGameResult[] =>
  mockTmntFullData.divEntries.map((entry) => {
    const scores = scoresFor(entry.player_id);
    changes
      .filter((change) => change.playerId === entry.player_id)
      .forEach((change) => {
        scores[change.gameNum - 1] = change.score;
      });
    const hdcp = entry.div_id === divId2 ? hdcpFor(entry.player_id) : 0;
    return makeResult(entry.player_id, entry.div_id, scores, hdcp);
  });

/** only the fields getDivPlayerPayoutRows reads */
const makeStanding = (
  player_id: string,
  position: number,
  prize: string,
): tmntStandingsTableRow =>
  ({ player_id, position, prize }) as unknown as tmntStandingsTableRow;

/** "description:player_id:cents" for each row, to compare order and amounts */
const summary = (rows: { description: string; player_id: string; prizeCents: number }[]) =>
  rows.map(({ description, player_id, prizeCents }) => `${description}:${player_id}:${prizeCents}`);

let tmntFullData: tmntFullType;
let tmntResults: tmntGameResult[];

beforeEach(() => {
  jest.clearAllMocks();
  tmntFullData = cloneDeep(mockTmntFullData);
  tmntResults = buildResults();
  mockEarningsByPlayer = {};
});

it("has the mock data the tests rely on", () => {
  expect(numGames).toBe(6);
  expect(tmntFullData.divs.map(({ id, sort_order }) => `${id}:${sort_order}`)).toEqual([
    `${divId1}:1`,
    `${divId2}:2`,
  ]);
  [playerId1, playerId2, playerId3, playerId4, playerId5, playerId6].forEach((id) => {
    expect(scoresFor(id)).toHaveLength(6);
  });
});

/*****************
 * isDivComplete *
 *****************/

describe("isDivComplete", () => {
  const scratchResults = () => tmntResults.filter(({ div_id }) => div_id === divId1);

  it("is true when every player has a score for every game", () => {
    expect(isDivComplete(scratchResults(), numGames)).toBe(true);
  });

  it("is false when one player is missing the last game", () => {
    tmntResults = buildResults([{ playerId: playerId9, gameNum: 6, score: null }]);
    expect(isDivComplete(scratchResults(), numGames)).toBe(false);
  });

  it("is false when one player is missing a middle game", () => {
    tmntResults = buildResults([{ playerId: playerId3, gameNum: 3, score: null }]);
    expect(isDivComplete(scratchResults(), numGames)).toBe(false);
  });

  it("is false when a game has no score key at all", () => {
    const results = [makeResult(playerId1, divId1, [200, 210, 220, 230, 240], 0)];
    expect(isDivComplete(results, numGames)).toBe(false);
  });

  // the director enters 0 for a player who left early
  it("counts a score of 0 as entered", () => {
    tmntResults = buildResults([
      { playerId: playerId9, gameNum: 5, score: 0 },
      { playerId: playerId9, gameNum: 6, score: 0 },
    ]);
    expect(isDivComplete(scratchResults(), numGames)).toBe(true);
  });

  it("only checks the squad's games", () => {
    const results = [makeResult(playerId1, divId1, [200, 210, 220, null], 0)];
    expect(isDivComplete(results, 3)).toBe(true);
  });

  it("is false with no results", () => {
    expect(isDivComplete([], numGames)).toBe(false);
  });

  it.each([0, -1])("is false when numGames is %p", (games) => {
    expect(isDivComplete(scratchResults(), games)).toBe(false);
  });
});

/**************************
 * getDivPlayerPayoutRows *
 **************************/

describe("getDivPlayerPayoutRows", () => {
  /** what the mocked populateStandingsRows returns for each division */
  let standingsByDiv: Record<string, tmntStandingsTableRow[]>;

  const divRowDefaults = {
    pot_id: "",
    pot_sort_order: noSortOrder,
    brkt_id: "",
    brkt_sort_order: noSortOrder,
    elim_id: "",
    elim_sort_order: noSortOrder,
  };

  // divisions listed out of sort order, to check they are sorted
  const run = (divPfs: divPfType[] = mockDivPfs, games = numGames) =>
    getDivPlayerPayoutRows(
      [tmntFullData.divs[1], tmntFullData.divs[0]],
      tmntResults,
      divPfs,
      games,
    );

  beforeEach(() => {
    standingsByDiv = {
      [divId1]: [
        makeStanding(playerId5, 1, "$273.00"),
        makeStanding(playerId6, 2, "$150.00"),
        makeStanding(playerId2, 3, "$90.00"),
        makeStanding(playerId1, 4, ""),
      ],
      [divId2]: [
        makeStanding(playerId3, 1, "$273.00"),
        makeStanding(playerId4, 2, "$150.00"),
        makeStanding(playerId6, 3, "$90.00"),
        makeStanding(playerId1, 4, ""),
      ],
    };
    mockPopulateStandingsRows.mockImplementation(
      (justDivResults) => standingsByDiv[justDivResults[0]?.div_id] ?? [],
    );
  });

  describe("payout rows", () => {
    it("builds a row for each player who won a prize", () => {
      const { rows } = run();

      expect(rows[0]).toEqual({
        ...divRowDefaults,
        player_id: playerId5,
        div_id: divId1,
        div_sort_order: 1,
        description: "Scratch - 1st",
        prizeStr: "$273.00",
        prizeCents: 27300,
      });
      expect(rows).toHaveLength(6);
    });

    it("lists the divisions in sort order, and each division in standings order", () => {
      const { rows } = run();

      expect(rows.map(({ description, player_id }) => `${description}:${player_id}`)).toEqual([
        `Scratch - 1st:${playerId5}`,
        `Scratch - 2nd:${playerId6}`,
        `Scratch - 3rd:${playerId2}`,
        `Handicap - 1st:${playerId3}`,
        `Handicap - 2nd:${playerId4}`,
        `Handicap - 3rd:${playerId6}`,
      ]);
    });

    it("gives one player a row in each division they won a prize in", () => {
      const { rows } = run();

      expect(rows.filter(({ player_id }) => player_id === playerId6)).toHaveLength(2);
    });

    it("gives tied players the same position, with a T", () => {
      standingsByDiv[divId1] = [
        makeStanding(playerId5, 1, "$273.00"),
        makeStanding(playerId6, 2, "$120.00"),
        makeStanding(playerId2, 2, "$120.00"),
      ];

      const { rows } = run();

      expect(
        rows.filter(({ div_id }) => div_id === divId1).map(({ description }) => description),
      ).toEqual(["Scratch - 1st", "Scratch - T2nd", "Scratch - T2nd"]);
    });

    it("shows two ties in a row as separate ties, and no T for the next player", () => {
      standingsByDiv[divId1] = [
        makeStanding(playerId5, 1, "$200.00"),
        makeStanding(playerId6, 1, "$200.00"),
        makeStanding(playerId2, 3, "$50.00"),
        makeStanding(playerId3, 3, "$50.00"),
        makeStanding(playerId1, 5, "$13.00"),
      ];

      const { rows } = run();

      expect(
        rows.filter(({ div_id }) => div_id === divId1).map(({ description }) => description),
      ).toEqual([
        "Scratch - T1st",
        "Scratch - T1st",
        "Scratch - T3rd",
        "Scratch - T3rd",
        "Scratch - 5th",
      ]);
    });

    // both divisions have a player in 1st, but they are not tied
    it("does not treat players in different divisions as tied", () => {
      standingsByDiv[divId1] = [makeStanding(playerId5, 1, "$273.00")];
      standingsByDiv[divId2] = [makeStanding(playerId3, 1, "$273.00")];

      expect(run().rows.map(({ description }) => description)).toEqual([
        "Scratch - 1st",
        "Handicap - 1st",
      ]);
    });

    it("skips players with no prize, or a $0.00 prize", () => {
      standingsByDiv[divId1] = [
        makeStanding(playerId5, 1, "$273.00"),
        makeStanding(playerId6, 2, "$0.00"),
        makeStanding(playerId2, 3, ""),
      ];

      const { rows } = run();

      expect(rows.filter(({ div_id }) => div_id === divId1)).toHaveLength(1);
    });

    it.each([
      ["$11.66", 1166],
      ["$33.33", 3333],
      ["$4.35", 435],
      ["$1,234.56", 123456],
    ])("turns %s into %p whole cents", (prize, cents) => {
      standingsByDiv[divId1] = [makeStanding(playerId5, 1, prize)];

      const { rows } = run();

      expect(rows[0].prizeCents).toBe(cents);
      expect(Number.isInteger(rows[0].prizeCents)).toBe(true);
      expect(rows[0].prizeStr).toBe(prize);
    });

    it("passes only that division's results and prize funds to populateStandingsRows", () => {
      run();

      expect(mockPopulateStandingsRows).toHaveBeenCalledTimes(2);
      expect(mockPopulateStandingsRows).toHaveBeenNthCalledWith(
        1,
        tmntResults.filter(({ div_id }) => div_id === divId1),
        mockDivPfs.filter(({ div_id }) => div_id === divId1),
      );
      expect(mockPopulateStandingsRows).toHaveBeenNthCalledWith(
        2,
        tmntResults.filter(({ div_id }) => div_id === divId2),
        mockDivPfs.filter(({ div_id }) => div_id === divId2),
      );
    });
  });

  describe("missing scores", () => {
    // playerId9 is only in the scratch division
    beforeEach(() => {
      tmntResults = buildResults([{ playerId: playerId9, gameNum: 6, score: null }]);
    });

    it("pay no player in that division, and list it as incomplete", () => {
      const { rows, incompleteDivs } = run();

      expect(rows.some(({ div_id }) => div_id === divId1)).toBe(false);
      expect(incompleteDivs.map(({ id }) => id)).toEqual([divId1]);
    });

    it("still pay the other divisions", () => {
      const { rows } = run();

      expect(rows.map(({ div_id }) => div_id)).toEqual([divId2, divId2, divId2]);
      expect(mockPopulateStandingsRows).toHaveBeenCalledTimes(1);
    });

    it("list the incomplete divisions in sort order", () => {
      tmntResults = buildResults([{ playerId: playerId1, gameNum: 6, score: null }]);

      const { rows, incompleteDivs } = run();

      expect(rows).toEqual([]);
      expect(incompleteDivs.map(({ id }) => id)).toEqual([divId1, divId2]);
    });

    it("list every division with prizes when numGames is 0", () => {
      tmntResults = buildResults();

      const { rows, incompleteDivs } = run(mockDivPfs, 0);

      expect(rows).toEqual([]);
      expect(incompleteDivs.map(({ id }) => id)).toEqual([divId1, divId2]);
    });
  });

  describe("divisions that are skipped", () => {
    it("skips a division with no prize fund, and does not list it as incomplete", () => {
      tmntResults = buildResults([{ playerId: playerId1, gameNum: 6, score: null }]);

      const { rows, incompleteDivs } = run(mockDivPfs.filter(({ div_id }) => div_id === divId1));

      expect(rows).toEqual([]);
      expect(incompleteDivs.map(({ id }) => id)).toEqual([divId1]);
    });

    it("skips a division with no players, and does not list it as incomplete", () => {
      tmntResults = tmntResults.filter(({ div_id }) => div_id === divId1);

      const { rows, incompleteDivs } = run();

      expect(rows.every(({ div_id }) => div_id === divId1)).toBe(true);
      expect(incompleteDivs).toEqual([]);
    });

    it("returns nothing when there are no divisions", () => {
      expect(getDivPlayerPayoutRows([], tmntResults, mockDivPfs, numGames)).toEqual({
        rows: [],
        incompleteDivs: [],
      });
    });
  });

  it("does not change the order of the divisions passed in", () => {
    const divsIn = [tmntFullData.divs[1], tmntFullData.divs[0]];

    getDivPlayerPayoutRows(divsIn, tmntResults, mockDivPfs, numGames);

    expect(divsIn.map(({ id }) => id)).toEqual([divId2, divId1]);
  });
});

/******************************
 * getPotGamePlayerPayoutRows *
 ******************************/

// Scores for the pot players (players 1-6), from mockGames:
//            G1   G2   G3   G4   G5   G6   hdcp
//   player1  201  202  203  252  182  185   9
//   player2  210  211  212  265  202  186  18
//   player3  195  196  197  264  242  207  27
//   player4  205  206  207  181  188  195  36
//   player5  225  226  227  228  182  224   8
//   player6  229  216  217  222  183  213  17
//
// pot 1: scratch "Game",        $15.00 for 1st each game
// pot 2: scratch "Last Game",   $45.00 / $10.00
// pot 3: handicap "Game",       $14.50 for 1st each game
// pot 4: handicap "Last Game",  $45.00 / $10.00

describe("getPotGamePlayerPayoutRows", () => {
  const potRowDefaults = {
    div_id: "",
    div_sort_order: noSortOrder,
    brkt_id: "",
    brkt_sort_order: noSortOrder,
    elim_id: "",
    elim_sort_order: noSortOrder,
  };

  const run = (
    potId: string,
    potPfs: potPfType[] = mockPotPfs,
    games = numGames,
  ) => getPotGamePlayerPayoutRows(potId, tmntFullData, tmntResults, potPfs, games);

  describe("'Game' pot", () => {
    it("pays the high scratch game in every game, for a scratch pot", () => {
      const { rows, incompleteGameNums } = run(potId1);

      expect(summary(rows)).toEqual([
        `Pot 1 - Game 1 - 1st:${playerId6}:1500`, // 229
        `Pot 1 - Game 2 - 1st:${playerId5}:1500`, // 226
        `Pot 1 - Game 3 - 1st:${playerId5}:1500`, // 227
        `Pot 1 - Game 4 - 1st:${playerId2}:1500`, // 265
        `Pot 1 - Game 5 - 1st:${playerId3}:1500`, // 242
        `Pot 1 - Game 6 - 1st:${playerId5}:1500`, // 224
      ]);
      expect(incompleteGameNums).toEqual([]);
    });

    it("fills every field of a row", () => {
      const { rows } = run(potId1);

      expect(rows[0]).toEqual({
        ...potRowDefaults,
        player_id: playerId6,
        pot_id: potId1,
        pot_sort_order: 1,
        description: "Pot 1 - Game 1 - 1st",
        prizeStr: "$15.00",
        prizeCents: 1500,
      });
    });

    // uses the handicap division's rows, so the winners differ from pot 1
    it("pays the high handicap game in every game, for a handicap pot", () => {
      const { rows } = run(potId3);

      expect(summary(rows)).toEqual([
        `Pot 3 - Game 1 - 1st:${playerId6}:1450`, // 229 + 17 = 246
        `Pot 3 - Game 2 - 1st:${playerId4}:1450`, // 206 + 36 = 242
        `Pot 3 - Game 3 - 1st:${playerId4}:1450`, // 207 + 36 = 243
        `Pot 3 - Game 4 - 1st:${playerId3}:1450`, // 264 + 27 = 291
        `Pot 3 - Game 5 - 1st:${playerId3}:1450`, // 242 + 27 = 269
        `Pot 3 - Game 6 - 1st:${playerId3}:1450`, // 207 + 27 = 234
      ]);
    });

    it("names the pot with getPotShortName", () => {
      run(potId1);

      expect(getPotShortName).toHaveBeenCalledWith(
        tmntFullData.pots.find(({ id }) => id === potId1),
        tmntFullData.divs,
      );
    });
  });

  describe("'Last Game' pot", () => {
    it("pays only the last game, for a scratch pot", () => {
      // game 6: player5 224, player6 213, player3 207, ...
      const { rows, incompleteGameNums } = run(potId2);

      expect(rows).toEqual([
        {
          ...potRowDefaults,
          player_id: playerId5,
          pot_id: potId2,
          pot_sort_order: 2,
          description: "Pot 2 - 1st",
          prizeStr: "$45.00",
          prizeCents: 4500,
        },
        {
          ...potRowDefaults,
          player_id: playerId6,
          pot_id: potId2,
          pot_sort_order: 2,
          description: "Pot 2 - 2nd",
          prizeStr: "$10.00",
          prizeCents: 1000,
        },
      ]);
      expect(incompleteGameNums).toEqual([]);
    });

    it("pays only the last game, for a handicap pot", () => {
      // game 6 with handicap: player3 234, player5 232, player4 231, ...
      const { rows } = run(potId4);

      expect(summary(rows)).toEqual([
        `Pot 4 - 1st:${playerId3}:4500`,
        `Pot 4 - 2nd:${playerId5}:1000`,
      ]);
    });

    it("is not held back by a missing score in an earlier game", () => {
      tmntResults = buildResults([{ playerId: playerId1, gameNum: 3, score: null }]);

      const { rows, incompleteGameNums } = run(potId2);

      expect(rows).toHaveLength(2);
      expect(incompleteGameNums).toEqual([]);
    });

    it("is not paid when a last game score is missing, and lists only the last game", () => {
      tmntResults = buildResults([{ playerId: playerId1, gameNum: 6, score: null }]);

      const { rows, incompleteGameNums } = run(potId2);

      expect(rows).toEqual([]);
      expect(incompleteGameNums).toEqual([6]);
    });
  });

  describe("ties", () => {
    it("splits a tie for the only paid place", () => {
      // game 2: player5 216 ties player6 216; $15 / 2 = $7.50 each
      tmntResults = buildResults([{ playerId: playerId5, gameNum: 2, score: 216 }]);

      const { rows } = run(potId1);

      expect(
        rows
          .filter(({ description }) => description.includes("Game 2"))
          .map(({ description, prizeStr, prizeCents }) => `${description}:${prizeStr}:${prizeCents}`),
      ).toEqual(["Pot 1 - Game 2 - T1st:$7.50:750", "Pot 1 - Game 2 - T1st:$7.50:750"]);
    });

    it("splits the paid places among tied players, rounding down to the cent", () => {
      // game 6: player5, player6 and player3 all 224, tied for 1st;
      // ($45 + $10) / 3 = $18.333... -> $18.33 each
      tmntResults = buildResults([
        { playerId: playerId6, gameNum: 6, score: 224 },
        { playerId: playerId3, gameNum: 6, score: 224 },
      ]);

      const { rows } = run(potId2);

      expect(rows.map(({ description, prizeStr, prizeCents }) =>
        `${description}:${prizeStr}:${prizeCents}`,
      )).toEqual([
        "Pot 2 - T1st:$18.33:1833",
        "Pot 2 - T1st:$18.33:1833",
        "Pot 2 - T1st:$18.33:1833",
      ]);
    });

    it("only puts a T on the tied players", () => {
      // game 6: player5 224 is 1st; player6 213 ties player3 213 for 2nd;
      // $10 / 2 = $5.00 each
      tmntResults = buildResults([{ playerId: playerId3, gameNum: 6, score: 213 }]);

      expect(run(potId2).rows.map(({ description, prizeStr }) => `${description}:${prizeStr}`)).toEqual([
        "Pot 2 - 1st:$45.00",
        "Pot 2 - T2nd:$5.00",
        "Pot 2 - T2nd:$5.00",
      ]);
    });

    it("always gives whole cents", () => {
      tmntResults = buildResults([
        { playerId: playerId6, gameNum: 6, score: 224 },
        { playerId: playerId3, gameNum: 6, score: 224 },
      ]);

      [potId1, potId2, potId3, potId4].forEach((potId) => {
        run(potId).rows.forEach(({ prizeCents }) => {
          expect(Number.isInteger(prizeCents)).toBe(true);
        });
      });
    });
  });

  describe("missing scores", () => {
    it("do not pay a game with a missing score, and list it", () => {
      tmntResults = buildResults([{ playerId: playerId1, gameNum: 3, score: null }]);

      const { rows, incompleteGameNums } = run(potId1);

      expect(rows.some(({ description }) => description.includes("Game 3"))).toBe(false);
      expect(rows).toHaveLength(5);
      expect(incompleteGameNums).toEqual([3]);
    });

    it("list the incomplete games in order", () => {
      tmntResults = buildResults([
        { playerId: playerId4, gameNum: 5, score: null },
        { playerId: playerId1, gameNum: 2, score: null },
      ]);

      expect(run(potId1).incompleteGameNums).toEqual([2, 5]);
    });

    // the director enters 0 for a player who left early
    it("count a score of 0 as entered", () => {
      tmntResults = buildResults([
        { playerId: playerId1, gameNum: 5, score: 0 },
        { playerId: playerId1, gameNum: 6, score: 0 },
      ]);

      const { rows, incompleteGameNums } = run(potId1);

      expect(rows).toHaveLength(6);
      expect(incompleteGameNums).toEqual([]);
    });

    it("block every game when a player in the pot has no result", () => {
      tmntResults = tmntResults.filter(
        ({ player_id, div_id }) => !(player_id === playerId6 && div_id === divId1),
      );

      const { rows, incompleteGameNums } = run(potId1);

      expect(rows).toEqual([]);
      expect(incompleteGameNums).toEqual([1, 2, 3, 4, 5, 6]);
    });

    // player6 has a result in the handicap division, but not the scratch one
    it("only count results in the pot's division", () => {
      tmntResults = tmntResults.filter(
        ({ player_id, div_id }) => !(player_id === playerId6 && div_id === divId1),
      );

      expect(run(potId3).incompleteGameNums).toEqual([]);
    });
  });

  describe("prize funds", () => {
    it("uses the places in position order, whatever order the prize funds are in", () => {
      const reversed = [...mockPotPfs].reverse();

      expect(summary(run(potId2, reversed).rows)).toEqual(summary(run(potId2).rows));
    });

    it("skips a $0.00 prize", () => {
      const pfs = mockPotPfs.map((pf) =>
        pf.pot_id === potId2 && pf.position === 2 ? { ...pf, amount: 0 } : pf,
      );

      expect(summary(run(potId2, pfs).rows)).toEqual([`Pot 2 - 1st:${playerId5}:4500`]);
    });

    it("skips a prize with no amount", () => {
      const pfs = mockPotPfs.map((pf) =>
        pf.pot_id === potId2 && pf.position === 2 ? { ...pf, amount: null } : pf,
      );

      expect(run(potId2, pfs).rows).toHaveLength(1);
    });

    it("does not change the prize funds passed in", () => {
      const pfsIn = [...mockPotPfs].reverse();
      const before = pfsIn.map(({ id }) => id);

      run(potId2, pfsIn);

      expect(pfsIn.map(({ id }) => id)).toEqual(before);
    });
  });

  describe("pays nothing", () => {
    const nothing = { rows: [], incompleteGameNums: [] };

    it("for a pot that is not in the tournament", () => {
      expect(run("pot_00000000000000000000000000000099")).toEqual(nothing);
    });

    it("for a Series pot", () => {
      tmntFullData.pots = tmntFullData.pots.map((pot) =>
        pot.id === potId1 ? ({ ...pot, pot_type: ptSeries } as potType) : pot,
      );

      expect(run(potId1)).toEqual(nothing);
    });

    it("when the pot has no prize fund", () => {
      expect(run(potId1, mockPotPfs.filter(({ pot_id }) => pot_id !== potId1))).toEqual(nothing);
    });

    it("when nobody entered the pot", () => {
      tmntFullData.potEntries = tmntFullData.potEntries.filter(({ pot_id }) => pot_id !== potId1);

      expect(run(potId1)).toEqual(nothing);
    });

    it("when numGames is 0", () => {
      expect(run(potId1, mockPotPfs, 0)).toEqual(nothing);
    });
  });
});

/********************************
 * getPotSeriesPlayerPayoutRows *
 ********************************/

// pot 1 (scratch, players 1-6, one $15.00 prize) is turned into a Series pot
// for these tests
describe("getPotSeriesPlayerPayoutRows", () => {
  /** what the mocked populateStandingsRows returns */
  let seriesStandings: tmntStandingsTableRow[];

  const potRowDefaults = {
    div_id: "",
    div_sort_order: noSortOrder,
    pot_id: potId1,
    pot_sort_order: 1,
    brkt_id: "",
    brkt_sort_order: noSortOrder,
    elim_id: "",
    elim_sort_order: noSortOrder,
  };

  const nothing = { rows: [], isIncomplete: false };

  /** the scratch division results for the players in pot 1 */
  const potResults = () =>
    tmntResults.filter(
      ({ player_id, div_id }) =>
        div_id === divId1 &&
        [playerId1, playerId2, playerId3, playerId4, playerId5, playerId6].includes(player_id),
    );

  const run = (potId = potId1, potPfs: potPfType[] = mockPotPfs, games = numGames) =>
    getPotSeriesPlayerPayoutRows(potId, tmntFullData, tmntResults, potPfs, games);

  beforeEach(() => {
    tmntFullData.pots = tmntFullData.pots.map((pot) =>
      pot.id === potId1 ? ({ ...pot, pot_type: ptSeries } as potType) : pot,
    );
    seriesStandings = [
      makeStanding(playerId5, 1, "$15.00"),
      makeStanding(playerId6, 2, ""),
      makeStanding(playerId3, 3, ""),
    ];
    mockPopulateStandingsRows.mockImplementation(() => seriesStandings);
  });

  describe("payout rows", () => {
    it("builds a row for each player who won a prize", () => {
      const { rows, isIncomplete } = run();

      expect(rows).toEqual([
        {
          ...potRowDefaults,
          player_id: playerId5,
          description: "Pot 1 - 1st",
          prizeStr: "$15.00",
          prizeCents: 1500,
        },
      ]);
      expect(isIncomplete).toBe(false);
    });

    it("lists the rows in standings order", () => {
      seriesStandings = [
        makeStanding(playerId5, 1, "$45.00"),
        makeStanding(playerId6, 2, "$10.00"),
        makeStanding(playerId3, 3, ""),
      ];

      expect(summary(run().rows)).toEqual([
        `Pot 1 - 1st:${playerId5}:4500`,
        `Pot 1 - 2nd:${playerId6}:1000`,
      ]);
    });

    it("gives tied players the same position, with a T", () => {
      seriesStandings = [
        makeStanding(playerId5, 1, "$7.50"),
        makeStanding(playerId6, 1, "$7.50"),
      ];

      expect(run().rows.map(({ description }) => description)).toEqual([
        "Pot 1 - T1st",
        "Pot 1 - T1st",
      ]);
    });

    it("skips players with no prize, or a $0.00 prize", () => {
      seriesStandings = [
        makeStanding(playerId5, 1, "$15.00"),
        makeStanding(playerId6, 2, "$0.00"),
        makeStanding(playerId3, 3, ""),
      ];

      expect(run().rows).toHaveLength(1);
    });

    it.each([
      ["$11.66", 1166],
      ["$4.35", 435],
      ["$1,234.56", 123456],
    ])("turns %s into %p whole cents", (prize, cents) => {
      seriesStandings = [makeStanding(playerId5, 1, prize)];

      const [row] = run().rows;

      expect(row.prizeCents).toBe(cents);
      expect(Number.isInteger(row.prizeCents)).toBe(true);
      expect(row.prizeStr).toBe(prize);
    });

    it("names the pot with getPotShortName", () => {
      run();

      expect(getPotShortName).toHaveBeenCalledWith(
        tmntFullData.pots.find(({ id }) => id === potId1),
        tmntFullData.divs,
      );
    });
  });

  describe("calling populateStandingsRows", () => {
    // player1 is also in the handicap division; only the scratch result is used
    it("passes only the pot's players, with their results in the pot's division", () => {
      run();

      expect(mockPopulateStandingsRows).toHaveBeenCalledTimes(1);
      expect(mockPopulateStandingsRows.mock.calls[0][0]).toEqual(potResults());
    });

    it("leaves out players in the division who did not enter the pot", () => {
      run();

      const ids = mockPopulateStandingsRows.mock.calls[0][0].map(({ player_id }) => player_id);
      expect(ids).not.toContain(playerId7);
      expect(ids).not.toContain(playerId8);
      expect(ids).not.toContain(playerId9);
    });

    it("passes the pot's prize funds as division prize funds for the pot's division", () => {
      run();

      expect(mockPopulateStandingsRows.mock.calls[0][1]).toEqual([
        { id: potPfId1, div_id: divId1, position: 1, amount: 15 },
      ]);
    });

    it("passes only this pot's prize funds", () => {
      run();

      expect(mockPopulateStandingsRows.mock.calls[0][1]).toHaveLength(1);
    });
  });

  describe("missing scores", () => {
    it("pay nobody, and mark the pot incomplete", () => {
      tmntResults = buildResults([{ playerId: playerId1, gameNum: 6, score: null }]);

      expect(run()).toEqual({ rows: [], isIncomplete: true });
      expect(mockPopulateStandingsRows).not.toHaveBeenCalled();
    });

    it("for a player in the division but not in the pot do not stop the pot", () => {
      tmntResults = buildResults([{ playerId: playerId9, gameNum: 6, score: null }]);

      const { rows, isIncomplete } = run();

      expect(rows).toHaveLength(1);
      expect(isIncomplete).toBe(false);
    });

    // the director enters 0 for a player who left early
    it("count a score of 0 as entered", () => {
      tmntResults = buildResults([
        { playerId: playerId1, gameNum: 5, score: 0 },
        { playerId: playerId1, gameNum: 6, score: 0 },
      ]);

      expect(run().isIncomplete).toBe(false);
    });

    it("include a player in the pot with no result in the pot's division", () => {
      tmntResults = tmntResults.filter(
        ({ player_id, div_id }) => !(player_id === playerId6 && div_id === divId1),
      );

      expect(run()).toEqual({ rows: [], isIncomplete: true });
    });

    it("make the pot incomplete when numGames is 0", () => {
      expect(run(potId1, mockPotPfs, 0)).toEqual({ rows: [], isIncomplete: true });
    });
  });

  describe("pays nothing, and is not incomplete", () => {
    it("for a pot that is not in the tournament", () => {
      expect(run("pot_00000000000000000000000000000099")).toEqual(nothing);
    });

    it.each([
      ["Game", potId3],
      ["Last Game", potId2],
    ])("for a %s pot", (_, potId) => {
      expect(run(potId)).toEqual(nothing);
    });

    it("when the pot has no prize fund", () => {
      expect(run(potId1, mockPotPfs.filter(({ pot_id }) => pot_id !== potId1))).toEqual(nothing);
    });

    it("when nobody entered the pot", () => {
      tmntFullData.potEntries = tmntFullData.potEntries.filter(({ pot_id }) => pot_id !== potId1);

      expect(run()).toEqual(nothing);
    });

    it("never calls populateStandingsRows", () => {
      run(potId3);
      run(potId1, []);

      expect(mockPopulateStandingsRows).not.toHaveBeenCalled();
    });
  });
});

/***************************
 * getBrktPlayerPayoutRows *
 ***************************/

// Bracket 1 (scratch games 1-3, sort order 1, fee "5") has entries for
// players 1-8; player1 has 1 refund. Bracket 2 has the same players.
describe("getBrktPlayerPayoutRows", () => {
  const brkt1 = () => tmntFullData.brkts.find(({ id }) => id === brktId1)!;

  /** a bracket list with only what getBrktPlayerPayoutRows uses */
  const makeBrktList = (complete: boolean) =>
    ({ allBracketsCompleted: jest.fn(() => complete) }) as unknown as BracketList;

  const brktRowDefaults = {
    div_id: "",
    div_sort_order: noSortOrder,
    pot_id: "",
    pot_sort_order: noSortOrder,
    brkt_id: brktId1,
    brkt_sort_order: 1,
    elim_id: "",
    elim_sort_order: noSortOrder,
  };

  /** sets the number of refunds for a player's entry in bracket 1 */
  const setRefunds = (playerId: string, numRefunds: number) => {
    tmntFullData.brktEntries = tmntFullData.brktEntries.map((entry) =>
      entry.brkt_id === brktId1 && entry.player_id === playerId
        ? { ...entry, num_refunds: numRefunds }
        : entry,
    );
  };

  /** sets bracket 1's fee */
  const setFee = (fee: string) => {
    tmntFullData.brkts = tmntFullData.brkts.map((brkt) =>
      brkt.id === brktId1 ? { ...brkt, fee } : brkt,
    );
  };

  beforeEach(() => {
    mockEarningsByPlayer = { [playerId3]: 25, [playerId5]: 10 };
  });

  describe("when the bracket is complete", () => {
    it("builds an Earnings row for each player who won, and a Refunds row for each refund", () => {
      const brktList = makeBrktList(true);

      const { rows, complete } = getBrktPlayerPayoutRows(brkt1(), tmntFullData, brktList);

      expect(complete).toBe(true);
      expect(rows).toEqual([
        {
          ...brktRowDefaults,
          player_id: playerId1,
          description: "Brkt 1 - 1 Refund",
          prizeStr: "$5.00",
          prizeCents: 500,
        },
        {
          ...brktRowDefaults,
          player_id: playerId3,
          description: "Brkt 1 - Earnings",
          prizeStr: "$25.00",
          prizeCents: 2500,
        },
        {
          ...brktRowDefaults,
          player_id: playerId5,
          description: "Brkt 1 - Earnings",
          prizeStr: "$10.00",
          prizeCents: 1000,
        },
      ]);
    });

    it("lists a player's Earnings row before their Refunds row", () => {
      mockEarningsByPlayer = { [playerId1]: 35 };

      const { rows } = getBrktPlayerPayoutRows(brkt1(), tmntFullData, makeBrktList(true));

      expect(summary(rows)).toEqual([
        `Brkt 1 - Earnings:${playerId1}:3500`,
        `Brkt 1 - 1 Refund:${playerId1}:500`,
      ]);
    });

    it("sorts a player's Refunds row after their Earnings row, and before the next bracket", () => {
      mockEarningsByPlayer = { [playerId1]: 35 };

      const { rows } = getBrktPlayerPayoutRows(brkt1(), tmntFullData, makeBrktList(true));

      expect(rows.map(({ description, brkt_sort_order }) => [description, brkt_sort_order])).toEqual([
        ["Brkt 1 - Earnings", 1],
        ["Brkt 1 - 1 Refund", 1.5],
      ]);
    });

    it("keeps the bracket's sort order for a Refunds row with no Earnings row", () => {
      // rounds down to $0.00, so there is no Earnings row
      mockEarningsByPlayer = { [playerId1]: 0.009 };

      const { rows } = getBrktPlayerPayoutRows(brkt1(), tmntFullData, makeBrktList(true));

      expect(rows.map(({ description, brkt_sort_order }) => [description, brkt_sort_order])).toEqual([
        ["Brkt 1 - 1 Refund", 1],
      ]);
    });

    it("asks for each player's earnings from the bracket list", () => {
      const brktList = makeBrktList(true);

      getBrktPlayerPayoutRows(brkt1(), tmntFullData, brktList);

      expect(mockCalcPlayerBrktEarnings).toHaveBeenCalledTimes(8);
      expect(mockCalcPlayerBrktEarnings).toHaveBeenCalledWith(brktList, playerId1);
      expect(mockCalcPlayerBrktEarnings).toHaveBeenCalledWith(brktList, playerId8);
    });

    it("rounds earnings down to the cent", () => {
      mockEarningsByPlayer = { [playerId3]: 25 / 3 }; // 8.333...

      const { rows } = getBrktPlayerPayoutRows(brkt1(), tmntFullData, makeBrktList(true));
      const earnings = rows.find(({ player_id }) => player_id === playerId3)!;

      expect(earnings.prizeCents).toBe(833);
      expect(earnings.prizeStr).toBe("$8.33");
    });

    it("skips earnings that round down to $0.00", () => {
      mockEarningsByPlayer = { [playerId3]: 0.009 };

      const { rows } = getBrktPlayerPayoutRows(brkt1(), tmntFullData, makeBrktList(true));

      expect(rows.some(({ player_id }) => player_id === playerId3)).toBe(false);
    });

    it("gives no Earnings row to a player who won nothing", () => {
      const { rows } = getBrktPlayerPayoutRows(brkt1(), tmntFullData, makeBrktList(true));

      expect(rows.filter(({ description }) => description.endsWith("Earnings"))).toHaveLength(2);
    });
  });

  describe("when the bracket is not complete", () => {
    it("builds only Refunds rows, and is not complete", () => {
      const { rows, complete } = getBrktPlayerPayoutRows(brkt1(), tmntFullData, makeBrktList(false));

      expect(complete).toBe(false);
      expect(summary(rows)).toEqual([`Brkt 1 - 1 Refund:${playerId1}:500`]);
      expect(mockCalcPlayerBrktEarnings).not.toHaveBeenCalled();
    });

    it("builds only Refunds rows when there is no bracket list", () => {
      const { rows, complete } = getBrktPlayerPayoutRows(brkt1(), tmntFullData, undefined);

      expect(complete).toBe(false);
      expect(summary(rows)).toEqual([`Brkt 1 - 1 Refund:${playerId1}:500`]);
    });
  });

  describe("refunds", () => {
    it("pays the fee for each refund, and says Refunds for more than one", () => {
      setRefunds(playerId1, 2);

      const { rows } = getBrktPlayerPayoutRows(brkt1(), tmntFullData, makeBrktList(false));

      expect(summary(rows)).toEqual([`Brkt 1 - 2 Refunds:${playerId1}:1000`]);
      expect(rows[0].prizeStr).toBe("$10.00");
    });

    it("adds up whole cents, so a fee with cents is exact", () => {
      setFee("2.50");
      setRefunds(playerId1, 3);

      const { rows } = getBrktPlayerPayoutRows(brkt1(), tmntFullData, makeBrktList(false));

      expect(rows[0].prizeCents).toBe(750);
      expect(rows[0].prizeStr).toBe("$7.50");
    });

    it("gives no Refunds row to a player with no refunds", () => {
      setRefunds(playerId1, 0);

      expect(getBrktPlayerPayoutRows(brkt1(), tmntFullData, makeBrktList(false)).rows).toEqual([]);
    });

    it("gives a Refunds row to every player with refunds", () => {
      setRefunds(playerId4, 1);

      const { rows } = getBrktPlayerPayoutRows(brkt1(), tmntFullData, makeBrktList(false));

      expect(rows.map(({ player_id }) => player_id)).toEqual([playerId1, playerId4]);
    });

    it.each([
      ["an empty fee", ""],
      ["a fee that is not a number", "abc"],
      ["a fee of 0", "0"],
    ])("gives no Refunds rows with %s", (_, fee) => {
      setFee(fee);

      expect(getBrktPlayerPayoutRows(brkt1(), tmntFullData, makeBrktList(false)).rows).toEqual([]);
    });
  });

  describe("players", () => {
    it("only uses the entries for this bracket", () => {
      // player1 also has a refund in bracket 2
      const { rows } = getBrktPlayerPayoutRows(brkt1(), tmntFullData, makeBrktList(false));

      expect(rows).toHaveLength(1);
      expect(rows.every(({ brkt_id }) => brkt_id === brktId1)).toBe(true);
    });

    it("returns no rows for a bracket with no entries", () => {
      tmntFullData.brktEntries = tmntFullData.brktEntries.filter(
        ({ brkt_id }) => brkt_id !== brktId1,
      );

      const { rows, complete } = getBrktPlayerPayoutRows(brkt1(), tmntFullData, makeBrktList(true));

      expect(rows).toEqual([]);
      expect(complete).toBe(true);
    });
  });

  it("uses the bracket's own id and sort order", () => {
    const brkt2 = tmntFullData.brkts.find(({ id }) => id === brktId2)!;

    const { rows } = getBrktPlayerPayoutRows(brkt2, tmntFullData, makeBrktList(false));

    expect(rows[0]).toMatchObject({
      brkt_id: brktId2,
      brkt_sort_order: 2,
      description: "Brkt 2 - 1 Refund",
    });
  });

  it("names the bracket with getBrktOrElimName", () => {
    getBrktPlayerPayoutRows(brkt1(), tmntFullData, makeBrktList(false));

    expect(getBrktOrElimName).toHaveBeenCalledWith(brkt1(), tmntFullData.divs);
  });
});

/***************************
 * getElimPlayerPayoutRows *
 ***************************/

// Scores for the eliminator players (players 1-8), from mockGames. Players
// 1-6 are listed above getPotGamePlayerPayoutRows; the other two are:
//            G1   G2   G3   G4   G5   G6   hdcp
//   player7  190  191  192  193  228  199  26
//   player8  230  231  232  263  261  239  35
//
// 8 players start, 4 advance to the 2nd game, and 2 to the last game.
//
// elim 1: scratch games 1-3
//   game 1: 8, 6, 5 and 2 advance; game 2: 8 and 5 advance (231, 226)
//   game 3: 8 is 1st (232), 5 is 2nd (227)
// elim 2: scratch games 4-6;  elim 3: handicap games 1-3
// elim 4: handicap games 4-6
//
// every eliminator pays $25.00 / $10.00
describe("getElimPlayerPayoutRows", () => {
  const nothing = { rows: [], isIncomplete: false };
  const notPaidYet = { rows: [], isIncomplete: true };

  const elim1Summary = [
    `Elim 1 - 1st:${playerId8}:2500`,
    `Elim 1 - 2nd:${playerId5}:1000`,
  ];

  const elimWithId = (elimId: string) =>
    tmntFullData.elims.find(({ id }) => id === elimId)!;

  const run = (elimId = elimId1, elimPfs: elimPfType[] = mockElimPfs) =>
    getElimPlayerPayoutRows(elimWithId(elimId), tmntFullData, tmntResults, elimPfs);

  describe("payout rows", () => {
    it("fills every field of a row", () => {
      const { rows, isIncomplete } = run();

      expect(rows[0]).toEqual({
        player_id: playerId8,
        div_id: "",
        div_sort_order: noSortOrder,
        pot_id: "",
        pot_sort_order: noSortOrder,
        brkt_id: "",
        brkt_sort_order: noSortOrder,
        elim_id: elimId1,
        elim_sort_order: 1,
        description: "Elim 1 - 1st",
        prizeStr: "$25.00",
        prizeCents: 2500,
      });
      expect(isIncomplete).toBe(false);
    });

    it.each([
      // 232, 227
      ["scratch games 1-3", 1, elimId1, playerId8, playerId5],
      // 239, 207
      ["scratch games 4-6", 2, elimId2, playerId8, playerId3],
      // 232 + 35 = 267, 207 + 36 = 243
      ["handicap games 1-3", 3, elimId3, playerId8, playerId4],
      // 239 + 35 = 274, 207 + 27 = 234
      ["handicap games 4-6", 4, elimId4, playerId8, playerId3],
    ])("pays the players in the last game, in order, for %s", (_, sortOrder, elimId, first, second) => {
      expect(summary(run(elimId).rows)).toEqual([
        `Elim ${sortOrder} - 1st:${first}:2500`,
        `Elim ${sortOrder} - 2nd:${second}:1000`,
      ]);
    });

    it("names the eliminator with getBrktOrElimName", () => {
      run();

      expect(getBrktOrElimName).toHaveBeenCalledWith(elimWithId(elimId1), tmntFullData.divs);
    });
  });

  describe("eliminated players", () => {
    it("are not paid, even with the highest scores after they are out", () => {
      tmntResults = buildResults([
        { playerId: playerId7, gameNum: 2, score: 300 },
        { playerId: playerId7, gameNum: 3, score: 300 },
      ]);

      expect(summary(run().rows)).toEqual(elim1Summary);
    });

    it("do not need scores for the games after they are out", () => {
      tmntResults = buildResults([
        { playerId: playerId7, gameNum: 2, score: null },
        { playerId: playerId7, gameNum: 3, score: null },
      ]);

      const { rows, isIncomplete } = run();

      expect(summary(rows)).toEqual(elim1Summary);
      expect(isIncomplete).toBe(false);
    });
  });

  describe("ties", () => {
    it("splits the paid places among players tied in the last game", () => {
      // game 3: player5 232 ties player8 232; ($25 + $10) / 2 = $17.50 each
      tmntResults = buildResults([{ playerId: playerId5, gameNum: 3, score: 232 }]);

      const { rows } = run();

      expect(rows.map(({ player_id }) => player_id).sort()).toEqual(
        [playerId5, playerId8].sort(),
      );
      expect(rows.map(({ description, prizeStr, prizeCents }) =>
        `${description}:${prizeStr}:${prizeCents}`,
      )).toEqual(["Elim 1 - T1st:$17.50:1750", "Elim 1 - T1st:$17.50:1750"]);
    });

    it("rounds a split prize down to the cent", () => {
      // game 2: player6 226 ties player5, so 3 players are in the last game;
      // game 3: all 3 tie; ($25 + $10) / 3 = $11.666... -> $11.66 each
      tmntResults = buildResults([
        { playerId: playerId6, gameNum: 2, score: 226 },
        { playerId: playerId6, gameNum: 3, score: 232 },
        { playerId: playerId5, gameNum: 3, score: 232 },
      ]);

      expect(run().rows.map(({ prizeStr, prizeCents }) => `${prizeStr}:${prizeCents}`)).toEqual([
        "$11.66:1166",
        "$11.66:1166",
        "$11.66:1166",
      ]);
    });

    it("only puts a T on the tied players", () => {
      // game 2: player6 226 ties player5, so 3 players are in the last game;
      // game 3: player8 is 1st, player6 227 ties player5 for 2nd; $10 / 2
      tmntResults = buildResults([
        { playerId: playerId6, gameNum: 2, score: 226 },
        { playerId: playerId6, gameNum: 3, score: 227 },
      ]);

      expect(run().rows.map(({ description, prizeStr }) => `${description}:${prizeStr}`)).toEqual([
        "Elim 1 - 1st:$25.00",
        "Elim 1 - T2nd:$5.00",
        "Elim 1 - T2nd:$5.00",
      ]);
    });

    it("gives no row to a player in the last game who is past the last paid place", () => {
      // game 2: player6 226 ties player5, so 3 players are in the last game
      // for 2 prizes; game 3: player6 is 3rd (217)
      tmntResults = buildResults([{ playerId: playerId6, gameNum: 2, score: 226 }]);

      expect(summary(run().rows)).toEqual(elim1Summary);
    });
  });

  describe("missing scores", () => {
    it.each([
      ["first game", 1],
      ["second game", 2],
      ["last game", 3],
    ])("pay nobody when a player still in has no score for the %s", (_, gameNum) => {
      tmntResults = buildResults([{ playerId: playerId5, gameNum, score: null }]);

      expect(run()).toEqual(notPaidYet);
    });

    it("only count the eliminator's own games", () => {
      tmntResults = buildResults([{ playerId: playerId5, gameNum: 4, score: null }]);

      expect(summary(run(elimId1).rows)).toEqual(elim1Summary);
      expect(run(elimId2)).toEqual(notPaidYet);
    });

    // the director enters 0 for a player who left early
    it("count a score of 0 as entered", () => {
      tmntResults = buildResults([{ playerId: playerId5, gameNum: 3, score: 0 }]);

      expect(summary(run().rows)).toEqual(elim1Summary);
    });

    // player7 has a result in the handicap division, but not the scratch one
    it("include a player with no result in the eliminator's division", () => {
      tmntResults = tmntResults.filter(
        ({ player_id, div_id }) => !(player_id === playerId7 && div_id === divId1),
      );

      expect(run(elimId1)).toEqual(notPaidYet);
      expect(run(elimId3).isIncomplete).toBe(false);
    });

    it("pay nobody when there are no results", () => {
      tmntResults = [];

      expect(run()).toEqual(notPaidYet);
    });
  });

  describe("prize funds", () => {
    it("uses the places in position order, whatever order the prize funds are in", () => {
      expect(summary(run(elimId1, [...mockElimPfs].reverse()).rows)).toEqual(elim1Summary);
    });

    it("skips a $0.00 prize", () => {
      const pfs = mockElimPfs.map((pf) =>
        pf.elim_id === elimId1 && pf.position === 2 ? { ...pf, amount: 0 } : pf,
      );

      expect(summary(run(elimId1, pfs).rows)).toEqual([elim1Summary[0]]);
    });

    it("does not change the prize funds passed in", () => {
      const pfsIn = [...mockElimPfs].reverse();
      const before = cloneDeep(pfsIn);

      run(elimId1, pfsIn);

      expect(pfsIn).toEqual(before);
    });
  });

  // eliminated players' later scores are cleared in the results rows, which
  // must not change the results in redux
  it("does not change the tournament data or the results passed in", () => {
    const before = cloneDeep({ tmntFullData, tmntResults });

    run();

    expect({ tmntFullData, tmntResults }).toEqual(before);
  });

  describe("pays nothing, and is not incomplete", () => {
    it("when the eliminator has no prize fund", () => {
      expect(run(elimId1, mockElimPfs.filter(({ elim_id }) => elim_id !== elimId1))).toEqual(nothing);
    });

    it("when nobody entered the eliminator", () => {
      tmntFullData.elimEntries = tmntFullData.elimEntries.filter(
        ({ elim_id }) => elim_id !== elimId1,
      );

      expect(run()).toEqual(nothing);
    });
  });
});
