// test/app/results/tmnts/pots/potsPage.test.tsx
// tests for src/app/results/tmnt/[tmntId]/pots/page.tsx
// (expects aria-pressed on the pot buttons and the "Unable to load tournament results" heading)
import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { cloneDeep } from "lodash";
import { useParams } from "next/navigation";
import PotsPage from "@/app/results/tmnt/[tmntId]/pots/page";
import { useTmntFullData } from "@/hooks/useTmntFullData";
import { calcNumGames } from "@/components/tmnts/games";
import { buildPotResultsRows, potResultsRowType } from "@/lib/results/pots/potResults";
import { fetchOneTmntGameResults } from "@/redux/features/oneTmntGameResults/oneTmntGameResultsSlice";
import { fetchPotPfs } from "@/redux/features/potPfs/potPfsSlice";
import TmntHomeHeader from "@/app/results/tmntHeader/tmntHomeHeader";
import PotGames from "@/app/results/tmnt/[tmntId]/pots/potGames";
import PotLastGame from "@/app/results/tmnt/[tmntId]/pots/potLastGame";
import PotSeries from "@/app/results/tmnt/[tmntId]/pots/potsSeries";
import { getPotShortName } from "@/lib/getName";
import { ptGame, ptLastGame, ptSeries } from "@/lib/validation/constants";
import { tmntGameResult } from "@/lib/types/resultsTypes";
import { potPfType, potType, tmntFullType } from "@/lib/types/types";
import {
  divId1,
  divId2,
  mockPotPfs,
  mockTmntFullData,
  playerId1,
  playerId2,
  potId1,
  potId2,
  potId3,
  potId4,
  potId5,
  tmntId,
} from "../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

// ---------------------------------------------------------------------------
// redux state used by the mocked selectors
// ---------------------------------------------------------------------------

type loadStatusType = "idle" | "loading" | "succeeded" | "failed";

type MockState = {
  results: {
    requestedTmntId: string;
    tmntId: string;
    loadStatus: loadStatusType;
    error: string | null;
    games: tmntGameResult[];
    stale: boolean;
  };
  potPfs: {
    requestedTmntId: string;
    tmntId: string;
    loadStatus: loadStatusType;
    error: string | null;
    potPfs: potPfType[];
    stale: boolean;
  };
};

let mockState: MockState;
const mockDispatch = jest.fn();

// ---------------------------------------------------------------------------
// mocks
// ---------------------------------------------------------------------------

jest.mock("next/navigation", () => ({
  useParams: jest.fn(),
}));

jest.mock("react-redux", () => ({
  useDispatch: () => mockDispatch,
  useSelector: (selector: (state: MockState) => unknown) => selector(mockState),
}));

jest.mock("@/redux/features/oneTmntGameResults/oneTmntGameResultsSlice", () => ({
  fetchOneTmntGameResults: jest.fn(
    (args: { tmntId: string; maxScore300: boolean }) => ({
      type: "oneTmntGameResults/fetch",
      payload: args,
    })
  ),
  getOneTmntGameResultsRequestedTmntId: (s: MockState) => s.results.requestedTmntId,
  getOneTmntGameResultsTmntId: (s: MockState) => s.results.tmntId,
  getOneTmntGameResultsLoadStatus: (s: MockState) => s.results.loadStatus,
  getOneTmntGameResultsError: (s: MockState) => s.results.error,
  getOneTmntGameResultsStale: (s: MockState) => s.results.stale,
  selectOneTmntGameResults: (s: MockState) => s.results.games,
}));

jest.mock("@/redux/features/potPfs/potPfsSlice", () => ({
  fetchPotPfs: jest.fn((id: string) => ({
    type: "potPfs/fetch",
    payload: id,
  })),
  getPotPfsRequestedTmntId: (s: MockState) => s.potPfs.requestedTmntId,
  getPotPfsTmntId: (s: MockState) => s.potPfs.tmntId,
  getPotPfsLoadStatus: (s: MockState) => s.potPfs.loadStatus,
  getPotPfsError: (s: MockState) => s.potPfs.error,
  getPotPfsStale: (s: MockState) => s.potPfs.stale,
  selectPotPfs: (s: MockState) => s.potPfs.potPfs,
}));

jest.mock("@/hooks/useTmntFullData", () => ({
  useTmntFullData: jest.fn(),
}));

jest.mock("@/components/tmnts/games", () => ({
  calcNumGames: jest.fn(),
}));

jest.mock("@/lib/results/pots/potResults", () => ({
  buildPotResultsRows: jest.fn(),
}));

jest.mock("@/components/modal/waitModal", () => {
  const { createElement } = jest.requireActual<typeof import("react")>("react");
  return {
    __esModule: true,
    default: jest.fn((props: { show: boolean; message: string }) =>
      createElement(
        "div",
        { "data-testid": "wait-modal", "data-show": String(props.show) },
        props.message
      )
    ),
  };
});

jest.mock("@/app/results/tmntHeader/tmntHomeHeader", () => {
  const { createElement } = jest.requireActual<typeof import("react")>("react");
  return {
    __esModule: true,
    default: jest.fn((props: { selectedTmntPageBtn: string }) =>
      createElement("div", { "data-testid": "tmnt-home-header" }, props.selectedTmntPageBtn)
    ),
  };
});

jest.mock("@/app/results/tmnt/[tmntId]/pots/potGames", () => {
  const { createElement } = jest.requireActual<typeof import("react")>("react");
  return {
    __esModule: true,
    default: jest.fn((props: { pot_id: string }) =>
      createElement("div", { "data-testid": "pot-games" }, props.pot_id)
    ),
  };
});

jest.mock("@/app/results/tmnt/[tmntId]/pots/potLastGame", () => {
  const { createElement } = jest.requireActual<typeof import("react")>("react");
  return {
    __esModule: true,
    default: jest.fn((props: { pot_id: string }) =>
      createElement("div", { "data-testid": "pot-last-game" }, props.pot_id)
    ),
  };
});

jest.mock("@/app/results/tmnt/[tmntId]/pots/potsSeries", () => {
  const { createElement } = jest.requireActual<typeof import("react")>("react");
  return {
    __esModule: true,
    default: jest.fn((props: { pot_id: string }) =>
      createElement("div", { "data-testid": "pot-series" }, props.pot_id)
    ),
  };
});

