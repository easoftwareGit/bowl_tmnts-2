// test/app/results/tmnts/brackets/player/tmntBracketPlayerPage.test.tsx
// tests src/app/results/tmnt/[tmntId]/brackets/player/[playerId]/page.tsx
import React from "react";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { useParams } from "next/navigation";
import PlayerBrktProgressPage from "@/app/results/tmnt/[tmntId]/brackets/player/[playerId]/page";
import TmntHomeHeader from "@/app/results/tmntHeader/tmntHomeHeader";
import PlayerDivBrkts from "@/app/results/tmnt/[tmntId]/brackets/player/[playerId]/playerDivBrackets";
import AllBrktsSummary from "@/app/results/tmnt/[tmntId]/brackets/player/[playerId]/allBrktsSummary";
import { useTmntFullData } from "@/hooks/useTmntFullData";
import { fetchOneTmntGameResults } from "@/redux/features/oneTmntGameResults/oneTmntGameResultsSlice";
import { fullName } from "@/lib/getName";
import type { ioStatusType } from "@/redux/statusTypes";
import type { brktListRecord } from "@/components/brackets/buildBrktLists";
import type { BracketList } from "@/components/brackets/bracketListClass";
import type { tmntFullType } from "@/lib/types/types";
import {
  mockTmntFullData,
  brktId1,
  brktId2,
  brktId3,
  brktId4,
  divId1,
  divId2,
  tmntId,
  playerId1,
  playerId8,
  playerId9,
  playerId10,
} from "../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

/**************************/
/* mocks for dependencies */
/**************************/
type MockState = {
  results: {
    loadedTmntId: string;
    requestedTmntId: string;
    loadStatus: ioStatusType;
    error: string | undefined;
    stale: boolean;
  };
  brktListRecords: brktListRecord;
};

let mockState = {} as MockState;
const mockDispatch = jest.fn();

jest.mock("react-redux", () => ({
  useDispatch: () => mockDispatch,
  useSelector: (selector: (state: MockState) => unknown) =>
    selector(mockState),
}));

// the page only uses the store module for a type
jest.mock("@/redux/store", () => ({}));

// the page imports the Syncfusion licence for its side effect only
jest.mock("@/lib/syncfusion-license", () => ({}));

jest.mock(
  "@/redux/features/oneTmntGameResults/oneTmntGameResultsSlice",
  () => ({
    fetchOneTmntGameResults: jest.fn(
      (args: { tmntId: string; maxScore300: boolean }) => ({
        type: "results/fetch",
        payload: args,
      })
    ),
    getOneTmntGameResultsError: (s: MockState) => s.results.error,
    getOneTmntGameResultsLoadStatus: (s: MockState) => s.results.loadStatus,
    getOneTmntGameResultsRequestedTmntId: (s: MockState) =>
      s.results.requestedTmntId,
    getOneTmntGameResultsTmntId: (s: MockState) => s.results.loadedTmntId,
    getOneTmntGameResultsStale: (s: MockState) => s.results.stale,
  })
);

jest.mock(
  "@/redux/features/tmntFullData/brktListRecordsSelector",
  () => ({
    getBrktListRecordsWithResults: (s: MockState) => s.brktListRecords,
  })
);

jest.mock("next/navigation", () => ({
  useParams: jest.fn(),
}));

jest.mock("@/hooks/useTmntFullData", () => ({
  useTmntFullData: jest.fn(),
}));

jest.mock("@/components/modal/waitModal", () => ({
  __esModule: true,
  default: ({ show, message }: { show: boolean; message: string }) =>
    show ? <div data-testid="wait-modal">{message}</div> : null,
}));

jest.mock("@/app/results/tmntHeader/tmntHomeHeader", () => ({
  __esModule: true,
  default: jest.fn(
    ({ selectedTmntPageBtn }: { selectedTmntPageBtn: string }) => (
      <div data-testid="tmnt-header">{selectedTmntPageBtn}</div>
    )
  ),
}));

jest.mock(
  "@/app/results/tmnt/[tmntId]/brackets/player/[playerId]/playerDivBrackets",
  () => ({
    __esModule: true,
    default: jest.fn(({ playerId }: { playerId: string }) => (
      <div data-testid="player-div-brkts">{playerId}</div>
    )),
  })
);

// has its own tests; here it only shows that it was rendered, and its props are read from mock.calls
jest.mock(
  "@/app/results/tmnt/[tmntId]/brackets/player/[playerId]/allBrktsSummary",
  () => ({
    __esModule: true,
    default: jest.fn(({ playerName }: { playerName: string }) => (
      <div data-testid="all-brkts-summary">{playerName}</div>
    )),
  })
);

const mockedUseParams = jest.mocked(useParams);
const mockedUseTmntFullData = jest.mocked(useTmntFullData);
const mockedFetchResults = jest.mocked(fetchOneTmntGameResults);
const mockedHeader = jest.mocked(TmntHomeHeader);
const mockedPlayerDivBrkts = jest.mocked(PlayerDivBrkts);
const mockedSummary = jest.mocked(AllBrktsSummary);

/***********/
/* helpers */
/***********/

// an array item that must be there; throws instead of returning undefined
const getAt = <T,>(items: readonly T[], index: number): T => {
  const item = items[index];
  if (item === undefined) {
    throw new Error(`no item at index ${String(index)}`);
  }
  return item;
};

/****************************************/
/* fixtures built from mockTmntFullData */
/****************************************/
const { players, brkts, brktEntries } = mockTmntFullData;

// every bracket, in sort order: scratch games 1-3 and 4-6, handicap games 1-3 and 4-6
const allBrktIds = [brktId1, brktId2, brktId3, brktId4];
const scratchBrktIds = [brktId1, brktId2];
const hdcpBrktIds = [brktId3, brktId4];

const OTHER_TMNT_ID = "tmt_differentid00000000000000000000";
const UNKNOWN_PLAYER = "ply_unknown000000000000000000000000";

// mock tmnt has max_score_300: true
const MAX_SCORE_300 = mockTmntFullData.tmnt.max_score_300;

