// test/app/(private)/dataEntry/[tmntId]/prizeFund/pot/potPfPage.testSetup.tsx
// setup for tests for src/app/(private)/dataEntry/[tmntId]/prizeFund/pot/[potId]/page.tsx
// (PotPrizeFundGrid is mocked here; potPrizeFundGrid.test.tsx tests the real wrapper)
//
// The page is rendered without its layouts. In the app:
// - dataEntry/[tmntId]/layout.tsx validates tmntId, fetches the tournament,
//   shows its loading state and errors, and renders the page only after the
//   tournament has loaded
// - prizeFund/pot/[potId]/layout.tsx validates potId
// Invalid IDs never reach the page, so they are tested with the layouts:
// see dataEntryLayout.test, prizeFundIdLayout.test and potPfLayout.test.
//
// Here the mocked Redux state stands in for what the layouts leave behind:
// by default the route tournament with loadStatus "succeeded".
//
// IMPORTANT: page test files must NOT import page.tsx, potPrizeFundGrid or
// prizeFundGrid directly. The jest.mock() calls below take effect when this
// file is loaded, so the page must be loaded through this file. Use setup()
// to render and setup().rerender() to re-render.

import React from "react";
import { act, render, screen, type RenderResult } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useRouter } from "next/navigation";
import type {
  potCategoriesTypes,
  potPfType,
  prizeFundEntryRow,
  prizeFundType,
  tmntFullType
} from "@/lib/types/types";
import type {
  PrizeFundGridHandle,
} from "@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundGrid";
import type { AppDispatch, RootState } from "@/redux/store";
import { fetchPotPfs } from "@/redux/features/potPfs/potPfsSlice";
import { fetchTmntFullData } from "@/redux/features/tmntFullData/tmntFullDataSlice";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { populatePfRows } from "@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundRows";
import { potPfsToPrizeFunds } from "@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/convertPfTypes";
import { getPotName } from "@/lib/getName";
import { btDbUuid } from "@/lib/uuid";
import { ptGame } from "@/lib/validation/constants";
import PotPrizeFundEntry from "@/app/(private)/dataEntry/[tmntId]/prizeFund/pot/[potId]/page";
import {
  tmntId as defaultTmntId,
  potId1 as defaultPotId,
  mockPotPfs,
  mockPot1PerGamePrizeFund,
  mockTmntFullData,
} from "../../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import cloneDeep from "lodash/cloneDeep";

type MockRootState = {
  potPfs: {
    potPfs: potPfType[];
    requestedTmntId: string;
    loadStatus: string;
    error: string | null;
  };
  tmntFullData: {
    tmntFullData: tmntFullType | null;
    loadStatus: string;
    error: string | null;
  };
};

/**
 * Props captured from the mocked PotPrizeFundGrid.
 *
 * Matches PotPrizeFundGridProps, so page tests can invoke these callbacks
 * without rendering the generic PrizeFundGrid or the Syncfusion grid.
 */
export type MockPotPrizeFundGridProps = {
  rows: prizeFundEntryRow[];
  setRows: React.Dispatch<
    React.SetStateAction<prizeFundEntryRow[]>
  >;
  potId: string;
  totalPrizeFund: number;
  enableEditing?: boolean;
  gridDataWasChanged: boolean;
  onGridDataChanged: () => void;
  onGridDataReset: () => void;
  onNavigateAfterSave?: () => void;
  onBack: () => void;
  onSaveComplete?: (
    savedRows: prizeFundEntryRow[],
  ) => void;
  onCancel?: () => void;
};

export type MockConfirmModalProps = {
  show: boolean;
  title: string;
  message: string;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
};

