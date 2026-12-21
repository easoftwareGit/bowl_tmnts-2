// test/app/components/brackets/bracketClass.resolvePlayerStatus.test.tsx
// resolve player status tests for src/components/brackets/bracketClass.ts
import {
  Bracket,
  playerStatusValues,
} from "@/components/brackets/bracketClass";
import {
  BracketList,
  type brktListInitialDataType,
} from "@/components/brackets/bracketListClass";
import { defaultBrktGames } from "@/lib/db/initVals";
import type {
  matchNumberType,
  matchResultType,
  matchSeedInfoType,
} from "@/components/brackets/bracketMatchClass";
import {
  brktId1,
  divId1,
  mockGames,
  mockTmntFullData,
  oneBrktId1,
  playerId1,
  playerId2,
  playerId3,
  playerId4,
  playerId5,
  playerId6,
  playerId7,
  playerId8,
} from "../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import { cloneDeep } from "lodash";

// matches the private playerMatchInfoType in bracketClass.ts
type PlayerMatchInfoType = {
  brktGameNum: number;
  playerId: string;
  matchInfo: matchSeedInfoType[];
  matchNumber: matchNumberType;
  matchPlayers: string[];
};

/**
 * Test-only view of Bracket's private methods.
 *
 * This keeps all TypeScript casts needed to test private methods
 * in one place. Production code still treats these methods as private.
 */
type BracketPrivate = {
  getPlayerMatchInfo: (
    playerId: string,
    brktGameNum: number,
  ) => PlayerMatchInfoType | undefined;

  getPlayerMatchNumber: (
    playerId: string,
    brktGameNum: number,
  ) => matchNumberType | undefined;

  updatePlayerSets: (
    pmi: PlayerMatchInfoType,
  ) => void;
};