// the args the page passes to fetchOneTmntGameResults
const resultsArgs = (id: string = tmntId, maxScore300: boolean = MAX_SCORE_300) => ({
  tmntId: id,
  maxScore300,
});

// tmnt data for another tmnt id and max_score_300 setting
const tmntDataFor = (id: string, maxScore300: boolean): tmntFullType => ({
  ...mockTmntFullData,
  tmnt: { ...mockTmntFullData.tmnt, id, max_score_300: maxScore300 },
});

const viewer = getAt(players, 7); // player 8, Terri Smith: in every bracket
const viewerName = fullName(viewer.first_name, viewer.last_name);
const refundPlayer = getAt(players, 0); // player 1
const refundPlayerName = fullName(
  refundPlayer.first_name,
  refundPlayer.last_name
);
const noBrktsPlayer = getAt(players, 8); // player 9, Dave Johnson: in no brackets
const noBrktsPlayerName = fullName(
  noBrktsPlayer.first_name,
  noBrktsPlayer.last_name
);

type Brkt = tmntFullType["brkts"][number];
type BrktEntry = tmntFullType["brktEntries"][number];

/**********************/
/* bracket list fakes */
/**********************/
// the page only passes the lists on, so a list needs nothing but an id
const fakeList = (brktId: string) => ({ brktId }) as unknown as BracketList;

const makeRecords = (brktIds: string[] = allBrktIds): brktListRecord =>
  Object.fromEntries(brktIds.map((id) => [id, fakeList(id)]));

// the lists of every bracket but these
const recordsWithout = (...missingIds: string[]): brktListRecord =>
  makeRecords(allBrktIds.filter((id) => !missingIds.includes(id)));

let brktListRecords: brktListRecord;

const setRecords = (records: brktListRecord = makeRecords()) => {
  brktListRecords = records;
  mockState.brktListRecords = brktListRecords;
};

/********************/
/* state and render */
/********************/
// typed from the hook, so it matches whatever retry returns
type RetryFn = ReturnType<typeof useTmntFullData>["retry"];
const retryMock = jest.fn<ReturnType<RetryFn>, Parameters<RetryFn>>();

// the real hook returns a blank tournament object while nothing is loaded
const blankTmntData = (): tmntFullType => ({
  ...mockTmntFullData,
  tmnt: { ...mockTmntFullData.tmnt, id: "" },
});

type HookState = {
  data?: tmntFullType;
  hasData?: boolean;
  failed?: boolean;
  error?: string;
};

const setHook = ({
  data = mockTmntFullData,
  hasData = true,
  failed = false,
  error,
}: HookState = {}) => {
  mockedUseTmntFullData.mockReturnValue({
    data,
    hasData,
    failed,
    error,
    retry: retryMock,
  });
};

const setResultsState = (overrides: Partial<MockState["results"]> = {}) => {
  mockState.results = {
    loadedTmntId: tmntId,
    requestedTmntId: tmntId,
    loadStatus: "succeeded",
    error: "",
    stale: false,
    ...overrides,
  };
};

const setParams = (playerId: string = playerId8) =>
  mockedUseParams.mockReturnValue({ tmntId, playerId });

const renderPage = () => render(<PlayerBrktProgressPage />);

// the tournament with only the bracket entries the filter keeps
const withEntries = (keep: (entry: BrktEntry) => boolean): tmntFullType => ({
  ...mockTmntFullData,
  brktEntries: mockTmntFullData.brktEntries.filter(keep),
});

// the tournament with player 8 entered in only these brackets
const withViewerIn = (brktIds: string[]): tmntFullType =>
  withEntries(
    (e) => e.player_id !== playerId8 || brktIds.includes(e.brkt_id)
  );

// the tournament with the brackets' sort order turned around: 4, 3, 2, 1
const withReversedSortOrder = (): tmntFullType => ({
  ...mockTmntFullData,
  brkts: brkts.map((b) => ({
    ...b,
    sort_order: brkts.length + 1 - b.sort_order,
  })),
});

// the tournament with the brackets stored in reverse, but the same sort order
const withReversedStorage = (): tmntFullType => ({
  ...mockTmntFullData,
  brkts: [...brkts].reverse(),
});

// the tournament with one bracket's settings changed
const withBrkt = (
  brktId: string,
  overrides: Partial<Brkt>,
  base: tmntFullType = mockTmntFullData
): tmntFullType => ({
  ...base,
  brkts: base.brkts.map((b) => (b.id === brktId ? { ...b, ...overrides } : b)),
});

// the props of the last render's PlayerDivBrkts calls, one per bracket shown
const playerDivCalls = () => {
  const all = mockedPlayerDivBrkts.mock.calls.map((c) => c[0]);
  const shown = screen.queryAllByTestId("player-div-brkts").length;
  return all.slice(all.length - shown);
};

// the bracket lists shown, in the order they are shown
const shownLists = () => playerDivCalls().map((props) => props.brktList);

// the lists of these brackets, in this order
const listsOf = (brktIds: string[]) => brktIds.map((id) => brktListRecords[id]);

const lastSummaryProps = () => {
  const last = mockedSummary.mock.lastCall;
  if (!last) throw new Error("AllBrktsSummary was not rendered");
  return last[0];
};

