// test/app/(private)/dataEntry/[tmntId]/prizeFund/div/divPfPage.render.test.tsx
// render tests for src/app/(private)/dataEntry/[tmntId]/prizeFund/div/[divId]/page.tsx

import { screen } from "@testing-library/react";
import {
  getCalcCashersInput,
  getCashersInput,
  getDivNumPlayers,
  getPlayersInput,
  getRatioInput,
  mockPush,
  setup,
  standardBeforeEach,
} from "./divPfPage.testSetup";
import {
  divId1,
  mockTmntFullData
} from "../../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

/*
 * What the page renders:
 *   - loading:   divPfs loading -> "Loading..." status, no form
 *   - errors:    divPfs failed with an error message -> "Error: <message>"
 *   - loaded:    divPfs succeeded + route tournament in Redux
 *                -> heading, names, inputs and grid
 *   - not found: route division not in the tournament
 *                -> heading, "Division not found" alert, back button
 *
 * dataEntry/[tmntId]/layout.tsx loads the tournament and shows its loading
 * state and errors, and renders the page only after the route tournament
 * has loaded. So the page never shows a tournament loading status or a
 * tournament error itself. If Redux holds a different tournament, the
 * page's own guard renders no form.
 *
 * Initial input values are in initialization.test.
 * Grid prop values (rows, total prize fund) are in gridCallbacks.test.
 */

const otherTmntId = "tmt_00000000000000000000000000000099";
const otherDivId = "div_00000000000000000000000000000099";

const otherTmntData = {
  ...mockTmntFullData,
  tmnt: { ...mockTmntFullData.tmnt, id: otherTmntId },
};

const queryLoading = () => screen.queryByRole("status");
const queryForm = () => screen.queryByRole("heading", { name: "Prize Fund" });
const queryNotFound = () => screen.queryByText(/Division not found/);