export type SetupOptions = {
  tmntId?: string;

  /*
   * Route pot id. Defaults to potId1, a pot in mockTmntFullData.
   * A valid potId that is not in tmntData.pots shows "Pot not found"
   * (getPotName is not called for it). The format of potId is checked by
   * the layout, not the page.
   */
  potId?: string;

  /* What the mocked getPotName returns for a pot that exists. */
  potName?: string;
  potType?: potCategoriesTypes;

  potPfs?: potPfType[];

  /*
   * Pass null to simulate tournament data that has not been loaded yet.
   * The layout prevents this in the app; it tests the page's own check
   * that Redux holds the route tournament.
   */
  tmntData?: tmntFullType | null;

  potPfsRequestedTmntId?: string;
  potPfsLoadStatus?: string;

  /*
   * Tournament slice state. The page does not read these (the layout shows
   * the tournament's loading state and errors); tests use them to check
   * that the page leaves both to the layout.
   */
  tmntLoadStatus?: string;

  potPfsError?: string | null;
  tmntError?: string | null;

  prizeFunds?: prizeFundType[];
  populatedRows?: prizeFundEntryRow[];

  confirmLeavePage?: boolean;
};

/**
 * Values the page should show after it initializes.
 * See calcExpectedPotValues().
 */
export type ExpectedPotValues = {
  isGamePot: boolean;
  games: number;
  entryFees: number;
  recordedExpenses: number;
  expenses: number;
  prizeFund: number;
  perGame: number;
  gridTotalPrizeFund: number;
  numCashers: number;
  numPlayers: number;
};

/******************
 * Exported mocks *
 ******************/

// Redux
export const mockDispatch = jest.fn();

// Router
export const mockPush = jest.fn();

// Redux thunks
export const mockFetchPotPfs = jest.mocked(fetchPotPfs);
/** The page never dispatches this (the layout does); tests assert that. */
export const mockFetchTmntFullData = jest.mocked(fetchTmntFullData);

// Helper functions
export const mockPotPfsToPrizeFunds = jest.mocked(potPfsToPrizeFunds);
export const mockPopulatePfRows = jest.mocked(populatePfRows);
export const mockGetPotName = jest.mocked(getPotName);

// Hooks
export const mockUseUnsavedChangesGuard =
  jest.mocked(useUnsavedChangesGuard);

// Misc.
export const mockBtDbUuid = jest.mocked(btDbUuid);
export const mockWindowConfirm = jest.fn();

/********************************************************
 * State shared with the jest.mock() factories.          *
 *                                                       *
 * Names start with "mock" so babel-jest's hoisting      *
 * check allows the factories to reference them.         *
 ********************************************************/

let mockLatestGridProps:
  | MockPotPrizeFundGridProps
  | null = null;

let mockLatestConfirmModalProps:
  | MockConfirmModalProps
  | null = null;

/**
 * Represents the rows currently inside the mocked Syncfusion grid.
 *
 * This simulates PrizeFundGrid.getCurrentRows(), which may contain edits
 * that have not yet been pushed into React state.
 */
let mockCurrentGridRows: prizeFundEntryRow[] = [];

/**
 * Number of times the mocked grid has mounted.
 *
 * The page changes the grid's key on Cancel, which remounts the grid.
 * Tests can compare this count before and after Cancel.
 */
let mockGridMountCount = 0;

export const getLatestGridProps =
  (): MockPotPrizeFundGridProps | null =>
    mockLatestGridProps;

export const getLatestRows = (): prizeFundEntryRow[] =>
  mockLatestGridProps?.rows ?? [];

/**
 * Replaces the rows stored inside the mocked Syncfusion grid.
 *
 * Use this helper to simulate unsaved grid edits.
 */
export const setCurrentGridRows = (
  rows: prizeFundEntryRow[],
): void => {
  mockCurrentGridRows = rows.map((row) => ({
    ...row,
  }));
};

/**
 * Returns a copy of the rows currently stored inside the mocked grid.
 */
export const getCurrentGridRows = (): prizeFundEntryRow[] =>
  mockCurrentGridRows.map((row) => ({
    ...row,
  }));

export const getLatestConfirmModalProps =
  (): MockConfirmModalProps | null =>
    mockLatestConfirmModalProps;

export const getGridMountCount = (): number =>
  mockGridMountCount;

/****************
 * Module mocks *
 ****************/

