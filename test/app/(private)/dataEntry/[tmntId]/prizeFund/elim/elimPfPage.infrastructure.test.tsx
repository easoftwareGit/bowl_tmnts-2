// test/app/(private)/dataEntry/[tmntId]/prizeFund/elim/elimPfPage.infrastructure.test.tsx
// infrastructure tests for src/app/(private)/dataEntry/[tmntId]/prizeFund/elim/[elimId]/page.tsx

import { screen } from "@testing-library/react";
// Do not import page.tsx here. The jest.mock() calls live in
// elimPfPage.testSetup, so the page must be loaded through the setup;
// importing it directly can load the real ElimPrizeFundGrid (and Syncfusion).
import {
  mockDispatch,
  mockFetchElimPfs,
  mockFetchTmntFullData,
  mockPopulatePfRows,
  mockPush,
  mockUseUnsavedChangesGuard,
  getGridMountCount,
  setup,
  standardBeforeEach,
  triggerGridDataChanged,
  mockNotFound,
} from "./elimPfPage.testSetup";
import { mockTmntFullData } from "../../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

/*
 * dataEntry/[tmntId]/layout.tsx fetches the tournament, shows its loading
 * state and errors, and renders the page only after the route tournament
 * has loaded. So the page:
 *   - fetches only the eliminator prize funds, never the tournament
 *   - shows Loading... only while the prize funds load
 *   - shows only the prize funds error
 * The page still checks that Redux holds the route tournament; the tests
 * with a different tournament, or none, cover that check.
 */

const OTHER_TMNT_ID = "tmt_00000000000000000000000000000099";
const OTHER_ELIM_ID = "elm_00000000000000000000000000000099";

const ELIM_PFS_ERROR = "elim prize funds failed";
const TMNT_ERROR = "tournament failed";

const queryHeading = () =>
  screen.queryByRole("heading", { name: "Prize Fund" });

const queryGrid = () => screen.queryByTestId("mock-elim-prize-fund-grid");

/** The mocked WaitModal renders role="status" only while shown. */
const queryLoading = () => screen.queryByRole("status");

const queryNotFound = () => screen.queryByText(/Eliminator not found/);

const otherTmntData = () => ({
  ...mockTmntFullData,
  tmnt: { ...mockTmntFullData.tmnt, id: OTHER_TMNT_ID },
});