describe("PlayerBrktProgressPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockState = {} as MockState;
    setParams();
    setRecords();
    setHook();
    setResultsState();
  });

  describe("fixture sanity check", () => {
    it("the mock tournament has four brackets, in sort order 1 to 4", () => {
      expect(brkts.map((b) => b.id)).toEqual(allBrktIds);
      expect(brkts.map((b) => b.sort_order)).toEqual([1, 2, 3, 4]);
    });

    it("brackets 1 and 2 are scratch, and brackets 3 and 4 are handicap", () => {
      const idsInDiv = (divId: string) =>
        brkts.filter((b) => b.div_id === divId).map((b) => b.id);
      expect(idsInDiv(divId1)).toEqual(scratchBrktIds);
      expect(idsInDiv(divId2)).toEqual(hdcpBrktIds);
    });

    it.each([
      ["player 8", playerId8],
      ["player 1", playerId1],
    ])("%s is entered in all four brackets", (_label, pId) => {
      const entered = brktEntries
        .filter((e) => e.player_id === pId)
        .map((e) => e.brkt_id);
      expect(entered).toEqual(allBrktIds);
    });

    it.each([
      ["player 9", playerId9],
      ["player 10", playerId10],
    ])("%s is in the tournament, but in no brackets", (_label, pId) => {
      expect(players.some((p) => p.id === pId)).toBe(true);
      expect(brktEntries.some((e) => e.player_id === pId)).toBe(false);
    });

    it("player 8 is Terri Smith and player 1 is a different player", () => {
      expect(viewer.id).toBe(playerId8);
      expect(viewerName.trim()).toBe("Terri Smith");
      expect(refundPlayer.id).toBe(playerId1);
      expect(refundPlayerName).not.toBe(viewerName);
    });

    it("player 9 is Dave Johnson", () => {
      expect(noBrktsPlayer.id).toBe(playerId9);
      expect(noBrktsPlayerName.trim()).toBe("Dave Johnson");
    });
  });

  describe("data requests", () => {
    it("requests the tournament data using the tmntId from the route params", () => {
      renderPage();
      expect(mockedUseTmntFullData).toHaveBeenCalledWith(tmntId);
    });

    it("does not request anything when the results are already loaded for this tournament", () => {
      renderPage();
      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("fetches the results when none are loaded", () => {
      setResultsState({ loadedTmntId: "", loadStatus: "idle" });
      renderPage();

      expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
      expect(mockDispatch).toHaveBeenCalledTimes(1);
      expect(mockDispatch).toHaveBeenCalledWith({
        type: "results/fetch",
        payload: resultsArgs(),
      });
    });

    it("fetches the results when a different tournament's results are loaded", () => {
      setResultsState({ loadedTmntId: OTHER_TMNT_ID });
      renderPage();

      expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
    });

    it("does not fetch the results while a request is already loading", () => {
      setResultsState({ loadedTmntId: "", loadStatus: "loading" });
      renderPage();

      expect(mockedFetchResults).not.toHaveBeenCalled();
    });

    it("does not fetch the results again when the request for this tournament failed", () => {
      setResultsState({
        loadedTmntId: "",
        loadStatus: "failed",
        requestedTmntId: tmntId,
      });
      renderPage();

      expect(mockedFetchResults).not.toHaveBeenCalled();
    });

    it("fetches the results when a previous failure was for a different tournament", () => {
      setResultsState({
        loadedTmntId: "",
        loadStatus: "failed",
        requestedTmntId: OTHER_TMNT_ID,
      });
      renderPage();

      expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
    });

    it("does not request the results while the tournament is still loading", () => {
      setHook({ data: blankTmntData(), hasData: false });
      setResultsState({ loadedTmntId: "", loadStatus: "idle" });
      renderPage();

      expect(mockedFetchResults).not.toHaveBeenCalled();
      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("does not request the results when the tournament failed to load", () => {
      setHook({
        data: blankTmntData(),
        hasData: false,
        failed: true,
        error: "Network error",
      });
      setResultsState({ loadedTmntId: "", loadStatus: "idle" });
      renderPage();

      expect(mockedFetchResults).not.toHaveBeenCalled();
    });

    it("fetches the results once the tournament finishes loading", () => {
      setHook({ data: blankTmntData(), hasData: false });
      setResultsState({ loadedTmntId: "", loadStatus: "idle" });
      const { rerender } = renderPage();
      expect(mockedFetchResults).not.toHaveBeenCalled();

      setHook();
      rerender(<PlayerBrktProgressPage />);

      expect(mockedFetchResults).toHaveBeenCalledTimes(1);
      expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
    });

    it("does not fetch the results while the tournament data is for a different tournament", () => {
      setHook({ data: tmntDataFor(OTHER_TMNT_ID, true) });
      setResultsState({ loadedTmntId: "", loadStatus: "idle" });
      renderPage();

      expect(mockedFetchResults).not.toHaveBeenCalled();
    });

    it("passes the tournament's max_score_300 setting (true) to the results fetch", () => {
      expect(MAX_SCORE_300).toBe(true);
      setResultsState({ loadedTmntId: "", loadStatus: "idle" });
      renderPage();

      expect(mockedFetchResults).toHaveBeenCalledWith({
        tmntId,
        maxScore300: true,
      });
    });

    it("passes max_score_300 false when the tournament has it turned off", () => {
      setHook({ data: tmntDataFor(tmntId, false) });
      setResultsState({ loadedTmntId: "", loadStatus: "idle" });
      renderPage();

      expect(mockedFetchResults).toHaveBeenCalledWith({
        tmntId,
        maxScore300: false,
      });
      expect(mockDispatch).toHaveBeenCalledWith({
        type: "results/fetch",
        payload: { tmntId, maxScore300: false },
      });
    });

    it("fetches the results only once when the page re-renders with the same state", () => {
      setResultsState({ loadedTmntId: "", loadStatus: "idle" });
      const { rerender } = renderPage();
      rerender(<PlayerBrktProgressPage />);

      expect(mockDispatch).toHaveBeenCalledTimes(1);
    });
  });

  describe("stale results (scores saved since they were loaded)", () => {
    it("refetches the results when this tournament's results are stale", () => {
      setResultsState({ stale: true });
      renderPage();

      expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
      expect(mockDispatch).toHaveBeenCalledTimes(1);
      expect(mockDispatch).toHaveBeenCalledWith({
        type: "results/fetch",
        payload: resultsArgs(),
      });
    });

    it("refetches stale results with the tournament's max_score_300 setting", () => {
      setHook({ data: tmntDataFor(tmntId, false) });
      setResultsState({ stale: true });
      renderPage();

      expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs(tmntId, false));
    });

    it("does not refetch stale results while a request is already loading", () => {
      setResultsState({ stale: true, loadStatus: "loading" });
      renderPage();

      expect(mockedFetchResults).not.toHaveBeenCalled();
    });

    it("refetches stale results even when the last request for this tournament failed", () => {
      setResultsState({
        stale: true,
        loadStatus: "failed",
        requestedTmntId: tmntId,
        error: "DB error",
      });
      renderPage();

      expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
      expect(mockDispatch).toHaveBeenCalledTimes(1);
    });

    it("does not keep retrying when the stale refetch fails again", () => {
      setResultsState({
        stale: true,
        loadStatus: "failed",
        requestedTmntId: tmntId,
        error: "DB error",
      });
      const { rerender } = renderPage();
      expect(mockDispatch).toHaveBeenCalledTimes(1);

      // fetch pending: loading, stale cleared
      setResultsState({ stale: false, loadStatus: "loading" });
      rerender(<PlayerBrktProgressPage />);

      // fetch rejected again: stale stays false
      setResultsState({
        stale: false,
        loadStatus: "failed",
        requestedTmntId: tmntId,
        error: "DB error",
      });
      rerender(<PlayerBrktProgressPage />);

      expect(mockDispatch).toHaveBeenCalledTimes(1);
    });

    it("refetches when the results become stale while the page is showing", () => {
      const { rerender } = renderPage();
      expect(mockDispatch).not.toHaveBeenCalled();

      setResultsState({ stale: true });
      rerender(<PlayerBrktProgressPage />);

      expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
      expect(mockDispatch).toHaveBeenCalledTimes(1);
    });

    it("does not refetch again once the refetch has started", () => {
      setResultsState({ stale: true });
      const { rerender } = renderPage();
      expect(mockDispatch).toHaveBeenCalledTimes(1);

      // fetch pending: loading, stale cleared
      setResultsState({ stale: false, loadStatus: "loading" });
      rerender(<PlayerBrktProgressPage />);

      // fetch fulfilled
      setResultsState({ stale: false, loadStatus: "succeeded" });
      rerender(<PlayerBrktProgressPage />);

      expect(mockDispatch).toHaveBeenCalledTimes(1);
    });

    it("shows the player's brackets, not the wait modal, while stale results are refetched", () => {
      setResultsState({ stale: true });
      renderPage();

      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
      expect(screen.getAllByTestId("player-div-brkts")).toHaveLength(
        allBrktIds.length
      );
      expect(screen.getByTestId("all-brkts-summary")).toBeInTheDocument();
    });

    it("shows the player's brackets while the results refetch is loading", () => {
      setResultsState({ loadStatus: "loading" });
      renderPage();

      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
      expect(screen.getAllByTestId("player-div-brkts")).toHaveLength(
        allBrktIds.length
      );
      expect(screen.getByTestId("all-brkts-summary")).toBeInTheDocument();
    });

    it("passes the new bracket lists on once the refetch finishes", () => {
      setResultsState({ stale: true });
      const { rerender } = renderPage();
      const first = lastSummaryProps().brktListRecords;

      // refetch finished; the lists with results are rebuilt from the new scores
      const next = makeRecords();
      setRecords(next);
      setResultsState();
      rerender(<PlayerBrktProgressPage />);

      expect(first).not.toBe(next);
      expect(lastSummaryProps().brktListRecords).toBe(next);
      expect(shownLists()).toEqual(allBrktIds.map((id) => next[id]));
      expect(getAt(shownLists(), 0)).toBe(next[brktId1]);
    });
  });

  describe("tournament loading and error", () => {
    it("shows the wait modal while the tournament is loading", () => {
      setHook({ data: blankTmntData(), hasData: false });
      renderPage();

      expect(screen.getByTestId("wait-modal")).toHaveTextContent("Loading...");
      expect(screen.queryByTestId("tmnt-header")).not.toBeInTheDocument();
      expect(screen.queryByTestId("player-div-brkts")).not.toBeInTheDocument();
      expect(screen.queryByTestId("all-brkts-summary")).not.toBeInTheDocument();
    });

    it("shows a generic error message when the tournament failed to load", () => {
      setHook({
        data: blankTmntData(),
        hasData: false,
        failed: true,
        error: "Network error",
      });
      renderPage();

      expect(
        screen.getByRole("heading", { level: 4, name: "Unable to load tournament" })
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          `An error occurred while loading the tournament with id: ${tmntId}.`
        )
      ).toBeInTheDocument();
      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
      expect(screen.queryByTestId("tmnt-header")).not.toBeInTheDocument();
      expect(screen.queryByTestId("player-div-brkts")).not.toBeInTheDocument();
      expect(screen.queryByTestId("all-brkts-summary")).not.toBeInTheDocument();
    });

    it("shows the generic error message when failed but there is no error message", () => {
      setHook({ data: blankTmntData(), hasData: false, failed: true });
      renderPage();

      expect(
        screen.getByText(
          `An error occurred while loading the tournament with id: ${tmntId}.`
        )
      ).toBeInTheDocument();
    });

    it("shows the missing data message when the error mentions a missing required child", () => {
      setHook({
        data: blankTmntData(),
        hasData: false,
        failed: true,
        error: "Tournament has a missing required child: events",
      });
      renderPage();

      expect(
        screen.getByText(`Tournament with id: ${tmntId} is missing data.`)
      ).toBeInTheDocument();
    });

    it("calls the hook's retry (and does not dispatch) when Retry is clicked", () => {
      setHook({ data: blankTmntData(), hasData: false, failed: true, error: "boom" });
      renderPage();

      fireEvent.click(screen.getByRole("button", { name: "Retry" }));

      expect(retryMock).toHaveBeenCalledTimes(1);
      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("keeps showing the page, not the error, when the tournament is loaded and a reload failed", () => {
      setHook({ failed: true, error: "Network error" });
      renderPage();

      expect(screen.queryByText("Unable to load tournament")).not.toBeInTheDocument();
      expect(screen.getAllByTestId("player-div-brkts")).toHaveLength(
        allBrktIds.length
      );
      expect(screen.getByTestId("all-brkts-summary")).toBeInTheDocument();
    });
  });

  describe("results loading and error", () => {
    const setResultsFailed = (error: string | undefined) => {
      setResultsState({
        loadedTmntId: "",
        loadStatus: "failed",
        requestedTmntId: tmntId,
        error,
      });
    };

    it("shows the wait modal while the results are loading", () => {
      setResultsState({ loadedTmntId: "", loadStatus: "loading" });
      renderPage();

      expect(screen.getByTestId("wait-modal")).toHaveTextContent("Loading...");
      expect(screen.queryByTestId("tmnt-header")).not.toBeInTheDocument();
      expect(screen.queryByTestId("player-div-brkts")).not.toBeInTheDocument();
      expect(screen.queryByTestId("all-brkts-summary")).not.toBeInTheDocument();
    });

    it("shows the wait modal when only a different tournament's results are loaded", () => {
      setResultsState({ loadedTmntId: OTHER_TMNT_ID });
      renderPage();

      expect(screen.getByTestId("wait-modal")).toBeInTheDocument();
      expect(screen.queryByTestId("player-div-brkts")).not.toBeInTheDocument();
    });

    it("shows the results error from the slice when loading the results failed", () => {
      setResultsFailed("Games service down");
      renderPage();

      expect(
        screen.getByRole("heading", {
          level: 4,
          name: "Unable to load tournament games results",
        })
      ).toBeInTheDocument();
      expect(screen.getByText("Games service down")).toBeInTheDocument();
      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
      expect(screen.queryByTestId("tmnt-header")).not.toBeInTheDocument();
      expect(screen.queryByTestId("player-div-brkts")).not.toBeInTheDocument();
      expect(screen.queryByTestId("all-brkts-summary")).not.toBeInTheDocument();
    });

    it.each([
      ["undefined", undefined],
      ["an empty string", ""],
    ])("shows a default message when the results error is %s", (_label, error) => {
      setResultsFailed(error);
      renderPage();

      expect(
        screen.getByText(
          `An error occurred while loading game results for tournament with id: ${tmntId}.`
        )
      ).toBeInTheDocument();
    });

    it("dispatches fetchOneTmntGameResults when Retry is clicked", () => {
      setResultsFailed("Games service down");
      renderPage();
      expect(mockDispatch).not.toHaveBeenCalled();

      fireEvent.click(screen.getByRole("button", { name: "Retry" }));

      expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs());
      expect(mockDispatch).toHaveBeenCalledTimes(1);
      expect(mockDispatch).toHaveBeenCalledWith({
        type: "results/fetch",
        payload: resultsArgs(),
      });
      expect(retryMock).not.toHaveBeenCalled();
    });

    it("Retry passes the tournament's max_score_300 setting", () => {
      setHook({ data: tmntDataFor(tmntId, false) });
      setResultsFailed("Games service down");
      renderPage();

      fireEvent.click(screen.getByRole("button", { name: "Retry" }));

      expect(mockedFetchResults).toHaveBeenCalledWith(resultsArgs(tmntId, false));
      expect(mockDispatch).toHaveBeenCalledTimes(1);
    });

    it("Retry does not fetch while the tournament data is for a different tournament", () => {
      setHook({ data: tmntDataFor(OTHER_TMNT_ID, true) });
      setResultsFailed("Games service down");
      renderPage();

      fireEvent.click(screen.getByRole("button", { name: "Retry" }));

      expect(mockedFetchResults).not.toHaveBeenCalled();
      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("shows the wait modal, not the error, when the failure was for a different tournament", () => {
      setResultsState({
        loadedTmntId: "",
        loadStatus: "failed",
        requestedTmntId: OTHER_TMNT_ID,
        error: "some other error",
      });
      renderPage();

      expect(screen.queryByText("some other error")).not.toBeInTheDocument();
      expect(screen.getByTestId("wait-modal")).toBeInTheDocument();
    });

    it("keeps showing the page, not the error, when this tournament's results are loaded and a reload failed", () => {
      setResultsState({ loadStatus: "failed", error: "Games service down" });
      renderPage();

      expect(screen.queryByText("Games service down")).not.toBeInTheDocument();
      expect(screen.getAllByTestId("player-div-brkts")).toHaveLength(
        allBrktIds.length
      );
      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("shows the tournament error before the results error when both failed", () => {
      setHook({
        data: blankTmntData(),
        hasData: false,
        failed: true,
        error: "Network error",
      });
      setResultsFailed("Games service down");
      renderPage();

      expect(
        screen.getByText(
          `An error occurred while loading the tournament with id: ${tmntId}.`
        )
      ).toBeInTheDocument();
      expect(screen.queryByText("Games service down")).not.toBeInTheDocument();
    });

    it("shows the wait modal, not the results error, while the tournament is still loading", () => {
      setHook({ data: blankTmntData(), hasData: false });
      setResultsFailed("Games service down");
      renderPage();

      expect(screen.getByTestId("wait-modal")).toBeInTheDocument();
      expect(screen.queryByText("Games service down")).not.toBeInTheDocument();
    });
  });

  describe("player not found", () => {
    beforeEach(() => {
      setParams(UNKNOWN_PLAYER);
    });

    it("shows a player not found message with the player's id", () => {
      renderPage();

      expect(
        screen.getByRole("heading", { level: 4, name: "Player not found" })
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          `No player with ID ${UNKNOWN_PLAYER} was found in this tournament.`
        )
      ).toBeInTheDocument();
    });

    it("keeps the tournament header, with Brackets selected", () => {
      renderPage();

      expect(screen.getByTestId("tmnt-header")).toHaveTextContent("Brackets");
    });

    it("does not render any bracket or summary", () => {
      renderPage();

      expect(mockedPlayerDivBrkts).not.toHaveBeenCalled();
      expect(mockedSummary).not.toHaveBeenCalled();
      expect(screen.queryByText(/Bracket Progress for/)).not.toBeInTheDocument();
    });

    it("shows the wait modal, not the message, while the results are loading", () => {
      setResultsState({ loadedTmntId: "", loadStatus: "loading" });
      renderPage();

      expect(screen.getByTestId("wait-modal")).toBeInTheDocument();
      expect(screen.queryByText("Player not found")).not.toBeInTheDocument();
    });

    it("shows the message when the tournament has no players", () => {
      setHook({ data: { ...mockTmntFullData, players: [] } });
      setParams(playerId8);
      renderPage();

      expect(
        screen.getByRole("heading", { level: 4, name: "Player not found" })
      ).toBeInTheDocument();
    });

    it("shows player not found before any bracket data problem", () => {
      setHook({ data: withBrkt(brktId1, { fee: "abc" }) });
      renderPage();

      expect(screen.getByText("Player not found")).toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  describe("bracket data problems", () => {
    const problems: [string, Partial<Brkt>, string][] = [
      ["the fee is not a number", { fee: "abc" }, "Bracket fee not found."],
      [
        "the first amount is not a number",
        { first: "abc" },
        "Bracket first amount not found.",
      ],
      [
        "the second amount is not a number",
        { second: "abc" },
        "Bracket second amount not found.",
      ],
    ];

    it.each(problems)(
      "shows the problem, in a danger alert, when %s",
      (_label, overrides, message) => {
        setHook({ data: withBrkt(brktId1, overrides) });
        renderPage();

        const alert = screen.getByRole("alert");
        expect(alert).toHaveTextContent(message);
        expect(alert).toHaveClass("alert", "alert-danger");
      }
    );

    it.each(problems)(
      "shows the header and nothing else when %s",
      (_label, overrides) => {
        setHook({ data: withBrkt(brktId1, overrides) });
        renderPage();

        expect(screen.getByTestId("tmnt-header")).toHaveTextContent("Brackets");
        expect(screen.getAllByRole("alert")).toHaveLength(1);
        expect(screen.queryByText(/Bracket Progress for/)).not.toBeInTheDocument();
        expect(mockedPlayerDivBrkts).not.toHaveBeenCalled();
        expect(mockedSummary).not.toHaveBeenCalled();
      }
    );

    it("shows only the first problem in a bracket: the fee before the first and second amounts", () => {
      setHook({
        data: withBrkt(brktId1, { fee: "abc", first: "abc", second: "abc" }),
      });
      renderPage();

      expect(screen.getByRole("alert")).toHaveTextContent("Bracket fee not found.");
    });

    it.each([
      ["bracket 1 (scratch)", brktId1],
      ["bracket 2 (scratch)", brktId2],
      ["bracket 3 (handicap)", brktId3],
      ["bracket 4 (handicap)", brktId4],
    ])("shows a problem when only %s has one", (_label, brktId) => {
      setHook({ data: withBrkt(brktId, { second: "abc" }) });
      renderPage();

      expect(screen.getByRole("alert")).toHaveTextContent(
        "Bracket second amount not found."
      );
      expect(mockedPlayerDivBrkts).not.toHaveBeenCalled();
      expect(mockedSummary).not.toHaveBeenCalled();
    });

    it("shows the problem of the first bracket in sort order when more than one has one", () => {
      const data = withBrkt(
        brktId4,
        { first: "abc" },
        withBrkt(brktId2, { fee: "abc" })
      );
      setHook({ data });
      renderPage();

      expect(screen.getAllByRole("alert")).toHaveLength(1);
      expect(screen.getByRole("alert")).toHaveTextContent("Bracket fee not found.");
    });

    it("follows the sort order, not the order the brackets are stored in", () => {
      // sort order 4, 3, 2, 1: bracket 4 is now the first one
      const data = withBrkt(
        brktId4,
        { first: "abc" },
        withBrkt(brktId1, { fee: "abc" }, withReversedSortOrder())
      );
      setHook({ data });
      renderPage();

      expect(screen.getByRole("alert")).toHaveTextContent(
        "Bracket first amount not found."
      );
    });

    it("ignores a problem in a bracket the player has no entry in", () => {
      setHook({
        data: withBrkt(brktId2, { fee: "abc" }, withViewerIn([brktId1, brktId3])),
      });
      renderPage();

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(shownLists()).toEqual(listsOf([brktId1, brktId3]));
    });

    it("ignores every bracket's problems for a player in no brackets", () => {
      setParams(playerId9);
      setHook({
        data: {
          ...mockTmntFullData,
          brkts: brkts.map((b) => ({ ...b, fee: "abc" })),
        },
      });
      renderPage();

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(
        screen.getByText(`${noBrktsPlayerName.trim()} is not entered in any brackets.`)
      ).toBeInTheDocument();
    });

    it("shows the wait modal, not the problem, while the results are loading", () => {
      setHook({ data: withBrkt(brktId1, { fee: "abc" }) });
      setResultsState({ loadedTmntId: "", loadStatus: "loading" });
      renderPage();

      expect(screen.getByTestId("wait-modal")).toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("shows no problem for the mock data", () => {
      renderPage();

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  describe("a bracket with no bracket list", () => {
    const missingListMsg = "Can not find bracket definition";

    it.each([
      ["only bracket 1 (scratch)", recordsWithout(brktId1)],
      ["only bracket 2 (scratch)", recordsWithout(brktId2)],
      ["only bracket 3 (handicap)", recordsWithout(brktId3)],
      ["only bracket 4 (handicap)", recordsWithout(brktId4)],
      ["every bracket", {}],
    ])("shows the error, in a danger alert, when %s has no list", (_label, records) => {
      setRecords(records);
      renderPage();

      const alert = screen.getByRole("alert");
      expect(alert).toHaveTextContent(missingListMsg);
      expect(alert).toHaveClass("alert", "alert-danger");
    });

    it("shows the header and nothing else", () => {
      setRecords(recordsWithout(brktId2));
      renderPage();

      expect(screen.getByTestId("tmnt-header")).toHaveTextContent("Brackets");
      expect(screen.getAllByRole("alert")).toHaveLength(1);
      expect(screen.queryByText(/Bracket Progress for/)).not.toBeInTheDocument();
      expect(mockedPlayerDivBrkts).not.toHaveBeenCalled();
      expect(mockedSummary).not.toHaveBeenCalled();
    });

    it("ignores a missing list for a bracket the player has no entry in", () => {
      setHook({ data: withViewerIn(scratchBrktIds) });
      setRecords(recordsWithout(...hdcpBrktIds));
      renderPage();

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(shownLists()).toEqual(listsOf(scratchBrktIds));
      expect(lastSummaryProps().brktIds).toEqual(scratchBrktIds);
    });

    it("shows a bracket data problem before the missing list", () => {
      // the problem is in the last bracket, and the missing list is the first one's
      setHook({ data: withBrkt(brktId4, { fee: "abc" }) });
      setRecords(recordsWithout(brktId1));
      renderPage();

      expect(screen.getByRole("alert")).toHaveTextContent("Bracket fee not found.");
    });

    it("shows player not found before the missing list", () => {
      setParams(UNKNOWN_PLAYER);
      setRecords({});
      renderPage();

      expect(screen.getByText("Player not found")).toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("shows the player's no brackets message, not the error, when the player is in no brackets", () => {
      setParams(playerId9);
      setRecords({});
      renderPage();

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(
        screen.getByText(`${noBrktsPlayerName.trim()} is not entered in any brackets.`)
      ).toBeInTheDocument();
    });

    it("shows the wait modal, not the error, while the results are loading", () => {
      setResultsState({ loadedTmntId: "", loadStatus: "loading" });
      setRecords({});
      renderPage();

      expect(screen.getByTestId("wait-modal")).toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  describe("header and title", () => {
    it("renders the tournament header with the tournament data and Brackets selected", () => {
      renderPage();

      expect(screen.getByTestId("tmnt-header")).toHaveTextContent("Brackets");
      const props = getAt(mockedHeader.mock.calls, 0)[0];
      expect(props.tmntFullData).toBe(mockTmntFullData);
      expect(props.selectedTmntPageBtn).toBe("Brackets");
    });

    it("renders the title with the player's name", () => {
      renderPage();

      expect(
        screen.getByRole("heading", { level: 4, name: /Bracket Progress for/ })
      ).toHaveTextContent(`Bracket Progress for ${viewerName}`);
    });

    it("renders the title for a different player", () => {
      setParams(playerId1);
      renderPage();

      expect(
        screen.getByRole("heading", { level: 4, name: /Bracket Progress for/ })
      ).toHaveTextContent(`Bracket Progress for ${refundPlayerName}`);
    });

    it("does not render a wait modal or an error when everything is loaded", () => {
      renderPage();

      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
      expect(screen.queryByText(/Unable to load/)).not.toBeInTheDocument();
      expect(screen.queryByText("Player not found")).not.toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("renders the outer and inner wrappers, with the brackets inside the inner one", () => {
      renderPage();

      const outer = screen.getByTestId("BrktProgressOuterWrapper");
      const inner = screen.getByTestId("BrktProgressInnerWrapper");
      expect(outer).toHaveClass("player-brkt-progress-outer");
      expect(inner).toHaveClass("player-brkt-progress-inner");
      expect(within(outer).getByTestId("BrktProgressInnerWrapper")).toBe(inner);
      expect(within(inner).getAllByTestId("player-div-brkts")).toHaveLength(
        allBrktIds.length
      );
    });
  });

  describe("the brackets", () => {
    it("renders one PlayerDivBrkts for each bracket the player is entered in", () => {
      renderPage();

      expect(screen.getAllByTestId("player-div-brkts")).toHaveLength(
        allBrktIds.length
      );
    });

    it("passes the player's id, the tournament and the bracket's own list to each", () => {
      renderPage();

      const calls = playerDivCalls();
      expect(calls).toHaveLength(allBrktIds.length);
      calls.forEach((props, i) => {
        expect(props.playerId).toBe(playerId8);
        expect(props.tmntFullData).toBe(mockTmntFullData);
        expect(props.brktList).toBe(brktListRecords[getAt(allBrktIds, i)]);
      });
    });

    it("gives each bracket a different list", () => {
      renderPage();

      expect(new Set(shownLists()).size).toBe(allBrktIds.length);
    });

    it("renders the brackets in sort order, not in the order they are stored", () => {
      setHook({ data: withReversedStorage() });
      renderPage();

      expect(shownLists()).toEqual(listsOf(allBrktIds));
    });

    it("follows a changed sort order", () => {
      setHook({ data: withReversedSortOrder() });
      renderPage();

      expect(shownLists()).toEqual(listsOf([...allBrktIds].reverse()));
    });

    it("does not reorder the tournament's own brackets", () => {
      const reversed = [...mockTmntFullData.brkts].reverse();
      const ids = reversed.map((b) => b.id);
      setHook({ data: { ...mockTmntFullData, brkts: reversed } });

      renderPage();

      expect(reversed.map((b) => b.id)).toEqual(ids);
    });

    it.each([
      ["one bracket", [brktId1]],
      ["the scratch brackets", scratchBrktIds],
      ["the handicap brackets", hdcpBrktIds],
      ["brackets that are not next to each other", [brktId1, brktId4]],
    ])("renders only the brackets the player has an entry in: %s", (_label, ids) => {
      setHook({ data: withViewerIn(ids) });
      renderPage();

      expect(shownLists()).toEqual(listsOf(ids));
    });

    it("renders no brackets, but shows the title and a message, when the tournament has none", () => {
      setHook({ data: { ...mockTmntFullData, brkts: [] } });
      renderPage();

      expect(screen.queryByTestId("player-div-brkts")).not.toBeInTheDocument();
      expect(screen.queryByTestId("BrktProgressOuterWrapper")).not.toBeInTheDocument();
      expect(
        screen.getByRole("heading", { level: 4, name: /Bracket Progress for/ })
      ).toBeInTheDocument();
      expect(
        screen.getByText("No brackets are available for this tournament.")
      ).toBeInTheDocument();
    });

    it.each([
      ["player 9", playerId9, "Dave Johnson"],
      ["player 10", playerId10, "Dana Williams"],
    ])("shows a message, not an empty box, for %s, who is in no brackets", (_label, pId, name) => {
      setParams(pId);
      renderPage();

      expect(screen.queryByTestId("player-div-brkts")).not.toBeInTheDocument();
      expect(screen.queryByTestId("BrktProgressOuterWrapper")).not.toBeInTheDocument();
      expect(
        screen.getByText(`${name} is not entered in any brackets.`)
      ).toBeInTheDocument();
      expect(
        screen.queryByText("No brackets are available for this tournament.")
      ).not.toBeInTheDocument();
    });

    it("keeps the title and the header when the player is in no brackets", () => {
      setParams(playerId9);
      renderPage();

      expect(screen.getByTestId("tmnt-header")).toHaveTextContent("Brackets");
      expect(
        screen.getByRole("heading", { level: 4, name: /Bracket Progress for/ })
      ).toHaveTextContent(`Bracket Progress for ${noBrktsPlayerName}`);
    });

    it("does not show a no brackets message when the player has brackets", () => {
      renderPage();

      expect(screen.queryByText(/is not entered in any brackets/)).not.toBeInTheDocument();
      expect(screen.queryByText(/No brackets are available/)).not.toBeInTheDocument();
    });
  });

  describe("the summary of all the player's brackets", () => {
    it("renders the summary once", () => {
      renderPage();

      expect(screen.getAllByTestId("all-brkts-summary")).toHaveLength(1);
    });

    it("renders it below the brackets, inside the outer wrapper but not the inner one", () => {
      renderPage();

      const outer = screen.getByTestId("BrktProgressOuterWrapper");
      const inner = screen.getByTestId("BrktProgressInnerWrapper");
      expect(within(outer).getByTestId("all-brkts-summary")).toBeInTheDocument();
      expect(within(inner).queryByTestId("all-brkts-summary")).not.toBeInTheDocument();
    });

    it("passes the tournament, the bracket lists, the player and the player's name", () => {
      renderPage();

      const props = lastSummaryProps();
      expect(props.tmntFullData).toBe(mockTmntFullData);
      expect(props.brktListRecords).toBe(brktListRecords);
      expect(props.playerId).toBe(playerId8);
      expect(props.playerName).toBe(viewerName);
    });

    it("passes the ids of the brackets the player is in, in sort order", () => {
      renderPage();

      expect(lastSummaryProps().brktIds).toEqual(allBrktIds);
    });

    it("passes the ids in sort order, not in the order the brackets are stored", () => {
      setHook({ data: withReversedStorage() });
      renderPage();

      expect(lastSummaryProps().brktIds).toEqual(allBrktIds);
    });

    it("follows a changed sort order", () => {
      setHook({ data: withReversedSortOrder() });
      renderPage();

      expect(lastSummaryProps().brktIds).toEqual([...allBrktIds].reverse());
    });

    it.each([
      ["one bracket", [brktId1]],
      ["the scratch brackets", scratchBrktIds],
      ["the handicap brackets", hdcpBrktIds],
    ])("passes only the brackets the player has an entry in: %s", (_label, ids) => {
      setHook({ data: withViewerIn(ids) });
      renderPage();

      expect(lastSummaryProps().brktIds).toEqual(ids);
    });

    it("passes the details of a different player", () => {
      setParams(playerId1);
      renderPage();

      const props = lastSummaryProps();
      expect(props.playerId).toBe(playerId1);
      expect(props.playerName).toBe(refundPlayerName);
      expect(screen.getByTestId("all-brkts-summary")).toHaveTextContent(
        refundPlayerName.trim()
      );
    });

    it("does not render it for a tournament with no brackets", () => {
      setHook({ data: { ...mockTmntFullData, brkts: [] } });
      renderPage();

      expect(mockedSummary).not.toHaveBeenCalled();
      expect(screen.queryByTestId("all-brkts-summary")).not.toBeInTheDocument();
    });

    it("does not render it when the player is in no brackets", () => {
      setParams(playerId9);
      renderPage();

      expect(mockedSummary).not.toHaveBeenCalled();
      expect(screen.queryByTestId("all-brkts-summary")).not.toBeInTheDocument();
    });

    it("does not render it while the results are loading", () => {
      setResultsState({ loadedTmntId: "", loadStatus: "loading" });
      renderPage();

      expect(mockedSummary).not.toHaveBeenCalled();
    });
  });

  describe("re-rendering", () => {
    it("shows the page once the results have loaded", () => {
      setResultsState({ loadedTmntId: "", loadStatus: "loading" });
      const { rerender } = renderPage();
      expect(screen.getByTestId("wait-modal")).toBeInTheDocument();
      expect(screen.queryByTestId("all-brkts-summary")).not.toBeInTheDocument();

      setResultsState();
      rerender(<PlayerBrktProgressPage />);

      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
      expect(screen.getAllByTestId("player-div-brkts")).toHaveLength(
        allBrktIds.length
      );
      expect(screen.getByTestId("all-brkts-summary")).toBeInTheDocument();
    });

    it("shows the page once the tournament has loaded", () => {
      setHook({ data: blankTmntData(), hasData: false });
      const { rerender } = renderPage();
      expect(screen.getByTestId("wait-modal")).toBeInTheDocument();

      setHook();
      rerender(<PlayerBrktProgressPage />);

      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
      expect(screen.getAllByTestId("player-div-brkts")).toHaveLength(
        allBrktIds.length
      );
    });

    it("passes the new bracket lists to the summary when they change", () => {
      const { rerender } = renderPage();
      const first = lastSummaryProps().brktListRecords;

      const next = makeRecords();
      setRecords(next);
      rerender(<PlayerBrktProgressPage />);

      expect(first).not.toBe(next);
      expect(lastSummaryProps().brktListRecords).toBe(next);
    });
  });
});
