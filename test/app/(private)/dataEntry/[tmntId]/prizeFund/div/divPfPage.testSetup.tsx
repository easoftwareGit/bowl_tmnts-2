// test/app/(private)/dataEntry/[tmntId]/prizeFund/div/divPfPage.testSetup.tsx
// setup for tests for src/app/(private)/dataEntry/[tmntId]/prizeFund/div/[divId]/page.tsx
// (DivPrizeFundGrid is mocked here; divPrizeFundGrid.test.tsx tests the real wrapper)
//
// The page is rendered without its layouts. In the app:
// - dataEntry/[tmntId]/layout.tsx validates tmntId, fetches the tournament
//   and renders the page only after it loads
// - prizeFund/div/[divId]/layout.tsx validates divId
// Invalid IDs never reach the page, so they are tested with the layouts:
// see dataEntryLayout.test, prizeFundIdLayout.test and divPfLayout.test.
//
// Here the mocked Redux state stands in for what the layouts leave behind.
// By default that is the route tournament with loadStatus "succeeded".

import React from "react";
import { act, render, screen, type RenderResult } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useRouter } from "next/navigation";
import type {
  divPfType,
  prizeFundEntryRow,
  prizeFundType,
  tmntFullType,
} from "@/lib/types/types";
import type { PrizeFundGridHandle } from "@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundGrid";
import type { AppDispatch, RootState } from "@/redux/store";
import { fetchDivPfs } from "@/redux/features/divPfs/divPfsSlice";
import { fetchTmntFullData } from "@/redux/features/tmntFullData/tmntFullDataSlice";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { populatePfRows } from "@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundRows";
import { divPfsToPrizeFunds } from "@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/convertPfTypes";
import { btDbUuid } from "@/lib/uuid";
import DivPrizeFundEntry from "@/app/(private)/dataEntry/[tmntId]/prizeFund/div/[divId]/page";
import {
  tmntId as defaultTmntId,
  divId1 as defaultDivId,
  mockDivPfs,
  mockTmntFullData,
} from "../../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

type MockRootState = {
  divPfs: {
    divPfs: divPfType[];
    requestedTmntId: string;
    loadStatus: string;
    error: string | null;
  };
  tmntFullData: {
    tmntFullData: tmntFullType;
    loadStatus: string;
    error: string | null;
  };
};

/**
 * Props captured from the mocked DivPrizeFundGrid.
 *
 * Page tests can invoke these callbacks without rendering the generic
 * PrizeFundGrid or the Syncfusion grid.
 */
export type MockDivPrizeFundGridProps = {
  rows: prizeFundEntryRow[];
  setRows: React.Dispatch<React.SetStateAction<prizeFundEntryRow[]>>;
  divId: string;
  totalPrizeFund: number;
  enableEditing?: boolean;
  gridDataWasChanged: boolean;
  onGridDataChanged: () => void;
  onGridDataReset: () => void;
  onNavigateAfterSave: () => void;
  onBack: () => void;
  onCancel: () => void;
  onSaveComplete: (savedRows: prizeFundEntryRow[]) => void;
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

  /**
   * Route division id. Defaults to divId1, a division in mockTmntFullData.
   * A valid divId that is not in tmntData.divs shows "Division not found".
   * The format of divId is checked by the layout, not the page.
   */
  divId?: string;

  /** All division prize-fund rows stored in Redux for the tournament. */
  divPfs?: divPfType[];

  tmntData?: tmntFullType;

  /**
   * Tournament id associated with the loaded division prize funds.
   *
   * Defaults to the route tournament id. Tests can override this to
   * verify that prize funds from another tournament do not initialize
   * the page.
   */
  divPfsRequestedTmntId?: string;

  divPfsLoadStatus?: string;

  /**
   * Tournament slice state. The page does not read these (the layout shows
   * the tournament's loading state and errors); tests use them to check
   * that the page leaves both to the layout.
   */
  tmntLoadStatus?: string;

  divPfsError?: string | null;
  tmntError?: string | null;

  prizeFunds?: prizeFundType[];
  populatedRows?: prizeFundEntryRow[];

  confirmLeavePage?: boolean;
};

/******************
 * Exported mocks *
 ******************/

// Redux
export const mockDispatch = jest.fn();

// Router
export const mockPush = jest.fn();

// Redux thunks
export const mockFetchDivPfs = jest.mocked(fetchDivPfs);
/** The page never dispatches this (the layout does); tests assert that. */
export const mockFetchTmntFullData = jest.mocked(fetchTmntFullData);

