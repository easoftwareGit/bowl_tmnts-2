// test/app/(private)/dataEntry/[tmntId]/prizeFund/pot/potPfPage.initialization.test.tsx
// initialization tests for src/app/(private)/dataEntry/[tmntId]/prizeFund/pot/[potId]/page.tsx
//
// dataEntry/[tmntId]/layout.tsx loads the tournament and renders the page
// only after it has loaded, so in the app tmntData is always the route
// tournament. The page still checks it, and the tests with a different
// tournament or late tournament data cover that check. The page ignores
// the tournament's load status.

/*
 * Import the setup module first: it registers the jest.mock() calls,
 * so the slice imports below resolve to the mocked selectors.
 * overrideSelectors() matches selectors by identity, so these imports
 * must be the same mocked functions page.tsx receives.
 *
 * Do not import page.tsx here; use rerender() from setup() instead.
 */
import {
  confirmRemoveCashers,
  getCashersError,
  getCashersInput,
  getExpensesInput,
  getGridMountCount,
  getLatestGridProps,
  getPrizeFundInput,
  makePotPfsForPot,
  mockPopulatePfRows,
  mockPotPfsToPrizeFunds,
  mockUseUnsavedChangesGuard,
  queryPerGame,
  setup,
  standardBeforeEach,
  type SetupOptions,
} from "./potPfPage.testSetup";
import { screen, waitFor } from "@testing-library/react";
import { useSelector } from "react-redux";
import cloneDeep from "lodash/cloneDeep";
import type {
  potCategoriesTypes,
  potPfType,
  tmntFullType,
} from "@/lib/types/types";
import type { RootState } from "@/redux/store";
import {
  getPotPfsLoadStatus,
  getPotPfsRequestedTmntId,
  selectPotPfs,
} from "@/redux/features/potPfs/potPfsSlice";
import {
  getTmntFullDataLoadStatus,
  selectTmntFullData,
} from "@/redux/features/tmntFullData/tmntFullDataSlice";
import {
  mockPotPfs,
  mockTmntFullData,
  potId1,
  potId2,
} from "../../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import { ptGame, ptLastGame } from "@/lib/validation/constants";

const OTHER_TMNT_ID = "tmt_00000000000000000000000000000099";

/*******************
 * Test data makers *
 *******************/

/**
 * Returns a copy of the mock tournament with known money amounts for potId,
 * so the expected values can be worked out by hand.
 *
 * @param fees - the pot's ENTRIES amount
 * @param expensesRecord - the pot's EXPENSES amount
 * @param games - games in the event
 */
const makeTmntData = ({
  potId,
  fees,
  expensesRecord,
  games,
}: {
  potId: string;
  fees: number;
  expensesRecord: number;
  games: number;
}): tmntFullType => {
  const tmntData = cloneDeep(mockTmntFullData);

  const isPotMoney = (
    money: tmntFullType["moneys"][number],
    category: string,
    flow: string,
  ) =>
    money.category === category &&
    money.flow === flow &&
    money.pot_id === potId &&
    money.brkt_id === null &&
    money.elim_id === null;

  const entries = tmntData.moneys.find((m) => isPotMoney(m, "ENTRIES", "IN"));
  const expenses = tmntData.moneys.find((m) => isPotMoney(m, "EXPENSES", "OUT"));

  // the mock data needs both money records for this pot
  expect(entries).toBeDefined();
  expect(expenses).toBeDefined();

  entries!.amount = fees;
  expenses!.amount = expensesRecord;
  tmntData.events[0].games = games;

  return tmntData;
};

/**
 * Returns saved prize-fund rows for potId with the given amounts.
 * Rows for other pots in the mock data are kept.
 */
const makeSavedPotPfs = (
  potId: string,
  amounts: number[],
): potPfType[] => {
  expect(mockPotPfs.length).toBeGreaterThanOrEqual(amounts.length);

  const thisPot = makePotPfsForPot(potId, mockPotPfs)
    .slice(0, amounts.length)
    .map((pf, i) => ({
      ...pf,
      id: `ppf_test_${i + 1}`,
      position: i + 1,
      amount: amounts[i],
    }));

  const otherPots = mockPotPfs.filter((pf) => pf.pot_id !== potId);

  return [...otherPots, ...thisPot];
};