describe("Eliminator Prize Fund web page infrastructure", () => {
  beforeEach(standardBeforeEach);

  /*********************************
   * Rendering                     *
   *********************************/

  describe("rendering", () => {
    it("renders the heading and grid when both data sets match the route tournament", () => {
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

    it("does not render or initialize when the elim prize funds belong to a different tournament", () => {
      setup({ elimPfsRequestedTmntId: OTHER_TMNT_ID });

      expect(queryHeading()).not.toBeInTheDocument();
      expect(queryGrid()).not.toBeInTheDocument();
      expect(mockPopulatePfRows).not.toHaveBeenCalled();
    });

    // The layout prevents this in the app; the page's own check is tested here.
    it("does not render or initialize when the loaded tournament is a different tournament", () => {
      setup({ tmntData: otherTmntData() });

      expect(queryHeading()).not.toBeInTheDocument();
      expect(queryGrid()).not.toBeInTheDocument();
      expect(queryNotFound()).not.toBeInTheDocument();
      expect(mockPopulatePfRows).not.toHaveBeenCalled();
    });

    // The layout prevents this in the app; the page's own check is tested here.
    it("does not render or initialize when tournament data is not loaded", () => {
      setup({ tmntData: null, tmntLoadStatus: "idle" });

      expect(queryHeading()).not.toBeInTheDocument();
      expect(queryGrid()).not.toBeInTheDocument();
      expect(queryNotFound()).not.toBeInTheDocument();
      expect(mockPopulatePfRows).not.toHaveBeenCalled();
    });

    /*
     * First render before fetchElimPfs has started: status is idle and no
     * tournament has been requested yet. Nothing is shown, not even the
     * Loading modal, until the fetch moves the status to "loading".
     */
    it("shows nothing before the elim prize funds fetch starts", () => {
      setup({ elimPfsLoadStatus: "idle", elimPfsRequestedTmntId: "" });

      expect(queryHeading()).not.toBeInTheDocument();
      expect(queryGrid()).not.toBeInTheDocument();
      expect(queryLoading()).not.toBeInTheDocument();
      expect(screen.queryByText(/Error:/)).not.toBeInTheDocument();
      expect(mockPopulatePfRows).not.toHaveBeenCalled();
    });
  });

  /*********************************
   * Loading                       *
   *********************************/

  describe("loading", () => {
    it("shows Loading... and hides the form while the elim prize funds load", () => {
      setup({ elimPfsLoadStatus: "loading" });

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

    /*
     * The layout keeps the page mounted if the route tournament is fetched
     * again. The page ignores the tournament's load status, so the form
     * stays (keeping unsaved grid edits) with no Loading modal over it.
     */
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

  /*********************************
   * Errors                        *
   *********************************/

  describe("errors", () => {
    it("shows the elim prize funds error when the fetch fails", () => {
      setup({ elimPfsLoadStatus: "failed", elimPfsError: ELIM_PFS_ERROR });

      expect(
        screen.getByText(`Error: ${ELIM_PFS_ERROR}`),
      ).toBeInTheDocument();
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

      expect(screen.queryByText(new RegExp(TMNT_ERROR))).not.toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(queryHeading()).not.toBeInTheDocument();
      expect(queryLoading()).not.toBeInTheDocument();
    });

    it("keeps the form, with no error, when a refresh of the loaded tournament fails", () => {
      setup({ tmntLoadStatus: "failed", tmntError: TMNT_ERROR });

      expect(screen.queryByText(new RegExp(TMNT_ERROR))).not.toBeInTheDocument();
      expect(queryHeading()).toBeInTheDocument();
      expect(queryLoading()).not.toBeInTheDocument();
    });

    it("shows only the elim prize funds error when both fetches fail", () => {
      setup({
        elimPfsLoadStatus: "failed",
        elimPfsError: ELIM_PFS_ERROR,
        tmntData: null,
        tmntLoadStatus: "failed",
        tmntError: TMNT_ERROR,
      });

      expect(
        screen.getByText(`Error: ${ELIM_PFS_ERROR}`),
      ).toBeInTheDocument();
      expect(screen.queryByText(new RegExp(TMNT_ERROR))).not.toBeInTheDocument();
      expect(queryHeading()).not.toBeInTheDocument();
      expect(queryLoading()).not.toBeInTheDocument();
    });

    it("does not show a stale elim prize funds error while loading again", () => {
      setup({ elimPfsLoadStatus: "loading", elimPfsError: ELIM_PFS_ERROR });

      expect(screen.queryByText(/Error:/)).not.toBeInTheDocument();
      expect(queryLoading()).toBeInTheDocument();
    });

    it("does not show a stale error once the data has loaded", () => {
      setup({ elimPfsError: ELIM_PFS_ERROR, tmntError: TMNT_ERROR });

      expect(screen.queryByText(/Error:/)).not.toBeInTheDocument();
      expect(queryHeading()).toBeInTheDocument();
    });
  });

  /*********************************
   * fetchElimPfs                  *
   *********************************/

  describe("fetchElimPfs", () => {
    it("dispatches once with the route tournament id", () => {
      const { tmntId } = setup();

      expect(mockFetchElimPfs).toHaveBeenCalledTimes(1);
      expect(mockFetchElimPfs).toHaveBeenCalledWith(tmntId);
      expect(mockDispatch).toHaveBeenCalledWith({
        type: "elimPfs/fetchElimPfs",
        payload: tmntId,
      });
    });

    it("dispatches even when stale prize funds from another tournament are loaded", () => {
      const { tmntId } = setup({ elimPfsRequestedTmntId: OTHER_TMNT_ID });

      expect(mockFetchElimPfs).toHaveBeenCalledTimes(1);
      expect(mockFetchElimPfs).toHaveBeenCalledWith(tmntId);
    });

    it("does not dispatch again when the page re-renders", () => {
      setup();

      // Any state change re-renders the page.
      triggerGridDataChanged();

      expect(mockFetchElimPfs).toHaveBeenCalledTimes(1);
    });

    it("dispatches with the tournament id from the route", () => {
      // Route points at another tournament than the loaded mock data.
      setup({ tmntId: OTHER_TMNT_ID });

      expect(mockFetchElimPfs).toHaveBeenCalledWith(OTHER_TMNT_ID);
    });
  });

  /*********************************
   * fetchTmntFullData             *
   *********************************/

  // the layout fetches the tournament; the page never does
  describe("fetchTmntFullData", () => {
    it("is not dispatched when the route tournament is loaded", () => {
      setup();

      expect(mockFetchTmntFullData).not.toHaveBeenCalled();
      expect(mockDispatch).toHaveBeenCalledTimes(1); // fetchElimPfs only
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
      setup({ tmntId: OTHER_TMNT_ID });

      expect(mockFetchTmntFullData).not.toHaveBeenCalled();
    });

    it("is not dispatched on a re-render while the tournament is missing", () => {
      const { rerender } = setup({ tmntData: null, tmntLoadStatus: "loading" });

      rerender();

      expect(mockFetchTmntFullData).not.toHaveBeenCalled();
    });
  });

  /*********************************
   * Missing route tournament id   *
   *********************************/

  describe("without a route tournament id", () => {
    // it("dispatches nothing", () => {
    //   setup({ tmntId: "" });

    //   expect(mockFetchElimPfs).not.toHaveBeenCalled();
    //   expect(mockFetchTmntFullData).not.toHaveBeenCalled();
    //   expect(mockDispatch).not.toHaveBeenCalled();
    // });

    it("shows the not-found page without a tournament id", () => {
      // React logs the error thrown during render; keep the output clean
      const consoleSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      expect(() => setup({ tmntId: "" })).toThrow("NEXT_NOT_FOUND");
      expect(mockNotFound).toHaveBeenCalled();

      expect(mockFetchElimPfs).not.toHaveBeenCalled();
      expect(mockFetchTmntFullData).not.toHaveBeenCalled();
      expect(mockDispatch).not.toHaveBeenCalled();

      consoleSpy.mockRestore();
    });     
  });

  /*********************************
   * Eliminator not found          *
   *********************************/

  describe("when the route eliminator is not in the tournament", () => {
    it("shows the heading, the not-found alert and the back button", () => {
      setup({ elimId: OTHER_ELIM_ID });

      expect(queryHeading()).toBeInTheDocument();
      expect(screen.getByRole("alert")).toHaveTextContent(
        `Eliminator not found in tournament ${mockTmntFullData.tmnt.tmnt_name}.`,
      );
      expect(
        screen.getByRole("button", { name: "Back to Run Tournament" }),
      ).toBeEnabled();
    });

    it("goes to the Run Tournament page when the back button is clicked", async () => {
      const { user, runTmntUrl } = setup({ elimId: OTHER_ELIM_ID });

      await user.click(
        screen.getByRole("button", { name: "Back to Run Tournament" }),
      );

      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("does not render the inputs or the grid, or initialize", () => {
      setup({ elimId: OTHER_ELIM_ID });

      expect(screen.queryByLabelText("Cashers")).not.toBeInTheDocument();
      expect(screen.queryByLabelText("Expenses")).not.toBeInTheDocument();
      expect(screen.queryByText("Eliminator:")).not.toBeInTheDocument();
      expect(queryGrid()).not.toBeInTheDocument();
      expect(mockPopulatePfRows).not.toHaveBeenCalled();
    });

    it("does not fetch the eliminator prize funds", () => {
      setup({ elimId: OTHER_ELIM_ID });

      expect(mockFetchElimPfs).not.toHaveBeenCalled();
      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("does not show Loading... even if the prize funds are loading", () => {
      setup({ elimId: OTHER_ELIM_ID, elimPfsLoadStatus: "loading" });

      expect(queryLoading()).not.toBeInTheDocument();
      expect(queryNotFound()).toBeInTheDocument();
    });

    it("shows the not-found message instead of a prize funds error", () => {
      setup({
        elimId: OTHER_ELIM_ID,
        elimPfsLoadStatus: "failed",
        elimPfsError: ELIM_PFS_ERROR,
      });

      expect(screen.queryByText(/Error:/)).not.toBeInTheDocument();
      expect(queryNotFound()).toBeInTheDocument();
    });

    it("leaves the unsaved changes guard off", () => {
      setup({ elimId: OTHER_ELIM_ID });

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);
    });

    it("does not show the not-found message while Redux holds a different tournament", () => {
      // The eliminator check waits until the route tournament is in Redux.
      setup({ elimId: OTHER_ELIM_ID, tmntData: otherTmntData() });

      expect(queryNotFound()).not.toBeInTheDocument();
    });
  });
});