// Helper functions
export const mockDivPfsToPrizeFunds = jest.mocked(divPfsToPrizeFunds);
export const mockPopulatePfRows = jest.mocked(populatePfRows);

// Hooks
export const mockUseUnsavedChangesGuard = jest.mocked(useUnsavedChangesGuard);

// Misc.
export const mockBtDbUuid = jest.mocked(btDbUuid);
export const mockWindowConfirm = jest.fn();

/*********************
 * Mock module state *
 *********************/

/*
 * These are read and written inside jest.mock factories, so their names
 * must start with "mock" (babel-plugin-jest-hoist rejects other
 * out-of-scope variables in a factory).
 */

let mockLatestGridProps: MockDivPrizeFundGridProps | null = null;
let mockLatestConfirmModalProps: MockConfirmModalProps | null = null;

/**
 * Represents the rows currently inside the mocked Syncfusion grid.
 *
 * This simulates PrizeFundGrid.getCurrentRows(), which may contain edits
 * that have not yet been pushed into React state.
 *
 * The mock grid re-syncs this from props.rows whenever the page passes a
 * new rows array (and on every mount, including the gridKey remount done
 * by Cancel). Call setCurrentGridRows() AFTER the render/state change you
 * want to simulate edits on top of.
 */
let mockCurrentGridRows: prizeFundEntryRow[] = [];

/**
 * When true, the mocked grid's Cancel button renders with
 * aria-disabled="true", which the page's isGridCancelButton() ignores.
 * Set before setup(); reset by standardBeforeEach().
 */
let mockGridCancelDisabled = false;

export const getLatestGridProps = (): MockDivPrizeFundGridProps | null =>
  mockLatestGridProps;

export const getLatestRows = (): prizeFundEntryRow[] =>
  mockLatestGridProps?.rows ?? [];

export const setCurrentGridRows = (rows: prizeFundEntryRow[]): void => {
  mockCurrentGridRows = rows.map((row) => ({ ...row }));
};

export const getCurrentGridRows = (): prizeFundEntryRow[] =>
  mockCurrentGridRows.map((row) => ({ ...row }));

export const setGridCancelDisabled = (disabled: boolean): void => {
  mockGridCancelDisabled = disabled;
};

export const getLatestConfirmModalProps = (): MockConfirmModalProps | null =>
  mockLatestConfirmModalProps;

/****************
 * Module mocks *
 ****************/

const fetchDivPfsImpl = (tmntId: string) => ({
  type: "divPfs/fetchDivPfs",
  payload: tmntId,
});

const fetchTmntFullDataImpl = (tmntId: string) => ({
  type: "tmntFullData/fetchTmntFullData",
  payload: tmntId,
});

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

jest.mock("@/redux/features/divPfs/divPfsSlice", () => ({
  __esModule: true,
  fetchDivPfs: jest.fn((tmntId: string) => ({
    type: "divPfs/fetchDivPfs",
    payload: tmntId,
  })),
  selectDivPfs: (state: MockRootState): divPfType[] => state.divPfs.divPfs,
  getDivPfsRequestedTmntId: (state: MockRootState): string =>
    state.divPfs.requestedTmntId,
  getDivPfsLoadStatus: (state: MockRootState): string =>
    state.divPfs.loadStatus,
  getDivPfsError: (state: MockRootState): string | null => state.divPfs.error,
}));

jest.mock("@/redux/features/tmntFullData/tmntFullDataSlice", () => ({
  __esModule: true,
  fetchTmntFullData: jest.fn((tmntId: string) => ({
    type: "tmntFullData/fetchTmntFullData",
    payload: tmntId,
  })),
  selectTmntFullData: (state: MockRootState): tmntFullType =>
    state.tmntFullData.tmntFullData,
  getTmntFullDataLoadStatus: (state: MockRootState): string =>
    state.tmntFullData.loadStatus,
  getTmntFullDataError: (state: MockRootState): string | null =>
    state.tmntFullData.error,
}));

jest.mock("@/hooks/useUnsavedChangesGuard", () => ({
  __esModule: true,
  useUnsavedChangesGuard: jest.fn(),
}));

jest.mock("@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundRows", () => ({
  __esModule: true,
  populatePfRows: jest.fn(),
}));

jest.mock("@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/convertPfTypes", () => ({
  __esModule: true,
  divPfsToPrizeFunds: jest.fn(),
}));

jest.mock("@/lib/uuid", () => ({
  __esModule: true,
  btDbUuid: jest.fn(),
}));