const mockUseParams = jest.mocked(useParams);
const mockUseTmntFullData = jest.mocked(useTmntFullData);
const mockCalcNumGames = jest.mocked(calcNumGames);
const mockBuildPotResultsRows = jest.mocked(buildPotResultsRows);
const mockFetchOneTmntGameResults = jest.mocked(fetchOneTmntGameResults);
const mockFetchPotPfs = jest.mocked(fetchPotPfs);
const mockTmntHomeHeader = jest.mocked(TmntHomeHeader);
const mockPotGames = jest.mocked(PotGames);
const mockPotLastGame = jest.mocked(PotLastGame);
const mockPotSeries = jest.mocked(PotSeries);

type tmntHookType = ReturnType<typeof useTmntFullData>;
type retryType = tmntHookType["retry"];

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

// noUncheckedIndexedAccess: fail loudly instead of returning undefined
const at = <T,>(items: T[], index: number): T => {
  const item = items[index];
  if (item === undefined) throw new Error(`no item at index ${String(index)}`);
  return item;
};

// props of the last render of a mocked component
// (React 19 calls function components with one argument)
const lastProps = <P,>(lastCall: [P] | undefined): P => {
  if (!lastCall) throw new Error("component was not rendered");
  return lastCall[0];
};

// ---------------------------------------------------------------------------
// test data
// ---------------------------------------------------------------------------

const otherTmntId = "tmt_00000000000000000000000000000000";
const numGames = 6; // mock squad has 6 games

// mock tmnt has max_score_300: true
const MAX_SCORE_300 = mockTmntFullData.tmnt.max_score_300;

// the args the page passes to fetchOneTmntGameResults
const resultsArgs = (id: string = tmntId, maxScore300: boolean = MAX_SCORE_300) => ({
  tmntId: id,
  maxScore300,
});

const resultsAction = { type: "oneTmntGameResults/fetch", payload: resultsArgs() };
const potPfsAction = { type: "potPfs/fetch", payload: tmntId };

