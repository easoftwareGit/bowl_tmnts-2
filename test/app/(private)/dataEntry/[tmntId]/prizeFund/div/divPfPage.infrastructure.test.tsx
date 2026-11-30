// test/app/(private)/dataEntry/[tmntId]/prizeFund/div/divPfPage.infrastructure.test.tsx
// infrastructure tests for src/app/(private)/dataEntry/[tmntId]/prizeFund/div/[divId]/page.tsx

import { screen } from "@testing-library/react";
import {
  enterCashers,
  getLatestGridProps,
  mockDispatch,
  mockFetchDivPfs,
  mockFetchTmntFullData,
  mockNotFound,
  mockUseUnsavedChangesGuard,
  setup,
  standardBeforeEach,
  triggerGridDataChanged,
} from "./divPfPage.testSetup";
import { mockTmntFullData } from "../../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

/*
 * Page wiring: data fetching, the unsaved-changes guard hook, the page
 * shell, and the callbacks handed to DivPrizeFundGrid.
 *
 * The tournament (tmntFullData) is loaded by dataEntry/[tmntId]/layout.tsx,
 * which renders the page only after the route's tournament has loaded.
 * The page itself fetches only the division prize funds, so these tests
 * check that it never dispatches fetchTmntFullData.
 *
 * Grid prop values (rows, divId, totalPrizeFund, ...) and callback behavior
 * are in gridCallbacks.test. Loading / error states and initial values are
 * in initialization.test and render.test.
 */

const otherTmntId = "tmt_00000000000000000000000000000099";

/** tmntData for a different tournament than the one in the route. */
const otherTmntData = () => ({
  ...mockTmntFullData,
  tmnt: { ...mockTmntFullData.tmnt, id: otherTmntId },
});