jest.mock(
  "@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/div/divPrizeFundGrid",
  () => {
    const React = require("react");

    const MockDivPrizeFundGrid = React.forwardRef(
      (
        props: MockDivPrizeFundGridProps,
        ref: React.Ref<PrizeFundGridHandle>,
      ) => {
        mockLatestGridProps = props;

        /*
         * Keep the mocked grid rows synchronized with rows received from
         * the page. setCurrentGridRows() can later change mockCurrentGridRows
         * to simulate unsaved Syncfusion batch edits.
         */
        React.useEffect(() => {
          mockCurrentGridRows = props.rows.map((row) => ({ ...row }));
        }, [props.rows]);

        /*
         * Expose the same public method as the real PrizeFundGrid. The page
         * calls getCurrentRows() before adding or removing cashers so it can
         * preserve edits that still exist only inside Syncfusion.
         */
        React.useImperativeHandle(ref, () => ({
          getCurrentRows: () => mockCurrentGridRows.map((row) => ({ ...row })),
        }));

        /*
         * id="divPfGrid" and the "*_undo_all" Cancel button match the
         * selector used by the page's isGridCancelButton():
         *   '#divPfGrid [id$="undo_all"]'
         * so mousedown-capture and blur-relatedTarget handling can be tested.
         */
        return (
          <div id="divPfGrid" data-testid="mock-div-prize-fund-grid">
            <div data-testid="mock-grid-row-count">{props.rows.length}</div>
            <div data-testid="mock-grid-total-prize-fund">
              {props.totalPrizeFund}
            </div>
            <div data-testid="mock-grid-data-was-changed">
              {String(props.gridDataWasChanged)}
            </div>

            <button type="button" onClick={props.onGridDataChanged}>
              Grid Changed
            </button>
            <button type="button" onClick={props.onGridDataReset}>
              Grid Reset
            </button>
            <button type="button" onClick={props.onBack}>
              Back
            </button>
            <button
              type="button"
              id="divPfGrid_undo_all"
              aria-disabled={mockGridCancelDisabled ? "true" : "false"}
              onClick={() => {
                if (!mockGridCancelDisabled) props.onCancel();
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                props.onSaveComplete(
                  mockCurrentGridRows.map((row) => ({ ...row })),
                );
              }}
            >
              Save Complete
            </button>
            <button type="button" onClick={props.onNavigateAfterSave}>
              Navigate After Save
            </button>
          </div>
        );
      },
    );

    MockDivPrizeFundGrid.displayName = "MockDivPrizeFundGrid";

    return { __esModule: true, default: MockDivPrizeFundGrid };
  },
);

jest.mock("@/components/modal/waitModal", () => ({
  __esModule: true,
  default: ({ show, message }: { show: boolean; message: string }) =>
    show ? <div role="status">{message}</div> : null,
}));

jest.mock("@/components/modal/confirmModal", () => ({
  __esModule: true,
  default: (props: MockConfirmModalProps) => {
    mockLatestConfirmModalProps = props;
    if (!props.show) return null;

    return (
      <div role="dialog" aria-label="confirm-modal">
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
        <button type="button" onClick={props.onCancel}>
          No
        </button>
      </div>
    );
  },
}));

jest.mock("@/components/currency/eaCurrencyInput", () => ({
  __esModule: true,
  default: ({
    id,
    name,
    value,
    disabled,
    className,
  }: {
    id: string;
    name: string;
    value: number;
    disabled?: boolean;
    className?: string;
  }) => (
    <input
      type="text"
      id={id}
      name={name}
      value={value}
      disabled={disabled}
      className={className}
      readOnly
    />
  ),
}));

/********************
 * Test data makers *
 ********************/

/**
 * Mirrors the page's division prize-fund lookup in tmntData.moneys.
 */
export const getDivPrizeFund = (
  tmntData: tmntFullType,
  divId: string,
): number =>
  tmntData.moneys.find(
    (money) =>
      money.div_id === divId &&
      money.category === "PRIZEFUND" &&
      money.flow === "OUT" &&
      money.pot_id === null &&
      money.brkt_id === null &&
      money.elim_id === null,
  )?.amount ?? 0;

/**
 * Mirrors the page's player count: the players entered in the division,
 * not all of the players in the tournament.
 */
export const getDivNumPlayers = (
  tmntData: tmntFullType,
  divId: string,
): number =>
  tmntData.divEntries.filter((entry) => entry.div_id === divId).length;

export const makePrizeFunds = (divPfs: divPfType[]): prizeFundType[] =>
  divPfs.map((divPf) => ({
    id: divPf.id,
    parent_id: divPf.div_id,
    position: divPf.position,
    amount: divPf.amount,
  }));

