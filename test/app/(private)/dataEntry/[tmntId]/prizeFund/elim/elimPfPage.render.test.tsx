// test/app/(private)/dataEntry/[tmntId]/prizeFund/elim/elimPfPage.render.test.tsx
// render tests for src/app/(private)/dataEntry/[tmntId]/prizeFund/elim/[elimId]/page.tsx
//
// dataEntry/[tmntId]/layout.tsx loads the tournament, shows its loading
// state and errors, and renders the page only after the route tournament
// has loaded. So the page shows "Loading..." and "Error: ..." only for the
// eliminator prize funds; the tournament's are left to the layout.
// The "Eliminator not found" view is tested in infrastructure.test.

/*
 * Import the setup module first: it registers the jest.mock() calls.
 * Do not import page.tsx here; setup() renders it.
 */
import {
  getInputs,
  setup,
  standardBeforeEach,
} from "./elimPfPage.testSetup";
import { screen } from "@testing-library/react";
import { getBrktOrElimName } from "@/lib/getName";
import {
  elimId1,
  mockTmntFullData,
} from "../../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

const OTHER_TMNT_ID = "tmt_00000000000000000000000000000099";

const queryHeading = () =>
  screen.queryByRole("heading", { level: 2, name: "Prize Fund" });

const queryLoading = () => screen.queryByRole("status");

const queryConfirmModal = () =>
  screen.queryByRole("dialog", { name: "confirm-modal" });