/*
 * Every "@/app/..." path below must include the (private) route group.
 * A path without it does not resolve, and Jest fails every test file
 * that uses this setup.
 */

jest.mock("react-redux", () => ({
  __esModule: true,
  useDispatch: jest.fn(),
  useSelector: jest.fn(),
}));

jest.mock("next/navigation", () => ({
  __esModule: true,
  useParams: jest.fn(),
  useRouter: jest.fn(),
}));

jest.mock("@/lib/getName", () => ({
  __esModule: true,
  getPotName: jest.fn(),
}));

jest.mock(
  "@/redux/features/potPfs/potPfsSlice",
  () => ({
    __esModule: true,

    fetchPotPfs: jest.fn(
      (tmntId: string) => ({
        type: "potPfs/fetchPotPfs",
        payload: tmntId,
      }),
    ),

    selectPotPfs: (
      state: MockRootState,
    ): potPfType[] =>
      state.potPfs.potPfs,

    getPotPfsRequestedTmntId: (
      state: MockRootState,
    ): string =>
      state.potPfs.requestedTmntId,

    getPotPfsLoadStatus: (
      state: MockRootState,
    ): string =>
      state.potPfs.loadStatus,

    getPotPfsError: (
      state: MockRootState,
    ): string | null =>
      state.potPfs.error,
  }),
);

/*
 * The page reads only selectTmntFullData. fetchTmntFullData and the
 * load-status / error selectors stay mocked so tests can check the page
 * never uses them.
 */
jest.mock(
  "@/redux/features/tmntFullData/tmntFullDataSlice",
  () => ({
    __esModule: true,

    fetchTmntFullData: jest.fn(
      (tmntId: string) => ({
        type: "tmntFullData/fetchTmntFullData",
        payload: tmntId,
      }),
    ),

    selectTmntFullData: (
      state: MockRootState,
    ): tmntFullType | null =>
      state.tmntFullData.tmntFullData,

    getTmntFullDataLoadStatus: (
      state: MockRootState,
    ): string =>
      state.tmntFullData.loadStatus,

    getTmntFullDataError: (
      state: MockRootState,
    ): string | null =>
      state.tmntFullData.error,
  }),
);

jest.mock(
  "@/hooks/useUnsavedChangesGuard",
  () => ({
    __esModule: true,
    useUnsavedChangesGuard: jest.fn(),
  }),
);

jest.mock(
  "@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundRows",
  () => ({
    __esModule: true,
    populatePfRows: jest.fn(),
  }),
);

jest.mock(
  "@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/convertPfTypes",
  () => ({
    __esModule: true,
    potPfsToPrizeFunds: jest.fn(),
  }),
);

jest.mock("@/lib/uuid", () => ({
  __esModule: true,
  btDbUuid: jest.fn(),
}));