export const makeRows = (
  divPfs: divPfType[],
  totalPrizeFund: number,
): prizeFundEntryRow[] =>
  divPfs.map((divPf) => ({
    id: divPf.id,
    parent_id: divPf.div_id,
    position: divPf.position!,
    amount: divPf.amount!,
    percentage: totalPrizeFund > 0 ? divPf.amount! / totalPrizeFund : 0,
  }));

/*******************
 * Trigger helpers *
 *******************/

export const triggerGridDataChanged = (): void => {
  act(() => {
    mockLatestGridProps?.onGridDataChanged();
  });
};

export const triggerGridDataReset = (): void => {
  act(() => {
    mockLatestGridProps?.onGridDataReset();
  });
};

/**
 * Calls onSaveComplete. Defaults to the rows the page most recently
 * passed to the grid.
 */
export const triggerSaveComplete = (savedRows?: prizeFundEntryRow[]): void => {
  act(() => {
    const rows = savedRows ?? mockLatestGridProps?.rows ?? [];
    mockLatestGridProps?.onSaveComplete(rows.map((row) => ({ ...row })));
  });
};

export const triggerNavigateAfterSave = (): void => {
  act(() => {
    mockLatestGridProps?.onNavigateAfterSave();
  });
};

export const triggerBack = (): void => {
  act(() => {
    mockLatestGridProps?.onBack();
  });
};

/**
 * Calls onCancel directly (as the real grid does after the user confirms
 * Cancel). To test the blur/mousedown path, click getGridCancelButton()
 * with user-event instead.
 */
export const triggerGridCancel = (): void => {
  act(() => {
    mockLatestGridProps?.onCancel();
  });
};

/***********
 * setup() *
 ***********/

export const setup = ({
  tmntId = defaultTmntId,
  divId = defaultDivId,
  divPfs = mockDivPfs,
  tmntData = mockTmntFullData,
  divPfsRequestedTmntId: suppliedDivPfsRequestedTmntId,
  divPfsLoadStatus = "succeeded",
  tmntLoadStatus = "succeeded",
  divPfsError = null,
  tmntError = null,
  prizeFunds: suppliedPrizeFunds,
  populatedRows: suppliedPopulatedRows,
  confirmLeavePage = true,
}: SetupOptions = {}) => {
  const user = userEvent.setup();
  const runTmntUrl = `/dataEntry/${tmntId}/runTmnt`;

  /*
   * divPfs represents all division prize-fund rows loaded into Redux for
   * the tournament. The page filters those by the route division id.
   */
  const currentDivPfs = divPfs.filter((divPf) => divPf.div_id === divId);
  const divPfsRequestedTmntId = suppliedDivPfsRequestedTmntId ?? tmntId;
  const divPrizeFund = getDivPrizeFund(tmntData, divId);

  const prizeFunds = suppliedPrizeFunds ?? makePrizeFunds(currentDivPfs);
  const populatedRows =
    suppliedPopulatedRows ?? makeRows(currentDivPfs, divPrizeFund);

  const mockState: MockRootState = {
    divPfs: {
      divPfs,
      requestedTmntId: divPfsRequestedTmntId,
      loadStatus: divPfsLoadStatus,
      error: divPfsError,
    },
    tmntFullData: {
      tmntFullData: tmntData,
      loadStatus: tmntLoadStatus,
      error: tmntError,
    },
  };

  jest.mocked(useParams).mockReturnValue({ tmntId, divId });

  jest.mocked(useRouter).mockReturnValue({
    push: mockPush,
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  });

  jest.mocked(useDispatch).mockReturnValue(mockDispatch as AppDispatch);

  jest
    .mocked(useSelector)
    .mockImplementation((selector: (state: RootState) => unknown) =>
      selector(mockState as unknown as RootState),
    );

  mockDivPfsToPrizeFunds.mockReturnValue(prizeFunds);
  mockPopulatePfRows.mockReturnValue(populatedRows);
  mockWindowConfirm.mockReturnValue(confirmLeavePage);

  const view: RenderResult = render(<DivPrizeFundEntry />);

  /**
   * Changes the mocked Redux state and re-renders the page, e.g. to
   * simulate a fetch finishing after the first render:
   *   rerenderWithState({ divPfs: { loadStatus: "succeeded" } })
   *
   * useSelector reads mockState on every render, so mutating it in place
   * is enough. Values not supplied keep their current value.
   */
  const rerenderWithState = (overrides: {
    divPfs?: Partial<MockRootState["divPfs"]>;
    tmntFullData?: Partial<MockRootState["tmntFullData"]>;
  }): void => {
    Object.assign(mockState.divPfs, overrides.divPfs);
    Object.assign(mockState.tmntFullData, overrides.tmntFullData);
    view.rerender(<DivPrizeFundEntry />);
  };

  return {
    user,
    view,

    tmntId,
    divId,
    runTmntUrl,

    divPfsRequestedTmntId,
    divPfs,
    currentDivPfs,
    tmntData,
    divPrizeFund,
    prizeFunds,
    populatedRows,

    triggerGridDataChanged,
    triggerGridDataReset,
    triggerSaveComplete,
    triggerNavigateAfterSave,
    triggerBack,
    triggerGridCancel,

    rerenderWithState,
  };
};

