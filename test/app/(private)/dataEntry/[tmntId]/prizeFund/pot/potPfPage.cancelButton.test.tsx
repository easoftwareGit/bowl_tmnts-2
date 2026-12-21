// test/app/(private)/dataEntry/[tmntId]/prizeFund/pot/potPfPage.cancelButton.test.tsx
// cancel Button tests for src/app/(private)/dataEntry/[tmntId]/prizeFund/pot/[potId]/page.tsx

/*
 * Integration test: the user clicks [Cancel] in the grandchild PrizeFundGrid.
 *
 *   page.tsx -> PotPrizeFundGrid -> PrizeFundGrid -> (Syncfusion GridComponent)
 *
 * Unlike the other potPfPage.*.test.tsx files, this file does NOT import
 * potPfPage.testSetup.tsx, because that file mocks PotPrizeFundGrid.
 * Here the real PotPrizeFundGrid and PrizeFundGrid render; only the
 * Syncfusion GridComponent (and other leaf dependencies) are mocked.
 *
 * Importing page.tsx directly is safe in this file because the
 * jest.mock() calls below are in this same file, so Jest hoists them
 * above the imports.
 *
 * In the app, dataEntry/[tmntId]/layout.tsx validates tmntId, loads the
 * tournament and renders the page only after it has loaded, and
 * prizeFund/pot/[potId]/layout.tsx validates potId. The page is rendered here
 * without its layouts, so the mocked Redux state already holds the route
 * tournament with loadStatus "succeeded", which is what they guarantee.
 *
 * The route pot is in the mock tournament, so the page's "Pot not found"
 * view never shows here:
 *   - potId1 (default): a Game pot with one saved casher
 *   - potId2: a Last Game pot with more than one saved casher, for the tests
 *     that reduce the number of cashers
 */
import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useRouter } from "next/navigation";
import type {
  potPfType,
  prizeFundEntryRow,
  tmntFullType,
} from "@/lib/types/types";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { populatePfRows } from "@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundRows";
import PotPrizeFundEntry from "@/app/(private)/dataEntry/[tmntId]/prizeFund/pot/[potId]/page";
import {
  tmntId as mockRouteTmntId,
  potId1,
  potId2,
  mockPotPfs,
  mockTmntFullData,
} from "../../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import { cloneDeep } from "lodash";

/*******************************************
 * Shared state for the jest.mock factories *
 * (names start with "mock" for babel-jest) *
 *******************************************/

/** Title PrizeFundGrid gives its Cancel confirmation (mocked export). */
const mockCancelConfTitle = "Confirm Cancel";

const mockBatchCancel = jest.fn();
const mockClearSelection = jest.fn();
let mockGridMounts = 0;

type MockRootState = {
  potPfs: {
    potPfs: potPfType[];
    requestedTmntId: string;
    loadStatus: string;
    saveStatus: string;
    error: string | null;
  };
  tmntFullData: {
    tmntFullData: tmntFullType | null;
    loadStatus: string;
    error: string | null;
  };
};

/****************
 * Module mocks *
 ****************/

/*
 * Every "@/app/..." path below must include the (private) route group.
 * A path without it does not resolve, and Jest fails the whole file.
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

jest.mock("@/redux/features/potPfs/potPfsSlice", () => ({
  __esModule: true,
  fetchPotPfs: jest.fn((tmntId: string) => ({
    type: "potPfs/fetchPotPfs",
    payload: tmntId,
  })),
  savePotPfs: jest.fn(),
  selectPotPfs: (s: MockRootState) => s.potPfs.potPfs,
  getPotPfsRequestedTmntId: (s: MockRootState) => s.potPfs.requestedTmntId,
  getPotPfsLoadStatus: (s: MockRootState) => s.potPfs.loadStatus,
  getPotPfsSaveStatus: (s: MockRootState) => s.potPfs.saveStatus,
  getPotPfsError: (s: MockRootState) => s.potPfs.error,
}));

/*
 * The page reads only selectTmntFullData; fetching and the load status are
 * the layout's job. The other exports stay mocked so any other module that
 * imports this slice still resolves.
 */