jest.mock(
  "@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/pot/potPrizeFundGrid",
  () => {
    const React = require("react");

    const MockPotPrizeFundGrid = React.forwardRef(
      (
        props: MockPotPrizeFundGridProps,
        ref: React.Ref<PrizeFundGridHandle>,
      ) => {
        mockLatestGridProps = props;

        // count mounts; the page remounts the grid on Cancel
        React.useEffect(() => {
          mockGridMountCount++;
        }, []);

        /*
         * Keep the mocked grid rows synchronized with rows received from
         * the page.
         *
         * mockCurrentGridRows can later be changed by setCurrentGridRows()
         * to simulate unsaved Syncfusion batch edits.
         */
        React.useEffect(() => {
          mockCurrentGridRows = props.rows.map((row) => ({
            ...row,
          }));
        }, [props.rows]);

        /*
         * Expose the same public method as the real PrizeFundGrid.
         *
         * The page calls getCurrentRows() before adding or removing cashers
         * so it can preserve edits that still exist only inside Syncfusion.
         */
        React.useImperativeHandle(ref, () => ({
          getCurrentRows: () =>
            mockCurrentGridRows.map((row) => ({
              ...row,
            })),
        }));

        /*
         * Like the real grid, Cancel is enabled only when data has changed.
         */
        const cancelDisabled = !props.gridDataWasChanged;

        /*
         * id="potPfGrid" and the "_undo_all" button id match the DOM the
         * real Syncfusion grid renders. The page's mousedown capture looks
         * for '#potPfGrid [id$="undo_all"]' to discard a typed
         * Cashers/Expenses value when the user clicks Cancel.
         *
         * Tab order: the inputs after Expenses (Prize Fund, Per Game) are
         * disabled, so Tab from Expenses lands on the first grid button.
         * Keep Cancel after "Grid Changed" so tabbing out of Expenses is
         * not treated as a move to Cancel.
         */
        return (
          <div id="potPfGrid" data-testid="mock-pot-prize-fund-grid">
            <div data-testid="mock-grid-row-count">
              {props.rows.length}
            </div>

            <div data-testid="mock-grid-total-prize-fund">
              {props.totalPrizeFund}
            </div>

            <div data-testid="mock-grid-data-was-changed">
              {String(props.gridDataWasChanged)}
            </div>

            <button
              type="button"
              onClick={props.onGridDataChanged}
            >
              Grid Changed
            </button>

            <button
              type="button"
              onClick={props.onGridDataReset}
            >
              Grid Reset
            </button>

            {/*
              Simulates the grid's Cancel toolbar button after the user
              confirms. The real PrizeFundGrid's confirmYes() calls
              onGridDataReset() and then onCancel().
            */}
            <button
              type="button"
              id="potPfGrid_undo_all"
              aria-disabled={cancelDisabled ? "true" : "false"}
              onClick={() => {
                if (cancelDisabled) return;
                props.onGridDataReset?.();
                props.onCancel?.();
              }}
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={props.onBack}
            >
              Back
            </button>

            <button
              type="button"
              onClick={() => {
                props.onSaveComplete?.(
                  mockCurrentGridRows.map((row) => ({
                    ...row,
                  })),
                );
              }}
            >
              Save Complete
            </button>

            <button
              type="button"
              onClick={() => props.onNavigateAfterSave?.()}
            >
              Navigate After Save
            </button>
          </div>
        );
      },
    );

    MockPotPrizeFundGrid.displayName =
      "MockPotPrizeFundGrid";

    return {
      __esModule: true,
      default: MockPotPrizeFundGrid,
    };
  },
);

jest.mock(
  "@/components/modal/waitModal",
  () => ({
    __esModule: true,

    default: ({
      show,
      message,
    }: {
      show: boolean;
      message: string;
    }) => {
      if (!show) {
        return null;
      }

      return (
        <div role="status">
          {message}
        </div>
      );
    },
  }),
);

jest.mock(
  "@/components/modal/confirmModal",
  () => ({
    __esModule: true,

    default: (
      props: MockConfirmModalProps,
    ) => {
      mockLatestConfirmModalProps = props;

      if (!props.show) {
        return null;
      }

      return (
        <div
          role="dialog"
          aria-label="confirm-modal"
        >
          <div>{props.title}</div>
          <div>{props.message}</div>

          <button
            type="button"
            onClick={() => {
              void props.onConfirm();
            }}
          >
            Yes
          </button>

          <button
            type="button"
            onClick={props.onCancel}
          >
            No
          </button>
        </div>
      );
    },
  }),
);

jest.mock(
  "@/components/currency/eaCurrencyInput",
  () => ({
    __esModule: true,

    default: ({
      id,
      name,
      value,
      disabled,
      className,
      onBlur,
      onChange,
    }: {
      id: string;
      name: string;
      value: number | string;
      disabled?: boolean;
      className?: string;
      onBlur?: React.FocusEventHandler<HTMLInputElement>;
      onChange?: React.ChangeEventHandler<HTMLInputElement>;
    }) => (
      <input
        type="text"
        id={id}
        name={name}
        value={value}
        disabled={disabled}
        className={className}
        onBlur={onBlur}
        onChange={onChange}
        readOnly={!onChange}
      />
    ),
  }),
);