/*****************
 * Element finds *
 *****************/

export const getPlayersInput = (): HTMLInputElement =>
  screen.getByLabelText("Players") as HTMLInputElement;

export const getRatioInput = (): HTMLInputElement =>
  screen.getByLabelText("Cash Ratio. 1 in") as HTMLInputElement;

export const getCalcCashersInput = (): HTMLInputElement =>
  screen.getByLabelText("Calculated Cashers") as HTMLInputElement;

export const getCashersInput = (): HTMLInputElement =>
  screen.getByLabelText("Cashers") as HTMLInputElement;

export const getGridCancelButton = (): HTMLButtonElement =>
  screen.getByRole("button", { name: "Cancel" }) as HTMLButtonElement;

/** Error text under the ratio input ("" when there is no error). */
export const getRatioError = (): string =>
  screen.getByTestId("dangerRatio").textContent ?? "";

/** Error text under the cashers input ("" when there is no error). */
export const getCashersError = (): string =>
  screen.getByTestId("dangerCashers").textContent ?? "";

/** The Remove Cashers confirm dialog, or null when it is closed. */
export const queryRemoveCashersDialog = (): HTMLElement | null =>
  screen.queryByRole("dialog", { name: "confirm-modal" });

/***********************
 * Interaction helpers *
 ***********************/

type User = ReturnType<typeof userEvent.setup>;
type CommitMode = "blur" | "enter" | "none";

const enterValue = async (
  user: User,
  input: HTMLInputElement,
  text: string,
  commit: CommitMode,
): Promise<void> => {
  await user.clear(input);
  if (text !== "") await user.type(input, text);
  if (commit === "enter") await user.keyboard("{Enter}");
  if (commit === "blur") await user.tab();
};

/** Types a ratio and commits it by blur (default), Enter, or not at all. */
export const enterRatio = (
  user: User,
  text: string,
  commit: CommitMode = "blur",
): Promise<void> => enterValue(user, getRatioInput(), text, commit);

/** Types a casher count and commits it by blur (default), Enter, or not at all. */
export const enterCashers = (
  user: User,
  text: string,
  commit: CommitMode = "blur",
): Promise<void> => enterValue(user, getCashersInput(), text, commit);

export const confirmRemoveCashers = async (user: User): Promise<void> => {
  await user.click(screen.getByRole("button", { name: "Yes" }));
};

export const cancelRemoveCashers = async (user: User): Promise<void> => {
  await user.click(screen.getByRole("button", { name: "No" }));
};

/***********************
 * Common test helpers *
 ***********************/

export const standardBeforeEach = (): void => {
  jest.restoreAllMocks();
  jest.clearAllMocks();

  mockLatestGridProps = null;
  mockLatestConfirmModalProps = null;
  mockCurrentGridRows = [];
  mockGridCancelDisabled = false;

  /*
   * Re-apply factory implementations. On Jest 29, restoreAllMocks() also
   * clears jest.fn(impl) implementations from module factories, which
   * would make these thunks return undefined.
   */
  mockFetchDivPfs.mockImplementation(
    fetchDivPfsImpl as unknown as typeof fetchDivPfs,
  );
  mockFetchTmntFullData.mockImplementation(
    fetchTmntFullDataImpl as unknown as typeof fetchTmntFullData,
  );

  jest.spyOn(window, "confirm").mockImplementation(mockWindowConfirm);
  mockWindowConfirm.mockReturnValue(true);

  let uuidCounter = 1;
  mockBtDbUuid.mockImplementation((prefix: string): string => {
    const suffix = uuidCounter.toString().padStart(32, "0");
    uuidCounter++;
    return `${prefix}_${suffix}`;
  });
};