describe("Eliminator Prize Fund web page render", () => {
  beforeEach(standardBeforeEach);

  /*********************************
   * Loaded page                   *
   *********************************/

  describe("when data is loaded", () => {
    it("renders the Prize Fund heading", () => {
      setup();

      expect(queryHeading()).toBeInTheDocument();
    });

    it("renders the tournament name", () => {
      const { tmntData } = setup();

      expect(screen.getByText("Tournament:")).toBeInTheDocument();
      expect(screen.getByText(tmntData!.tmnt.tmnt_name)).toBeInTheDocument();
    });

    it("renders the name of the route eliminator", () => {
      const { tmntData, elimId } = setup();

      const elim = tmntData!.elims.find((e) => e.id === elimId);
      expect(elim).toBeDefined();

      const elimName = getBrktOrElimName(elim!, tmntData!.divs);
      // Precondition: the mock data produces a real name, not ''.
      expect(elimName).not.toBe("");

      expect(screen.getByText("Eliminator:")).toBeInTheDocument();
      expect(screen.getByText(elimName)).toBeInTheDocument();
    });

    it("renders all page inputs", () => {
      setup();

      const inputs = getInputs();
      Object.values(inputs).forEach((input) => {
        expect(input).toBeInTheDocument();
      });
    });

    it("disables the read-only fields", () => {
      setup();

      const { players, entryFees, prizeFund } = getInputs();
      expect(players).toBeDisabled();
      expect(entryFees).toBeDisabled();
      expect(prizeFund).toBeDisabled();
    });

    it("leaves the editable fields enabled", () => {
      setup();

      const { cashers, expenses } = getInputs();
      expect(cashers).toBeEnabled();
      expect(expenses).toBeEnabled();
    });

    it("shows the number of players in the route eliminator", () => {
      const { numPlayers } = setup();

      expect(numPlayers).toBeGreaterThan(0);
      expect(getInputs().players).toHaveValue(numPlayers);
    });

    it("counts only the route eliminator's entries as players", () => {
      const { tmntData, elimId } = setup({ numPlayers: 2 });

      // Precondition: other eliminators still have entries in tmntData.
      const otherElimEntries =
        tmntData?.elimEntries?.filter((entry) => entry.elim_id !== elimId) ??
        [];
      expect(otherElimEntries.length).toBeGreaterThan(0);

      expect(getInputs().players).toHaveValue(2);
    });

    it("limits the Cashers input to whole numbers from 1 to the number of players", () => {
      const { numPlayers } = setup();

      const { cashers } = getInputs();
      expect(cashers).toHaveAttribute("type", "number");
      expect(cashers).toHaveAttribute("step", "1");
      expect(cashers).toHaveAttribute("min", "1");
      expect(cashers).toHaveAttribute("max", String(numPlayers));
    });

    it.each([
      { desc: "no players", numPlayers: 0 },
      { desc: "one player", numPlayers: 1 },
    ])("sets the Cashers maximum to 1 when the eliminator has $desc", ({ numPlayers }) => {
      setup({ numPlayers });

      expect(getInputs().players).toHaveValue(numPlayers);
      expect(getInputs().cashers).toHaveAttribute("max", "1");
    });

    it("shows no Cashers error", () => {
      setup();

      // toHaveTextContent("") always passes; check for an empty element.
      expect(screen.getByTestId("dangerCashers")).toBeEmptyDOMElement();
    });

    it("shows the eliminator's entry fees", () => {
      const { elimEntryFees } = setup();

      expect(elimEntryFees).toBeGreaterThan(0);
      expect(getInputs().entryFees).toHaveValue(String(elimEntryFees));
    });

    it("shows 0 entry fees when the eliminator has no ENTRIES money row", () => {
      setup({
        tmntData: {
          ...mockTmntFullData,
          moneys: mockTmntFullData.moneys.filter(
            (money) => money.elim_id !== elimId1,
          ),
        },
      });

      const { entryFees, expenses, prizeFund } = getInputs();
      expect(entryFees).toHaveValue("0");
      expect(expenses).toHaveValue("0.00");
      expect(prizeFund).toHaveValue("0");
    });

    it("renders the grid for the route eliminator with editing enabled", () => {
      const { elimId, expectedPrizeFund } = setup();

      expect(screen.getByTestId("mock-grid-elim-id")).toHaveTextContent(elimId);
      expect(
        screen.getByTestId("mock-grid-enable-editing"),
      ).toHaveTextContent("true");
      expect(
        screen.getByTestId("mock-grid-total-prize-fund"),
      ).toHaveTextContent(String(expectedPrizeFund));
    });

    it("does not show the Remove Cashers confirmation", () => {
      setup();

      expect(queryConfirmModal()).not.toBeInTheDocument();
    });

    it("does not show the loading modal", () => {
      setup();

      expect(queryLoading()).not.toBeInTheDocument();
    });

    it("does not show an error from a previous load", () => {
      setup({
        elimPfsError: "old prize fund error",
        tmntError: "old tournament error",
      });

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(screen.queryByText(/^Error:/)).not.toBeInTheDocument();
      expect(queryHeading()).toBeInTheDocument();
    });
  });

  /*********************************
   * Loading                       *
   *********************************/

  describe("while loading", () => {
    it("shows the loading modal and no form while prize funds load", () => {
      setup({ elimPfsLoadStatus: "loading" });

      expect(queryLoading()).toHaveTextContent("Loading...");
      expect(queryHeading()).not.toBeInTheDocument();
    });

    it("leaves the tournament loading state to the layout", () => {
      setup({ tmntData: null, tmntLoadStatus: "loading" });

      expect(queryLoading()).not.toBeInTheDocument();
      expect(queryHeading()).not.toBeInTheDocument();
    });

    it("leaves loading another tournament's data to the layout", () => {
      setup({
        tmntData: {
          ...mockTmntFullData,
          tmnt: { ...mockTmntFullData.tmnt, id: OTHER_TMNT_ID },
        },
        tmntLoadStatus: "loading",
      });

      expect(queryLoading()).not.toBeInTheDocument();
      expect(queryHeading()).not.toBeInTheDocument();
    });

    // the layout keeps the page mounted while it fetches the tournament again
    it("keeps the form, with no loading modal, while the route tournament refreshes", () => {
      setup({ tmntLoadStatus: "loading" });

      expect(queryLoading()).not.toBeInTheDocument();
      expect(queryHeading()).toBeInTheDocument();
    });
  });

  /*********************************
   * Errors                        *
   *********************************/

  describe("when loading fails", () => {
    it("shows the prize fund error as an alert and no form", () => {
      setup({
        elimPfsLoadStatus: "failed",
        elimPfsError: "Prize funds unavailable",
      });

      expect(screen.getByRole("alert")).toHaveTextContent(
        "Error: Prize funds unavailable",
      );
      expect(queryHeading()).not.toBeInTheDocument();
      expect(queryLoading()).not.toBeInTheDocument();
    });

    it("leaves the tournament error to the layout", () => {
      setup({
        tmntData: null,
        tmntLoadStatus: "failed",
        tmntError: "Tournament unavailable",
      });

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(screen.queryByText(/Tournament unavailable/)).not.toBeInTheDocument();
      expect(queryHeading()).not.toBeInTheDocument();
      expect(queryLoading()).not.toBeInTheDocument();
    });

    it("shows only the prize fund error when both loads fail", () => {
      setup({
        elimPfsLoadStatus: "failed",
        elimPfsError: "Prize funds unavailable",
        tmntData: null,
        tmntLoadStatus: "failed",
        tmntError: "Tournament unavailable",
      });

      const alerts = screen.getAllByRole("alert");
      expect(alerts).toHaveLength(1);
      expect(alerts[0]).toHaveTextContent("Error: Prize funds unavailable");
      expect(screen.queryByText(/Tournament unavailable/)).not.toBeInTheDocument();
    });

    it("keeps the form, with no error, when a refresh of the tournament fails", () => {
      setup({
        tmntLoadStatus: "failed",
        tmntError: "Tournament unavailable",
      });

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(screen.queryByText(/Tournament unavailable/)).not.toBeInTheDocument();
      expect(queryHeading()).toBeInTheDocument();
    });
  });
});