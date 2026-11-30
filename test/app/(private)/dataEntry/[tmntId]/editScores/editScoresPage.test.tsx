// test/app/(private)/dataEntry/[tmntId]/editScores/editScoresPage.test.tsx
// tests for src/app/(private)/dataEntry/[tmntId]/scores/[squadId]/page.tsx

import React from "react";
import { act, render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import EditScoresPage from "@/app/(private)/dataEntry/[tmntId]/scores/[squadId]/page";

/*********
 * Mocks *
 *********/

/** records calls to notFound(); the mock below always throws, like the real one */
const mockNotFound = jest.fn();

jest.mock("next/navigation", () => ({
  __esModule: true,
  useParams: jest.fn(),
  useRouter: jest.fn(),
  // a plain function (not jest.fn) so clearing or resetting mocks
  // never removes the throw
  notFound: (...args: unknown[]) => {
    mockNotFound(...args);
    throw new Error("NEXT_NOT_FOUND");
  },
}));

jest.mock("react-redux", () => ({
  __esModule: true,
  useDispatch: jest.fn(),
  useSelector: jest.fn(),
}));

// the selectors read the fake state built in setState below
jest.mock("@/redux/features/gamesForSquad/gamesForSquadSlice", () => ({
  __esModule: true,
  fetchGamesForSquad: jest.fn(),
  getGamesForSquadLoadStatus: (state: any) => state.gamesForSquad.loadStatus,
  selectGamesForSquad: (state: any) => state.gamesForSquad.games,
}));

jest.mock("@/redux/features/tmntFullData/tmntFullDataSlice", () => ({
  __esModule: true,
  selectTmntFullData: (state: any) => state.tmntFullData.tmntFullData,
}));

jest.mock("@/app/(private)/dataEntry/scoresForm/scoreRows", () => ({
  __esModule: true,
  populateScoreRows: jest.fn(),
}));

jest.mock("@/hooks/useUnsavedChangesGuard", () => ({
  __esModule: true,
  useUnsavedChangesGuard: jest.fn(),
}));

jest.mock("@/components/modal/waitModal", () => ({
  __esModule: true,
  default: ({ show, message }: { show: boolean; message: string }) => (
    <div
      data-testid="WaitModalMock"
      data-show={String(show)}
      data-message={message}
    >
      WaitModal
    </div>
  ),
}));

jest.mock("@/app/(private)/dataEntry/scoresForm/scoresForm", () => ({
  __esModule: true,
  default: ({
    rows,
    setRows,
    enableEditing,
    dataWasChanged,
    onDataChanged,
    onDataReset,
    onNavigateAfterSave,
    onSaveComplete,
  }: any) => (
    <div data-testid="ScoresEntryFormMock">
      <div data-testid="rowsLen">{rows?.length ?? -1}</div>
      <div data-testid="enableEditing">{String(enableEditing)}</div>
      <div data-testid="dataWasChanged">{String(dataWasChanged)}</div>

      <button type="button" data-testid="dataChangedButton" onClick={onDataChanged}>
        Data Changed
      </button>

      <button type="button" data-testid="dataResetButton" onClick={onDataReset}>
        Data Reset
      </button>

      <button
        type="button"
        data-testid="navigateAfterSaveButton"
        onClick={onNavigateAfterSave}
      >
        Navigate After Save
      </button>

      {/* 3 saved rows, so the test can tell them from the 2 initial rows */}
      <button
        type="button"
        data-testid="saveCompleteButton"
        onClick={() =>
          onSaveComplete([
            { id: "saved_1", game_1: 200 },
            { id: "saved_2", game_1: 210 },
            { id: "saved_3", game_1: 220 },
          ])
        }
      >
        Save Complete
      </button>

      <button
        type="button"
        data-testid="setRowsButton"
        onClick={() => setRows([{ id: "manual_row" }])}
      >
        Set Rows
      </button>
    </div>
  ),
}));

// Imports after mocks
import { useParams, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { fetchGamesForSquad } from "@/redux/features/gamesForSquad/gamesForSquadSlice";
import { populateScoreRows } from "@/app/(private)/dataEntry/scoresForm/scoreRows";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";

const useParamsMock = useParams as jest.Mock;
const useRouterMock = useRouter as jest.Mock;
const useDispatchMock = useDispatch as unknown as jest.Mock;
const useSelectorMock = useSelector as unknown as jest.Mock;

const fetchGamesForSquadMock = fetchGamesForSquad as unknown as jest.Mock;
const populateScoreRowsMock = populateScoreRows as unknown as jest.Mock;
const useUnsavedChangesGuardMock =
  useUnsavedChangesGuard as unknown as jest.Mock;

/*************
 * Test data *
 *************/

// must be a valid tournament id: the page calls getRunTmntUrl(tmntId)
// during render, which calls notFound() for an invalid id
const tmntId = "tmt_d237a388a8fc4641a2e37233f1d6bebd";
const squadId = "sqd_1";
const runTmntUrl = `/dataEntry/${tmntId}/runTmnt`;

const tmntFullData = {
  tmnt: { id: tmntId, tmnt_name: "Test Tournament" },
  // squads[0]: currently only one squad per tournament
  squads: [{ id: squadId }],
};

const games = [
  { id: "gam_1", squad_id: squadId, player_id: "ply_1", game_num: 1, score: 200 },
];

const initialRows = [
  { id: "row_1", game_1: 200 },
  { id: "row_2", game_1: 210 },
];

let mockState: {
  tmntFullData: { tmntFullData: any };
  gamesForSquad: { games: any[]; loadStatus: string };
};

/***********
 * Helpers *
 ***********/

const dispatchMock = jest.fn();
const pushMock = jest.fn();

const setState = ({
  stateTmntFullData = tmntFullData,
  stateGames = games,
  gamesStatus = "succeeded",
}: {
  stateTmntFullData?: any;
  stateGames?: any[];
  gamesStatus?: string;
} = {}) => {
  mockState = {
    tmntFullData: { tmntFullData: stateTmntFullData },
    gamesForSquad: { games: stateGames, loadStatus: gamesStatus },
  };
};

// a promise the test resolves itself, to hold the fetch "in flight"
const makeDeferred = () => {
  let resolve!: () => void;
  const promise = new Promise<void>((res) => {
    resolve = res;
  });
  return { promise, resolve };
};

// render and wait for the form (the fetch resolves right away by default)
const renderLoaded = async () => {
  const utils = render(<EditScoresPage />);
  await screen.findByTestId("ScoresEntryFormMock");
  return utils;
};

/*********
 * Tests *
 *********/

describe("EditScoresPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    setState();
    useSelectorMock.mockImplementation((selector: any) => selector(mockState));

    // a thunk's dispatch returns a promise; this one resolves right away
    dispatchMock.mockImplementation(() => Promise.resolve());
    useDispatchMock.mockReturnValue(dispatchMock);

    useParamsMock.mockReturnValue({ tmntId, squadId });
    useRouterMock.mockReturnValue({ push: pushMock });

    fetchGamesForSquadMock.mockImplementation((id: string) => ({
      type: "gamesForSquad/fetchGamesForSquad",
      payload: id,
    }));

    populateScoreRowsMock.mockReturnValue(initialRows);
    useUnsavedChangesGuardMock.mockImplementation(() => undefined);
  });

  describe("invalid tournament id in the URL", () => {
    let consoleSpy: jest.SpyInstance;

    beforeEach(() => {
      // React logs the error thrown during render; keep the output clean
      consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    });

    afterEach(() => {
      consoleSpy.mockRestore();
    });

    it.each([
      ["is empty", ""],
      ["is not a tournament id", "bad"],
      ["has the wrong prefix", "usr_d237a388a8fc4641a2e37233f1d6bebd"],
      ["is missing", undefined],
    ])("shows the not-found page when the tournament id %s", (_label, id) => {
      useParamsMock.mockReturnValue({ tmntId: id, squadId });

      expect(() => render(<EditScoresPage />)).toThrow("NEXT_NOT_FOUND");

      // React retries a render that throws, so notFound() can be called
      // more than once; only that it was called matters
      expect(mockNotFound).toHaveBeenCalled();
    });

    it("does not fetch games or build rows", () => {
      useParamsMock.mockReturnValue({ tmntId: "bad", squadId });

      expect(() => render(<EditScoresPage />)).toThrow("NEXT_NOT_FOUND");

      expect(fetchGamesForSquadMock).not.toHaveBeenCalled();
      expect(dispatchMock).not.toHaveBeenCalled();
      expect(populateScoreRowsMock).not.toHaveBeenCalled();
      expect(pushMock).not.toHaveBeenCalled();
    });

    it("does not call notFound for a valid tournament id", async () => {
      await renderLoaded();

      expect(mockNotFound).not.toHaveBeenCalled();
    });
  });

  describe("fetching games", () => {
    it("dispatches fetchGamesForSquad with the squadId on mount", async () => {
      await renderLoaded();

      expect(fetchGamesForSquadMock).toHaveBeenCalledTimes(1);
      expect(fetchGamesForSquadMock).toHaveBeenCalledWith(squadId);
      expect(dispatchMock).toHaveBeenCalledTimes(1);
      expect(dispatchMock).toHaveBeenCalledWith({
        type: "gamesForSquad/fetchGamesForSquad",
        payload: squadId,
      });
    });

    it("renders nothing and does not fetch when the stored tournament is not the one in the URL", () => {
      setState({ stateTmntFullData: { ...tmntFullData, tmnt: { id: "tmt_other" } } });

      const { container } = render(<EditScoresPage />);

      expect(container).toBeEmptyDOMElement();
      expect(dispatchMock).not.toHaveBeenCalled();
      expect(populateScoreRowsMock).not.toHaveBeenCalled();
    });
  });

  describe("squad not found", () => {
    it.each([
      ["is not in the tournament", "sqd_other"],
      ["is missing", undefined],
    ])("shows a message and does not fetch when the squad %s", (_label, id) => {
      useParamsMock.mockReturnValue({ tmntId, squadId: id });

      render(<EditScoresPage />);

      expect(screen.getByRole("alert")).toHaveTextContent(
        "Squad not found in tournament Test Tournament.",
      );
      expect(dispatchMock).not.toHaveBeenCalled();
      expect(screen.queryByTestId("ScoresEntryFormMock")).not.toBeInTheDocument();
      expect(screen.queryByTestId("WaitModalMock")).not.toBeInTheDocument();
    });

    it("goes back to the Run Tournament page from the not found message", () => {
      useParamsMock.mockReturnValue({ tmntId, squadId: "sqd_other" });

      render(<EditScoresPage />);
      fireEvent.click(screen.getByRole("button", { name: "Back to Run Tournament" }));

      expect(pushMock).toHaveBeenCalledTimes(1);
      expect(pushMock).toHaveBeenCalledWith(runTmntUrl);
    });
  });

  describe("loading", () => {
    it("shows the WaitModal and no form while the fetch is in flight", () => {
      dispatchMock.mockImplementation(() => makeDeferred().promise);
      setState({ gamesStatus: "loading" });

      render(<EditScoresPage />);

      const waitModal = screen.getByTestId("WaitModalMock");
      expect(waitModal).toHaveAttribute("data-show", "true");
      expect(waitModal).toHaveAttribute("data-message", "Loading Scores...");
      expect(screen.queryByRole("heading", { name: "Scores" })).not.toBeInTheDocument();
      expect(screen.queryByTestId("ScoresEntryFormMock")).not.toBeInTheDocument();
    });

    it("does not build rows from games left over from an earlier visit", async () => {
      // the store still says "succeeded", with another squad's games
      const oldGames = [
        { id: "gam_old", squad_id: "sqd_old", player_id: "ply_9", game_num: 1, score: 150 },
      ];
      setState({ stateGames: oldGames, gamesStatus: "succeeded" });
      const fetch = makeDeferred();
      dispatchMock.mockImplementation(() => fetch.promise);

      render(<EditScoresPage />);

      expect(populateScoreRowsMock).not.toHaveBeenCalled();
      expect(screen.getByTestId("WaitModalMock")).toHaveAttribute("data-show", "true");

      // the fetch finishes and the store now has this squad's games
      mockState.gamesForSquad.games = games;
      await act(async () => {
        fetch.resolve();
      });

      await screen.findByTestId("ScoresEntryFormMock");
      expect(populateScoreRowsMock).toHaveBeenCalledTimes(1);
      expect(populateScoreRowsMock).toHaveBeenCalledWith(tmntFullData, games);
    });

    it("shows an error and no form when the fetch fails", async () => {
      setState({ gamesStatus: "failed" });

      render(<EditScoresPage />);

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Error loading scores. Please try again.",
      );
      expect(screen.getByTestId("WaitModalMock")).toHaveAttribute("data-show", "false");
      expect(screen.queryByTestId("ScoresEntryFormMock")).not.toBeInTheDocument();
      expect(populateScoreRowsMock).not.toHaveBeenCalled();
    });
  });

  describe("after the games load", () => {
    it("renders the heading and the form with the built rows", async () => {
      await renderLoaded();

      expect(screen.getByRole("heading", { name: "Scores" })).toBeInTheDocument();
      expect(screen.getByTestId("WaitModalMock")).toHaveAttribute("data-show", "false");
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();

      expect(populateScoreRowsMock).toHaveBeenCalledTimes(1);
      expect(populateScoreRowsMock).toHaveBeenCalledWith(tmntFullData, games);
      expect(screen.getByTestId("rowsLen")).toHaveTextContent("2");
      expect(screen.getByTestId("enableEditing")).toHaveTextContent("true");
      expect(screen.getByTestId("dataWasChanged")).toHaveTextContent("false");
    });

    it("builds the rows only once, so later store updates do not overwrite edits", async () => {
      const { rerender } = await renderLoaded();

      mockState.gamesForSquad.games = [
        ...games,
        { id: "gam_2", squad_id: squadId, player_id: "ply_1", game_num: 2, score: 210 },
      ];
      rerender(<EditScoresPage />);

      expect(populateScoreRowsMock).toHaveBeenCalledTimes(1);
      expect(screen.getByTestId("rowsLen")).toHaveTextContent("2");
    });

    it("lets the form replace the rows with setRows", async () => {
      await renderLoaded();

      fireEvent.click(screen.getByTestId("setRowsButton"));

      expect(screen.getByTestId("rowsLen")).toHaveTextContent("1");
    });
  });

  describe("unsaved changes guard", () => {
    it("is off at first", async () => {
      await renderLoaded();

      expect(useUnsavedChangesGuardMock).toHaveBeenLastCalledWith(false);
    });

    it("turns on when data changes", async () => {
      await renderLoaded();

      fireEvent.click(screen.getByTestId("dataChangedButton"));

      expect(screen.getByTestId("dataWasChanged")).toHaveTextContent("true");
      expect(useUnsavedChangesGuardMock).toHaveBeenLastCalledWith(true);
    });

    it("turns off when data is reset", async () => {
      await renderLoaded();

      fireEvent.click(screen.getByTestId("dataChangedButton"));
      fireEvent.click(screen.getByTestId("dataResetButton"));

      expect(screen.getByTestId("dataWasChanged")).toHaveTextContent("false");
      expect(useUnsavedChangesGuardMock).toHaveBeenLastCalledWith(false);
    });

    it("turns off when navigating after a save", async () => {
      await renderLoaded();

      fireEvent.click(screen.getByTestId("dataChangedButton"));
      fireEvent.click(screen.getByTestId("navigateAfterSaveButton"));

      expect(useUnsavedChangesGuardMock).toHaveBeenLastCalledWith(false);
    });
  });

  describe("save", () => {
    it("onSaveComplete replaces the rows and clears dataWasChanged", async () => {
      await renderLoaded();

      fireEvent.click(screen.getByTestId("dataChangedButton"));
      fireEvent.click(screen.getByTestId("saveCompleteButton"));

      expect(screen.getByTestId("rowsLen")).toHaveTextContent("3");
      expect(screen.getByTestId("dataWasChanged")).toHaveTextContent("false");
      expect(useUnsavedChangesGuardMock).toHaveBeenLastCalledWith(false);
    });

    it("goes back to the Run Tournament page after Save and Close", async () => {
      await renderLoaded();

      fireEvent.click(screen.getByTestId("navigateAfterSaveButton"));

      await waitFor(() => {
        expect(pushMock).toHaveBeenCalledWith(runTmntUrl);
      });
      expect(pushMock).toHaveBeenCalledTimes(1);
    });

    it("waits for the changes to be cleared before going back", async () => {
      await renderLoaded();

      fireEvent.click(screen.getByTestId("dataChangedButton"));
      fireEvent.click(screen.getByTestId("navigateAfterSaveButton"));

      expect(pushMock).not.toHaveBeenCalled();

      fireEvent.click(screen.getByTestId("saveCompleteButton"));

      await waitFor(() => {
        expect(pushMock).toHaveBeenCalledWith(runTmntUrl);
      });
    });
  });
});
