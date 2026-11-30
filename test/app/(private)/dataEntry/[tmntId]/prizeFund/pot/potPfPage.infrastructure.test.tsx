// test/app/(private)/dataEntry/[tmntId]/prizeFund/pot/potPfPage.infrastructure.test.tsx
// infrastructure tests for src/app/(private)/dataEntry/[tmntId]/prizeFund/pot/[potId]/page.tsx

/*
 * Import the setup module first: it registers the jest.mock() calls.
 * Do not import page.tsx here; setup() renders it.
 */
import {
  getCashersInput,
  getGridMountCount,
  getLatestGridProps,
  makePotPfsForDifferentPot,
  makePotPfsForPot,
  mockDispatch,
  mockFetchPotPfs,
  mockFetchTmntFullData,
  mockGetPotName,
  mockNotFound,
  mockPopulatePfRows,
  mockPush,
  mockUseUnsavedChangesGuard,
  setup,
  standardBeforeEach,
} from "./potPfPage.testSetup";
import { screen } from "@testing-library/react";
import type { prizeFundEntryRow } from "@/lib/types/types";
import {
  mockPotPfs,
  mockTmntFullData,
  potId1,
  potId2,
  tmntId,
} from "../../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

/*
 * dataEntry/[tmntId]/layout.tsx fetches the tournament, shows its loading
 * state and errors, and renders the page only after the route tournament
 * has loaded. So the page:
 *   - fetches only the pot prize funds, never the tournament
 *   - shows Loading... only while the prize funds load
 *   - shows only the prize funds error
 * The page still checks that Redux holds the route tournament; the tests
 * with a different tournament, or none, cover that check.
 */

const otherTmntId = "tmt_00000000000000000000000000000099";
const otherPotId = "pot_00000000000000000000000000000099";

const POT_PFS_ERROR = "pot prize funds failed";
const TMNT_ERROR = "tournament failed";

const queryHeading = () =>
  screen.queryByRole("heading", { name: "Prize Fund" });

const queryGrid = () =>
  screen.queryByTestId("mock-pot-prize-fund-grid");

/** The mocked WaitModal renders role="status" only while shown. */
const queryLoading = () => screen.queryByRole("status");

const queryNotFound = () => screen.queryByText(/Pot not found/);

const otherTmntData = () => ({
  ...mockTmntFullData,
  tmnt: { ...mockTmntFullData.tmnt, id: otherTmntId },
});

/**
 * The single empty row the real populatePfRows() returns for a pot with
 * no saved prize funds (page.tsx starts it at 1 casher).
 */
const emptyFirstRow = (potId: string): prizeFundEntryRow => ({
  id: "ppf_ffffffffffffffffffffffffffffffff",
  parent_id: potId,
  position: 1,
  amount: 0,
  percentage: 0,
});