describe("PotsPage", () => {
  let tmntFullData: tmntFullType;
  let gamePot: potType; // mock pots[0]
  let lastGamePot: potType; // mock pots[1]
  let seriesPot: potType; // mock pots[4], same div as the other two
  let tmntResults: tmntGameResult[];
  let potPfs: potPfType[];
  let potResultsRows: potResultsRowType[];
  let retryTmnt: jest.Mock<ReturnType<retryType>, Parameters<retryType>>;

  // tmnt data hook result
  const setTmntHook = (overrides: Partial<tmntHookType> = {}) => {
    mockUseTmntFullData.mockReturnValue({
      data: tmntFullData,
      hasData: true,
      failed: false,
      error: undefined,
      retry: retryTmnt,
      ...overrides,
    });
  };

  // everything loaded for tmntId
  const setLoadedState = () => {
    mockState = {
      results: {
        requestedTmntId: tmntId,
        tmntId,
        loadStatus: "succeeded",
        error: null,
        games: tmntResults,
        stale: false,
      },
      potPfs: {
        requestedTmntId: tmntId,
        tmntId,
        loadStatus: "succeeded",
        error: null,
        potPfs,
        stale: false,
      },
    };
  };

  // nothing loaded yet for any tournament
  const setIdleState = () => {
    mockState.results = { ...mockState.results, requestedTmntId: "", tmntId: "", loadStatus: "idle" };
    mockState.potPfs = { ...mockState.potPfs, requestedTmntId: "", tmntId: "", loadStatus: "idle" };
  };

  const getPotButtons = () =>
    within(screen.getByRole("group", { name: "Select pot" })).getAllByRole("button");

  const makeRow = (player_id: string, gameNum: number, score: number): potResultsRowType => ({
    player_id,
    div_id: divId1,
    gameNum,
    score,
    hdcp: 0,
    scoreWithHdcp: score,
    prizeMoney: null,
  });

  beforeEach(() => {
    jest.clearAllMocks();

    mockUseParams.mockReturnValue({ tmntId });
    retryTmnt = jest.fn<ReturnType<retryType>, Parameters<retryType>>();

    tmntFullData = cloneDeep(mockTmntFullData);
    gamePot = at(tmntFullData.pots, 0);
    lastGamePot = at(tmntFullData.pots, 1);
    seriesPot = at(tmntFullData.pots, 4);
    tmntFullData.pots = [gamePot, lastGamePot, seriesPot];

    // only passed through: calcNumGames and buildPotResultsRows are mocked
    tmntResults = [
      { player_id: playerId1, div_id: divId1 },
      { player_id: playerId2, div_id: divId1 },
    ] as unknown as tmntGameResult[];
    potPfs = cloneDeep(mockPotPfs);
    potResultsRows = [makeRow(playerId1, 1, 200), makeRow(playerId2, 1, 190)];

    mockCalcNumGames.mockReturnValue(numGames);
    mockBuildPotResultsRows.mockReturnValue(potResultsRows);

    setTmntHook();
    setLoadedState();
  });

  // -------------------------------------------------------------------------
  describe("mock data", () => {
    it("has a game pot then a last game pot for each division, then a scratch series pot", () => {
      const mockPots = mockTmntFullData.pots.map(({ id, div_id, pot_type }) => ({
        id,
        div_id,
        pot_type,
      }));
      expect(mockPots).toEqual([
        { id: potId1, div_id: divId1, pot_type: ptGame },
        { id: potId2, div_id: divId1, pot_type: ptLastGame },
        { id: potId3, div_id: divId2, pot_type: ptGame },
        { id: potId4, div_id: divId2, pot_type: ptLastGame },
        { id: potId5, div_id: divId1, pot_type: ptSeries },
      ]);
    });

    it("has one prize for each game and series pot, and two for each last game pot", () => {
      const amountsFor = (potId: string) =>
        potPfs.filter((pf) => pf.pot_id === potId).map((pf) => Number(pf.amount));

      // game pots: 1st place only, paid each game
      expect(amountsFor(potId1)).toEqual([15]);
      expect(amountsFor(potId3)).toEqual([14.5]);
      // last game pots: 1st and 2nd place
      expect(amountsFor(potId2)).toEqual([45, 10]);
      expect(amountsFor(potId4)).toEqual([45, 10]);
      // series pot: 1st place only, paid once
      expect(amountsFor(potId5)).toEqual([25]);
    });
  });

  // -------------------------------------------------------------------------
  describe("fetching data", () => {
    it("gets the tournament data for the tmntId param", () => {
      render(<PotsPage />);
      expect(mockUseTmntFullData).toHaveBeenCalledWith(tmntId);
    });

    it("does not fetch results or prizes when both are loaded", () => {
      render(<PotsPage />);
      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("fetches both results and prizes when neither is loaded", () => {
      setIdleState();
      render(<PotsPage />);
      expect(mockDispatch).toHaveBeenCalledTimes(2);
      expect(mockDispatch).toHaveBeenCalledWith(resultsAction);
      expect(mockDispatch).toHaveBeenCalledWith(potPfsAction);
    });

    it("fetches only the prizes while the tournament data is still loading", () => {
      setTmntHook({ hasData: false });
      setIdleState();
      render(<PotsPage />);
      expect(mockFetchOneTmntGameResults).not.toHaveBeenCalled();
      expect(mockDispatch).toHaveBeenCalledTimes(1);
      expect(mockDispatch).toHaveBeenCalledWith(potPfsAction);
    });

    it("fetches only the prizes when the tournament failed to load", () => {
      setTmntHook({ hasData: false, failed: true, error: "Network Error" });
      setIdleState();
      render(<PotsPage />);
      expect(mockFetchOneTmntGameResults).not.toHaveBeenCalled();
      expect(mockDispatch).toHaveBeenCalledTimes(1);
      expect(mockDispatch).toHaveBeenCalledWith(potPfsAction);
    });

    it("fetches the results once the tournament data finishes loading", () => {
      setTmntHook({ hasData: false });
      setIdleState();
      const { rerender } = render(<PotsPage />);
      expect(mockFetchOneTmntGameResults).not.toHaveBeenCalled();

      setTmntHook();
      rerender(<PotsPage />);

      expect(mockFetchOneTmntGameResults).toHaveBeenCalledTimes(1);
      expect(mockFetchOneTmntGameResults).toHaveBeenCalledWith(resultsArgs());
      expect(mockDispatch).toHaveBeenCalledWith(resultsAction);
    });

    it("does not fetch results while the tournament data is for a different tournament", () => {
      tmntFullData.tmnt.id = otherTmntId;
      setTmntHook();
      setIdleState();
      render(<PotsPage />);
      expect(mockFetchOneTmntGameResults).not.toHaveBeenCalled();
      expect(mockDispatch).toHaveBeenCalledWith(potPfsAction);
    });

    it("passes the tournament's max_score_300 setting (true) to the results fetch", () => {
      expect(MAX_SCORE_300).toBe(true);
      setIdleState();
      render(<PotsPage />);
      expect(mockFetchOneTmntGameResults).toHaveBeenCalledWith({
        tmntId,
        maxScore300: true,
      });
    });

    it("passes max_score_300 false when the tournament has it turned off", () => {
      tmntFullData.tmnt.max_score_300 = false;
      setTmntHook();
      setIdleState();
      render(<PotsPage />);
      expect(mockFetchOneTmntGameResults).toHaveBeenCalledWith({
        tmntId,
        maxScore300: false,
      });
      expect(mockDispatch).toHaveBeenCalledWith({
        type: "oneTmntGameResults/fetch",
        payload: { tmntId, maxScore300: false },
      });
    });

    it("fetches results when they are for a different tournament", () => {
      mockState.results.tmntId = otherTmntId;
      mockState.results.requestedTmntId = otherTmntId;
      render(<PotsPage />);
      expect(mockFetchOneTmntGameResults).toHaveBeenCalledWith(resultsArgs());
      expect(mockDispatch).toHaveBeenCalledTimes(1);
      expect(mockDispatch).toHaveBeenCalledWith(resultsAction);
    });

    it("does not fetch results while they are loading", () => {
      mockState.results.tmntId = "";
      mockState.results.loadStatus = "loading";
      render(<PotsPage />);
      expect(mockFetchOneTmntGameResults).not.toHaveBeenCalled();
    });

    it("does not fetch results again after they failed for this tournament", () => {
      mockState.results.tmntId = "";
      mockState.results.loadStatus = "failed";
      render(<PotsPage />);
      expect(mockFetchOneTmntGameResults).not.toHaveBeenCalled();
    });

    it("fetches results when the failure was for another tournament", () => {
      mockState.results.tmntId = "";
      mockState.results.loadStatus = "failed";
      mockState.results.requestedTmntId = otherTmntId;
      render(<PotsPage />);
      expect(mockDispatch).toHaveBeenCalledWith(resultsAction);
    });

    it("fetches prizes when they are for a different tournament", () => {
      mockState.potPfs.tmntId = otherTmntId;
      mockState.potPfs.requestedTmntId = otherTmntId;
      render(<PotsPage />);
      expect(mockFetchPotPfs).toHaveBeenCalledWith(tmntId);
      expect(mockDispatch).toHaveBeenCalledTimes(1);
      expect(mockDispatch).toHaveBeenCalledWith(potPfsAction);
    });

    it("does not fetch prizes while they are loading", () => {
      mockState.potPfs.tmntId = "";
      mockState.potPfs.loadStatus = "loading";
      render(<PotsPage />);
      expect(mockFetchPotPfs).not.toHaveBeenCalled();
    });

    it("does not fetch prizes again after they failed for this tournament", () => {
      mockState.potPfs.tmntId = "";
      mockState.potPfs.loadStatus = "failed";
      render(<PotsPage />);
      expect(mockFetchPotPfs).not.toHaveBeenCalled();
    });

    it("fetches prizes when the failure was for another tournament", () => {
      mockState.potPfs.tmntId = "";
      mockState.potPfs.loadStatus = "failed";
      mockState.potPfs.requestedTmntId = otherTmntId;
      render(<PotsPage />);
      expect(mockDispatch).toHaveBeenCalledWith(potPfsAction);
    });

    it("does not fetch anything when a different pot is selected", async () => {
      const user = userEvent.setup();
      render(<PotsPage />);
      await user.click(at(getPotButtons(), 1));
      await user.click(at(getPotButtons(), 2));
      expect(mockDispatch).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  describe("stale data (saved since it was loaded)", () => {
    describe("results", () => {
      it("refetches the results when this tournament's results are stale", () => {
        mockState.results.stale = true;
        render(<PotsPage />);
        expect(mockFetchOneTmntGameResults).toHaveBeenCalledWith(resultsArgs());
        expect(mockDispatch).toHaveBeenCalledTimes(1);
        expect(mockDispatch).toHaveBeenCalledWith(resultsAction);
      });

      it("refetches stale results with the tournament's max_score_300 setting", () => {
        tmntFullData.tmnt.max_score_300 = false;
        setTmntHook();
        mockState.results.stale = true;
        render(<PotsPage />);
        expect(mockFetchOneTmntGameResults).toHaveBeenCalledWith(resultsArgs(tmntId, false));
      });

      it("does not refetch stale results while a request is already loading", () => {
        mockState.results.stale = true;
        mockState.results.loadStatus = "loading";
        render(<PotsPage />);
        expect(mockFetchOneTmntGameResults).not.toHaveBeenCalled();
      });

      it("refetches stale results even when the last request for this tournament failed", () => {
        mockState.results.stale = true;
        mockState.results.loadStatus = "failed";
        render(<PotsPage />);
        expect(mockDispatch).toHaveBeenCalledTimes(1);
        expect(mockDispatch).toHaveBeenCalledWith(resultsAction);
      });

      it("does not keep retrying when the stale refetch fails again", () => {
        mockState.results.stale = true;
        mockState.results.loadStatus = "failed";
        const { rerender } = render(<PotsPage />);
        expect(mockDispatch).toHaveBeenCalledTimes(1);

        // fetch pending: loading, stale cleared
        mockState.results = { ...mockState.results, stale: false, loadStatus: "loading" };
        rerender(<PotsPage />);

        // fetch rejected again: stale stays false
        mockState.results = { ...mockState.results, loadStatus: "failed" };
        rerender(<PotsPage />);

        expect(mockDispatch).toHaveBeenCalledTimes(1);
      });

      it("refetches when the results become stale while the page is showing", () => {
        const { rerender } = render(<PotsPage />);
        expect(mockDispatch).not.toHaveBeenCalled();

        mockState.results = { ...mockState.results, stale: true };
        rerender(<PotsPage />);

        expect(mockDispatch).toHaveBeenCalledTimes(1);
        expect(mockDispatch).toHaveBeenCalledWith(resultsAction);
      });

      it("does not refetch again once the refetch has started", () => {
        mockState.results.stale = true;
        const { rerender } = render(<PotsPage />);
        expect(mockDispatch).toHaveBeenCalledTimes(1);

        // fetch pending
        mockState.results = { ...mockState.results, stale: false, loadStatus: "loading" };
        rerender(<PotsPage />);

        // fetch fulfilled
        mockState.results = { ...mockState.results, loadStatus: "succeeded" };
        rerender(<PotsPage />);

        expect(mockDispatch).toHaveBeenCalledTimes(1);
      });
    });

    describe("prizes", () => {
      it("refetches the prizes when this tournament's prizes are stale", () => {
        mockState.potPfs.stale = true;
        render(<PotsPage />);
        expect(mockFetchPotPfs).toHaveBeenCalledWith(tmntId);
        expect(mockDispatch).toHaveBeenCalledTimes(1);
        expect(mockDispatch).toHaveBeenCalledWith(potPfsAction);
      });

      it("does not refetch stale prizes while a request is already loading", () => {
        mockState.potPfs.stale = true;
        mockState.potPfs.loadStatus = "loading";
        render(<PotsPage />);
        expect(mockFetchPotPfs).not.toHaveBeenCalled();
      });

      it("refetches stale prizes even when the last request for this tournament failed", () => {
        mockState.potPfs.stale = true;
        mockState.potPfs.loadStatus = "failed";
        render(<PotsPage />);
        expect(mockDispatch).toHaveBeenCalledTimes(1);
        expect(mockDispatch).toHaveBeenCalledWith(potPfsAction);
      });

      it("does not keep retrying when the stale prizes refetch fails again", () => {
        mockState.potPfs.stale = true;
        mockState.potPfs.loadStatus = "failed";
        const { rerender } = render(<PotsPage />);
        expect(mockDispatch).toHaveBeenCalledTimes(1);

        mockState.potPfs = { ...mockState.potPfs, stale: false, loadStatus: "loading" };
        rerender(<PotsPage />);

        mockState.potPfs = { ...mockState.potPfs, loadStatus: "failed" };
        rerender(<PotsPage />);

        expect(mockDispatch).toHaveBeenCalledTimes(1);
      });

      it("refetches when the prizes become stale while the page is showing", () => {
        const { rerender } = render(<PotsPage />);
        expect(mockDispatch).not.toHaveBeenCalled();

        mockState.potPfs = { ...mockState.potPfs, stale: true };
        rerender(<PotsPage />);

        expect(mockDispatch).toHaveBeenCalledTimes(1);
        expect(mockDispatch).toHaveBeenCalledWith(potPfsAction);
      });
    });

    it("refetches both the results and the prizes when both are stale", () => {
      mockState.results.stale = true;
      mockState.potPfs.stale = true;
      render(<PotsPage />);
      expect(mockDispatch).toHaveBeenCalledTimes(2);
      expect(mockDispatch).toHaveBeenCalledWith(resultsAction);
      expect(mockDispatch).toHaveBeenCalledWith(potPfsAction);
    });

    describe("what is shown", () => {
      const expectRefreshing = () => {
        expect(screen.getByTestId("wait-modal")).toHaveTextContent("Refreshing...");
        expect(screen.queryByTestId("tmnt-home-header")).not.toBeInTheDocument();
        expect(screen.queryByRole("group", { name: "Select pot" })).not.toBeInTheDocument();
        expect(screen.queryByTestId("pot-games")).not.toBeInTheDocument();
      };

      it("shows Refreshing..., not the old pots, while stale results are refetched", () => {
        mockState.results.stale = true;
        render(<PotsPage />);
        expectRefreshing();
      });

      it("shows Refreshing..., not the old pots, while the results refetch is loading", () => {
        mockState.results.loadStatus = "loading";
        render(<PotsPage />);
        expectRefreshing();
      });

      it("shows Refreshing..., not the old pots, while stale prizes are refetched", () => {
        mockState.potPfs.stale = true;
        render(<PotsPage />);
        expectRefreshing();
      });

      it("shows Refreshing..., not the old pots, while the prizes refetch is loading", () => {
        mockState.potPfs.loadStatus = "loading";
        render(<PotsPage />);
        expectRefreshing();
      });

      it("shows Loading..., not Refreshing..., while another tournament's results are loaded", () => {
        mockState.results.tmntId = otherTmntId;
        mockState.results.loadStatus = "loading";
        render(<PotsPage />);
        expect(screen.getByTestId("wait-modal")).toHaveTextContent("Loading...");
      });

      it("does not show Refreshing... when a different tournament's request is loading", () => {
        mockState.results.loadStatus = "loading";
        mockState.results.requestedTmntId = otherTmntId;
        mockState.potPfs.loadStatus = "loading";
        mockState.potPfs.requestedTmntId = otherTmntId;
        render(<PotsPage />);
        expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
        expect(screen.getByTestId("pot-games")).toBeInTheDocument();
      });

      it("shows the old pots, not Refreshing..., when the results refetch failed", () => {
        mockState.results.loadStatus = "failed";
        mockState.results.error = "DB error";
        render(<PotsPage />);
        expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
        expect(screen.queryByText("DB error")).not.toBeInTheDocument();
        expect(screen.getByTestId("pot-games")).toBeInTheDocument();
      });

      it("shows the old pots, not Refreshing..., when the prizes refetch failed", () => {
        mockState.potPfs.loadStatus = "failed";
        mockState.potPfs.error = "DB error";
        render(<PotsPage />);
        expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
        expect(screen.getByTestId("pot-games")).toBeInTheDocument();
      });

      it("shows the no pots message, not Refreshing..., for a tournament with no pots", () => {
        tmntFullData.pots = [];
        setTmntHook();
        mockState.results.stale = true;
        mockState.potPfs.stale = true;
        render(<PotsPage />);
        expect(
          screen.getByText("No pots are available for this tournament.")
        ).toBeInTheDocument();
        expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
      });

      it("shows the new results and prizes once the refetch finishes", () => {
        mockState.results.stale = true;
        mockState.potPfs.stale = true;
        const { rerender } = render(<PotsPage />);
        expect(screen.getByTestId("wait-modal")).toHaveTextContent("Refreshing...");

        // fetches pending: loading, stale cleared
        mockState.results = { ...mockState.results, stale: false, loadStatus: "loading" };
        mockState.potPfs = { ...mockState.potPfs, stale: false, loadStatus: "loading" };
        rerender(<PotsPage />);
        expect(screen.getByTestId("wait-modal")).toHaveTextContent("Refreshing...");

        // fetches fulfilled with the corrected scores and prizes
        const newResults = [...tmntResults];
        const newPotPfs = cloneDeep(potPfs);
        const newRows = [makeRow(playerId1, 1, 266)];
        mockBuildPotResultsRows.mockReturnValue(newRows);
        mockState.results = { ...mockState.results, loadStatus: "succeeded", games: newResults };
        mockState.potPfs = { ...mockState.potPfs, loadStatus: "succeeded", potPfs: newPotPfs };
        rerender(<PotsPage />);

        expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
        expect(mockBuildPotResultsRows).toHaveBeenLastCalledWith(newResults, numGames);
        const props = lastProps(mockPotGames.mock.lastCall);
        expect(props.potResultsRows).toBe(newRows);
        expect(props.potPfs).toBe(newPotPfs);
      });

      it("keeps the selected pot after a refresh", async () => {
        const user = userEvent.setup();
        const { rerender } = render(<PotsPage />);
        await user.click(at(getPotButtons(), 2));
        expect(screen.getByTestId("pot-series")).toBeInTheDocument();

        mockState.results = { ...mockState.results, stale: true };
        rerender(<PotsPage />);
        expect(screen.getByTestId("wait-modal")).toHaveTextContent("Refreshing...");

        mockState.results = { ...mockState.results, stale: false, games: [...tmntResults] };
        rerender(<PotsPage />);

        expect(at(getPotButtons(), 2)).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByTestId("pot-series")).toHaveTextContent(seriesPot.id);
      });
    });
  });

  // -------------------------------------------------------------------------
  describe("tournament data loading and errors", () => {
    it("shows the wait modal while the tournament data loads", () => {
      setTmntHook({ hasData: false });
      render(<PotsPage />);
      const modal = screen.getByTestId("wait-modal");
      expect(modal).toHaveTextContent("Loading...");
      expect(modal).toHaveAttribute("data-show", "true");
      expect(screen.queryByTestId("tmnt-home-header")).not.toBeInTheDocument();
    });

    it("shows a general error when the tournament fails to load", () => {
      setTmntHook({ hasData: false, failed: true, error: "Network Error" });
      render(<PotsPage />);
      expect(
        screen.getByRole("heading", { name: "Unable to load tournament" })
      ).toBeInTheDocument();
      expect(
        screen.getByText(`An error occurred while loading the tournament with id: ${tmntId}.`)
      ).toBeInTheDocument();
      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
      expect(screen.queryByTestId("tmnt-home-header")).not.toBeInTheDocument();
    });

    it("shows a general error when the failure has no message", () => {
      setTmntHook({ hasData: false, failed: true, error: undefined });
      render(<PotsPage />);
      expect(
        screen.getByText(`An error occurred while loading the tournament with id: ${tmntId}.`)
      ).toBeInTheDocument();
    });

    it("shows a missing data error when the tournament is missing a required child", () => {
      setTmntHook({
        hasData: false,
        failed: true,
        error: "tmnt is missing required child: divs",
      });
      render(<PotsPage />);
      expect(
        screen.getByText(`Tournament with id: ${tmntId} is missing data.`)
      ).toBeInTheDocument();
    });

    it("shows the tournament error before a results error", () => {
      setTmntHook({ hasData: false, failed: true, error: "Network Error" });
      mockState.results.tmntId = "";
      mockState.results.loadStatus = "failed";
      mockState.results.error = "Results server error";
      render(<PotsPage />);
      expect(
        screen.getByRole("heading", { name: "Unable to load tournament" })
      ).toBeInTheDocument();
      expect(
        screen.getByText(`An error occurred while loading the tournament with id: ${tmntId}.`)
      ).toBeInTheDocument();
      expect(screen.queryByText("Results server error")).not.toBeInTheDocument();
      expect(
        screen.queryByRole("heading", { name: "Unable to load tournament results" })
      ).not.toBeInTheDocument();
    });

    it("calls retry, and dispatches nothing, when Retry is clicked after a tournament error", async () => {
      const user = userEvent.setup();
      setTmntHook({ hasData: false, failed: true, error: "Network Error" });
      render(<PotsPage />);
      await user.click(screen.getByRole("button", { name: "Retry" }));
      expect(retryTmnt).toHaveBeenCalledTimes(1);
      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("does not build pot rows before the tournament data is loaded", () => {
      setTmntHook({ hasData: false });
      render(<PotsPage />);
      expect(mockCalcNumGames).not.toHaveBeenCalled();
      expect(mockBuildPotResultsRows).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  describe("tournament with no pots", () => {
    beforeEach(() => {
      tmntFullData.pots = [];
      setTmntHook();
    });

    it("shows the header and a no pots message", () => {
      render(<PotsPage />);
      expect(screen.getByTestId("tmnt-home-header")).toHaveTextContent("Pots");
      expect(
        screen.getByText("No pots are available for this tournament.")
      ).toBeInTheDocument();
      expect(screen.queryByRole("group", { name: "Select pot" })).not.toBeInTheDocument();
      expect(mockPotGames).not.toHaveBeenCalled();
      expect(mockPotLastGame).not.toHaveBeenCalled();
      expect(mockPotSeries).not.toHaveBeenCalled();
    });

    it("shows the no pots message even while results and prizes are not loaded", () => {
      mockState.results.tmntId = "";
      mockState.results.loadStatus = "loading";
      mockState.potPfs.tmntId = "";
      mockState.potPfs.loadStatus = "loading";
      render(<PotsPage />);
      expect(
        screen.getByText("No pots are available for this tournament.")
      ).toBeInTheDocument();
      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
    });

    it("shows the no pots message instead of a results or prizes error", () => {
      mockState.results.tmntId = "";
      mockState.results.loadStatus = "failed";
      mockState.potPfs.tmntId = "";
      mockState.potPfs.loadStatus = "failed";
      render(<PotsPage />);
      expect(
        screen.getByText("No pots are available for this tournament.")
      ).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Retry" })).not.toBeInTheDocument();
    });
  });

  // -------------------------------------------------------------------------
  describe("results loading and errors", () => {
    it("shows the wait modal while the results load", () => {
      mockState.results.tmntId = "";
      mockState.results.loadStatus = "loading";
      render(<PotsPage />);
      expect(screen.getByTestId("wait-modal")).toHaveTextContent("Loading...");
      expect(screen.queryByTestId("tmnt-home-header")).not.toBeInTheDocument();
    });

    it("shows the wait modal while results for another tournament are loaded", () => {
      mockState.results.tmntId = otherTmntId;
      mockState.results.requestedTmntId = tmntId;
      mockState.results.loadStatus = "loading";
      render(<PotsPage />);
      expect(screen.getByTestId("wait-modal")).toBeInTheDocument();
      expect(mockBuildPotResultsRows).not.toHaveBeenCalled();
    });

    it("shows the results error message when the results fail", () => {
      mockState.results.tmntId = "";
      mockState.results.loadStatus = "failed";
      mockState.results.error = "Results server error";
      render(<PotsPage />);
      expect(
        screen.getByRole("heading", { name: "Unable to load tournament results" })
      ).toBeInTheDocument();
      expect(screen.getByText("Results server error")).toBeInTheDocument();
      expect(screen.queryByTestId("tmnt-home-header")).not.toBeInTheDocument();
    });

    it("shows a default error when the results fail with no message", () => {
      mockState.results.tmntId = "";
      mockState.results.loadStatus = "failed";
      mockState.results.error = null;
      render(<PotsPage />);
      expect(
        screen.getByText(
          `An error occurred while loading games for tournament with id: ${tmntId}.`
        )
      ).toBeInTheDocument();
    });

    it("fetches the results again when Retry is clicked", async () => {
      const user = userEvent.setup();
      mockState.results.tmntId = "";
      mockState.results.loadStatus = "failed";
      render(<PotsPage />);
      expect(mockDispatch).not.toHaveBeenCalled();

      await user.click(screen.getByRole("button", { name: "Retry" }));
      expect(mockFetchOneTmntGameResults).toHaveBeenCalledWith(resultsArgs());
      expect(mockFetchPotPfs).not.toHaveBeenCalled();
      expect(mockDispatch).toHaveBeenCalledTimes(1);
      expect(mockDispatch).toHaveBeenCalledWith(resultsAction);
    });

    it("Retry passes the tournament's max_score_300 setting", async () => {
      const user = userEvent.setup();
      tmntFullData.tmnt.max_score_300 = false;
      setTmntHook();
      mockState.results.tmntId = "";
      mockState.results.loadStatus = "failed";
      render(<PotsPage />);

      await user.click(screen.getByRole("button", { name: "Retry" }));
      expect(mockFetchOneTmntGameResults).toHaveBeenCalledWith(resultsArgs(tmntId, false));
      expect(mockDispatch).toHaveBeenCalledTimes(1);
    });

    it("Retry does not fetch while the tournament data is for a different tournament", async () => {
      const user = userEvent.setup();
      tmntFullData.tmnt.id = otherTmntId;
      setTmntHook();
      mockState.results.tmntId = "";
      mockState.results.loadStatus = "failed";
      render(<PotsPage />);

      await user.click(screen.getByRole("button", { name: "Retry" }));
      expect(mockFetchOneTmntGameResults).not.toHaveBeenCalled();
      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("does not build pot rows before the results are loaded", () => {
      mockState.results.tmntId = "";
      mockState.results.loadStatus = "loading";
      render(<PotsPage />);
      expect(mockCalcNumGames).not.toHaveBeenCalled();
      expect(mockBuildPotResultsRows).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  describe("prizes loading and errors", () => {
    it("shows the wait modal while the prizes load", () => {
      mockState.potPfs.tmntId = "";
      mockState.potPfs.loadStatus = "loading";
      render(<PotsPage />);
      expect(screen.getByTestId("wait-modal")).toHaveTextContent("Loading...");
      expect(screen.queryByTestId("tmnt-home-header")).not.toBeInTheDocument();
    });

    it("shows the prizes error message when the prizes fail", () => {
      mockState.potPfs.tmntId = "";
      mockState.potPfs.loadStatus = "failed";
      mockState.potPfs.error = "Prizes server error";
      render(<PotsPage />);
      expect(
        screen.getByRole("heading", { name: "Unable to load tournament prizes" })
      ).toBeInTheDocument();
      expect(screen.getByText("Prizes server error")).toBeInTheDocument();
      expect(screen.queryByTestId("tmnt-home-header")).not.toBeInTheDocument();
    });

    it("shows a default error when the prizes fail with no message", () => {
      mockState.potPfs.tmntId = "";
      mockState.potPfs.loadStatus = "failed";
      mockState.potPfs.error = null;
      render(<PotsPage />);
      expect(
        screen.getByText(
          `An error occurred while loading prizes for tournament with id: ${tmntId}.`
        )
      ).toBeInTheDocument();
    });

    it("fetches the prizes again when Retry is clicked", async () => {
      const user = userEvent.setup();
      mockState.potPfs.tmntId = "";
      mockState.potPfs.loadStatus = "failed";
      render(<PotsPage />);
      expect(mockDispatch).not.toHaveBeenCalled();

      await user.click(screen.getByRole("button", { name: "Retry" }));
      expect(mockFetchPotPfs).toHaveBeenCalledWith(tmntId);
      expect(mockFetchOneTmntGameResults).not.toHaveBeenCalled();
      expect(mockDispatch).toHaveBeenCalledTimes(1);
      expect(mockDispatch).toHaveBeenCalledWith(potPfsAction);
    });

    it("shows the results error before the prizes error", () => {
      mockState.results.tmntId = "";
      mockState.results.loadStatus = "failed";
      mockState.potPfs.tmntId = "";
      mockState.potPfs.loadStatus = "failed";
      render(<PotsPage />);
      expect(
        screen.getByRole("heading", { name: "Unable to load tournament results" })
      ).toBeInTheDocument();
      expect(
        screen.queryByRole("heading", { name: "Unable to load tournament prizes" })
      ).not.toBeInTheDocument();
    });

    it("shows the wait modal for loading results before a prizes error", () => {
      mockState.results.tmntId = "";
      mockState.results.loadStatus = "loading";
      mockState.potPfs.tmntId = "";
      mockState.potPfs.loadStatus = "failed";
      render(<PotsPage />);
      expect(screen.getByTestId("wait-modal")).toBeInTheDocument();
      expect(
        screen.queryByRole("heading", { name: "Unable to load tournament prizes" })
      ).not.toBeInTheDocument();
    });
  });

  // -------------------------------------------------------------------------
  describe("loaded page", () => {
    it("renders the tournament header with the Pots button selected", () => {
      render(<PotsPage />);
      expect(screen.getByTestId("tmnt-home-header")).toHaveTextContent("Pots");
      const props = lastProps(mockTmntHomeHeader.mock.lastCall);
      expect(props.tmntFullData).toBe(tmntFullData);
      expect(props.selectedTmntPageBtn).toBe("Pots");
      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
    });

    it("calculates the number of games and builds the pot rows", () => {
      render(<PotsPage />);
      expect(mockCalcNumGames).toHaveBeenCalledWith(tmntResults);
      expect(mockBuildPotResultsRows).toHaveBeenCalledWith(tmntResults, numGames);
    });

    it("renders a button for each pot using the pot short name", () => {
      render(<PotsPage />);
      const buttons = getPotButtons();
      expect(buttons).toHaveLength(3);
      tmntFullData.pots.forEach((pot, i) => {
        const button = at(buttons, i);
        expect(button).toHaveTextContent(getPotShortName(pot, tmntFullData.divs));
        expect(button).toHaveClass("btn", "btn-outline-primary");
        expect(button).toHaveAttribute("type", "button");
      });
    });

    it("selects the first pot by default", () => {
      render(<PotsPage />);
      const buttons = getPotButtons();
      expect(at(buttons, 0)).toHaveClass("active");
      expect(at(buttons, 1)).not.toHaveClass("active");
      expect(at(buttons, 2)).not.toHaveClass("active");
    });

    it("marks only the selected pot button as pressed", () => {
      render(<PotsPage />);
      const buttons = getPotButtons();
      expect(at(buttons, 0)).toHaveAttribute("aria-pressed", "true");
      expect(at(buttons, 1)).toHaveAttribute("aria-pressed", "false");
      expect(at(buttons, 2)).toHaveAttribute("aria-pressed", "false");
      expect(screen.getByRole("button", { name: getPotShortName(gamePot, tmntFullData.divs), pressed: true })).toBeInTheDocument();
    });

    it("moves aria-pressed to the pot button that is clicked", async () => {
      const user = userEvent.setup();
      render(<PotsPage />);
      await user.click(at(getPotButtons(), 2));
      const buttons = getPotButtons();
      expect(at(buttons, 0)).toHaveAttribute("aria-pressed", "false");
      expect(at(buttons, 1)).toHaveAttribute("aria-pressed", "false");
      expect(at(buttons, 2)).toHaveAttribute("aria-pressed", "true");
      expect(screen.getAllByRole("button", { pressed: true })).toHaveLength(1);
    });

    it("renders PotGames for a game pot with the right props", () => {
      render(<PotsPage />);
      expect(screen.getByTestId("pot-games")).toHaveTextContent(gamePot.id);
      expect(screen.queryByTestId("pot-last-game")).not.toBeInTheDocument();
      expect(screen.queryByTestId("pot-series")).not.toBeInTheDocument();

      const props = lastProps(mockPotGames.mock.lastCall);
      expect(props.pot_id).toBe(gamePot.id);
      expect(props.tmntFullData).toBe(tmntFullData);
      expect(props.potResultsRows).toBe(potResultsRows);
      expect(props.potPfs).toBe(potPfs);
      expect(props.numGames).toBe(numGames);
    });

    it("renders PotLastGame when a last game pot is selected", async () => {
      const user = userEvent.setup();
      render(<PotsPage />);
      await user.click(at(getPotButtons(), 1));

      expect(at(getPotButtons(), 1)).toHaveClass("active");
      expect(at(getPotButtons(), 0)).not.toHaveClass("active");
      expect(screen.getByTestId("pot-last-game")).toHaveTextContent(lastGamePot.id);
      expect(screen.queryByTestId("pot-games")).not.toBeInTheDocument();
      expect(screen.queryByTestId("pot-series")).not.toBeInTheDocument();

      const props = lastProps(mockPotLastGame.mock.lastCall);
      expect(props.pot_id).toBe(lastGamePot.id);
      expect(props.tmntFullData).toBe(tmntFullData);
      expect(props.potResultsRows).toBe(potResultsRows);
      expect(props.potPfs).toBe(potPfs);
      expect(props.numGames).toBe(numGames);
    });

    it("renders PotSeries when a series pot is selected", async () => {
      const user = userEvent.setup();
      render(<PotsPage />);
      await user.click(at(getPotButtons(), 2));

      expect(at(getPotButtons(), 2)).toHaveClass("active");
      expect(screen.getByTestId("pot-series")).toHaveTextContent(seriesPot.id);
      expect(screen.queryByTestId("pot-games")).not.toBeInTheDocument();
      expect(screen.queryByTestId("pot-last-game")).not.toBeInTheDocument();

      // the series pot gets the raw results, not the pot rows
      const props = lastProps(mockPotSeries.mock.lastCall);
      expect(props.pot_id).toBe(seriesPot.id);
      expect(props.tmntFullData).toBe(tmntFullData);
      expect(props.tmntResults).toBe(tmntResults);
      expect(props.potPfs).toBe(potPfs);
      expect(props.numGames).toBe(numGames);
    });

    it("keeps the pot selected when its button is clicked again", async () => {
      const user = userEvent.setup();
      render(<PotsPage />);
      await user.click(at(getPotButtons(), 1));
      await user.click(at(getPotButtons(), 1));

      expect(at(getPotButtons(), 1)).toHaveClass("active");
      expect(screen.getByTestId("pot-last-game")).toHaveTextContent(lastGamePot.id);
    });

    it("switches back to the first pot when it is clicked again", async () => {
      const user = userEvent.setup();
      render(<PotsPage />);
      await user.click(at(getPotButtons(), 2));
      await user.click(at(getPotButtons(), 0));

      expect(at(getPotButtons(), 0)).toHaveClass("active");
      expect(screen.getByTestId("pot-games")).toHaveTextContent(gamePot.id);
      expect(screen.queryByTestId("pot-series")).not.toBeInTheDocument();
    });

    it("does not rebuild the pot rows when a different pot is selected", async () => {
      const user = userEvent.setup();
      render(<PotsPage />);
      const builds = mockBuildPotResultsRows.mock.calls.length;
      await user.click(at(getPotButtons(), 1));
      await user.click(at(getPotButtons(), 2));
      expect(mockBuildPotResultsRows).toHaveBeenCalledTimes(builds);
    });

    it("falls back to the first pot when the selected pot no longer exists", async () => {
      const user = userEvent.setup();
      const { rerender } = render(<PotsPage />);
      await user.click(at(getPotButtons(), 2));
      expect(screen.getByTestId("pot-series")).toBeInTheDocument();

      // series pot removed from the tournament data
      tmntFullData = { ...tmntFullData, pots: [gamePot, lastGamePot] };
      setTmntHook();
      rerender(<PotsPage />);

      expect(getPotButtons()).toHaveLength(2);
      expect(at(getPotButtons(), 0)).toHaveClass("active");
      expect(screen.getByTestId("pot-games")).toHaveTextContent(gamePot.id);
      expect(screen.queryByTestId("pot-series")).not.toBeInTheDocument();
    });

    it("renders PotSeries first when the first pot is a series pot", () => {
      tmntFullData.pots = [seriesPot, gamePot];
      setTmntHook();
      render(<PotsPage />);
      expect(at(getPotButtons(), 0)).toHaveClass("active");
      expect(screen.getByTestId("pot-series")).toHaveTextContent(seriesPot.id);
      expect(screen.queryByTestId("pot-games")).not.toBeInTheDocument();
    });

    it("renders PotLastGame first when the first pot is a last game pot", () => {
      tmntFullData.pots = [lastGamePot, gamePot];
      setTmntHook();
      render(<PotsPage />);
      expect(screen.getByTestId("pot-last-game")).toHaveTextContent(lastGamePot.id);
      expect(screen.queryByTestId("pot-games")).not.toBeInTheDocument();
    });

    it("shows one button and its pot when the tournament has one pot", () => {
      tmntFullData.pots = [lastGamePot];
      setTmntHook();
      render(<PotsPage />);
      expect(getPotButtons()).toHaveLength(1);
      expect(at(getPotButtons(), 0)).toHaveClass("active");
      expect(screen.getByTestId("pot-last-game")).toHaveTextContent(lastGamePot.id);
    });
  });

  // -------------------------------------------------------------------------
  describe("pots in more than one division", () => {
    beforeEach(() => {
      // all 5 mock pots: scratch game, scratch last game,
      // handicap game, handicap last game, scratch series
      tmntFullData.pots = cloneDeep(mockTmntFullData.pots);
      setTmntHook();
    });

    it("renders a button for each pot in both divisions", () => {
      render(<PotsPage />);
      const buttons = getPotButtons();
      expect(buttons).toHaveLength(5);
      tmntFullData.pots.forEach((pot, i) => {
        expect(at(buttons, i)).toHaveTextContent(getPotShortName(pot, tmntFullData.divs));
      });
    });

    it("selects only the first division's game pot by default", () => {
      render(<PotsPage />);
      expect(at(getPotButtons(), 0)).toHaveAttribute("aria-pressed", "true");
      expect(screen.getAllByRole("button", { pressed: true })).toHaveLength(1);
      expect(screen.getByTestId("pot-games")).toHaveTextContent(potId1);
    });

    it("changes the pot passed to PotGames when the other division's game pot is selected", async () => {
      const user = userEvent.setup();
      render(<PotsPage />);
      expect(screen.getByTestId("pot-games")).toHaveTextContent(potId1);

      await user.click(at(getPotButtons(), 2));

      expect(at(getPotButtons(), 0)).toHaveAttribute("aria-pressed", "false");
      expect(at(getPotButtons(), 2)).toHaveAttribute("aria-pressed", "true");
      expect(screen.getByTestId("pot-games")).toHaveTextContent(potId3);
      expect(lastProps(mockPotGames.mock.lastCall).pot_id).toBe(potId3);
    });

    it("changes the pot passed to PotLastGame when the other division's last game pot is selected", async () => {
      const user = userEvent.setup();
      render(<PotsPage />);
      await user.click(at(getPotButtons(), 1));
      expect(screen.getByTestId("pot-last-game")).toHaveTextContent(potId2);

      await user.click(at(getPotButtons(), 3));

      expect(at(getPotButtons(), 1)).toHaveAttribute("aria-pressed", "false");
      expect(at(getPotButtons(), 3)).toHaveAttribute("aria-pressed", "true");
      expect(screen.getByTestId("pot-last-game")).toHaveTextContent(potId4);
      expect(lastProps(mockPotLastGame.mock.lastCall).pot_id).toBe(potId4);
    });

    it("renders PotSeries when the series pot, listed after the other division's pots, is selected", async () => {
      const user = userEvent.setup();
      render(<PotsPage />);

      await user.click(at(getPotButtons(), 4));

      expect(at(getPotButtons(), 4)).toHaveAttribute("aria-pressed", "true");
      expect(screen.getAllByRole("button", { pressed: true })).toHaveLength(1);
      expect(screen.getByTestId("pot-series")).toHaveTextContent(potId5);
      expect(lastProps(mockPotSeries.mock.lastCall).pot_id).toBe(potId5);
    });
  });  
});