/**************************
 * Expected-value helpers *
 **************************/

/**
 * Returns a pot money record's amount, or 0 if there is none.
 * Uses the same lookup as the page.
 */
export const getPotMoneyAmount = (
  tmntData: tmntFullType | null,
  potId: string,
  category: "ENTRIES" | "EXPENSES" | "PRIZEFUND",
): number => {
  const flow = category === "ENTRIES" ? "IN" : "OUT";
  return (
    tmntData?.moneys?.find(
      (money) =>
        money.category === category &&
        money.flow === flow &&
        money.pot_id === potId &&
        money.brkt_id === null &&
        money.elim_id === null,
    )?.amount ?? 0
  );
};

/**
 * Balances expenses the same way the page does.
 *
 * For a game pot, the cents lost when the prize fund is split across games
 * move into expenses, so fees = expenses + perGame * games exactly.
 *
 * Example: fees 100, expenses 0, 3 games
 *   -> { expenses: 0.01, prizeFund: 99.99, perGame: 33.33 }
 *
 * Use it to work out the expected values after a user enters expenses.
 */
export const balancePotExpenses = (
  fees: number,
  expenses: number,
  games: number,
  isGamePot: boolean,
): { expenses: number; prizeFund: number; perGame: number } => {
  const feesCents = Math.round(fees * 100);
  const expensesCents = Math.round(expenses * 100);
  const prizeFundCents = feesCents - expensesCents;

  if (!isGamePot || games <= 0) {
    return {
      expenses: expensesCents / 100,
      prizeFund: prizeFundCents / 100,
      perGame: 0,
    };
  }

  const perGameCents = Math.floor(prizeFundCents / games);

  return {
    expenses: (feesCents - perGameCents * games) / 100,
    prizeFund: (perGameCents * games) / 100,
    perGame: perGameCents / 100,
  };
};

/**
 * Calculates the values the page should show after it initializes.
 *
 * Initial expenses:
 * - saved rows: fees minus the saved payout
 *   (a game pot's rows are for one game, so the sum is multiplied by games)
 * - no saved rows: the pot's EXPENSES money record, limited to 0..fees
 * then balanced by balancePotExpenses().
 *
 * numCashers mirrors page.tsx: the number of saved rows for the pot,
 * or 1 when none are saved (numCashers = Math.max(potPfs.length, 1)).
 */
export const calcExpectedPotValues = ({
  tmntData,
  potId,
  potPfs,
}: {
  tmntData: tmntFullType | null;
  potId: string;
  potPfs: potPfType[];
}): ExpectedPotValues => {
  const pot = tmntData?.pots?.find((p) => p.id === potId);
  const isGamePot = pot?.pot_type === ptGame;
  const games = tmntData?.events?.[0]?.games ?? 0;

  const entryFees = getPotMoneyAmount(tmntData, potId, "ENTRIES");
  const recordedExpenses = getPotMoneyAmount(tmntData, potId, "EXPENSES");

  const currentPotPfs = potPfs.filter((pf) => pf.pot_id === potId);
  const savedPrizesTotal = currentPotPfs.reduce(
    (sum, pf) => sum + (pf.amount ?? 0),
    0,
  );
  const savedAllGamesPrizes = isGamePot
    ? savedPrizesTotal * games
    : savedPrizesTotal;

  const unbalancedExpenses =
    currentPotPfs.length > 0
      ? Math.max(entryFees - savedAllGamesPrizes, 0)
      : Math.min(Math.max(recordedExpenses, 0), Math.max(entryFees, 0));

  const balanced = balancePotExpenses(
    entryFees,
    unbalancedExpenses,
    games,
    isGamePot,
  );

  const numPlayers =
    tmntData?.potEntries?.filter((entry) => entry.pot_id === potId).length ??
    0;

  return {
    isGamePot,
    games,
    entryFees,
    recordedExpenses,
    expenses: balanced.expenses,
    prizeFund: balanced.prizeFund,
    perGame: balanced.perGame,
    gridTotalPrizeFund: isGamePot ? balanced.perGame : balanced.prizeFund,
    numCashers: Math.max(currentPotPfs.length, 1),
    numPlayers,
  };
};