/**
 * Simulates Redux state changing after the first render.
 *
 * Selectors listed in overrides return the given values; all other
 * selectors keep reading the state built by setup(). Calls stack: a
 * later call keeps earlier overrides for any selector it does not list.
 */
const overrideSelectors = (
  overrides: Array<[selector: unknown, value: unknown]>,
): void => {
  const original = jest.mocked(useSelector).getMockImplementation();
  if (!original) {
    throw new Error("setup() must run before overrideSelectors()");
  }

  const values = new Map(overrides);

  jest.mocked(useSelector).mockImplementation(
    (selector: (state: RootState) => unknown) =>
      values.has(selector)
        ? values.get(selector)
        : original(selector as (state: unknown) => unknown),
  );
};

/** Replaces Expenses and applies it with Tab. */
const enterExpenses = async (
  user: ReturnType<typeof setup>["user"],
  value: string,
): Promise<void> => {
  const expenses = getExpensesInput();
  await user.clear(expenses);
  await user.type(expenses, value);
  await user.tab();
};

/**
 * A Last Game pot (potId2) with fees 1000 and saved rows paying 300,
 * so it loads with expenses 700.00 and prize fund 300.
 *
 * The SetupOptions return type keeps potType as potCategoriesTypes;
 * without it, TypeScript widens the property to string.
 */
const lastGamePotOptions = (): SetupOptions => ({
  potId: potId2,
  potType: ptLastGame,
  tmntData: makeTmntData({
    potId: potId2,
    fees: 1000,
    expensesRecord: 0,
    games: 3,
  }),
  potPfs: makeSavedPotPfs(potId2, [200, 100]),
});