describe("Bracket Class - resolvePlayerStatus", () => {
  const fullPlayers = [
    playerId1,
    playerId2,
    playerId3,
    playerId4,
    playerId5,
    playerId6,
    playerId7,
    playerId8,
  ];

  const addPlayersToBracket = (
    bracket: Bracket,
    players: string[],
  ): void => {
    if (
      players.length > 0 &&
      players.length % 2 === 0
    ) {
      for (let i = 0; i < players.length; i += 2) {
        bracket.addMatch([
          players[i],
          players[i + 1],
        ]);
      }
    }
  };

  // Bracket gets its number of games from its parent. A minimal parent
  // with only games set is enough here, because getPlayerMatchInfo() is
  // mocked in these tests.
  const createBracketParent = (): BracketList => {
    return {
      games: defaultBrktGames,
    } as BracketList;
  };

  const createBracket = (): Bracket => {
    const bracket = new Bracket(
      oneBrktId1,
    );

    bracket.parent = createBracketParent();

    addPlayersToBracket(
      bracket,
      fullPlayers,
    );

    return bracket;
  };

  const createMatchSeedInfo = (
    playerId: string,
    total: number | undefined,
    result: matchResultType,
  ): matchSeedInfoType => {
    return {
      playerId,
      first_name: "",
      last_name: "",
      average: 200,
      score: total,
      hdcp: 0,
      total,
      result,
      finalMatch: false,
    };
  };

  /**
   * Builds the info for one player in one match.
   * updatePlayerSets() finds the player in matchInfo by player id,
   * so playerInfo must also be one of the entries in matchInfo.
   */
  const createPlayerMatchInfo = (
    brktGameNum: number,
    playerInfo: matchSeedInfoType,
    matchInfo: matchSeedInfoType[],
    matchNumber: matchNumberType,
  ): PlayerMatchInfoType => {
    return {
      brktGameNum,
      playerId: playerInfo.playerId,
      matchInfo,
      matchNumber,
      matchPlayers: matchInfo.map(
        (info) => info.playerId,
      ),
    };
  };

  /**
   * Get test-only access to Bracket's private methods.
   */
  const getPrivateBracket = (
    bracket: Bracket,
  ): BracketPrivate => {
    return bracket as unknown as BracketPrivate;
  };

  /**
   * Spy on private getPlayerMatchInfo().
   */
  const spyOnGetPlayerMatchInfo = (
    bracket: Bracket,
  ) => {
    return jest.spyOn(
      getPrivateBracket(bracket),
      "getPlayerMatchInfo",
    );
  };

  /**
   * Spy on private getPlayerMatchNumber().
   */
  const spyOnGetPlayerMatchNumber = (
    bracket: Bracket,
  ) => {
    return jest.spyOn(
      getPrivateBracket(bracket),
      "getPlayerMatchNumber",
    );
  };

  /**
   * Spy on private updatePlayerSets().
   *
   * Unless mockImplementation() is used by a test,
   * the real private method still runs.
   */
  const spyOnUpdatePlayerSets = (
    bracket: Bracket,
  ) => {
    return jest.spyOn(
      getPrivateBracket(bracket),
      "updatePlayerSets",
    );
  };

  /**
   * Mock getPlayerMatchInfo() using player id + game number.
   *
   * This is easier to maintain than a long chain of
   * mockReturnValueOnce() calls, especially when a test calls
   * resolvePlayerStatus() for several players.
   */
  const mockPlayerMatchInfo = (
    bracket: Bracket,
    playerMatchInfos: PlayerMatchInfoType[],
  ) => {
    const pmiMap = new Map<
      string,
      PlayerMatchInfoType
    >();

    playerMatchInfos.forEach((pmi) => {
      pmiMap.set(
        `${pmi.playerId}-${pmi.brktGameNum}`,
        pmi,
      );
    });

    return spyOnGetPlayerMatchInfo(
      bracket,
    ).mockImplementation(
      (
        playerId: string,
        gameNum: number,
      ): PlayerMatchInfoType | undefined => {
        return pmiMap.get(
          `${playerId}-${gameNum}`,
        );
      },
    );
  };

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("basic status", () => {
    it("returns NOT_IN_BRACKET when player is not in bracket", () => {
      const bracket = createBracket();

      const getPlayerMatchInfoSpy =
        spyOnGetPlayerMatchInfo(bracket);

      const getPlayerMatchNumberSpy =
        spyOnGetPlayerMatchNumber(bracket);

      const updatePlayerSetsSpy =
        spyOnUpdatePlayerSets(bracket);

      expect(
        bracket.resolvePlayerStatus(
          "player-not-in-bracket",
        ),
      ).toBe(
        playerStatusValues.NOT_IN_BRACKET,
      );

      expect(getPlayerMatchInfoSpy).not.toHaveBeenCalled();
      expect(getPlayerMatchNumberSpy).not.toHaveBeenCalled();
      expect(updatePlayerSetsSpy).not.toHaveBeenCalled();
    });

    it("returns IN_BRACKET when game 1 match info is not available", () => {
      const bracket = createBracket();

      spyOnGetPlayerMatchInfo(bracket).mockReturnValue(undefined);
      const updatePlayerSetsSpy = spyOnUpdatePlayerSets(bracket);

      expect(
        bracket.resolvePlayerStatus(
          playerId1,
        ),
      ).toBe(
        playerStatusValues.IN_BRACKET,
      );
      expect(updatePlayerSetsSpy).not.toHaveBeenCalled();
    });

    it("returns IN_BRACKET when the player is missing from the game 1 match info", () => {
      const bracket = createBracket();

      // match info for match 0 that only has player 2 in it
      const player2 =
        createMatchSeedInfo(
          playerId2,
          210,
          "W",
        );

      spyOnGetPlayerMatchInfo(bracket).mockReturnValue({
        brktGameNum: 1,
        playerId: playerId1,
        matchInfo: [player2],
        matchNumber: 0,
        matchPlayers: [playerId2],
      });
      const updatePlayerSetsSpy = spyOnUpdatePlayerSets(bracket);

      expect(
        bracket.resolvePlayerStatus(
          playerId1,
        ),
      ).toBe(
        playerStatusValues.IN_BRACKET,
      );
      expect(updatePlayerSetsSpy).not.toHaveBeenCalled();
      expect(bracket.loserBrktGame1Ids.size).toBe(0);
    });

    it("returns IN_BRACKET when game 1 does not have a result yet", () => {
      const bracket = createBracket();

      const player1 =
        createMatchSeedInfo(
          playerId1,
          undefined,
          undefined,
        );

      const player2 =
        createMatchSeedInfo(
          playerId2,
          undefined,
          undefined,
        );

      mockPlayerMatchInfo(
        bracket,
        [
          createPlayerMatchInfo(
            1,
            player1,
            [
              player1,
              player2,
            ],
            0,
          ),
        ],
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId1,
        ),
      ).toBe(
        playerStatusValues.IN_BRACKET,
      );
      expect(bracket.loserBrktGame1Ids.size).toBe(0);
    });

    it("returns IN_BRACKET with the real match lookup when the bracket has no parent", () => {
      // players can only be added while the bracket has a parent
      const bracket = createBracket();
      bracket.parent = undefined;

      expect(
        bracket.resolvePlayerStatus(
          playerId1,
        ),
      ).toBe(
        playerStatusValues.IN_BRACKET,
      );
    });
  });

  describe("status already decided", () => {
    it("returns LOSER without looking up matches when the player already lost", () => {
      const bracket = createBracket();
      bracket.loserBrktGame1Ids.add(playerId1);

      const getPlayerMatchInfoSpy = spyOnGetPlayerMatchInfo(bracket);

      expect(
        bracket.resolvePlayerStatus(
          playerId1,
        ),
      ).toBe(
        playerStatusValues.LOSER,
      );
      expect(getPlayerMatchInfoSpy).not.toHaveBeenCalled();
    });

    it("returns RUNNER_UP without looking up matches when already a runner up", () => {
      const bracket = createBracket();
      bracket.runnerUpIds.add(playerId1);

      const getPlayerMatchInfoSpy = spyOnGetPlayerMatchInfo(bracket);

      expect(
        bracket.resolvePlayerStatus(
          playerId1,
        ),
      ).toBe(
        playerStatusValues.RUNNER_UP,
      );
      expect(getPlayerMatchInfoSpy).not.toHaveBeenCalled();
    });

    it("returns WINNER without looking up matches when already a winner", () => {
      const bracket = createBracket();
      bracket.winnerIds.add(playerId1);

      const getPlayerMatchInfoSpy = spyOnGetPlayerMatchInfo(bracket);

      expect(
        bracket.resolvePlayerStatus(
          playerId1,
        ),
      ).toBe(
        playerStatusValues.WINNER,
      );
      expect(getPlayerMatchInfoSpy).not.toHaveBeenCalled();
    });
  });

  describe("game 1", () => {
    it("returns LOSER when player loses game 1", () => {
      const bracket = createBracket();

      const player1 =
        createMatchSeedInfo(
          playerId1,
          200,
          "L",
        );

      const player2 =
        createMatchSeedInfo(
          playerId2,
          210,
          "W",
        );

      const getPlayerMatchInfoSpy = mockPlayerMatchInfo(
        bracket,
        [
          createPlayerMatchInfo(
            1,
            player1,
            [
              player1,
              player2,
            ],
            0,
          ),
        ],
      );

      const updatePlayerSetsSpy = spyOnUpdatePlayerSets(bracket);

      expect(
        bracket.resolvePlayerStatus(
          playerId1,
        ),
      ).toBe(
        playerStatusValues.LOSER,
      );

      // stops after game 1
      expect(getPlayerMatchInfoSpy).toHaveBeenCalledTimes(1);
      expect(getPlayerMatchInfoSpy).toHaveBeenCalledWith(playerId1, 1);
      expect(updatePlayerSetsSpy).toHaveBeenCalledTimes(1);
      expect(bracket.loserBrktGame1Ids).toEqual(new Set([playerId1]));
      expect(bracket.loserBrktGame2Ids).toEqual(new Set());
    });

    it("returns IN_BRACKET when player wins game 1 and game 2 is not available", () => {
      const bracket = createBracket();

      const player1 =
        createMatchSeedInfo(
          playerId1,
          210,
          "W",
        );

      const player2 =
        createMatchSeedInfo(
          playerId2,
          200,
          "L",
        );

      const getPlayerMatchInfoSpy = mockPlayerMatchInfo(
        bracket,
        [
          createPlayerMatchInfo(
            1,
            player1,
            [
              player1,
              player2,
            ],
            0,
          ),
        ],
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId1,
        ),
      ).toBe(
        playerStatusValues.IN_BRACKET,
      );

      // the opponent is marked as a game 1 loser
      expect(bracket.loserBrktGame1Ids).toEqual(new Set([playerId2]));
      expect(getPlayerMatchInfoSpy).toHaveBeenCalledWith(playerId1, 2);
    });

    it("returns IN_BRACKET when game 1 is tied and game 2 is not available", () => {
      const bracket = createBracket();

      const player1 =
        createMatchSeedInfo(
          playerId1,
          210,
          "T",
        );

      const player2 =
        createMatchSeedInfo(
          playerId2,
          210,
          "T",
        );

      mockPlayerMatchInfo(
        bracket,
        [
          createPlayerMatchInfo(
            1,
            player1,
            [
              player1,
              player2,
            ],
            0,
          ),
        ],
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId1,
        ),
      ).toBe(
        playerStatusValues.IN_BRACKET,
      );

      // a game 1 tie is not a loss and not a semifinal tie
      expect(bracket.loserBrktGame1Ids.size).toBe(0);
      expect(bracket.semiFinalTies.size).toBe(0);
    });
  });

  describe("game 2 - semifinal", () => {
    it("returns LOSER when player loses semifinal", () => {
      const bracket = createBracket();

      const game1Player1 =
        createMatchSeedInfo(
          playerId1,
          220,
          "W",
        );

      const game1Player2 =
        createMatchSeedInfo(
          playerId2,
          210,
          "L",
        );

      const semiPlayer1 =
        createMatchSeedInfo(
          playerId1,
          220,
          "L",
        );

      const semiPlayer3 =
        createMatchSeedInfo(
          playerId3,
          230,
          "W",
        );

      mockPlayerMatchInfo(
        bracket,
        [
          createPlayerMatchInfo(
            1,
            game1Player1,
            [
              game1Player1,
              game1Player2,
            ],
            0,
          ),
          createPlayerMatchInfo(
            2,
            semiPlayer1,
            [
              semiPlayer1,
              semiPlayer3,
            ],
            4,
          ),
        ],
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId1,
        ),
      ).toBe(
        playerStatusValues.LOSER,
      );
      expect(bracket.loserBrktGame1Ids).toEqual(new Set([playerId2]));
      expect(bracket.loserBrktGame2Ids).toEqual(new Set([playerId1]));
    });

    it("returns IN_BRACKET when player wins semifinal and final is not available", () => {
      const bracket = createBracket();

      const game1Player1 =
        createMatchSeedInfo(
          playerId1,
          220,
          "W",
        );

      const game1Player2 =
        createMatchSeedInfo(
          playerId2,
          210,
          "L",
        );

      const semiPlayer1 =
        createMatchSeedInfo(
          playerId1,
          230,
          "W",
        );

      const semiPlayer3 =
        createMatchSeedInfo(
          playerId3,
          220,
          "L",
        );

      mockPlayerMatchInfo(
        bracket,
        [
          createPlayerMatchInfo(
            1,
            game1Player1,
            [
              game1Player1,
              game1Player2,
            ],
            0,
          ),
          createPlayerMatchInfo(
            2,
            semiPlayer1,
            [
              semiPlayer1,
              semiPlayer3,
            ],
            4,
          ),
        ],
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId1,
        ),
      ).toBe(
        playerStatusValues.IN_BRACKET,
      );

      // the semifinal opponent is marked as a game 2 loser
      expect(bracket.loserBrktGame2Ids).toEqual(new Set([playerId3]));
    });

    it("returns IN_BRACKET after semifinal tie when final is not available", () => {
      const bracket = createBracket();

      const game1Player5 =
        createMatchSeedInfo(
          playerId5,
          220,
          "W",
        );

      const game1Player6 =
        createMatchSeedInfo(
          playerId6,
          210,
          "L",
        );

      const semiPlayer5 =
        createMatchSeedInfo(
          playerId5,
          230,
          "T",
        );

      const semiPlayer7 =
        createMatchSeedInfo(
          playerId7,
          230,
          "T",
        );

      mockPlayerMatchInfo(
        bracket,
        [
          createPlayerMatchInfo(
            1,
            game1Player5,
            [
              game1Player5,
              game1Player6,
            ],
            2,
          ),
          createPlayerMatchInfo(
            2,
            semiPlayer5,
            [
              semiPlayer5,
              semiPlayer7,
            ],
            5,
          ),
        ],
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId5,
        ),
      ).toBe(
        playerStatusValues.IN_BRACKET,
      );

      // both tied players are recorded, neither is a loser yet
      expect(bracket.semiFinalTies).toEqual(new Set([playerId5, playerId7]));
      expect(bracket.loserBrktGame2Ids.size).toBe(0);
    });
  });

  describe("normal final", () => {
    it("returns WINNER when player wins final", () => {
      const bracket = createBracket();

      const game1Player1 =
        createMatchSeedInfo(
          playerId1,
          220,
          "W",
        );

      const game1Player2 =
        createMatchSeedInfo(
          playerId2,
          210,
          "L",
        );

      const semiPlayer1 =
        createMatchSeedInfo(
          playerId1,
          230,
          "W",
        );

      const semiPlayer3 =
        createMatchSeedInfo(
          playerId3,
          220,
          "L",
        );

      const finalPlayer1 =
        createMatchSeedInfo(
          playerId1,
          240,
          "W",
        );

      const finalPlayer5 =
        createMatchSeedInfo(
          playerId5,
          230,
          "L",
        );

      mockPlayerMatchInfo(
        bracket,
        [
          createPlayerMatchInfo(
            1,
            game1Player1,
            [
              game1Player1,
              game1Player2,
            ],
            0,
          ),
          createPlayerMatchInfo(
            2,
            semiPlayer1,
            [
              semiPlayer1,
              semiPlayer3,
            ],
            4,
          ),
          createPlayerMatchInfo(
            3,
            finalPlayer1,
            [
              finalPlayer1,
              finalPlayer5,
            ],
            6,
          ),
        ],
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId1,
        ),
      ).toBe(
        playerStatusValues.WINNER,
      );

      // the other finalist becomes the runner up
      expect(bracket.winnerIds).toEqual(new Set([playerId1]));
      expect(bracket.runnerUpIds).toEqual(new Set([playerId5]));
    });

    it("returns RUNNER_UP when player loses final", () => {
      const bracket = createBracket();

      const game1Player1 =
        createMatchSeedInfo(
          playerId1,
          220,
          "W",
        );

      const game1Player2 =
        createMatchSeedInfo(
          playerId2,
          210,
          "L",
        );

      const semiPlayer1 =
        createMatchSeedInfo(
          playerId1,
          230,
          "W",
        );

      const semiPlayer3 =
        createMatchSeedInfo(
          playerId3,
          220,
          "L",
        );

      const finalPlayer1 =
        createMatchSeedInfo(
          playerId1,
          230,
          "L",
        );

      const finalPlayer5 =
        createMatchSeedInfo(
          playerId5,
          240,
          "W",
        );

      mockPlayerMatchInfo(
        bracket,
        [
          createPlayerMatchInfo(
            1,
            game1Player1,
            [
              game1Player1,
              game1Player2,
            ],
            0,
          ),
          createPlayerMatchInfo(
            2,
            semiPlayer1,
            [
              semiPlayer1,
              semiPlayer3,
            ],
            4,
          ),
          createPlayerMatchInfo(
            3,
            finalPlayer1,
            [
              finalPlayer1,
              finalPlayer5,
            ],
            6,
          ),
        ],
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId1,
        ),
      ).toBe(
        playerStatusValues.RUNNER_UP,
      );
    });

    it("returns WINNER for both players when final is tied", () => {
      const bracket = createBracket();

      const game1Player1 =
        createMatchSeedInfo(
          playerId1,
          220,
          "W",
        );

      const game1Player2 =
        createMatchSeedInfo(
          playerId2,
          210,
          "L",
        );

      const semiPlayer1 =
        createMatchSeedInfo(
          playerId1,
          230,
          "W",
        );

      const semiPlayer3 =
        createMatchSeedInfo(
          playerId3,
          220,
          "L",
        );

      const game1Player5 =
        createMatchSeedInfo(
          playerId5,
          220,
          "W",
        );

      const game1Player6 =
        createMatchSeedInfo(
          playerId6,
          210,
          "L",
        );

      const semiPlayer5 =
        createMatchSeedInfo(
          playerId5,
          230,
          "W",
        );

      const semiPlayer7 =
        createMatchSeedInfo(
          playerId7,
          220,
          "L",
        );

      const finalPlayer1 =
        createMatchSeedInfo(
          playerId1,
          240,
          "T",
        );

      const finalPlayer5 =
        createMatchSeedInfo(
          playerId5,
          240,
          "T",
        );

      const finalInfo = [
        finalPlayer1,
        finalPlayer5,
      ];

      mockPlayerMatchInfo(
        bracket,
        [
          createPlayerMatchInfo(
            1,
            game1Player1,
            [
              game1Player1,
              game1Player2,
            ],
            0,
          ),
          createPlayerMatchInfo(
            2,
            semiPlayer1,
            [
              semiPlayer1,
              semiPlayer3,
            ],
            4,
          ),
          createPlayerMatchInfo(
            3,
            finalPlayer1,
            finalInfo,
            6,
          ),

          createPlayerMatchInfo(
            1,
            game1Player5,
            [
              game1Player5,
              game1Player6,
            ],
            2,
          ),
          createPlayerMatchInfo(
            2,
            semiPlayer5,
            [
              semiPlayer5,
              semiPlayer7,
            ],
            5,
          ),
          createPlayerMatchInfo(
            3,
            finalPlayer5,
            finalInfo,
            6,
          ),
        ],
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId1,
        ),
      ).toBe(
        playerStatusValues.WINNER,
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId5,
        ),
      ).toBe(
        playerStatusValues.WINNER,
      );

      expect(bracket.winnerIds).toEqual(new Set([playerId1, playerId5]));
      expect(bracket.runnerUpIds.size).toBe(0);
    });
  });

  describe("final after tie in match 5", () => {
    it("returns RUNNER_UP for both match 5 players when they tie behind match 4 winner", () => {
      const bracket = createBracket();

      const game1Player5 =
        createMatchSeedInfo(
          playerId5,
          220,
          "W",
        );

      const game1Player6 =
        createMatchSeedInfo(
          playerId6,
          210,
          "L",
        );

      const semiPlayer5 =
        createMatchSeedInfo(
          playerId5,
          220,
          "T",
        );

      const semiPlayer7 =
        createMatchSeedInfo(
          playerId7,
          220,
          "T",
        );

      const game1Player1 =
        createMatchSeedInfo(
          playerId1,
          220,
          "W",
        );

      const game1Player2 =
        createMatchSeedInfo(
          playerId2,
          210,
          "L",
        );

      const semiPlayer1 =
        createMatchSeedInfo(
          playerId1,
          230,
          "W",
        );

      const semiPlayer3 =
        createMatchSeedInfo(
          playerId3,
          220,
          "L",
        );

      const finalPlayer1 =
        createMatchSeedInfo(
          playerId1,
          240,
          "W",
        );

      const finalPlayer5 =
        createMatchSeedInfo(
          playerId5,
          230,
          "L",
        );

      const finalPlayer7 =
        createMatchSeedInfo(
          playerId7,
          230,
          "L",
        );

      const finalInfo = [
        finalPlayer1,
        finalPlayer5,
        finalPlayer7,
      ];

      mockPlayerMatchInfo(
        bracket,
        [
          createPlayerMatchInfo(
            1,
            game1Player5,
            [
              game1Player5,
              game1Player6,
            ],
            2,
          ),
          createPlayerMatchInfo(
            2,
            semiPlayer5,
            [
              semiPlayer5,
              semiPlayer7,
            ],
            5,
          ),

          createPlayerMatchInfo(
            1,
            game1Player1,
            [
              game1Player1,
              game1Player2,
            ],
            0,
          ),
          createPlayerMatchInfo(
            2,
            semiPlayer1,
            [
              semiPlayer1,
              semiPlayer3,
            ],
            4,
          ),
          createPlayerMatchInfo(
            3,
            finalPlayer1,
            finalInfo,
            6,
          ),
        ],
      );

      // First record the semifinal tie.
      expect(
        bracket.resolvePlayerStatus(
          playerId5,
        ),
      ).toBe(
        playerStatusValues.IN_BRACKET,
      );

      // Processing the winner determines the final
      // status of the other finalists.
      expect(
        bracket.resolvePlayerStatus(
          playerId1,
        ),
      ).toBe(
        playerStatusValues.WINNER,
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId5,
        ),
      ).toBe(
        playerStatusValues.RUNNER_UP,
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId7,
        ),
      ).toBe(
        playerStatusValues.RUNNER_UP,
      );
    });

    it("returns RUNNER_UP for high match 5 player and LOSER for other match 5 player", () => {
      const bracket = createBracket();

      const game1Player5 =
        createMatchSeedInfo(
          playerId5,
          220,
          "W",
        );

      const game1Player6 =
        createMatchSeedInfo(
          playerId6,
          210,
          "L",
        );

      const semiPlayer5 =
        createMatchSeedInfo(
          playerId5,
          220,
          "T",
        );

      const semiPlayer7 =
        createMatchSeedInfo(
          playerId7,
          220,
          "T",
        );

      const game1Player1 =
        createMatchSeedInfo(
          playerId1,
          220,
          "W",
        );

      const game1Player2 =
        createMatchSeedInfo(
          playerId2,
          210,
          "L",
        );

      const semiPlayer1 =
        createMatchSeedInfo(
          playerId1,
          230,
          "W",
        );

      const semiPlayer3 =
        createMatchSeedInfo(
          playerId3,
          220,
          "L",
        );

      const finalPlayer1 =
        createMatchSeedInfo(
          playerId1,
          240,
          "W",
        );

      const finalPlayer5 =
        createMatchSeedInfo(
          playerId5,
          230,
          "L",
        );

      const finalPlayer7 =
        createMatchSeedInfo(
          playerId7,
          220,
          "L",
        );

      const finalInfo = [
        finalPlayer1,
        finalPlayer5,
        finalPlayer7,
      ];

      mockPlayerMatchInfo(
        bracket,
        [
          createPlayerMatchInfo(
            1,
            game1Player5,
            [
              game1Player5,
              game1Player6,
            ],
            2,
          ),
          createPlayerMatchInfo(
            2,
            semiPlayer5,
            [
              semiPlayer5,
              semiPlayer7,
            ],
            5,
          ),

          createPlayerMatchInfo(
            1,
            game1Player1,
            [
              game1Player1,
              game1Player2,
            ],
            0,
          ),
          createPlayerMatchInfo(
            2,
            semiPlayer1,
            [
              semiPlayer1,
              semiPlayer3,
            ],
            4,
          ),
          createPlayerMatchInfo(
            3,
            finalPlayer1,
            finalInfo,
            6,
          ),
        ],
      );

      // Record the semifinal tie first.
      expect(
        bracket.resolvePlayerStatus(
          playerId5,
        ),
      ).toBe(
        playerStatusValues.IN_BRACKET,
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId1,
        ),
      ).toBe(
        playerStatusValues.WINNER,
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId5,
        ),
      ).toBe(
        playerStatusValues.RUNNER_UP,
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId7,
        ),
      ).toBe(
        playerStatusValues.LOSER,
      );

      expect(bracket.loserBrktGame1Ids.has(playerId7)).toBe(false);
      expect(bracket.loserBrktGame2Ids.has(playerId7)).toBe(true);
    });

    it("returns RUNNER_UP for match 4 player when match 5 player wins", () => {
      const bracket = createBracket();

      const game1Player5 =
        createMatchSeedInfo(
          playerId5,
          220,
          "W",
        );

      const game1Player6 =
        createMatchSeedInfo(
          playerId6,
          210,
          "L",
        );

      const semiPlayer5 =
        createMatchSeedInfo(
          playerId5,
          220,
          "T",
        );

      const semiPlayer7 =
        createMatchSeedInfo(
          playerId7,
          220,
          "T",
        );

      const finalPlayer1 =
        createMatchSeedInfo(
          playerId1,
          220,
          "L",
        );

      const finalPlayer5 =
        createMatchSeedInfo(
          playerId5,
          240,
          "W",
        );

      const finalPlayer7 =
        createMatchSeedInfo(
          playerId7,
          230,
          "L",
        );

      const finalInfo = [
        finalPlayer1,
        finalPlayer5,
        finalPlayer7,
      ];

      mockPlayerMatchInfo(
        bracket,
        [
          createPlayerMatchInfo(
            1,
            game1Player5,
            [
              game1Player5,
              game1Player6,
            ],
            2,
          ),
          createPlayerMatchInfo(
            2,
            semiPlayer5,
            [
              semiPlayer5,
              semiPlayer7,
            ],
            5,
          ),
          createPlayerMatchInfo(
            3,
            finalPlayer5,
            finalInfo,
            6,
          ),
        ],
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId5,
        ),
      ).toBe(
        playerStatusValues.WINNER,
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId1,
        ),
      ).toBe(
        playerStatusValues.RUNNER_UP,
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId7,
        ),
      ).toBe(
        playerStatusValues.LOSER,
      );

      expect(bracket.loserBrktGame1Ids.has(playerId7)).toBe(false);
      expect(bracket.loserBrktGame2Ids.has(playerId7)).toBe(true);
    });

    it("returns WINNER for both tied match 5 players and RUNNER_UP for match 4 player", () => {
      const bracket = createBracket();

      const game1Player1 =
        createMatchSeedInfo(
          playerId1,
          221,
          "W",
        );
      const game1Player2 =
        createMatchSeedInfo(
          playerId2,
          199,
          "L",
        );

      const game1Player5 =
        createMatchSeedInfo(
          playerId5,
          220,
          "W",
        );
      const game1Player6 =
        createMatchSeedInfo(
          playerId6,
          210,
          "L",
        );

      const game1Player7 =
        createMatchSeedInfo(
          playerId7,
          220,
          "W",
        );
      const game1Player8 =
        createMatchSeedInfo(
          playerId8,
          210,
          "L",
        );

      const semiPlayer1 =
        createMatchSeedInfo(
          playerId1,
          222,
          "W",
        );
      const semiPlayer3 =
        createMatchSeedInfo(
          playerId3,
          189,
          "L",
        );

      const semiPlayer5 =
        createMatchSeedInfo(
          playerId5,
          220,
          "T",
        );

      const semiPlayer7 =
        createMatchSeedInfo(
          playerId7,
          220,
          "T",
        );

      const finalPlayer1 =
        createMatchSeedInfo(
          playerId1,
          230,
          "L",
        );

      const finalPlayer5 =
        createMatchSeedInfo(
          playerId5,
          240,
          "T",
        );

      const finalPlayer7 =
        createMatchSeedInfo(
          playerId7,
          240,
          "T",
        );

      const finalInfo = [
        finalPlayer1,
        finalPlayer5,
        finalPlayer7,
      ];

      mockPlayerMatchInfo(
        bracket,
        [
          createPlayerMatchInfo(
            1,
            game1Player5,
            [
              game1Player5,
              game1Player6,
            ],
            2,
          ),
          createPlayerMatchInfo(
            2,
            semiPlayer5,
            [
              semiPlayer5,
              semiPlayer7,
            ],
            5,
          ),
          createPlayerMatchInfo(
            3,
            finalPlayer5,
            finalInfo,
            6,
          ),

          createPlayerMatchInfo(
            1,
            game1Player7,
            [
              game1Player7,
              game1Player8,
            ],
            3,
          ),
          createPlayerMatchInfo(
            2,
            semiPlayer7,
            [
              semiPlayer5,
              semiPlayer7,
            ],
            5,
          ),
          createPlayerMatchInfo(
            3,
            finalPlayer7,
            finalInfo,
            6,
          ),
          createPlayerMatchInfo(
            1,
            game1Player1,
            [
              game1Player1,
              game1Player2,
            ],
            0,
          ),
          createPlayerMatchInfo(
            2,
            semiPlayer1,
            [
              semiPlayer1,
              semiPlayer3,
            ],
            4,
          ),
          createPlayerMatchInfo(
            3,
            finalPlayer1,
            finalInfo,
            6,
          ),
        ],
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId5,
        ),
      ).toBe(
        playerStatusValues.WINNER,
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId7,
        ),
      ).toBe(
        playerStatusValues.WINNER,
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId1,
        ),
      ).toBe(
        playerStatusValues.RUNNER_UP,
      );
    });

    it("returns WINNER for all three finalists when all three tie", () => {
      const bracket = createBracket();

      const game1Player1 =
        createMatchSeedInfo(
          playerId1,
          220,
          "W",
        );

      const game1Player2 =
        createMatchSeedInfo(
          playerId2,
          210,
          "L",
        );

      const semiPlayer1 =
        createMatchSeedInfo(
          playerId1,
          230,
          "W",
        );

      const semiPlayer3 =
        createMatchSeedInfo(
          playerId3,
          220,
          "L",
        );

      const game1Player5 =
        createMatchSeedInfo(
          playerId5,
          220,
          "W",
        );

      const game1Player6 =
        createMatchSeedInfo(
          playerId6,
          210,
          "L",
        );

      const game1Player7 =
        createMatchSeedInfo(
          playerId7,
          220,
          "W",
        );

      const game1Player8 =
        createMatchSeedInfo(
          playerId8,
          210,
          "L",
        );

      const semiPlayer5 =
        createMatchSeedInfo(
          playerId5,
          220,
          "T",
        );

      const semiPlayer7 =
        createMatchSeedInfo(
          playerId7,
          220,
          "T",
        );

      const finalPlayer1 =
        createMatchSeedInfo(
          playerId1,
          240,
          "T",
        );

      const finalPlayer5 =
        createMatchSeedInfo(
          playerId5,
          240,
          "T",
        );

      const finalPlayer7 =
        createMatchSeedInfo(
          playerId7,
          240,
          "T",
        );

      const finalInfo = [
        finalPlayer1,
        finalPlayer5,
        finalPlayer7,
      ];

      mockPlayerMatchInfo(
        bracket,
        [
          createPlayerMatchInfo(
            1,
            game1Player1,
            [
              game1Player1,
              game1Player2,
            ],
            0,
          ),
          createPlayerMatchInfo(
            2,
            semiPlayer1,
            [
              semiPlayer1,
              semiPlayer3,
            ],
            4,
          ),
          createPlayerMatchInfo(
            3,
            finalPlayer1,
            finalInfo,
            6,
          ),

          createPlayerMatchInfo(
            1,
            game1Player5,
            [
              game1Player5,
              game1Player6,
            ],
            2,
          ),
          createPlayerMatchInfo(
            2,
            semiPlayer5,
            [
              semiPlayer5,
              semiPlayer7,
            ],
            5,
          ),
          createPlayerMatchInfo(
            3,
            finalPlayer5,
            finalInfo,
            6,
          ),

          createPlayerMatchInfo(
            1,
            game1Player7,
            [
              game1Player7,
              game1Player8,
            ],
            3,
          ),
          createPlayerMatchInfo(
            2,
            semiPlayer7,
            [
              semiPlayer5,
              semiPlayer7,
            ],
            5,
          ),
          createPlayerMatchInfo(
            3,
            finalPlayer7,
            finalInfo,
            6,
          ),
        ],
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId1,
        ),
      ).toBe(
        playerStatusValues.WINNER,
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId5,
        ),
      ).toBe(
        playerStatusValues.WINNER,
      );

      expect(
        bracket.resolvePlayerStatus(
          playerId7,
        ),
      ).toBe(
        playerStatusValues.WINNER,
      );
    });
  });

  describe("with real match data (no mocks)", () => {
    /*
     * Bracket 0 (oneBrktId1) from the mock tournament, scored with mockGames:
     *   match 0: Jane (p2) beats John (p1)     match 4: Jane beats Jill
     *   match 1: Jill (p4) beats Joe (p3)      match 5: Terri beats Tony
     *   match 2: Tony (p6) beats Tom (p5)      match 6: Terri beats Jane
     *   match 3: Terri (p8) beats Tina (p7)
     */
    const createRealBracket = (
      games = mockGames,
      tmntFullData = mockTmntFullData,
    ): Bracket => {
      const initData: brktListInitialDataType = {
        tmntFullData,
        divId: divId1,
      };
      const bracketList = new BracketList(
        brktId1,
        2,
        3,
        undefined,
        undefined,
        initData,
      );
      bracketList.createGameScoresMap(cloneDeep(games));
      return bracketList.brackets[0];
    };

    it("resolves every player in the bracket", () => {
      const bracket = createRealBracket();

      expect(bracket.resolvePlayerStatus(playerId1)).toBe(playerStatusValues.LOSER);
      expect(bracket.resolvePlayerStatus(playerId2)).toBe(playerStatusValues.RUNNER_UP);
      expect(bracket.resolvePlayerStatus(playerId3)).toBe(playerStatusValues.LOSER);
      expect(bracket.resolvePlayerStatus(playerId4)).toBe(playerStatusValues.LOSER);
      expect(bracket.resolvePlayerStatus(playerId5)).toBe(playerStatusValues.LOSER);
      expect(bracket.resolvePlayerStatus(playerId6)).toBe(playerStatusValues.LOSER);
      expect(bracket.resolvePlayerStatus(playerId7)).toBe(playerStatusValues.LOSER);
      expect(bracket.resolvePlayerStatus(playerId8)).toBe(playerStatusValues.WINNER);

      expect(bracket.loserBrktGame1Ids).toEqual(
        new Set([playerId1, playerId3, playerId5, playerId7]),
      );
      expect(bracket.loserBrktGame2Ids).toEqual(new Set([playerId4, playerId6]));
      expect(bracket.runnerUpIds).toEqual(new Set([playerId2]));
      expect(bracket.winnerIds).toEqual(new Set([playerId8]));
    });

    it("gives the same result whatever order the players are resolved in", () => {
      const bracket = createRealBracket();

      // resolve the winner first this time
      expect(bracket.resolvePlayerStatus(playerId8)).toBe(playerStatusValues.WINNER);
      expect(bracket.resolvePlayerStatus(playerId2)).toBe(playerStatusValues.RUNNER_UP);
      expect(bracket.resolvePlayerStatus(playerId4)).toBe(playerStatusValues.LOSER);
      expect(bracket.resolvePlayerStatus(playerId1)).toBe(playerStatusValues.LOSER);
    });

    it("returns IN_BRACKET for the finalists when no game 3 scores are entered", () => {
      const bracket = createRealBracket();
      // load only games 1 and 2
      bracket.parent?.createGameScoresMap(
        cloneDeep(mockGames.filter((game) => game.game_num <= 2)),
      );

      expect(bracket.resolvePlayerStatus(playerId2)).toBe(playerStatusValues.IN_BRACKET);
      expect(bracket.resolvePlayerStatus(playerId8)).toBe(playerStatusValues.IN_BRACKET);
      expect(bracket.resolvePlayerStatus(playerId4)).toBe(playerStatusValues.LOSER);
      expect(bracket.winnerIds.size).toBe(0);
      expect(bracket.runnerUpIds.size).toBe(0);
    });

    describe("one side of a match has no players yet", () => {
      const gamesWithoutGame1For = (playerId: string) =>
        mockGames.filter(
          (game) => !(game.player_id === playerId && game.game_num === 1),
        );

      it("does not make Terri the winner when match 1 is incomplete", () => {
        // no game 1 score for Jill, so Jane has no match 4 opponent
        // and Terri has no match 6 opponent
        const bracket = createRealBracket(gamesWithoutGame1For(playerId4));

        expect(bracket.resolvePlayerStatus(playerId8)).toBe(playerStatusValues.IN_BRACKET);
        expect(bracket.resolvePlayerStatus(playerId2)).toBe(playerStatusValues.IN_BRACKET);
        expect(bracket.resolvePlayerStatus(playerId3)).toBe(playerStatusValues.IN_BRACKET);
        expect(bracket.resolvePlayerStatus(playerId4)).toBe(playerStatusValues.IN_BRACKET);

        // completed matches are still decided
        expect(bracket.resolvePlayerStatus(playerId1)).toBe(playerStatusValues.LOSER);
        expect(bracket.resolvePlayerStatus(playerId6)).toBe(playerStatusValues.LOSER);

        expect(bracket.winnerIds.size).toBe(0);
        expect(bracket.runnerUpIds.size).toBe(0);
      });

      it("does not make Jane the winner when match 3 is incomplete", () => {
        const bracket = createRealBracket(gamesWithoutGame1For(playerId8));

        expect(bracket.resolvePlayerStatus(playerId2)).toBe(playerStatusValues.IN_BRACKET);
        expect(bracket.resolvePlayerStatus(playerId6)).toBe(playerStatusValues.IN_BRACKET);
        expect(bracket.resolvePlayerStatus(playerId4)).toBe(playerStatusValues.LOSER);
        expect(bracket.winnerIds.size).toBe(0);
        expect(bracket.runnerUpIds.size).toBe(0);
      });

      it("keeps tied match 5 players in the bracket until match 4 is decided", () => {
        // Tony ties Terri in match 5 (231), match 1 is incomplete
        const games = gamesWithoutGame1For(playerId4).map((game) =>
          game.player_id === playerId6 && game.game_num === 2
            ? { ...game, score: 231 }
            : game,
        );
        const bracket = createRealBracket(games);

        expect(bracket.resolvePlayerStatus(playerId6)).toBe(playerStatusValues.IN_BRACKET);
        expect(bracket.resolvePlayerStatus(playerId8)).toBe(playerStatusValues.IN_BRACKET);
        expect(bracket.semiFinalTies).toEqual(new Set([playerId6, playerId8]));
        expect(bracket.winnerIds.size).toBe(0);
      });

      it("resolves the final after the missing score is entered", () => {
        const bracket = createRealBracket(gamesWithoutGame1For(playerId4));
        expect(bracket.resolvePlayerStatus(playerId8)).toBe(playerStatusValues.IN_BRACKET);

        bracket.parent?.createGameScoresMap(cloneDeep(mockGames));

        expect(bracket.resolvePlayerStatus(playerId8)).toBe(playerStatusValues.WINNER);
        expect(bracket.resolvePlayerStatus(playerId2)).toBe(playerStatusValues.RUNNER_UP);
      });
    });

    it.each([
      // both capped at 300, so the final is a tie
      { maxScore300: true, janeStatus: playerStatusValues.WINNER },
      // Jane 290 + 20 = 310, Terri 285 + 35 = 320
      { maxScore300: false, janeStatus: playerStatusValues.RUNNER_UP },
    ])(
      "resolves a final with totals over 300 when maxScore300 is $maxScore300",
      ({ maxScore300, janeStatus }) => {
        const tmntFullData = cloneDeep(mockTmntFullData);
        tmntFullData.tmnt.max_score_300 = maxScore300;
        const games = mockGames.map((game) => {
          if (game.game_num !== 3) return game;
          if (game.player_id === playerId2) return { ...game, score: 290 };
          if (game.player_id === playerId8) return { ...game, score: 285 };
          return game;
        });
        const bracket = createRealBracket(games, tmntFullData);

        const jane = bracket.parent?.playersMap?.get(playerId2);
        const terri = bracket.parent?.playersMap?.get(playerId8);
        if (jane == null || terri == null) {
          throw new Error("finalists not in players map");
        }
        jane.hdcp = 20;
        terri.hdcp = 35;

        expect(bracket.resolvePlayerStatus(playerId2)).toBe(janeStatus);
        expect(bracket.resolvePlayerStatus(playerId8)).toBe(playerStatusValues.WINNER);
      },
    ); 
    
    describe("semifinal ties are resolved first, whoever is resolved first", () => {
      const { WINNER, RUNNER_UP, LOSER } = playerStatusValues;

      type ScoreType = [playerId: string, gameNum: number, score: number];
      type TieCaseType = {
        name: string;
        scores: ScoreType[];
        expected: [playerId: string, status: playerStatusValues][];
      };

      const tieCases: TieCaseType[] = [
        {
          name: "match 5 tie, match 4 player wins",
          scores: [
            [playerId6, 2, 231], [playerId8, 2, 231],
            [playerId2, 3, 240], [playerId6, 3, 230], [playerId8, 3, 220],
          ],
          expected: [[playerId2, WINNER], [playerId6, RUNNER_UP], [playerId8, LOSER]],
        },
        {
          name: "match 4 tie, match 5 player wins",
          scores: [
            [playerId2, 2, 211], [playerId4, 2, 211],
            [playerId2, 3, 220], [playerId4, 3, 210], [playerId8, 3, 232],
          ],
          expected: [[playerId8, WINNER], [playerId2, RUNNER_UP], [playerId4, LOSER]],
        },
        {
          name: "match 5 tie, tied player wins and the other outscores match 4",
          scores: [
            [playerId6, 2, 231], [playerId8, 2, 231],
            [playerId2, 3, 212], [playerId6, 3, 235], [playerId8, 3, 240],
          ],
          expected: [[playerId8, WINNER], [playerId2, RUNNER_UP], [playerId6, LOSER]],
        },
        {
          name: "matches 4, 5 and 6 all tie",
          scores: [
            [playerId2, 2, 211], [playerId4, 2, 211],
            [playerId6, 2, 231], [playerId8, 2, 231],
            [playerId2, 3, 240], [playerId4, 3, 230],
            [playerId6, 3, 240], [playerId8, 3, 220],
          ],
          expected: [
            [playerId2, WINNER], [playerId6, WINNER],
            [playerId4, LOSER], [playerId8, LOSER],
          ],
        },
      ];

      const gamesWithScores = (scores: ScoreType[]) =>
        mockGames.map((game) => {
          const match = scores.find(
            ([playerId, gameNum]) =>
              playerId === game.player_id && gameNum === game.game_num,
          );
          return match ? { ...game, score: match[2] } : game;
        });

      it.each(tieCases)("$name", ({ scores, expected }) => {
        expected.forEach((first) => {
          // new bracket each time, with a different player resolved first
          const bracket = createRealBracket(gamesWithScores(scores));
          const ordered = [first, ...expected.filter((one) => one !== first)];

          const result = ordered.map(([playerId]) => [
            playerId,
            bracket.resolvePlayerStatus(playerId),
          ]);

          expect(result).toEqual(ordered);
        });
      });

      it("does not split the runner up prize with the player who lost the tie", () => {
        const bracket = createRealBracket(gamesWithScores(tieCases[0].scores));

        bracket.resolvePlayerStatus(playerId2); // winner first

        expect(bracket.runnerUpIds).toEqual(new Set([playerId6]));
        expect(bracket.playerEarnings(playerId6)).toBe(bracket.runnerUpAmount);
        expect(bracket.playerEarnings(playerId8)).toBe(0);
      });
    });

  });
});