/********************
 * Test data makers *
 ********************/

/**
 * Converts the mocked pot prize funds to the generic prize-fund type
 * expected by the page's conversion helper.
 */
export const makePrizeFunds = (
  potPfs: potPfType[] = mockPotPfs,
): prizeFundType[] => {
  return potPfs.map((potPf) => ({
    id: potPf.id,
    parent_id: potPf.pot_id,
    position: potPf.position,
    amount: potPf.amount,
  }));
};

/**
 * Returns copies of the pot prize funds, all assigned to potId.
 */
export const makePotPfsForPot = (
  potId: string,
  potPfs: potPfType[] = mockPotPfs,
): potPfType[] =>
  potPfs.map((pf) => ({
    ...pf,
    pot_id: potId,
  }));

/**
 * Returns copies of the pot prize funds in which none belong to
 * currentPotId. Use it to test a pot with no saved rows.
 */
export const makePotPfsForDifferentPot = (
  currentPotId: string,
  potPfs: potPfType[] = mockPotPfs,
): potPfType[] =>
  potPfs.map((pf) => ({
    ...pf,
    pot_id:
      pf.pot_id === currentPotId
        ? "different-pot-id"
        : pf.pot_id,
  }));

/**
 * Creates the generic rows returned by the mocked populatePfRows().
 *
 * totalPrizeFund is the grid total used for the percentages:
 * - Game pots: the per-game prize fund
 * - Last Game and Series pots: the total prize fund
 *
 * setup() passes the grid total calculated by calcExpectedPotValues().
 * The defaults assume pot 1, a Game pot, as in the mock tournament data.
 */
export const makeRows = (
  potPfs: potPfType[] = mockPotPfs,
  totalPrizeFund: number = mockPot1PerGamePrizeFund,
): prizeFundEntryRow[] => {
  return potPfs.map((potPf) => ({
    id: potPf.id,
    parent_id: potPf.pot_id,
    position: potPf.position!,
    amount: potPf.amount!,
    percentage:
      totalPrizeFund > 0
        ? potPf.amount! / totalPrizeFund
        : 0,
  }));
};

/****************
 * page queries *
 ****************/

/** Queries the page for the Per Game input (only shown for game pots). */
export const queryPerGame = () =>
  screen.queryByLabelText("Per Game");

export const getCashersInput = () =>
  screen.getByLabelText("Cashers") as HTMLInputElement;

export const getExpensesInput = () =>
  screen.getByLabelText("Expenses") as HTMLInputElement;

export const getPrizeFundInput = () =>
  screen.getByLabelText("Prize Fund") as HTMLInputElement;

/**
 * The Cashers error message element.
 *
 * Check "no error" with toBeEmptyDOMElement(), not
 * toHaveTextContent(""): an empty string matches any text.
 */
export const getCashersError = () =>
  screen.getByTestId("dangerCashers");

/** The mocked grid's Cancel toolbar button. */
export const getGridCancelButton = () =>
  screen.getByRole("button", { name: "Cancel" });

/***********
 * setup() *
 ***********/