describe("Pot Prize Fund web page initialization", () => {
  beforeEach(standardBeforeEach);

  /*********************
   * Rows and the grid *
   *********************/

  describe("rows", () => {
    it("filters the tournament pot prize funds and initializes the grid with the current pot", async () => {
      const {
        potPfs,
        currentPotPfs,
        prizeFunds,
        populatedRows,
        expected,
      } = setup();

      /*
       * Sanity check that this test really contains tournament-level
       * prize-fund data rather than only the current pot.
       */
      expect(potPfs.length).toBeGreaterThan(currentPotPfs.length);
      expect(currentPotPfs.every((pf) => pf.pot_id === potId1)).toBe(true);

      // only the current pot's prize funds are converted
      expect(mockPotPfsToPrizeFunds).toHaveBeenCalledWith(currentPotPfs);

      expect(mockPopulatePfRows).toHaveBeenCalledWith(
        prizeFunds,
        potId1,
        expected.gridTotalPrizeFund,
        expected.numCashers,
      );

      await waitFor(() => {
        expect(getLatestGridProps()?.rows).toEqual(populatedRows);
      });
    });

    it("renders the mocked prize fund grid with the initialized rows", async () => {
      const { populatedRows } = setup();

      await waitFor(() => {
        expect(screen.getByTestId("mock-grid-row-count"))
          .toHaveTextContent(String(populatedRows.length));
      });
    });

    it("does not remount the grid when it initializes", () => {
      setup();

      // Only gridKey changes (Cancel) remount the grid.
      expect(getGridMountCount()).toBe(1);
    });

    it("does not initialize when pot prize funds were loaded for a different tournament", () => {
      setup({ potPfsRequestedTmntId: OTHER_TMNT_ID });

      expect(mockPotPfsToPrizeFunds).not.toHaveBeenCalled();
      expect(mockPopulatePfRows).not.toHaveBeenCalled();
      expect(screen.queryByTestId("mock-pot-prize-fund-grid"))
        .not.toBeInTheDocument();
    });

    it("does not initialize while pot prize funds are loading", () => {
      setup({ potPfsLoadStatus: "loading" });

      expect(mockPopulatePfRows).not.toHaveBeenCalled();
    });

    // The layout prevents this in the app; the page's own check is tested here.
    it("does not initialize when a different tournament is loaded", () => {
      setup({
        tmntData: {
          ...mockTmntFullData,
          tmnt: { ...mockTmntFullData.tmnt, id: "different-tmnt-id" },
        },
      });

      expect(mockPopulatePfRows).not.toHaveBeenCalled();
    });

    it("initializes only once, even as the page re-renders", async () => {
      const { user } = setup();

      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);

      // typing re-renders the page several times
      await user.type(getExpensesInput(), "1");
      await user.tab();

      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);
      expect(mockPotPfsToPrizeFunds).toHaveBeenCalledTimes(1);
    });
  });

  /********************
   * Page input values *
   ********************/

  describe("page inputs", () => {
    it("initializes the editable controls", async () => {
      const { expected } = setup();

      await waitFor(() => {
        expect(getCashersInput()).toHaveValue(expected.numCashers);
      });

      expect(screen.getByLabelText("Players")).toHaveValue(expected.numPlayers);
      expect(screen.getByLabelText("Entry Fees"))
        .toHaveValue(String(expected.entryFees));
      expect(getExpensesInput()).toHaveValue(expected.expenses.toFixed(2));
      expect(getPrizeFundInput()).toHaveValue(String(expected.prizeFund));
      expect(queryPerGame()).toHaveValue(String(expected.perGame));
    });

    it("starts with no cashers error and no unsaved changes", () => {
      setup();

      // toHaveTextContent("") always passes; check for an empty element.
      expect(getCashersError()).toBeEmptyDOMElement();
      expect(getLatestGridProps()?.gridDataWasChanged).toBe(false);
      expect(mockUseUnsavedChangesGuard).toHaveBeenLastCalledWith(false);
    });

    it("shows the Per Game field for Game pots", () => {
      setup({ potType: ptGame });

      expect(queryPerGame()).toBeInTheDocument();
    });

    it("does not show the Per Game field for Last Game pots", () => {
      setup({ potType: ptLastGame });

      expect(queryPerGame()).not.toBeInTheDocument();
    });
  });

  /*******************************
   * Pots with no saved rows     *
   *******************************/

  /*
   * page.tsx starts a pot with no saved prize funds at 1 casher
   * (numCashers = Math.max(potPfs.length, 1)), and the real
   * populatePfRows() builds that one empty row.
   */
  describe("a pot with no saved prize funds", () => {
    // typed so potType stays potCategoriesTypes instead of widening to string
    const potTypes: Array<[string, potCategoriesTypes]> = [
      ["Game", ptGame],
      ["Last Game", ptLastGame],
    ];

    it.each(potTypes)("starts a %s pot with 1 casher", (_label, potType) => {
      const { expected } = setup({
        potType,
        potPfs: makeSavedPotPfs(potId1, []),
      });

      expect(expected.numCashers).toBe(1);
      expect(mockPopulatePfRows).toHaveBeenCalledWith(
        [],
        potId1,
        expected.gridTotalPrizeFund,
        1,
      );
      expect(getCashersInput()).toHaveValue(1);
    });
  });

  /****************************************
   * Expenses and prize fund, by hand      *
   *                                      *
   * These use known amounts so the       *
   * expected values do not depend on the *
   * setup file's helper.                 *
   ****************************************/

  describe("expenses and prize fund for a Game pot", () => {
    it("works out expenses from the saved per-game rows", () => {
      // fees 1000, 3 games, saved rows pay 200 + 100 = 300 per game
      // payout 300 * 3 = 900, so expenses 100
      setup({
        potType: ptGame,
        tmntData: makeTmntData({
          potId: potId1,
          fees: 1000,
          expensesRecord: 555, // ignored when there are saved rows
          games: 3,
        }),
        potPfs: makeSavedPotPfs(potId1, [200, 100]),
      });

      expect(getExpensesInput()).toHaveValue("100.00");
      expect(getPrizeFundInput()).toHaveValue("900");
      expect(queryPerGame()).toHaveValue("300");
      expect(getLatestGridProps()?.totalPrizeFund).toBe(300);
      expect(getCashersInput()).toHaveValue(2);
    });

    it("passes the per-game prize fund to populatePfRows", () => {
      setup({
        potType: ptGame,
        tmntData: makeTmntData({
          potId: potId1,
          fees: 1000,
          expensesRecord: 0,
          games: 3,
        }),
        potPfs: makeSavedPotPfs(potId1, [200, 100]),
      });

      expect(mockPopulatePfRows).toHaveBeenCalledWith(
        expect.anything(),
        potId1,
        300,
        2,
      );
    });

    it("uses the EXPENSES record when there are no saved rows", () => {
      // fees 1000, expenses 100, 3 games: 900 / 3 = 300 per game
      setup({
        potType: ptGame,
        tmntData: makeTmntData({
          potId: potId1,
          fees: 1000,
          expensesRecord: 100,
          games: 3,
        }),
        potPfs: makeSavedPotPfs(potId1, []),
      });

      expect(getExpensesInput()).toHaveValue("100.00");
      expect(getPrizeFundInput()).toHaveValue("900");
      expect(queryPerGame()).toHaveValue("300");
      // no saved rows: the page starts with 1 casher
      expect(getCashersInput()).toHaveValue(1);
    });

    it("moves the cents lost when splitting across games into expenses", () => {
      // fees 100, expenses 0, 3 games: 33.33 per game, 99.99 prize fund
      setup({
        potType: ptGame,
        tmntData: makeTmntData({
          potId: potId1,
          fees: 100,
          expensesRecord: 0,
          games: 3,
        }),
        potPfs: makeSavedPotPfs(potId1, []),
      });

      expect(getExpensesInput()).toHaveValue("0.01");
      expect(getPrizeFundInput()).toHaveValue("99.99");
      expect(queryPerGame()).toHaveValue("33.33");
      expect(getLatestGridProps()?.totalPrizeFund).toBe(33.33);
    });

    it("reloads balanced saved rows without changing expenses", () => {
      // the 33.33-per-game result above, saved and loaded again
      setup({
        potType: ptGame,
        tmntData: makeTmntData({
          potId: potId1,
          fees: 100,
          expensesRecord: 0,
          games: 3,
        }),
        potPfs: makeSavedPotPfs(potId1, [20, 13.33]),
      });

      expect(getExpensesInput()).toHaveValue("0.01");
      expect(getPrizeFundInput()).toHaveValue("99.99");
      expect(queryPerGame()).toHaveValue("33.33");
    });
  });

  describe("expenses and prize fund for a Last Game pot", () => {
    it("works out expenses from the saved rows", () => {
      // fees 1000, saved rows pay 200 + 100 = 300 once, so expenses 700
      setup({
        potId: potId2,
        potType: ptLastGame,
        tmntData: makeTmntData({
          potId: potId2,
          fees: 1000,
          expensesRecord: 555, // ignored when there are saved rows
          games: 3,
        }),
        potPfs: makeSavedPotPfs(potId2, [200, 100]),
      });

      expect(getExpensesInput()).toHaveValue("700.00");
      expect(getPrizeFundInput()).toHaveValue("300");
      expect(getLatestGridProps()?.totalPrizeFund).toBe(300);
    });

    it("uses the EXPENSES record when there are no saved rows", () => {
      setup({
        potId: potId2,
        potType: ptLastGame,
        tmntData: makeTmntData({
          potId: potId2,
          fees: 1000,
          expensesRecord: 50,
          games: 3,
        }),
        potPfs: makeSavedPotPfs(potId2, []),
      });

      expect(getExpensesInput()).toHaveValue("50.00");
      expect(getPrizeFundInput()).toHaveValue("950");
      expect(getLatestGridProps()?.totalPrizeFund).toBe(950);
    });

    it("does not move cents into expenses", () => {
      setup({
        potId: potId2,
        potType: ptLastGame,
        tmntData: makeTmntData({
          potId: potId2,
          fees: 100,
          expensesRecord: 0,
          games: 3,
        }),
        potPfs: makeSavedPotPfs(potId2, []),
      });

      expect(getExpensesInput()).toHaveValue("0.00");
      expect(getPrizeFundInput()).toHaveValue("100");
    });
  });

  describe("out-of-range money data", () => {
    it("limits an EXPENSES record larger than the fees to the fees", () => {
      setup({
        potId: potId2,
        potType: ptLastGame,
        tmntData: makeTmntData({
          potId: potId2,
          fees: 100,
          expensesRecord: 250,
          games: 3,
        }),
        potPfs: makeSavedPotPfs(potId2, []),
      });

      expect(getExpensesInput()).toHaveValue("100.00");
      expect(getPrizeFundInput()).toHaveValue("0");
    });

    it("uses zero expenses when the saved rows pay more than the fees", () => {
      setup({
        potId: potId2,
        potType: ptLastGame,
        tmntData: makeTmntData({
          potId: potId2,
          fees: 100,
          expensesRecord: 0,
          games: 3,
        }),
        potPfs: makeSavedPotPfs(potId2, [80, 60]),
      });

      expect(getExpensesInput()).toHaveValue("0.00");
      expect(getPrizeFundInput()).toHaveValue("100");
    });
  });

  /**********************************
   * State that Cancel restores     *
   **********************************/

  describe("loaded state recorded for Cancel", () => {
    it("restores the loaded Cashers, Expenses, Prize Fund and rows", async () => {
      const { user, populatedRows, triggerGridCancel } = setup(
        lastGamePotOptions(),
      );

      expect(getCashersInput()).toHaveValue(2);

      await user.clear(getCashersInput());
      await user.type(getCashersInput(), "1{Enter}");
      await confirmRemoveCashers(user);
      expect(getLatestGridProps()?.rows).toHaveLength(1);

      await enterExpenses(user, "25");
      expect(getPrizeFundInput()).toHaveValue("975");

      triggerGridCancel();

      expect(getCashersInput()).toHaveValue(2);
      expect(getExpensesInput()).toHaveValue("700.00");
      expect(getPrizeFundInput()).toHaveValue("300");
      expect(getLatestGridProps()?.rows).toEqual(populatedRows);
    });

    it("restores the balanced Game pot values", async () => {
      // loads as expenses 0.01, prize fund 99.99, 33.33 per game
      const { user, triggerGridCancel } = setup({
        potType: ptGame,
        tmntData: makeTmntData({
          potId: potId1,
          fees: 100,
          expensesRecord: 0,
          games: 3,
        }),
        potPfs: makeSavedPotPfs(potId1, []),
      });

      // 100 - 10 = 90, which splits evenly into 30 per game
      await enterExpenses(user, "10");
      expect(getExpensesInput()).toHaveValue("10.00");
      expect(queryPerGame()).toHaveValue("30");

      triggerGridCancel();

      expect(getExpensesInput()).toHaveValue("0.01");
      expect(getPrizeFundInput()).toHaveValue("99.99");
      expect(queryPerGame()).toHaveValue("33.33");
    });
  });

  /***********************************
   * Data arriving after first render *
   ***********************************/

  describe("when data arrives after the first render", () => {
    // In the app the layout delays rendering until this point; the page
    // must still initialize correctly if tmntData arrives after the prize funds.
    it("initializes once the tournament data loads", () => {
      const tmntData = makeTmntData({
        potId: potId2,
        fees: 1000,
        expensesRecord: 0,
        games: 3,
      });
      tmntData.pots.find((pot) => pot.id === potId2)!.pot_type = ptLastGame;

      const { rerender } = setup({
        potId: potId2,
        potPfs: makeSavedPotPfs(potId2, [200, 100]),
        tmntData: null,
        tmntLoadStatus: "loading",
      });

      expect(mockPopulatePfRows).not.toHaveBeenCalled();

      // Tournament data arrives. The page reads only selectTmntFullData,
      // not the load status.
      overrideSelectors([[selectTmntFullData, tmntData]]);
      rerender();

      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);
      expect(mockPopulatePfRows).toHaveBeenCalledWith(
        expect.any(Array),
        potId2,
        300,
        2,
      );

      // the Prize Fund and grid total must not stay at 0
      expect(getExpensesInput()).toHaveValue("700.00");
      expect(getPrizeFundInput()).toHaveValue("300");
      expect(getLatestGridProps()?.totalPrizeFund).toBe(300);
    });

    it("initializes once the pot prize funds load", () => {
      const { rerender, expected } = setup({ potPfsLoadStatus: "loading" });

      expect(mockPopulatePfRows).not.toHaveBeenCalled();

      overrideSelectors([[getPotPfsLoadStatus, "succeeded"]]);
      rerender();

      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);
      expect(getCashersInput()).toHaveValue(expected.numCashers);
      expect(getExpensesInput()).toHaveValue(expected.expenses.toFixed(2));
    });

    it("waits for prize funds for the route tournament before initializing", () => {
      const { rerender, tmntId, expected } = setup({
        potPfsRequestedTmntId: OTHER_TMNT_ID,
      });

      // Stale prize funds from another tournament are ignored.
      expect(mockPopulatePfRows).not.toHaveBeenCalled();

      overrideSelectors([[getPotPfsRequestedTmntId, tmntId]]);
      rerender();

      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);
      expect(getCashersInput()).toHaveValue(expected.numCashers);
    });
  });

  /*****************
   * Runs only once *
   *****************/

  describe("runs only once", () => {
    it("does not reinitialize when the prize funds in Redux change", () => {
      const { rerender, currentPotPfs } = setup();

      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);

      // New array from Redux: the effect re-runs, but initializedRef stops it.
      overrideSelectors([
        [
          selectPotPfs,
          currentPotPfs.map((pf) => ({ ...pf, amount: (pf.amount ?? 0) + 1 })),
        ],
      ]);
      rerender();

      expect(mockPotPfsToPrizeFunds).toHaveBeenCalledTimes(1);
      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);
    });

    it("keeps the user's edits when Redux data changes", async () => {
      const { user, rerender, currentPotPfs, populatedRows } = setup(
        lastGamePotOptions(),
      );

      await enterExpenses(user, "25");

      overrideSelectors([
        [selectPotPfs, currentPotPfs.map((pf) => ({ ...pf }))],
      ]);
      rerender();

      expect(getExpensesInput()).toHaveValue("25.00");
      expect(getPrizeFundInput()).toHaveValue("975");
      expect(getLatestGridProps()?.rows).toEqual(populatedRows);
    });

    /*
     * The layout keeps the page mounted if it fetches the route tournament
     * again. The page ignores the tournament's load status, so the form
     * stays, with no Loading modal, the grid is not remounted, and the page
     * does not reinitialize when the new copy of the tournament arrives.
     */
    it("does not reinitialize or remount the grid when the tournament refreshes", async () => {
      const { user, rerender, populatedRows, tmntData } = setup(
        lastGamePotOptions(),
      );

      await enterExpenses(user, "25");

      // Refresh starts.
      overrideSelectors([[getTmntFullDataLoadStatus, "loading"]]);
      rerender();

      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      expect(getExpensesInput()).toHaveValue("25.00");
      expect(getGridMountCount()).toBe(1);

      // Refresh finishes with a new copy of the same tournament data.
      overrideSelectors([
        [selectTmntFullData, cloneDeep(tmntData)],
        [getTmntFullDataLoadStatus, "succeeded"],
      ]);
      rerender();

      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      expect(getGridMountCount()).toBe(1);
      expect(mockPopulatePfRows).toHaveBeenCalledTimes(1);

      expect(getExpensesInput()).toHaveValue("25.00");
      expect(getPrizeFundInput()).toHaveValue("975");
      expect(getLatestGridProps()?.rows).toEqual(populatedRows);
    });
  });
});