describe("Division Prize Fund web page render", () => {
  beforeEach(standardBeforeEach);

  /**********
   * Loaded *
   **********/

  describe("when loaded", () => {
    it("renders the heading, tournament name and route division name", () => {
      const { tmntData, divId } = setup();
      const divName = tmntData.divs.find((div) => div.id === divId)?.div_name;
      expect(divName).toBeTruthy(); // mock data precondition

      expect(
        screen.getByRole("heading", { level: 2, name: "Prize Fund" }),
      ).toBeInTheDocument();
      expect(screen.getByText(tmntData.tmnt.tmnt_name)).toBeInTheDocument();
      expect(screen.getByText(divName!)).toBeInTheDocument();
    });

    it("renders all page inputs and the grid", () => {
      setup();

      expect(getPlayersInput()).toBeInTheDocument();
      expect(getRatioInput()).toBeInTheDocument();
      expect(getCalcCashersInput()).toBeInTheDocument();
      expect(getCashersInput()).toBeInTheDocument();
      expect(screen.getByLabelText("Prize Fund")).toBeInTheDocument();
      expect(screen.getByTestId("mock-div-prize-fund-grid")).toBeInTheDocument();
    });

    it("disables the read-only fields and enables Ratio and Cashers", () => {
      setup();

      expect(getPlayersInput()).toBeDisabled();
      expect(getCalcCashersInput()).toBeDisabled();
      expect(screen.getByLabelText("Prize Fund")).toBeDisabled();

      expect(getRatioInput()).toBeEnabled();
      expect(getCashersInput()).toBeEnabled();
    });

    it("limits the Cashers input to the number of players in the division", () => {
      const { tmntData, divId } = setup();

      expect(getCashersInput()).toHaveAttribute("min", "1");
      expect(getCashersInput()).toHaveAttribute(
        "max",
        String(getDivNumPlayers(tmntData, divId)),
      );
    });

    it("limits the Cashers input to 1 when the division has no players", () => {
      // players are still entered in the other division
      const divEntries = mockTmntFullData.divEntries.filter(
        (entry) => entry.div_id !== divId1,
      );
      setup({ divId: divId1, tmntData: { ...mockTmntFullData, divEntries } });

      expect(getCashersInput()).toHaveAttribute("max", "1");
    });

    it("does not show the loading status, any error or the not-found message", () => {
      const { view } = setup();

      expect(queryLoading()).not.toBeInTheDocument();
      expect(view.container).not.toHaveTextContent("Error:");
      expect(queryNotFound()).not.toBeInTheDocument();
    });
  });

  /***********
   * Loading *
   ***********/

  describe("while loading", () => {
    it("shows Loading... and no form while the prize funds load", () => {
      setup({ divPfsLoadStatus: "loading" });

      expect(queryLoading()).toHaveTextContent("Loading...");
      expect(queryForm()).not.toBeInTheDocument();
    });

    it("leaves the tournament loading status to the layout", () => {
      // Prize funds are loaded; the tournament is still loading.
      setup({ tmntData: otherTmntData, tmntLoadStatus: "loading" });

      expect(queryLoading()).not.toBeInTheDocument();
      expect(queryForm()).not.toBeInTheDocument();
    });

    it("does not show the form until the route tournament is in Redux", () => {
      // Tournament slice finished, but holds a different tournament.
      setup({ tmntData: otherTmntData });

      expect(queryForm()).not.toBeInTheDocument();
      expect(queryNotFound()).not.toBeInTheDocument();
    });

    it("does not show an old error while the prize funds reload", () => {
      const { view } = setup({
        divPfsLoadStatus: "loading",
        divPfsError: "old error",
      });

      expect(view.container).not.toHaveTextContent("old error");
    });

    it("shows nothing before loading starts", () => {
      const { view } = setup({ divPfsLoadStatus: "idle" });

      expect(queryLoading()).not.toBeInTheDocument();
      expect(queryForm()).not.toBeInTheDocument();
      expect(view.container).not.toHaveTextContent("Error:");
    });
  });

  /**********
   * Errors *
   **********/

  describe("when loading fails", () => {
    it("shows the prize fund error and no form", () => {
      const { view } = setup({
        divPfsLoadStatus: "failed",
        divPfsError: "Prize funds not found",
      });

      expect(view.container).toHaveTextContent("Error: Prize funds not found");
      expect(queryForm()).not.toBeInTheDocument();
      expect(queryLoading()).not.toBeInTheDocument();
    });

    it("leaves the tournament error to the layout", () => {
      const { view } = setup({
        tmntData: otherTmntData,
        tmntLoadStatus: "failed",
        tmntError: "Tournament not found",
      });

      expect(view.container).not.toHaveTextContent("Tournament not found");
      expect(queryForm()).not.toBeInTheDocument();
    });

    it("shows only the prize fund error when both loads fail", () => {
      const { view } = setup({
        divPfsLoadStatus: "failed",
        divPfsError: "Prize funds not found",
        tmntData: otherTmntData,
        tmntLoadStatus: "failed",
        tmntError: "Tournament not found",
      });

      expect(view.container).toHaveTextContent("Error: Prize funds not found");
      expect(view.container).not.toHaveTextContent("Tournament not found");
    });

    it("shows no error text when a load fails without a message", () => {
      const { view } = setup({
        divPfsLoadStatus: "failed",
        divPfsError: null,
      });

      expect(view.container).not.toHaveTextContent("Error:");
      expect(queryForm()).not.toBeInTheDocument();
    });
  });

  /**********************
   * Division not found *
   **********************/

  describe("when the route division is not in the tournament", () => {
    it("shows the heading, the not-found alert and the back button", () => {
      setup({ divId: otherDivId });

      expect(
        screen.getByRole("heading", { level: 2, name: "Prize Fund" }),
      ).toBeInTheDocument();
      expect(screen.getByRole("alert")).toHaveTextContent(
        `Division not found in tournament ${mockTmntFullData.tmnt.tmnt_name}.`,
      );
      expect(
        screen.getByRole("button", { name: "Back to Run Tournament" }),
      ).toBeEnabled();
    });

    it("goes to the Run Tournament page when the back button is clicked", async () => {
      const { user, runTmntUrl } = setup({ divId: otherDivId });

      await user.click(
        screen.getByRole("button", { name: "Back to Run Tournament" }),
      );

      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("does not render the inputs, the division row or the grid", () => {
      setup({ divId: otherDivId });

      expect(screen.queryByLabelText("Players")).not.toBeInTheDocument();
      expect(screen.queryByLabelText("Cashers")).not.toBeInTheDocument();
      expect(screen.queryByText("Division:")).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("mock-div-prize-fund-grid"),
      ).not.toBeInTheDocument();
    });

    it("does not show Loading... even if the prize funds are loading", () => {
      setup({ divId: otherDivId, divPfsLoadStatus: "loading" });

      expect(queryLoading()).not.toBeInTheDocument();
      expect(queryNotFound()).toBeInTheDocument();
    });

    it("shows the not-found message instead of a prize fund error", () => {
      const { view } = setup({
        divId: otherDivId,
        divPfsLoadStatus: "failed",
        divPfsError: "Prize funds not found",
      });

      expect(view.container).not.toHaveTextContent("Error:");
      expect(queryNotFound()).toBeInTheDocument();
    });

    it("does not show the not-found message while Redux holds a different tournament", () => {
      // The division check waits until the route tournament is in Redux.
      setup({ divId: otherDivId, tmntData: otherTmntData });

      expect(queryNotFound()).not.toBeInTheDocument();
    });
  });
});