export const setup = ({
  tmntId = defaultTmntId,
  potId = defaultPotId,

  potPfs: suppliedPotPfs = mockPotPfs,
  tmntData: suppliedTmntData = mockTmntFullData,

  potPfsRequestedTmntId: suppliedPotPfsRequestedTmntId,

  potPfsLoadStatus = "succeeded",
  tmntLoadStatus = "succeeded",

  potPfsError = null,
  tmntError = null,

  prizeFunds: suppliedPrizeFunds,
  populatedRows: suppliedPopulatedRows,

  potName = "Mock Pot",
  potType,

  confirmLeavePage = true,
}: SetupOptions = {}): {
  user: ReturnType<typeof userEvent.setup>;
  view: RenderResult;

  /*
   * Re-renders the page with the same mocked state. Use this instead of
   * importing page.tsx into a test file (see the note at the top).
   */
  rerender: () => void;

  tmntId: string;
  potId: string;
  potPfsRequestedTmntId: string;
  runTmntUrl: string;

  potPfs: potPfType[];
  currentPotPfs: potPfType[];
  tmntData: tmntFullType | null;
  prizeFunds: prizeFundType[];
  populatedRows: prizeFundEntryRow[];
  expected: ExpectedPotValues;

  triggerGridDataChanged: () => void;
  triggerGridDataReset: () => void;
  triggerGridCancel: () => void;
  triggerSaveComplete: (
    savedRows?: prizeFundEntryRow[],
  ) => void;
  triggerNavigateAfterSave: () => void;
  triggerBack: () => void;
} => {
  const user = userEvent.setup();

  const potPfsRequestedTmntId = suppliedPotPfsRequestedTmntId ?? tmntId;

  /*
   * Redux contains all pot prize-fund rows for the tournament.
   * Clone them so individual tests cannot mutate shared mock data.
   */
  const potPfs = cloneDeep(suppliedPotPfs);

  /*
   * The page filters the tournament-level Redux data to the currently
   * selected pot before initializing its editable prize-fund rows.
   */
  const currentPotPfs = potPfs.filter(
    (potPf) => potPf.pot_id === potId,
  );

  const tmntData = cloneDeep(suppliedTmntData);

  if (potType !== undefined) {
    if (!tmntData) {
      throw new Error("setup(): the potType override requires tmntData");
    }

    const selectedPot = tmntData.pots.find(
      (pot) => pot.id === potId,
    );

    if (!selectedPot) {
      throw new Error(`setup(): no pot ${potId} in tmntData`);
    }

    selectedPot.pot_type = potType;
  }

  // values the page should show once it initializes
  const expected = calcExpectedPotValues({ tmntData, potId, potPfs });

  const prizeFunds =
    suppliedPrizeFunds ??
    makePrizeFunds(currentPotPfs);

  const populatedRows =
    suppliedPopulatedRows ??
    makeRows(currentPotPfs, expected.gridTotalPrizeFund);

  // Run Tournament page: src/app/(private)/dataEntry/[tmntId]/runTmnt/page.tsx
  const runTmntUrl = `/dataEntry/${tmntId}/runTmnt`;

  const mockState: MockRootState = {
    potPfs: {
      potPfs,
      requestedTmntId: potPfsRequestedTmntId,
      loadStatus: potPfsLoadStatus,
      error: potPfsError,
    },

    tmntFullData: {
      tmntFullData: tmntData,
      loadStatus: tmntLoadStatus,
      error: tmntError,
    },
  };

  jest.mocked(useParams).mockReturnValue({
    tmntId,
    potId,
  });

  jest.mocked(useRouter).mockReturnValue({
    push: mockPush,
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  } as unknown as ReturnType<typeof useRouter>);

  jest.mocked(useDispatch).mockReturnValue(
    mockDispatch as AppDispatch,
  );

  jest.mocked(useSelector).mockImplementation(
    (
      selector: (
        state: RootState,
      ) => unknown,
    ) =>
      selector(
        mockState as unknown as RootState,
      ),
  );

  mockPotPfsToPrizeFunds.mockReturnValue(
    prizeFunds,
  );

  mockPopulatePfRows.mockReturnValue(
    populatedRows,
  );

  mockGetPotName.mockReturnValue(
    potName,
  );

  /*
   * The mocked grid re-syncs from props.rows after each render, so this
   * only matters for tests that inspect getCurrentGridRows() before the
   * page finishes initializing.
   */
  setCurrentGridRows(populatedRows);

  mockWindowConfirm.mockReturnValue(
    confirmLeavePage,
  );

  const view = render(
    <PotPrizeFundEntry />,
  );

  return {
    user,
    view,
    rerender: (): void => {
      view.rerender(<PotPrizeFundEntry />);
    },

    tmntId,
    potId,
    potPfsRequestedTmntId,
    runTmntUrl,

    potPfs,
    currentPotPfs,
    tmntData,
    prizeFunds,
    populatedRows,
    expected,

    triggerGridDataChanged,
    triggerGridDataReset,
    triggerGridCancel,
    // defaults to the rows populatePfRows() returned for this setup
    triggerSaveComplete: (
      savedRows: prizeFundEntryRow[] = populatedRows,
    ) => triggerSaveComplete(savedRows),
    triggerNavigateAfterSave,
    triggerBack,
  };
};