describe("Pot Prize Fund web page infrastructure", () => {
  beforeEach(standardBeforeEach);

  /*************
   * Rendering *
   *************/

  describe("rendering", () => {
    it("renders the page", () => {
      setup();

      expect(queryHeading()).toBeInTheDocument();
      expect(queryGrid()).toBeInTheDocument();
      expect(queryLoading()).not.toBeInTheDocument();
      expect(queryNotFound()).not.toBeInTheDocument();
    });

    it("starts with the unsaved changes guard disarmed", () => {
      setup();

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);
    });

    it("starts with 1 casher when Redux has prize fund rows only for other pots", () => {
      const { expected } = setup({
        potId: potId1,
        potPfs: makePotPfsForDifferentPot(potId1),
        populatedRows: [emptyFirstRow(potId1)],
      });

      expect(queryHeading()).toBeInTheDocument();
      expect(queryGrid()).toBeInTheDocument();

      // no saved rows for this pot, but the page asks for 1 casher
      expect(expected.numCashers).toBe(1);
      expect(mockPopulatePfRows).toHaveBeenCalledWith(
        [],
        potId1,
        expected.gridTotalPrizeFund,
        1,
      );
      expect(getLatestGridProps()?.rows).toEqual([emptyFirstRow(potId1)]);
      expect(getCashersInput()).toHaveValue(1);
    });

    it("starts with 1 casher when there are no pot prize fund rows", () => {
      const { potId } = setup({
        potPfs: [],
        populatedRows: [emptyFirstRow(potId1)],
      });

      expect(queryHeading()).toBeInTheDocument();
      expect(queryGrid()).toBeInTheDocument();
      expect(mockPopulatePfRows).toHaveBeenCalledWith(
        [],
        potId,
        expect.any(Number),
        1,
      );
      expect(getCashersInput()).toHaveValue(1);
    });

    it("does not render the page when the loaded pot prize funds belong to a different tournament", () => {
      setup({ potPfsRequestedTmntId: otherTmntId });

      expect(queryHeading()).not.toBeInTheDocument();
      expect(queryGrid()).not.toBeInTheDocument();
      expect(mockPopulatePfRows).not.toHaveBeenCalled();
    });

    // The layout prevents this in the app; the page's own check is tested here.
    it("does not render the page when a different tournament is loaded", () => {
      setup({ tmntData: otherTmntData() });

      expect(queryHeading()).not.toBeInTheDocument();
      expect(queryGrid()).not.toBeInTheDocument();
      expect(queryNotFound()).not.toBeInTheDocument();
      expect(mockPopulatePfRows).not.toHaveBeenCalled();
    });

    // The layout prevents this in the app; the page's own check is tested here.
    it("does not render the page when no tournament is loaded", () => {
      setup({ tmntData: null, tmntLoadStatus: "idle" });

      expect(queryHeading()).not.toBeInTheDocument();
      expect(queryGrid()).not.toBeInTheDocument();
      expect(queryNotFound()).not.toBeInTheDocument();
      expect(mockPopulatePfRows).not.toHaveBeenCalled();
    });

    it.each(["idle", "loading", "failed"])(
      "does not render the page while pot prize funds are %s",
      (potPfsLoadStatus) => {
        setup({ potPfsLoadStatus });

        expect(queryHeading()).not.toBeInTheDocument();
        expect(queryGrid()).not.toBeInTheDocument();
      },
    );

    /*
     * The page ignores the tournament's load status. Once the route
     * tournament is in Redux, the form stays mounted, with no Loading modal,
     * whether that tournament is idle, being fetched again by the layout,
     * or the fetch has failed.
     */
    it.each(["idle", "loading", "failed"])(
      "keeps the page rendered, with no Loading modal, when the loaded route tournament is %s",
      (tmntLoadStatus) => {
        setup({ tmntLoadStatus });

        expect(queryHeading()).toBeInTheDocument();
        expect(queryGrid()).toBeInTheDocument();
        expect(queryLoading()).not.toBeInTheDocument();
      },
    );

    it("shows nothing before the pot prize funds fetch starts", () => {
      setup({ potPfsLoadStatus: "idle", potPfsRequestedTmntId: "" });

      expect(queryHeading()).not.toBeInTheDocument();
      expect(queryGrid()).not.toBeInTheDocument();
      expect(queryLoading()).not.toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(mockPopulatePfRows).not.toHaveBeenCalled();
    });
  });

  /***********
   * Loading *
   ***********/

  describe("loading", () => {
    it("shows Loading... and hides the form while the pot prize funds load", () => {
      setup({ potPfsLoadStatus: "loading" });

      expect(queryLoading()).toHaveTextContent("Loading...");
      expect(queryHeading()).not.toBeInTheDocument();
      expect(mockPopulatePfRows).not.toHaveBeenCalled();
    });

    it("leaves the tournament loading state to the layout", () => {
      setup({ tmntData: null, tmntLoadStatus: "loading" });

      expect(queryLoading()).not.toBeInTheDocument();
      expect(queryHeading()).not.toBeInTheDocument();
    });

    it("leaves loading a different tournament to the layout", () => {
      setup({ tmntData: otherTmntData(), tmntLoadStatus: "loading" });

      expect(queryLoading()).not.toBeInTheDocument();
      expect(queryHeading()).not.toBeInTheDocument();
    });

    // the layout keeps the page mounted while it fetches the tournament again
    it("keeps the form, with no Loading modal, while the loaded route tournament refreshes", () => {
      setup({ tmntLoadStatus: "loading" });

      expect(queryLoading()).not.toBeInTheDocument();
      expect(queryHeading()).toBeInTheDocument();
      expect(queryGrid()).toBeInTheDocument();
    });

    it("keeps the grid mounted while the loaded route tournament refreshes", () => {
      setup({ tmntLoadStatus: "loading" });

      expect(getGridMountCount()).toBe(1);
    });
  });

  /**********
   * Errors *
   **********/

  describe("errors", () => {
    it("shows the pot prize funds error as an alert when the fetch fails", () => {
      setup({ potPfsLoadStatus: "failed", potPfsError: POT_PFS_ERROR });

      expect(screen.getByRole("alert")).toHaveTextContent(
        `Error: ${POT_PFS_ERROR}`,
      );
      expect(queryHeading()).not.toBeInTheDocument();
      expect(queryLoading()).not.toBeInTheDocument();
      expect(mockPopulatePfRows).not.toHaveBeenCalled();
    });

    it("leaves the tournament error to the layout", () => {
      setup({
        tmntData: null,
        tmntLoadStatus: "failed",
        tmntError: TMNT_ERROR,
      });

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(screen.queryByText(new RegExp(TMNT_ERROR))).not.toBeInTheDocument();
      expect(queryHeading()).not.toBeInTheDocument();
      expect(queryLoading()).not.toBeInTheDocument();
    });

    it("shows only the pot prize funds error when both fetches fail", () => {
      setup({
        potPfsLoadStatus: "failed",
        potPfsError: POT_PFS_ERROR,
        tmntData: null,
        tmntLoadStatus: "failed",
        tmntError: TMNT_ERROR,
      });

      const alerts = screen.getAllByRole("alert");
      expect(alerts).toHaveLength(1);
      expect(alerts[0]).toHaveTextContent(`Error: ${POT_PFS_ERROR}`);
      expect(screen.queryByText(new RegExp(TMNT_ERROR))).not.toBeInTheDocument();
      expect(queryHeading()).not.toBeInTheDocument();
      expect(queryLoading()).not.toBeInTheDocument();
    });

    it("keeps the form, with no error, when a refresh of the loaded tournament fails", () => {
      setup({ tmntLoadStatus: "failed", tmntError: TMNT_ERROR });

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(queryHeading()).toBeInTheDocument();
      expect(queryLoading()).not.toBeInTheDocument();
    });

    it("does not show a stale pot prize funds error while loading again", () => {
      setup({ potPfsLoadStatus: "loading", potPfsError: POT_PFS_ERROR });

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(queryLoading()).toBeInTheDocument();
    });

    it("does not show a stale error once the data has loaded", () => {
      setup({ potPfsError: POT_PFS_ERROR, tmntError: TMNT_ERROR });

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(queryHeading()).toBeInTheDocument();
    });
  });

  /**************************
   * Grid total by pot type *
   **************************/

  describe("grid total from the mock tournament's pots", () => {
    it("passes the per-game prize fund for pot 1", () => {
      const { expected } = setup();

      expect(expected.isGamePot).toBe(true);
      expect(getLatestGridProps()?.totalPrizeFund).toBe(expected.perGame);
    });

    it("passes the whole prize fund for pot 2, a non-game pot", () => {
      const { expected } = setup({
        potId: potId2,
        potPfs: makePotPfsForPot(potId2, mockPotPfs),
      });

      expect(expected.isGamePot).toBe(false);

      /*
       * With saved rows, expenses are fees minus the saved payout,
       * so the whole prize fund equals the saved rows' total.
       */
      expect(getLatestGridProps()?.totalPrizeFund).toBe(expected.prizeFund);
    });
  });

  /************
   * Fetching *
   ************/

  describe("fetching", () => {
    it("fetches the tournament pot prize funds when mounted", () => {
      setup();

      expect(mockFetchPotPfs).toHaveBeenCalledTimes(1);
      expect(mockFetchPotPfs).toHaveBeenCalledWith(tmntId);
      expect(mockDispatch).toHaveBeenCalledWith({
        type: "potPfs/fetchPotPfs",
        payload: tmntId,
      });
    });

    it("still fetches pot prize funds when stale pot prize fund data is in Redux", () => {
      setup({ potPfsRequestedTmntId: otherTmntId });

      expect(mockFetchPotPfs).toHaveBeenCalledTimes(1);
      expect(mockFetchPotPfs).toHaveBeenCalledWith(tmntId);
    });

    it("fetches pot prize funds for the tournament id in the route", () => {
      // Route points at another tournament than the loaded mock data.
      setup({ tmntId: otherTmntId });

      expect(mockFetchPotPfs).toHaveBeenCalledWith(otherTmntId);
    });

    it("shows the not-found page without a tournament id", () => {
      // React logs the error thrown during render; keep the output clean
      const consoleSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      expect(() => setup({ tmntId: "" })).toThrow("NEXT_NOT_FOUND");
      expect(mockNotFound).toHaveBeenCalled();

      expect(mockFetchPotPfs).not.toHaveBeenCalled();
      expect(mockFetchTmntFullData).not.toHaveBeenCalled();
      expect(mockDispatch).not.toHaveBeenCalled();

      consoleSpy.mockRestore();
    });   

    it("does not fetch again when the page re-renders", async () => {
      const { user } = setup();

      // typing re-renders the page several times
      await user.type(screen.getByLabelText("Expenses"), "1");

      expect(mockFetchPotPfs).toHaveBeenCalledTimes(1);
      expect(mockFetchTmntFullData).not.toHaveBeenCalled();
    });
  });

  /****************************************
   * Tournament data (fetched by layout)  *
   ****************************************/

  // the layout fetches the tournament; the page never does
  describe("fetchTmntFullData", () => {
    it("is not dispatched when the route tournament is loaded", () => {
      setup();

      expect(mockFetchTmntFullData).not.toHaveBeenCalled();
      expect(mockDispatch).toHaveBeenCalledTimes(1); // fetchPotPfs only
    });

    it("is not dispatched when no tournament is loaded", () => {
      setup({ tmntData: null, tmntLoadStatus: "idle" });

      expect(mockFetchTmntFullData).not.toHaveBeenCalled();
    });

    it("is not dispatched when a different tournament is loaded", () => {
      setup({ tmntData: otherTmntData() });

      expect(mockFetchTmntFullData).not.toHaveBeenCalled();
    });

    it("is not dispatched when the route points at another tournament", () => {
      setup({ tmntId: otherTmntId });

      expect(mockFetchTmntFullData).not.toHaveBeenCalled();
    });

    it("is not dispatched on a re-render while the tournament is missing", () => {
      const { rerender } = setup({ tmntData: null, tmntLoadStatus: "loading" });

      rerender();

      expect(mockFetchTmntFullData).not.toHaveBeenCalled();
    });
  });

  /*****************
   * Pot not found *
   *****************/

  describe("when the route pot is not in the tournament", () => {
    it("shows the heading, the not-found alert and the back button", () => {
      setup({ potId: otherPotId });

      expect(queryHeading()).toBeInTheDocument();
      expect(screen.getByRole("alert")).toHaveTextContent(
        `Pot not found in tournament ${mockTmntFullData.tmnt.tmnt_name}.`,
      );
      expect(
        screen.getByRole("button", { name: "Back to Run Tournament" }),
      ).toBeEnabled();
    });

    it("goes to the Run Tournament page when the back button is clicked", async () => {
      const { user, runTmntUrl } = setup({ potId: otherPotId });

      await user.click(
        screen.getByRole("button", { name: "Back to Run Tournament" }),
      );

      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("does not render the inputs or the grid, or initialize", () => {
      setup({ potId: otherPotId });

      expect(screen.queryByLabelText("Cashers")).not.toBeInTheDocument();
      expect(screen.queryByLabelText("Expenses")).not.toBeInTheDocument();
      expect(screen.queryByText("Pot:")).not.toBeInTheDocument();
      expect(queryGrid()).not.toBeInTheDocument();
      expect(mockPopulatePfRows).not.toHaveBeenCalled();
    });

    it("does not look up a pot name", () => {
      setup({ potId: otherPotId });

      expect(mockGetPotName).not.toHaveBeenCalled();
    });

    it("does not fetch the pot prize funds", () => {
      setup({ potId: otherPotId });

      expect(mockFetchPotPfs).not.toHaveBeenCalled();
      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("does not show Loading... even if the prize funds are loading", () => {
      setup({ potId: otherPotId, potPfsLoadStatus: "loading" });

      expect(queryLoading()).not.toBeInTheDocument();
      expect(queryNotFound()).toBeInTheDocument();
    });

    it("shows the not-found message instead of a prize funds error", () => {
      setup({
        potId: otherPotId,
        potPfsLoadStatus: "failed",
        potPfsError: POT_PFS_ERROR,
      });

      expect(screen.queryByText(/Error:/)).not.toBeInTheDocument();
      expect(queryNotFound()).toBeInTheDocument();
    });

    it("leaves the unsaved changes guard off", () => {
      setup({ potId: otherPotId });

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);
    });

    it("does not show the not-found message while Redux holds a different tournament", () => {
      // The pot check waits until the route tournament is in Redux.
      setup({ potId: otherPotId, tmntData: otherTmntData() });

      expect(queryNotFound()).not.toBeInTheDocument();
    });
  });
});