jest.mock("@/redux/features/tmntFullData/tmntFullDataSlice", () => ({
  __esModule: true,
  fetchTmntFullData: jest.fn((tmntId: string) => ({
    type: "tmntFullData/fetchTmntFullData",
    payload: tmntId,
  })),
  selectTmntFullData: (s: MockRootState) => s.tmntFullData.tmntFullData,
  getTmntFullDataLoadStatus: (s: MockRootState) => s.tmntFullData.loadStatus,
  getTmntFullDataError: (s: MockRootState) => s.tmntFullData.error,
}));

jest.mock("@/hooks/useUnsavedChangesGuard", () => ({
  __esModule: true,
  useUnsavedChangesGuard: jest.fn(),
}));

jest.mock("@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundRows", () => ({
  __esModule: true,
  populatePfRows: jest.fn(),
}));

/*
 * Save is not exercised here; these keep PotPrizeFundGrid's imports
 * away from the database layer.
 */
jest.mock("@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/convertPfTypes", () => ({
  __esModule: true,
  potPfsToPrizeFunds: jest.fn(() => []),
  pfEntryRowsToPotPfEntryRows: jest.fn(() => []),
}));

jest.mock("@/lib/db/potPfs/dbPotPfs", () => ({
  __esModule: true,
  extractPotPfs: jest.fn(() => []),
}));

jest.mock("@/lib/uuid", () => {
  let counter = 0;
  return {
    __esModule: true,
    btDbUuid: jest.fn(
      (prefix: string) =>
        `${prefix}_${String(++counter).padStart(32, "0")}`,
    ),
  };
});

/* PrizeFundGrid leaf dependencies that touch Syncfusion. */
jest.mock("@/lib/syncfusion-license", () => ({}));

jest.mock("@/lib/syncfusionTools", () => ({
  __esModule: true,
  sfRowHeight: 30,
}));

jest.mock("@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/sfCreatePfColumns", () => ({
  __esModule: true,
  createPfColumns: () => [],
  pfEntryAmountColName: "amount",
  pfEntryIdColName: "id",
  pfEntryPercentColName: "percentage",
}));

jest.mock("@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/sfPfAggregates", () => ({
  __esModule: true,
  createPfTotalAggregates: () => [],
  createPfDiffAggregates: () => [],
}));

/**
 * Mock Syncfusion GridComponent.
 *
 * - Renders each toolbar item as a button with id "<gridId>_<itemId>",
 *   so the Cancel button matches page.tsx's '#potPfGrid [id$="undo_all"]'.
 * - toolbarModule.enableItems() drives aria-disabled; a disabled item
 *   does not fire toolbarClick (as in Syncfusion).
 * - Exposes the instance methods PrizeFundGrid calls through gridRef.
 * - "Simulate Cell Edit" fires cellSaved like a completed batch cell edit.
 */
