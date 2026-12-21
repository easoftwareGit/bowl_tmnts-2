// test/app/(private)/dataEntry/[tmntId]/prizeFund/div/divPfPage.initialization.test.tsx
// initialization tests for src/app/(private)/dataEntry/[tmntId]/prizeFund/div/[divId]/page.tsx

import { screen } from "@testing-library/react";
import type { divPfType } from "@/lib/types/types";
import { defaultRatio } from "@/lib/validation/constants";
import {
  enterCashers,
  getCalcCashersInput,
  getCashersError,
  getCashersInput,
  getDivNumPlayers,
  getDivPrizeFund,
  getLatestGridProps,
  getLatestRows,
  getPlayersInput,
  getRatioError,
  getRatioInput,
  mockDivPfsToPrizeFunds,
  mockPopulatePfRows,
  queryRemoveCashersDialog,
  setup,
  standardBeforeEach,
} from "./divPfPage.testSetup";
import {
  divId1,
  divId2,
  mockDivPfs,
  mockTmntFullData,
} from "../../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

/*
 * The initialization effect runs once, after:
 *   divPfs loaded (succeeded) for the route tournament AND tmntData is the
 *   route tournament AND the route division is one of its divisions.
 * It converts the route division's prize funds, populates the grid rows,
 * and sets cashers / ratio / calculated cashers.
 *
 * The player count is the number of players entered in the route division,
 * not the number of players in the tournament.
 *
 * dataEntry/[tmntId]/layout.tsx loads the tournament and renders the page
 * only after it has loaded, so in the app tmntData is always the route
 * tournament. The page still checks it, and the "waiting for data" tests
 * below cover that guard.
 *
 * Loading and error display are in render.test.
 * Restoring the loaded state on Cancel is in gridCallbacks.test.
 */

const otherTmntId = "tmt_00000000000000000000000000000099";
const otherDivId = "div_00000000000000000000000000000099";

const otherDivPfs: divPfType[] = [
  {
    id: "dpf_00000000000000000000000000000091",
    div_id: otherDivId,
    position: 1,
    amount: 500,
  },
  {
    id: "dpf_00000000000000000000000000000092",
    div_id: otherDivId,
    position: 2,
    amount: 250,
  },
];

/** tmntData for a different tournament than the one in the route. */
const otherTmntData = () => ({
  ...mockTmntFullData,
  tmnt: { ...mockTmntFullData.tmnt, id: otherTmntId },
});

/**
 * The route tournament, with one less player and a smaller prize fund in
 * divId2.
 *
 * In mockTmntFullData both divisions have the same number of players and the
 * same prize fund, so a page that used the wrong division would still show
 * the correct values. Here the two divisions differ.
 */
const tmntDataWithUnevenDivs = () => {
  const removedEntry = mockTmntFullData.divEntries.find(
    (entry) => entry.div_id === divId2,
  );

  return {
    ...mockTmntFullData,
    divEntries: mockTmntFullData.divEntries.filter(
      (entry) => entry !== removedEntry,
    ),
    moneys: mockTmntFullData.moneys.map((money) =>
      money.div_id === divId2 &&
      money.category === "PRIZEFUND" &&
      money.pot_id === null &&
      money.brkt_id === null &&
      money.elim_id === null
        ? { ...money, amount: (money.amount ?? 0) - 57 }
        : money,
    ),
  };
};

/** The route tournament before any players are entered in a division. */
const tmntDataWithoutEntries = () => ({ ...mockTmntFullData, divEntries: [] });

const ratioValue = (numPlayers: number, cashers: number): number =>
  Number((numPlayers / cashers).toFixed(2));