describe("Division Prize Fund web page infrastructure", () => {
  beforeEach(standardBeforeEach);

  /**************
   * Page shell *
   **************/

  it("renders the page heading and the grid", () => {
    setup();

    expect(
      screen.getByRole("heading", { name: "Prize Fund" }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("mock-div-prize-fund-grid")).toBeInTheDocument();
  });

  it("gives DivPrizeFundGrid every callback the page handles", () => {
    setup();

    const props = getLatestGridProps();

    expect(props).not.toBeNull();
    expect(props?.setRows).toEqual(expect.any(Function));
    expect(props?.onGridDataChanged).toEqual(expect.any(Function));
    expect(props?.onGridDataReset).toEqual(expect.any(Function));
    expect(props?.onNavigateAfterSave).toEqual(expect.any(Function));
    expect(props?.onBack).toEqual(expect.any(Function));
    expect(props?.onCancel).toEqual(expect.any(Function));
    expect(props?.onSaveComplete).toEqual(expect.any(Function));
  });

  /****************
   * Data loading *
   ****************/

  describe("fetching data", () => {
    it("dispatches fetchDivPfs once with the route tournament id", () => {
      const { tmntId } = setup();

      expect(mockFetchDivPfs).toHaveBeenCalledTimes(1);
      expect(mockFetchDivPfs).toHaveBeenCalledWith(tmntId);
      expect(mockDispatch).toHaveBeenCalledWith({
        type: "divPfs/fetchDivPfs",
        payload: tmntId,
      });
    });

    it("dispatches only fetchDivPfs; the layout loads the tournament", () => {
      setup();

      expect(mockFetchDivPfs).toHaveBeenCalledTimes(1);
      expect(mockDispatch).toHaveBeenCalledTimes(1);
      expect(mockFetchTmntFullData).not.toHaveBeenCalled();
    });

    it("does not fetch the tournament, even when Redux holds a different one", () => {
      const { tmntId } = setup({ tmntData: otherTmntData() });

      expect(mockFetchTmntFullData).not.toHaveBeenCalled();
      expect(mockFetchDivPfs).toHaveBeenCalledTimes(1);
      expect(mockFetchDivPfs).toHaveBeenCalledWith(tmntId);
      expect(mockDispatch).toHaveBeenCalledTimes(1);
    });

    it("fetches division prize funds for the tournament in the route", () => {
      setup({ tmntId: otherTmntId });

      expect(mockFetchDivPfs).toHaveBeenCalledWith(otherTmntId);
      expect(mockFetchTmntFullData).not.toHaveBeenCalled();
    });

    it("shows the not-found page without a tournament id", () => {
      // React logs the error thrown during render; keep the output clean
      const consoleSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      expect(() => setup({ tmntId: "" })).toThrow("NEXT_NOT_FOUND");
      expect(mockNotFound).toHaveBeenCalled();

      expect(mockFetchDivPfs).not.toHaveBeenCalled();
      expect(mockFetchTmntFullData).not.toHaveBeenCalled();
      expect(mockDispatch).not.toHaveBeenCalled();

      consoleSpy.mockRestore();
    });    

    it("does not fetch again when the page re-renders", async () => {
      const { user, populatedRows } = setup();

      // Typing causes several re-renders.
      await enterCashers(user, String(populatedRows.length), "none");

      expect(mockFetchDivPfs).toHaveBeenCalledTimes(1);
      expect(mockFetchTmntFullData).not.toHaveBeenCalled();
    });

    it("does not fetch again when the tournament in Redux changes", () => {
      const { rerenderWithState } = setup({
        tmntData: otherTmntData(),
        tmntLoadStatus: "loading",
      });

      // the layout's fetch finishes: Redux now holds the route's tournament
      rerenderWithState({
        tmntFullData: { tmntFullData: mockTmntFullData, loadStatus: "succeeded" },
      });

      expect(mockFetchDivPfs).toHaveBeenCalledTimes(1);
      expect(mockFetchTmntFullData).not.toHaveBeenCalled();
    });

    it("does not fetch division prize funds again when their load finishes", () => {
      const { rerenderWithState } = setup({ divPfsLoadStatus: "loading" });

      rerenderWithState({ divPfs: { loadStatus: "succeeded" } });

      expect(mockFetchDivPfs).toHaveBeenCalledTimes(1);
    });
  });

  /*******************************************
   * Tournament data supplied by the layout *
   *******************************************/

  describe("tournament data from the layout", () => {
    it("renders nothing while Redux holds a different tournament", () => {
      setup({ tmntData: otherTmntData() });

      expect(
        screen.queryByRole("heading", { name: "Prize Fund" }),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("mock-div-prize-fund-grid"),
      ).not.toBeInTheDocument();
    });

    it("renders once Redux holds the route's tournament", () => {
      const { rerenderWithState } = setup({
        tmntData: otherTmntData(),
        tmntLoadStatus: "loading",
      });

      expect(
        screen.queryByTestId("mock-div-prize-fund-grid"),
      ).not.toBeInTheDocument();

      rerenderWithState({
        tmntFullData: { tmntFullData: mockTmntFullData, loadStatus: "succeeded" },
      });

      expect(
        screen.getByRole("heading", { name: "Prize Fund" }),
      ).toBeInTheDocument();
      expect(screen.getByTestId("mock-div-prize-fund-grid")).toBeInTheDocument();
    });

    it("shows the tournament name from the layout's data", () => {
      setup();

      expect(
        screen.getByText(mockTmntFullData.tmnt.tmnt_name),
      ).toBeInTheDocument();
    });
  });

  /**********************
   * Division not found *
   **********************/

  describe("division not found", () => {
    /** The route tournament, but without the route's division. */
    const tmntDataWithoutDiv = () => ({ ...mockTmntFullData, divs: [] });

    it("shows a not-found message when the route division is not in the tournament", () => {
      setup({ tmntData: tmntDataWithoutDiv() });

      expect(screen.getByRole("alert")).toHaveTextContent(
        `Division not found in tournament ${mockTmntFullData.tmnt.tmnt_name}.`,
      );
      expect(
        screen.getByRole("button", { name: "Back to Run Tournament" }),
      ).toBeInTheDocument();
    });

    it("does not render the inputs or the grid", () => {
      setup({ tmntData: tmntDataWithoutDiv() });

      expect(screen.queryByLabelText("Cashers")).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("mock-div-prize-fund-grid"),
      ).not.toBeInTheDocument();
    });

    it("does not fetch division prize funds", () => {
      setup({ tmntData: tmntDataWithoutDiv() });

      expect(mockFetchDivPfs).not.toHaveBeenCalled();
      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("does not show the loading modal", () => {
      setup({
        tmntData: tmntDataWithoutDiv(),
        divPfsLoadStatus: "loading",
      });

      expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
    });

    it("leaves the unsaved changes guard off", () => {
      setup({ tmntData: tmntDataWithoutDiv() });

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);
    });

    it("does not show the not-found message for a valid division", () => {
      setup();

      expect(
        screen.queryByText(/Division not found/),
      ).not.toBeInTheDocument();
    });
  });

  /*************************
   * Unsaved changes guard *
   *************************/

  describe("unsaved changes guard", () => {
    it("is off when nothing has changed", () => {
      setup();

      expect(mockUseUnsavedChangesGuard).toHaveBeenCalled();
      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);
    });

    it("turns on when a page input changes", async () => {
      const { user } = setup();

      await enterCashers(user, "5", "none");

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(true);
    });

    it("turns on when the grid reports a change", () => {
      setup();

      triggerGridDataChanged();

      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(true);
    });
  });
});