jest.mock("@syncfusion/ej2-react-grids", () => {
  const React = require("react");

  type ToolbarItem = { id: string; text: string };

  const GridComponent = React.forwardRef(
    (
      props: {
        id: string;
        dataSource: prizeFundEntryRow[];
        toolbar: ToolbarItem[];
        toolbarClick: (args: { item: ToolbarItem }) => void;
        cellSaved: (args: {
          rowData: prizeFundEntryRow;
          columnName: string;
          value: unknown;
        }) => void;
      },
      ref: React.Ref<unknown>,
    ) => {
      const [enabled, setEnabled] = React.useState({});

      React.useEffect(() => {
        mockGridMounts++;
      }, []);

      React.useImperativeHandle(
        ref,
        () => ({
          editModule: {
            batchCancel: mockBatchCancel,
            saveCell: jest.fn(),
            batchSave: jest.fn(),
          },
          clearSelection: mockClearSelection,
          toolbarModule: {
            enableItems: (ids: string[], on: boolean) =>
              setEnabled((prev: Record<string, boolean>) => ({
                ...prev,
                ...Object.fromEntries(ids.map((id) => [id, on])),
              })),
          },
          getCurrentViewRecords: () => props.dataSource,
          getBatchChanges: () => ({
            changedRecords: [],
            addedRecords: [],
            deletedRecords: [],
          }),
          refresh: jest.fn(),
          getVisibleColumns: () => [],
          selectCell: jest.fn(),
          editCell: jest.fn(),
          setCellValue: jest.fn(),
        }),
        [props.dataSource],
      );

      return (
        <div id={props.id} data-testid="sf-grid">
          <div data-testid="sf-grid-row-count">{props.dataSource.length}</div>

          {props.toolbar.map((item) => {
            const isEnabled =
              (enabled as Record<string, boolean>)[item.id] !== false;
            return (
              <button
                key={item.id}
                type="button"
                id={`${props.id}_${item.id}`}
                aria-disabled={isEnabled ? "false" : "true"}
                onClick={() => {
                  if (isEnabled) props.toolbarClick({ item });
                }}
              >
                {item.text}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              const row = props.dataSource[0];
              props.cellSaved({
                rowData: row,
                columnName: "amount",
                value: (row?.amount ?? 0) + 1,
              });
            }}
          >
            Simulate Cell Edit
          </button>
        </div>
      );
    },
  );
  GridComponent.displayName = "MockGridComponent";

  const Nothing = () => null;

  return {
    __esModule: true,
    GridComponent,
    ColumnsDirective: Nothing,
    ColumnDirective: Nothing,
    AggregatesDirective: Nothing,
    AggregateDirective: Nothing,
    AggregateColumnsDirective: Nothing,
    AggregateColumnDirective: Nothing,
    Inject: Nothing,
    Aggregate: {},
    Edit: {},
    Toolbar: {},
  };
});

/* Modals: both the page and PrizeFundGrid render ConfirmModal. */
jest.mock("@/components/modal/confirmModal", () => ({
  __esModule: true,
  /*
   * A literal, not mockCancelConfTitle: this factory runs while the
   * hoisted imports load, before that const is initialized.
   */
  cancelConfTitle: "Confirm Cancel",
  default: (props: {
    show: boolean;
    title: string;
    message: string;
    onConfirm: () => void | Promise<void>;
    onCancel: () => void;
  }) =>
    props.show ? (
      <div role="dialog" aria-label={props.title}>
        <div>{props.message}</div>
        <button type="button" onClick={() => void props.onConfirm()}>
          Yes
        </button>
        <button type="button" onClick={props.onCancel}>
          No
        </button>
      </div>
    ) : null,
}));

jest.mock("@/components/modal/errorModal", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("@/components/modal/waitModal", () => ({
  __esModule: true,
  default: ({ show, message }: { show: boolean; message: string }) =>
    show ? <div role="status">{message}</div> : null,
}));

jest.mock("@/components/currency/eaCurrencyInput", () => ({
  __esModule: true,
  default: ({
    id,
    name,
    value,
    disabled,
    onChange,
    onBlur,
  }: {
    id: string;
    name: string;
    value: string | number;
    disabled?: boolean;
    onChange?: React.ChangeEventHandler<HTMLInputElement>;
    onBlur?: React.FocusEventHandler<HTMLInputElement>;
  }) => (
    <input
      type="text"
      id={id}
      name={name}
      value={value}
      disabled={disabled}
      onChange={onChange}
      onBlur={onBlur}
      readOnly={!onChange}
    />
  ),
}));

/***********
 * Helpers *
 ***********/

const mockPush = jest.fn();
const mockConfirm = jest.fn();

const getInputs = () => ({
  players: screen.getByLabelText("Players") as HTMLInputElement,
  cashers: screen.getByLabelText("Cashers") as HTMLInputElement,
  expenses: screen.getByLabelText("Expenses") as HTMLInputElement,
  prizeFund: screen.getByLabelText("Prize Fund") as HTMLInputElement,
});

/** The Per Game input; only rendered for Game pots. */
const queryPerGame = () =>
  screen.queryByLabelText("Per Game") as HTMLInputElement | null;

const toolbarButton = (name: string) =>
  screen.getByRole("button", { name });

const gridCancelButton = () => toolbarButton("Cancel");

const rowCount = () =>
  Number(screen.getByTestId("sf-grid-row-count").textContent);

const findGridCancelDialog = () =>
  screen.findByRole("dialog", { name: mockCancelConfTitle });

const queryGridCancelDialog = () =>
  screen.queryByRole("dialog", { name: mockCancelConfTitle });

const queryRemoveCashersDialog = () =>
  screen.queryByRole("dialog", { name: "Remove Cashers" });

const lastGuardValue = (): boolean => {
  const calls = jest.mocked(useUnsavedChangesGuard).mock.calls;
  return calls[calls.length - 1][0] as boolean;
};

/**
 * Renders the page with the real PotPrizeFundGrid and PrizeFundGrid.
 * Returns the values shown on load so tests can check Cancel restores them.
 *
 * @param potId - Route pot id. Use potId2 to reduce the number of cashers.
 */
const renderPage = (potId: string = potId1) => {
  const user = userEvent.setup();

  const potPfs = cloneDeep(mockPotPfs);
  const tmntData = cloneDeep(mockTmntFullData);
  const currentPotPfs = potPfs.filter((pf) => pf.pot_id === potId);

  const loadedRows: prizeFundEntryRow[] = currentPotPfs.map((pf) => ({
    id: pf.id,
    parent_id: pf.pot_id,
    position: pf.position ?? 0,
    amount: pf.amount ?? 0,
    percentage: 0,
  }));

  // the state the layout leaves behind: the route tournament has loaded
  const state: MockRootState = {
    potPfs: {
      potPfs,
      requestedTmntId: mockRouteTmntId,
      loadStatus: "succeeded",
      saveStatus: "idle",
      error: null,
    },
    tmntFullData: {
      tmntFullData: tmntData,
      loadStatus: "succeeded",
      error: null,
    },
  };

  jest
    .mocked(useParams)
    .mockReturnValue({ tmntId: mockRouteTmntId, potId });
  jest.mocked(useRouter).mockReturnValue({
    push: mockPush,
  } as unknown as ReturnType<typeof useRouter>);
  jest.mocked(useDispatch).mockReturnValue(jest.fn() as never);
  jest
    .mocked(useSelector)
    .mockImplementation((selector) =>
      (selector as unknown as (s: MockRootState) => unknown)(state),
    );
  jest.mocked(populatePfRows).mockReturnValue(loadedRows);

  render(<PotPrizeFundEntry />);

  const { players, cashers, expenses, prizeFund } = getInputs();

  return {
    user,
    loadedRows,
    numPlayers: Number(players.value),
    loadedCashers: Number(cashers.value),
    loadedExpenses: expenses.value,
    loadedPrizeFund: prizeFund.value,
    loadedPerGame: queryPerGame()?.value ?? null,
  };
};

/**
 * An Expenses value well away from the loaded one.
 *
 * For a Game pot the page adds the cents lost splitting the prize fund
 * across games to the entered expenses, so a nearby value (1.00 vs 1.01)
 * could balance to the loaded value. A value at least $5 away cannot.
 */
const otherExpenses = (loaded: string): string =>
  Number(loaded) < 5 ? "10.00" : "1.00";

/**
 * Replaces Expenses and applies it with Tab.
 * Returns the value the page shows afterwards, which for a Game pot may be
 * a cent or two more than was typed.
 */
const enterExpenses = async (
  user: ReturnType<typeof userEvent.setup>,
  value: string,
): Promise<string> => {
  const { expenses } = getInputs();
  await user.clear(expenses);
  await user.type(expenses, value);
  await user.tab();
  return getInputs().expenses.value;
};

/** Clicks the grid's Cancel toolbar item, then Yes or No in its dialog. */
const cancelGridEdits = async (
  user: ReturnType<typeof userEvent.setup>,
  answer: "Yes" | "No",
) => {
  await user.click(gridCancelButton());
  const dialog = await findGridCancelDialog();
  await user.click(within(dialog).getByRole("button", { name: answer }));
};

/*********
 * Tests *
 *********/

describe("Pot Prize Fund page: [Cancel] in the grandchild PrizeFundGrid", () => {
  let confirmSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    mockGridMounts = 0;
    confirmSpy = jest
      .spyOn(window, "confirm")
      .mockImplementation(mockConfirm);
    mockConfirm.mockReturnValue(true);
  });

  afterEach(() => {
    /*
     * Restore only the window.confirm spy. restoreAllMocks() could also
     * wipe the jest.fn() implementations in the jest.mock() factories.
     */
    confirmSpy.mockRestore();
  });

  /*****************
   * Enable / ask  *
   *****************/

  it("renders the real grid with a disabled Cancel when nothing has changed", async () => {
    const { user } = renderPage();

    const cancel = gridCancelButton();
    expect(cancel).toHaveAttribute("id", "potPfGrid_undo_all");
    expect(cancel).toHaveAttribute("aria-disabled", "true");

    await user.click(cancel);

    expect(queryGridCancelDialog()).not.toBeInTheDocument();
    expect(mockBatchCancel).not.toHaveBeenCalled();
  });

  it("enables Cancel once the page has unsaved edits", async () => {
    const { user, loadedExpenses } = renderPage();

    await enterExpenses(user, otherExpenses(loadedExpenses));

    expect(gridCancelButton()).toHaveAttribute("aria-disabled", "false");
  });

  it("asks for confirmation before cancelling", async () => {
    const { user, loadedExpenses } = renderPage();

    await enterExpenses(user, otherExpenses(loadedExpenses));
    await user.click(gridCancelButton());

    const dialog = await findGridCancelDialog();
    expect(
      within(dialog).getByText("Do you want to cancel edits?"),
    ).toBeInTheDocument();
    expect(mockBatchCancel).not.toHaveBeenCalled();
  });

  /******
   * No *
   ******/

  it("keeps the edits when the user answers No", async () => {
    const { user, loadedExpenses, loadedPrizeFund } = renderPage();

    const shownExpenses = await enterExpenses(
      user,
      otherExpenses(loadedExpenses),
    );
    const shownPrizeFund = getInputs().prizeFund.value;
    expect(shownPrizeFund).not.toBe(loadedPrizeFund);

    await cancelGridEdits(user, "No");

    expect(queryGridCancelDialog()).not.toBeInTheDocument();
    expect(mockBatchCancel).not.toHaveBeenCalled();
    expect(getInputs().expenses).toHaveValue(shownExpenses);
    expect(getInputs().prizeFund).toHaveValue(shownPrizeFund);
    expect(lastGuardValue()).toBe(true);
    expect(gridCancelButton()).toHaveAttribute("aria-disabled", "false");
    expect(mockGridMounts).toBe(1);
  });

  it("keeps added cashers when the user answers No", async () => {
    const { user, loadedCashers, numPlayers } = renderPage();

    // Precondition: room to add a casher.
    expect(numPlayers).toBeGreaterThan(loadedCashers);

    const { cashers } = getInputs();
    await user.clear(cashers);
    await user.type(cashers, String(loadedCashers + 1));
    await user.tab();

    await cancelGridEdits(user, "No");

    expect(rowCount()).toBe(loadedCashers + 1);
    expect(getInputs().cashers).toHaveValue(loadedCashers + 1);
    expect(mockGridMounts).toBe(1);
  });

  /*******
   * Yes *
   *******/

  it("restores Expenses and Prize Fund when the user answers Yes", async () => {
    const { user, loadedExpenses, loadedPrizeFund } = renderPage();

    await enterExpenses(user, otherExpenses(loadedExpenses));
    expect(getInputs().prizeFund).not.toHaveValue(loadedPrizeFund);

    await cancelGridEdits(user, "Yes");

    expect(mockBatchCancel).toHaveBeenCalledTimes(1);
    expect(mockClearSelection).toHaveBeenCalledTimes(1);
    expect(getInputs().expenses).toHaveValue(loadedExpenses);
    expect(getInputs().prizeFund).toHaveValue(loadedPrizeFund);
  });

  it("restores Per Game when the user answers Yes on a Game pot", async () => {
    const { user, loadedExpenses, loadedPerGame } = renderPage();

    // Precondition: pot 1 in the mock data is a Game pot.
    expect(loadedPerGame).not.toBeNull();

    await enterExpenses(user, otherExpenses(loadedExpenses));
    expect(queryPerGame()).not.toHaveValue(loadedPerGame);

    await cancelGridEdits(user, "Yes");

    expect(queryPerGame()).toHaveValue(loadedPerGame);
  });

  it("removes rows added by Cashers and remounts the grid", async () => {
    const { user, loadedCashers, numPlayers } = renderPage();

    // Precondition: room to add a casher.
    expect(numPlayers).toBeGreaterThan(loadedCashers);

    const { cashers } = getInputs();
    await user.clear(cashers);
    await user.type(cashers, String(loadedCashers + 1));
    await user.tab();
    expect(rowCount()).toBe(loadedCashers + 1);

    await cancelGridEdits(user, "Yes");

    expect(rowCount()).toBe(loadedCashers);
    expect(getInputs().cashers).toHaveValue(loadedCashers);
    // page.tsx changes gridKey, so a new grid instance is mounted.
    expect(mockGridMounts).toBe(2);
  });

  it("restores rows removed by Cashers", async () => {
    const { user, loadedCashers } = renderPage(potId2);

    // Precondition: a decrease is possible.
    expect(loadedCashers).toBeGreaterThan(1);

    const { cashers } = getInputs();
    await user.clear(cashers);
    await user.type(cashers, "1");
    await user.tab();

    // the page asks before removing cashers
    const removeDialog = await screen.findByRole("dialog", {
      name: "Remove Cashers",
    });
    await user.click(within(removeDialog).getByRole("button", { name: "Yes" }));
    expect(rowCount()).toBe(1);

    await cancelGridEdits(user, "Yes");

    expect(rowCount()).toBe(loadedCashers);
    expect(getInputs().cashers).toHaveValue(loadedCashers);
  });

  it.each([
    ["Game", potId1],
    ["Last Game", potId2],
  ])(
    "restores Cashers, Expenses and Prize Fund after several edits to a %s pot",
    async (_potType, potId) => {
      const {
        user,
        loadedCashers,
        loadedExpenses,
        loadedPrizeFund,
        numPlayers,
      } = renderPage(potId);

      expect(numPlayers).toBeGreaterThan(loadedCashers);

      const { cashers } = getInputs();
      await user.clear(cashers);
      await user.type(cashers, String(loadedCashers + 1));
      await user.tab();
      await enterExpenses(user, otherExpenses(loadedExpenses));
      await user.click(screen.getByRole("button", { name: "Simulate Cell Edit" }));

      await cancelGridEdits(user, "Yes");

      expect(rowCount()).toBe(loadedCashers);
      expect(getInputs().cashers).toHaveValue(loadedCashers);
      expect(getInputs().expenses).toHaveValue(loadedExpenses);
      expect(getInputs().prizeFund).toHaveValue(loadedPrizeFund);
      expect(lastGuardValue()).toBe(false);
    },
  );

  /************************************
   * Typed values not yet applied     *
   ************************************/

  it("discards a typed but unapplied Cashers value instead of asking to remove cashers", async () => {
    const { user, loadedCashers } = renderPage(potId2);

    // Precondition: a decrease is possible, which would open Remove Cashers.
    expect(loadedCashers).toBeGreaterThan(1);

    const { cashers } = getInputs();
    await user.clear(cashers);
    await user.type(cashers, "1");

    // mousedown on Cancel -> Cashers blur is skipped -> toolbar click.
    await user.click(gridCancelButton());

    expect(queryRemoveCashersDialog()).not.toBeInTheDocument();
    expect(await findGridCancelDialog()).toBeInTheDocument();

    await user.click(
      within(await findGridCancelDialog()).getByRole("button", {
        name: "Yes",
      }),
    );

    expect(getInputs().cashers).toHaveValue(loadedCashers);
    expect(rowCount()).toBe(loadedCashers);
  });

  it("discards a typed but unapplied Expenses value", async () => {
    const { user, loadedExpenses, loadedPrizeFund } = renderPage();

    const { expenses } = getInputs();
    await user.clear(expenses);
    await user.type(expenses, otherExpenses(loadedExpenses));

    // mousedown on Cancel -> Expenses blur is skipped -> toolbar click.
    await user.click(gridCancelButton());

    // the typed value was not applied, so the prize fund never changed
    expect(getInputs().expenses).toHaveValue(loadedExpenses);
    expect(getInputs().prizeFund).toHaveValue(loadedPrizeFund);

    await user.click(
      within(await findGridCancelDialog()).getByRole("button", {
        name: "Yes",
      }),
    );

    expect(getInputs().expenses).toHaveValue(loadedExpenses);
    expect(getInputs().prizeFund).toHaveValue(loadedPrizeFund);
  });

  it("still discards a typed Cashers value when the user answers No", async () => {
    const { user, loadedCashers } = renderPage(potId2);

    expect(loadedCashers).toBeGreaterThan(1);

    const { cashers } = getInputs();
    await user.clear(cashers);
    await user.type(cashers, "1");

    await cancelGridEdits(user, "No");

    // the blur restored the applied count; No leaves it there
    expect(queryRemoveCashersDialog()).not.toBeInTheDocument();
    expect(getInputs().cashers).toHaveValue(loadedCashers);
    expect(rowCount()).toBe(loadedCashers);
  });

  /*************************
   * Grid-only cell edits  *
   *************************/

  it("clears grid-only edits through onGridDataReset", async () => {
    const { user } = renderPage();

    await user.click(screen.getByRole("button", { name: "Simulate Cell Edit" }));
    expect(lastGuardValue()).toBe(true);
    expect(gridCancelButton()).toHaveAttribute("aria-disabled", "false");

    await cancelGridEdits(user, "Yes");

    expect(mockBatchCancel).toHaveBeenCalledTimes(1);
    expect(lastGuardValue()).toBe(false);
  });

  /****************
   * After Cancel *
   ****************/

  it("leaves no unsaved changes: guard off, Cancel disabled, Back does not prompt", async () => {
    const { user, loadedExpenses } = renderPage();

    await enterExpenses(user, otherExpenses(loadedExpenses));
    await cancelGridEdits(user, "Yes");

    expect(lastGuardValue()).toBe(false);
    expect(gridCancelButton()).toHaveAttribute("aria-disabled", "true");

    await user.click(toolbarButton("Back"));

    expect(mockConfirm).not.toHaveBeenCalled();
    expect(mockPush).toHaveBeenCalledWith(
      `/dataEntry/${mockRouteTmntId}/runTmnt`,
    );
  });

  it("allows new edits after cancelling", async () => {
    const { user, loadedExpenses } = renderPage();

    await enterExpenses(user, otherExpenses(loadedExpenses));
    await cancelGridEdits(user, "Yes");

    const shownExpenses = await enterExpenses(
      user,
      otherExpenses(loadedExpenses),
    );

    expect(getInputs().expenses).toHaveValue(shownExpenses);
    expect(shownExpenses).not.toBe(loadedExpenses);
    expect(gridCancelButton()).toHaveAttribute("aria-disabled", "false");
    expect(lastGuardValue()).toBe(true);
  });
});