describe("Division Prize Fund web page initialization", () => {
  beforeEach(standardBeforeEach);

  /*************
   * Grid rows *
   *************/

  describe("grid rows", () => {
    it("converts the division's prize funds and populates the grid rows", () => {
      const { currentDivPfs, prizeFunds, populatedRows, divId, divPrizeFund } =
        setup();

      expect(mockDivPfsToPrizeFunds).toHaveBeenCalledTimes(1);
      expect(mockDivPfsToPrizeFunds).toHaveBeenCalledWith(currentDivPfs);

      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);
      expect(mockPopulatePfRows).toHaveBeenCalledWith(
        prizeFunds,
        divId,
        divPrizeFund,
        currentDivPfs.length,
      );

      expect(getLatestRows()).toEqual(populatedRows);
    });

    it("uses only the route division's prize funds", () => {
      const { currentDivPfs, divId } = setup();

      // mock data preconditions: prize funds for this division and another one
      expect(currentDivPfs.length).toBeGreaterThan(0);
      expect(mockDivPfs.length).toBeGreaterThan(currentDivPfs.length);

      expect(mockDivPfsToPrizeFunds).toHaveBeenCalledWith(currentDivPfs);
      expect(
        mockDivPfsToPrizeFunds.mock.calls[0][0].every(
          (divPf: divPfType) => divPf.div_id === divId,
        ),
      ).toBe(true);
      expect(mockPopulatePfRows.mock.calls[0][3]).toBe(currentDivPfs.length);
    });

    it("uses the division in the route", () => {
      const { tmntData, currentDivPfs, prizeFunds, populatedRows } = setup({
        divId: divId2,
        tmntData: tmntDataWithUnevenDivs(),
      });

      expect(currentDivPfs.length).toBeGreaterThan(0); // mock data precondition
      expect(screen.getByText("Handicap")).toBeInTheDocument();
      expect(mockDivPfsToPrizeFunds).toHaveBeenCalledWith(currentDivPfs);
      expect(mockPopulatePfRows).toHaveBeenCalledWith(
        prizeFunds,
        divId2,
        getDivPrizeFund(tmntData, divId2),
        currentDivPfs.length,
      );
      expect(getLatestRows()).toEqual(populatedRows);
    });
  });

  /************************
   * Initial input values *
   ************************/

  describe("initial input values", () => {
    it("sets cashers, calculated cashers and ratio from the number of prize funds", () => {
      const { currentDivPfs, tmntData, divId } = setup();
      const numCashers = currentDivPfs.length;
      const numPlayers = getDivNumPlayers(tmntData, divId);
      expect(numCashers).toBeGreaterThan(0); // mock data precondition

      expect(getCashersInput()).toHaveValue(numCashers);
      expect(getCalcCashersInput()).toHaveValue(numCashers);
      expect(getRatioInput()).toHaveValue(ratioValue(numPlayers, numCashers));
    });

    it.each([
      ["first", divId1],
      ["second", divId2],
    ])(
      "shows the player count, ratio and prize fund of the %s division",
      (_description, divId) => {
        const { tmntData, divPrizeFund, currentDivPfs } = setup({
          divId,
          tmntData: tmntDataWithUnevenDivs(),
        });
        const numPlayers = getDivNumPlayers(tmntData, divId);

        expect(getPlayersInput()).toHaveValue(numPlayers);
        expect(getRatioInput()).toHaveValue(
          ratioValue(numPlayers, currentDivPfs.length),
        );
        expect(screen.getByLabelText("Prize Fund")).toHaveValue(
          divPrizeFund.toString(),
        );
      },
    );

    it("counts only the division's players, not every player in the tournament", () => {
      const { tmntData, divId } = setup();
      const numPlayers = getDivNumPlayers(tmntData, divId);

      // mock data precondition: some players are not in this division
      expect(tmntData.players.length).toBeGreaterThan(numPlayers);

      expect(getPlayersInput()).toHaveValue(numPlayers);
    });

    it("shows zero players and a zero ratio when the division has no entries", () => {
      const { currentDivPfs } = setup({ tmntData: tmntDataWithoutEntries() });

      expect(getPlayersInput()).toHaveValue(0);
      expect(getRatioInput()).toHaveValue(0);

      // cashers come from the saved prize funds, not from the player count
      expect(getCashersInput()).toHaveValue(currentDivPfs.length);
      expect(getCalcCashersInput()).toHaveValue(currentDivPfs.length);
    });

    it("starts with no errors and no confirmation dialog", () => {
      setup();

      expect(getRatioError()).toBe("");
      expect(getCashersError()).toBe("");
      expect(queryRemoveCashersDialog()).not.toBeInTheDocument();
    });

    it("sets ratio, cashers and rows to zero when the division has no prize funds", () => {
      const { divId, divPrizeFund } = setup({
        divPfs: otherDivPfs, // prize funds for another division only
        prizeFunds: [],
        populatedRows: [],
      });

      expect(mockDivPfsToPrizeFunds).toHaveBeenCalledWith([]);
      expect(mockPopulatePfRows).toHaveBeenCalledWith(
        [],
        divId,
        divPrizeFund,
        0,
      );

      expect(getCashersInput()).toHaveValue(0);
      expect(getRatioInput()).toHaveValue(0);
      expect(getCalcCashersInput()).toHaveValue(0);
      expect(getLatestRows()).toEqual([]);
    });
  });

  /********************
   * Waiting for data *
   ********************/

  describe("waiting for data", () => {
    it("does not initialize when the prize funds were loaded for a different tournament", () => {
      setup({ divPfsRequestedTmntId: otherTmntId });

      expect(mockDivPfsToPrizeFunds).not.toHaveBeenCalled();
      expect(mockPopulatePfRows).not.toHaveBeenCalled();
      expect(getLatestRows()).toEqual([]);

      // Inputs keep their defaults.
      expect(getCashersInput()).toHaveValue(1);
      expect(getRatioInput()).toHaveValue(Number(defaultRatio.toFixed(2)));
    });

    it.each(["idle", "loading", "failed"])(
      "does not initialize while the prize funds are %s",
      (divPfsLoadStatus) => {
        setup({ divPfsLoadStatus });

        expect(mockDivPfsToPrizeFunds).not.toHaveBeenCalled();
        expect(mockPopulatePfRows).not.toHaveBeenCalled();
        expect(getLatestGridProps()).toBeNull();
      },
    );

    // The layout prevents this in the app; the page's own guard is tested here.
    it("does not initialize when the loaded tournament is a different one", () => {
      setup({ tmntData: otherTmntData() });

      expect(mockPopulatePfRows).not.toHaveBeenCalled();
      expect(getLatestGridProps()).toBeNull();
    });

    it("does not initialize when the route division is not in the tournament", () => {
      setup({
        divId: otherDivId, // not one of mockTmntFullData's divisions
        divPfs: [...mockDivPfs, ...otherDivPfs],
      });

      expect(mockDivPfsToPrizeFunds).not.toHaveBeenCalled();
      expect(mockPopulatePfRows).not.toHaveBeenCalled();
      expect(getLatestGridProps()).toBeNull();
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Division not found",
      );
    });

    it("initializes once the prize funds finish loading", () => {
      const { rerenderWithState, populatedRows } = setup({
        divPfsLoadStatus: "loading",
      });
      expect(mockPopulatePfRows).not.toHaveBeenCalled();

      rerenderWithState({ divPfs: { loadStatus: "succeeded" } });

      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);
      expect(getLatestRows()).toEqual(populatedRows);
      expect(getCashersInput()).toHaveValue(populatedRows.length);
    });

    it("initializes once prize funds for the route tournament arrive", () => {
      const { rerenderWithState, tmntId, populatedRows } = setup({
        divPfsRequestedTmntId: otherTmntId,
      });
      expect(mockPopulatePfRows).not.toHaveBeenCalled();

      rerenderWithState({ divPfs: { requestedTmntId: tmntId } });

      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);
      expect(getLatestRows()).toEqual(populatedRows);
    });

    // In the app the layout delays rendering until this point; the page
    // must still initialize correctly if tmntData arrives after divPfs.
    it("initializes once the route tournament finishes loading", () => {
      const { rerenderWithState, populatedRows } = setup({
        tmntData: otherTmntData(),
        tmntLoadStatus: "loading",
      });
      expect(mockPopulatePfRows).not.toHaveBeenCalled();

      rerenderWithState({
        tmntFullData: { tmntFullData: mockTmntFullData, loadStatus: "succeeded" },
      });

      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);
      expect(getLatestRows()).toEqual(populatedRows);
    });
  });

  /*************
   * Runs once *
   *************/

  describe("runs only once", () => {
    it("keeps the user's edits when the Redux prize funds change later", async () => {
      const {
        user,
        rerenderWithState,
        divPfs,
        divId,
        tmntData,
        populatedRows,
      } = setup();
      const initialCashers = populatedRows.length;
      // mock data precondition: room to add a casher
      expect(getDivNumPlayers(tmntData, divId)).toBeGreaterThan(initialCashers);

      await enterCashers(user, String(initialCashers + 1));
      expect(getLatestRows()).toHaveLength(initialCashers + 1);

      // Store updates with a new divPfs array (e.g. after a refetch).
      rerenderWithState({ divPfs: { divPfs: [...divPfs, ...otherDivPfs] } });

      expect(mockDivPfsToPrizeFunds).toHaveBeenCalledTimes(1);
      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);
      expect(getLatestRows()).toHaveLength(initialCashers + 1);
      expect(getCashersInput()).toHaveValue(initialCashers + 1);
    });

    it("does not re-initialize when the layout's tournament data refreshes", () => {
      const { rerenderWithState } = setup();

      // e.g. the layout refetches the same tournament
      rerenderWithState({
        tmntFullData: {
          tmntFullData: { ...mockTmntFullData },
          loadStatus: "succeeded",
        },
      });

      expect(mockDivPfsToPrizeFunds).toHaveBeenCalledTimes(1);
      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);
    });

    it("does not re-initialize after a reload that goes through loading again", () => {
      const { rerenderWithState } = setup();

      rerenderWithState({ divPfs: { loadStatus: "loading" } });
      rerenderWithState({ divPfs: { loadStatus: "succeeded" } });

      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);
    });
  });
});