/************************
 * Common test helpers  *
 ************************/

/**
 * Resets all shared mocks and captured props before each test.
 */
export const standardBeforeEach = (): void => {
  jest.restoreAllMocks();
  jest.clearAllMocks();

  mockLatestGridProps = null;
  mockLatestConfirmModalProps = null;
  mockCurrentGridRows = [];
  mockGridMountCount = 0;

  /*
   * Re-apply the thunk implementations. Depending on the Jest version,
   * restoreAllMocks() can wipe implementations of jest.fn() mocks created
   * in jest.mock() factories, which would make fetchPotPfs() /
   * fetchTmntFullData() return undefined.
   */
  mockFetchPotPfs.mockImplementation(
    (tmntId) =>
      ({
        type: "potPfs/fetchPotPfs",
        payload: tmntId,
      }) as unknown as ReturnType<typeof fetchPotPfs>,
  );

  mockFetchTmntFullData.mockImplementation(
    (tmntId) =>
      ({
        type: "tmntFullData/fetchTmntFullData",
        payload: tmntId,
      }) as unknown as ReturnType<typeof fetchTmntFullData>,
  );

  jest
    .spyOn(window, "confirm")
    .mockImplementation(mockWindowConfirm);

  mockWindowConfirm.mockReturnValue(true);

  let uuidCounter = 1;

  mockBtDbUuid.mockImplementation(
    (prefix: string): string => {
      const suffix = uuidCounter
        .toString()
        .padStart(32, "0");

      uuidCounter++;

      return `${prefix}_${suffix}`;
    },
  );
};

export const triggerGridDataChanged =
  (): void => {
    act(() => {
      mockLatestGridProps
        ?.onGridDataChanged();
    });
  };

export const triggerGridDataReset =
  (): void => {
    act(() => {
      mockLatestGridProps
        ?.onGridDataReset();
    });
  };

/**
 * Simulates the user confirming the grid's Cancel toolbar button.
 *
 * The real PrizeFundGrid calls onGridDataReset() and then onCancel().
 * This skips the mousedown, so the page's blur handlers are not involved;
 * use user.click(getGridCancelButton()) to test the full click.
 */
export const triggerGridCancel =
  (): void => {
    act(() => {
      mockLatestGridProps?.onGridDataReset();
      mockLatestGridProps?.onCancel?.();
    });
  };

export const triggerSaveComplete = (
  savedRows?: prizeFundEntryRow[],
): void => {
  act(() => {
    const rows =
      savedRows ??
      mockLatestGridProps?.rows ??
      [];

    mockLatestGridProps?.onSaveComplete?.(
      rows.map((row) => ({
        ...row,
      })),
    );
  });
};

export const triggerNavigateAfterSave =
  (): void => {
    act(() => {
      mockLatestGridProps
        ?.onNavigateAfterSave?.();
    });
  };

export const triggerBack = (): void => {
  act(() => {
    mockLatestGridProps?.onBack();
  });
};

export const confirmRemoveCashers = async (
  user: ReturnType<typeof userEvent.setup>,
): Promise<void> => {
  await user.click(
    screen.getByRole("button", {
      name: "Yes",
    }),
  );
};

export const cancelRemoveCashers = async (
  user: ReturnType<typeof userEvent.setup>,
): Promise<void> => {
  await user.click(
    screen.getByRole("button", {
      name: "No",
    }),
  );
};
