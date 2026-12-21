// test/app/(private)/dataEntry/playersForm/playersForm.interactions.test.tsx
// tests for src/app/(private)/dataEntry/playersForm/playersForm.tsx

import React, { act } from "react";
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import * as reactRedux from "react-redux";
import tmntFullDataReducer from "@/redux/features/tmntFullData/tmntFullDataSlice";
import bowlsReducer from "@/redux/features/bowls/bowlsSlice";
import {
  mockBowl,
  mockTmntFullData,
  brktId1,
  divId1,
  divId2,
  elimId1,
  potId1,
} from "../../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import { ioStatusType } from "@/redux/statusTypes";
import type { bowlType, tmntFullType } from "@/lib/types/types";
import PlayersEntryForm from "@/app/(private)/dataEntry/playersForm/playersForm";
import {
  playerEntryRow,
  populatePlayerRows,
} from "@/app/(private)/dataEntry/playersForm/populatePlayerRows";
import {
  divEntryHdcpColName,
  entryFeeColName,
  entryNumBrktsColName,
  timeStampColName,
} from "@/app/(private)/dataEntry/playersForm/sfCreatePlayerColumns";
import { calcHandicap } from "@/lib/db/helpers";
import { maxBrackets } from "@/lib/validation/constants";
import { SquadStage } from "@prisma/client";
import type { tmntFullDataState } from "@/redux/features/tmntFullData/tmntFullDataSlice";
import type { BracketList } from "@/components/brackets/bracketListClass";

// ---------------------------------------------------------------------------
// module mocks
// ---------------------------------------------------------------------------

const mockPush = jest.fn();

/** records calls to notFound(); the mock below always throws, like the real one */
const mockNotFound = jest.fn();

jest.mock("next/navigation", () => ({
  __esModule: true,
  useRouter: () => ({
    push: mockPush,
    prefetch: jest.fn(),
  }),
  // a plain function (not jest.fn) so clearing mocks never removes the throw
  notFound: (...args: unknown[]) => {
    mockNotFound(...args);
    throw new Error("NEXT_NOT_FOUND");
  },  
}));

jest.mock("@/lib/syncfusion-license", () => ({}));

jest.mock("@/components/modal/confirmModal", () => ({
  __esModule: true,
  delConfTitle: "Confirm Delete",
  cancelConfTitle: "Cancel All",
  default: ({
    show,
    title,
    message,
    onConfirm,
    onCancel,
  }: {
    show: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
  }) =>
    show ? (
      <div data-testid="ModalConfirmMock" role="dialog" aria-label="confirm">
        <div data-testid="confirm-title">{title}</div>
        <div data-testid="confirm-message">{message}</div>
        <button type="button" onClick={onConfirm}>
          Yes
        </button>
        <button type="button" onClick={onCancel}>
          No
        </button>
      </div>
    ) : (
      <div data-testid="ModalConfirmMock" data-show="false" />
    ),
}));

jest.mock("@/components/modal/waitModal", () => ({
  __esModule: true,
  default: ({ show, message }: { show: boolean; message: string }) =>
    show ? (
      <div data-testid="WaitModalMock" role="dialog" aria-label="wait-modal">
        {message}
      </div>
    ) : (
      <div data-testid="WaitModalMock" data-show="false" />
    ),
}));

jest.mock("@/components/modal/errorModal", () => ({
  __esModule: true,
  default: ({
    show,
    title,
    message,
    onCancel,
  }: {
    show: boolean;
    title: string;
    message: string;
    onCancel: () => void;
  }) =>
    show ? (
      <div data-testid="ModalErrorMsgMock" role="dialog" aria-label="error-modal">
        <div data-testid="error-title">{title}</div>
        <div data-testid="error-message">{message}</div>
        <button type="button" onClick={onCancel}>
          Close
        </button>
      </div>
    ) : (
      <div data-testid="ModalErrorMsgMock" data-show="false" />
    ),
}));

jest.mock("@/lib/uuid", () => ({
  __esModule: true,
  btDbUuid: () => "ply_new_123",
}));

const mockExtractDataFromRows = jest.fn();
const mockExtractFullBrktsData = jest.fn();

// NOTE: the path must include (private), or the real module is used
jest.mock("@/app/(private)/dataEntry/playersForm/extractData", () => ({
  __esModule: true,
  extractDataFromRows: (...args: unknown[]) => mockExtractDataFromRows(...args),
  extractFullBrktsData: (...args: unknown[]) => mockExtractFullBrktsData(...args),
}));

const mockValidateFinalizeRows = jest.fn();

jest.mock("@/app/(private)/dataEntry/playersForm/finalizeValidation", () => ({
  __esModule: true,
  validateFinalizeRows: (...args: unknown[]) => mockValidateFinalizeRows(...args),
}));

// keep the real columns, but record the callbacks the form passes in, so the
// editor callbacks (lane/pos, fees, bracket count, average) can be tested.
// also record the $0 division fee flag the form passes to the columns.
type ColumnCallbacks = {
  onLaneOrPosChange: () => void;
  onFeeChange: () => void;
  onNumBrktChange: (brktCol: string) => void;
  onAverageChange: () => void;
  zeroDivFeeAllowed: boolean | undefined;
};
let mockColumnCallbacks: ColumnCallbacks | null = null;

jest.mock("@/app/(private)/dataEntry/playersForm/sfCreatePlayerColumns", () => {
  const actual = jest.requireActual(
    "@/app/(private)/dataEntry/playersForm/sfCreatePlayerColumns",
  );
  return {
    __esModule: true,
    ...actual,
    createStackedPlayerColumns: (...args: unknown[]) => {
      mockColumnCallbacks = {
        onLaneOrPosChange: args[6] as () => void,
        onFeeChange: args[7] as () => void,
        onNumBrktChange: args[8] as (brktCol: string) => void,
        onAverageChange: args[9] as () => void,
        zeroDivFeeAllowed: args[10] as boolean | undefined,
      };
      return actual.createStackedPlayerColumns(...args);
    },
  };
});

let mockRandomizeOk = true;
let mockOneByeCount = 0;

jest.mock("@/components/brackets/bracketListClass", () => ({
  __esModule: true,
  BracketList: class BracketListMock {
    static noError = 0;

    id: string;
    brktId: string;
    errorCode = 0;
    errorMessage = "";
    oneByeCount = 0;
    byePlayer: { id: string };

    // same argument order as the real BracketList
    constructor(
      brktId: string,
      _playersPerMatch?: number,
      _gamesPerMatch?: number,
      _gameNums?: number[],
      byePlayer?: { id: string },
    ) {
      this.id = brktId;
      this.brktId = brktId;
      this.byePlayer = byePlayer ?? { id: "bye_mock" };
      this.oneByeCount = mockOneByeCount;
    }

    calcTotalBrkts() {
      this.oneByeCount = mockOneByeCount;
    }

    canRandomize() {
      if (!mockRandomizeOk) {
        this.errorCode = 123;
        this.errorMessage = "Mock bracket randomize error";
        return false;
      }
      return true;
    }

    randomize() {
      if (!mockRandomizeOk) {
        this.errorCode = 123;
        this.errorMessage = "Mock bracket randomize error";
      }
    }
  },
}));

let mockSaveStatus: ioStatusType = "idle";
const mockSaveTmntEntriesData = jest.fn();

jest.mock("@/redux/features/tmntFullData/tmntFullDataSlice", () => {
  const actual = jest.requireActual("@/redux/features/tmntFullData/tmntFullDataSlice");
  return {
    __esModule: true,
    ...actual,
    getTmntDataSaveStatus: () => mockSaveStatus,
    saveTmntEntriesData: (...args: unknown[]) => {
      mockSaveTmntEntriesData(...args);
      return { type: "SAVE_ENTRIES" };
    },
  };
});

jest.mock("react-redux", () => {
  const actual = jest.requireActual("react-redux");
  return {
    __esModule: true,
    ...actual,
    useDispatch: jest.fn(),
  };
});

// ---------------------------------------------------------------------------
// Syncfusion grid mock
// ---------------------------------------------------------------------------

type GridMock = {
  element: HTMLDivElement;
  dataSource: playerEntryRow[];
  isEdit: boolean;
  getColumns: jest.Mock;
  getCurrentViewRecords: jest.Mock;
  getSelectedRecords: jest.Mock;
  getColumnByIndex: jest.Mock;
  enableToolbarItems: jest.Mock;
  selectRow: jest.Mock;
  selectCell: jest.Mock;
  startEdit: jest.Mock;
  refresh: jest.Mock;
  endEdit: jest.Mock;
  toolbarModule: { enableItems: jest.Mock };
  aggregateModule: { refresh: jest.Mock };
};

let lastGridProps: Record<string, any> | null = null;
let gridMock: GridMock;

const makeGridMock = (dataSource: playerEntryRow[]): GridMock => {
  const element = document.createElement("div");
  element.id = "playersGrid";

  ["commit_row", "save", "validate", "back"].forEach((id) => {
    const button = document.createElement("button");
    button.id = `playersGrid_${id}`;
    element.appendChild(button);
  });

  const grid: GridMock = {
    element,
    dataSource,
    isEdit: false,
    getColumns: jest.fn(() => []),
    getCurrentViewRecords: jest.fn(() => grid.dataSource),
    getSelectedRecords: jest.fn(() => []),
    getColumnByIndex: jest.fn(() => ({ field: "first_name" })),
    enableToolbarItems: jest.fn(),
    selectRow: jest.fn(),
    selectCell: jest.fn(),
    startEdit: jest.fn(),
    refresh: jest.fn(),
    endEdit: jest.fn(),
    toolbarModule: { enableItems: jest.fn() },
    aggregateModule: { refresh: jest.fn() },
  };
  return grid;
};

jest.mock("@syncfusion/ej2-react-grids", () => ({
  __esModule: true,

  // one grid object per mounted component, so state set by a test
  // (isEdit, mock return values) survives re-renders
  GridComponent: React.forwardRef<GridMock, Record<string, any>>(
    function GridComponentMock(props, ref) {
      lastGridProps = props;
      const gridObj = React.useRef<GridMock | null>(null);
      if (!gridObj.current) gridObj.current = makeGridMock(props.dataSource ?? []);
      gridObj.current.dataSource = props.dataSource ?? [];
      gridMock = gridObj.current;

      React.useImperativeHandle(ref, () => gridObj.current as GridMock);

      return <div data-testid="GridComponentMock">{props.children}</div>;
    },
  ),

  ColumnsDirective: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  ColumnDirective: () => <div data-testid="ColumnDirectiveMock" />,
  AggregatesDirective: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  AggregateDirective: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  AggregateColumnsDirective: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  AggregateColumnDirective: () => <div data-testid="AggregateColumnDirectiveMock" />,
  Inject: () => <div data-testid="InjectMock" />,

  Aggregate: jest.fn(),
  Edit: jest.fn(),
  Resize: jest.fn(),
  Sort: jest.fn(),
  Toolbar: jest.fn(),
}));

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

// Run Tournament page: src/app/(private)/dataEntry/[tmntId]/runTmnt/page.tsx
const runTmntUrl = `/dataEntry/${mockTmntFullData.tmnt.id}/runTmnt`;
const div2 = mockTmntFullData.divs.find((d) => d.id === divId2)!;
const brktFee = Number(mockTmntFullData.brkts.find((b) => b.id === brktId1)!.fee);
const games = mockTmntFullData.events[0].games;
const div2Hdcp200 = calcHandicap(
  200, div2.hdcp_from, div2.hdcp_per, div2.int_hdcp, div2.hdcp_for, games,
);

// $0 division fee rule:
// a $0 division fee is an entry only when the tournament has exactly one
// event and that event's entry fee is $0 (league night). Otherwise $0 is blank.

// mockTmntFullData: one event with an $85 entry fee -> $0 is blank
const paidEventTmnt: tmntFullType = mockTmntFullData;

// one event with a $0 entry fee -> $0 is an entry
const leagueNightTmnt: tmntFullType = {
  ...mockTmntFullData,
  events: [{ ...mockTmntFullData.events[0], entry_fee: "0" }],
};

// two events, even with $0 entry fees -> $0 is blank
const twoEventTmnt: tmntFullType = {
  ...mockTmntFullData,
  events: [
    { ...mockTmntFullData.events[0], entry_fee: "0" },
    {
      ...mockTmntFullData.events[0],
      id: "evt_second_event_mock",
      entry_fee: "0",
    },
  ],
};

// bracket lists by bracket id, same as allBrktsList in the edit players page
type AllBrktsList = Record<string, BracketList>;

// a new allBrktsList record, like the one the page builds each time rows change.
// extractData is mocked, so the lists only need to be recognizable objects
const makeAllBrktsList = (oneByeCount = 0): AllBrktsList =>
  Object.fromEntries(
    mockTmntFullData.brkts.map((brkt) => [
      brkt.id,
      {
        brktId: brkt.id,
        fullCount: 1,
        oneByeCount,
        byePlayer: { id: "bye_from_prop" },
      } as unknown as BracketList,
    ]),
  );

// a tournament can have no brackets
const noBrktsTmnt: tmntFullType = {
  ...mockTmntFullData,
  brkts: [],
  brktEntries: [],
  oneBrkts: [],
  brktSeeds: [],
};

// a tournament can also have no pots or no eliminators
const noPotsTmnt: tmntFullType = { ...mockTmntFullData, pots: [], potEntries: [] };
const noElimsTmnt: tmntFullType = { ...mockTmntFullData, elims: [], elimEntries: [] };

// divisions only
const divsOnlyTmnt: tmntFullType = {
  ...noBrktsTmnt,
  pots: [],
  potEntries: [],
  elims: [],
  elimEntries: [],
};

const makeStore = (bowls: bowlType[] = [], tmntFullData: tmntFullType = mockTmntFullData) => {
  const tmntFullDataPreloaded: tmntFullDataState = {
    tmntFullData,
    requestedTmntId: tmntFullData.tmnt.id,
    loadStatus: "idle",
    saveStatus: "idle",
    error: "",
  };

  return configureStore({
    reducer: {
      tmntFullData: tmntFullDataReducer,
      bowls: bowlsReducer,
    },
    preloadedState: {
      bowls: {
        bowls,
        loadStatus: "idle" as ioStatusType,
        saveStatus: "idle" as ioStatusType,
        error: "",
      },
      tmntFullData: tmntFullDataPreloaded,
    },
  });
};

const renderForm = (opts?: {
  rows?: playerEntryRow[];
  // undefined: a default record is passed; null: the prop is not passed
  allBrktsList?: AllBrktsList | null;
  enableEditing?: boolean;
  onNavigateAfterSave?: () => void;
  onSaved?: (savedRows: playerEntryRow[]) => void;
  tmntFullData?: tmntFullType;
}) => {
  const tmntFullData = opts?.tmntFullData ?? mockTmntFullData;
  const store = makeStore([mockBowl], tmntFullData);
  let rowsState = opts?.rows ?? populatePlayerRows(tmntFullData);

  const setRows = jest.fn((updater: React.SetStateAction<playerEntryRow[]>) => {
    rowsState = typeof updater === "function" ? updater(rowsState) : updater;
    return rowsState;
  });

  const formWith = (allBrktsList: AllBrktsList | undefined) => (
    <Provider store={store}>
      <PlayersEntryForm
        rows={rowsState}
        setRows={setRows}
        allBrktsList={allBrktsList}
        enableEditing={opts?.enableEditing}
        onNavigateAfterSave={opts?.onNavigateAfterSave}
        onSaved={opts?.onSaved}
      />
    </Provider>
  );

  const allBrktsList =
    opts?.allBrktsList === null
      ? undefined
      : (opts?.allBrktsList ?? makeAllBrktsList());

  const { rerender } = render(formWith(allBrktsList));

  // what the page does after setRows: rerender with the current rows and
  // a new allBrktsList. returns the new record
  const updateAllBrktsList = async (): Promise<AllBrktsList> => {
    const updated = makeAllBrktsList();
    rerender(formWith(updated)); // rerender is already wrapped in act
    // let a pending Save finish (the save is async)
    await act(async () => {
      await Promise.resolve();
    });
    return updated;
  };
  
  return {
    store,
    setRows,
    getRowsState: () => rowsState,
    allBrktsList,
    updateAllBrktsList,
  };
};

const seedHappyPathExtracts = () => {
  mockExtractDataFromRows.mockReturnValue({
    players: [...mockTmntFullData.players],
    divEntries: [...mockTmntFullData.divEntries],
    elimEntries: [...mockTmntFullData.elimEntries],
    brktEntries: [...mockTmntFullData.brktEntries],
    potEntries: [...mockTmntFullData.potEntries],
    moneys: [...mockTmntFullData.moneys],
  });

  mockExtractFullBrktsData.mockReturnValue({
    oneBrkts: [...mockTmntFullData.oneBrkts],
    brktSeeds: [...mockTmntFullData.brktSeeds],
  });
};

let unwrapImpl: () => Promise<unknown> = () => Promise.resolve();

const callActionBegin = (args: Record<string, any>) => {
  if (!lastGridProps?.actionBegin) throw new Error("actionBegin was not captured");
  act(() => {
    lastGridProps?.actionBegin(args);
  });
};

const callActionComplete = async (args: Record<string, any>) => {
  if (!lastGridProps?.actionComplete) throw new Error("actionComplete was not captured");
  await act(async () => {
    await lastGridProps?.actionComplete(args);
  });
};

const callToolbarClick = async (id: string) => {
  if (!lastGridProps?.toolbarClick) throw new Error("toolbarClick was not captured");
  await act(async () => {
    await lastGridProps?.toolbarClick({ item: { id } });
  });
};

const clickConfirm = async (answer: "yes" | "no") => {
  const user = userEvent.setup();
  const dlg = screen.getByRole("dialog", { name: "confirm" });
  await user.click(within(dlg).getByRole("button", { name: answer === "yes" ? /yes/i : /no/i }));
};

// creates (or updates) editor inputs inside the grid element, like the
// inputs Syncfusion renders for the row being edited
const editorInputs: Record<string, HTMLInputElement> = {};
const setEditorInputs = (values: Record<string, string>) => {
  Object.entries(values).forEach(([name, value]) => {
    if (!editorInputs[name] || !gridMock.element.contains(editorInputs[name])) {
      const input = document.createElement("input");
      input.name = name;
      gridMock.element.appendChild(input);
      editorInputs[name] = input;
    }
    editorInputs[name].value = value;
  });
};

const columnCallbacks = (): ColumnCallbacks => {
  if (!mockColumnCallbacks) throw new Error("column callbacks were not captured");
  return mockColumnCallbacks;
};

// runs a row through actionBegin "save" and returns the normalized row
const normalizeViaSave = (
  changes: Record<string, unknown>,
  tmntFullData: tmntFullType = mockTmntFullData,
): playerEntryRow => {
  const row = { ...populatePlayerRows(tmntFullData)[0], ...changes } as playerEntryRow;
  gridMock.dataSource = [row];
  callActionBegin({ requestType: "save", data: row, cancel: false });
  return row;
};

// ---------------------------------------------------------------------------
// tests
// ---------------------------------------------------------------------------

describe("PlayersEntryForm - interactions", () => {

  beforeEach(() => {
    jest.clearAllMocks();

    mockValidateFinalizeRows.mockReturnValue(null);
    lastGridProps = null;
    mockColumnCallbacks = null;
    mockSaveStatus = "idle";
    unwrapImpl = () => Promise.resolve();
    mockRandomizeOk = true;
    mockOneByeCount = 0;
    Object.keys(editorInputs).forEach((key) => delete editorInputs[key]);

    seedHappyPathExtracts();

    (reactRedux.useDispatch as unknown as jest.Mock).mockReturnValue(
      jest.fn(() => ({ unwrap: () => unwrapImpl() })),
    );
  });

  describe("page header", () => {

    it("shows the tournament name and number of entries", () => {
      renderForm();

      expect(screen.getByText(`Tournament: ${mockTmntFullData.tmnt.tmnt_name}`)).toBeInTheDocument();
      expect(screen.getByText(`Entries: ${mockTmntFullData.players.length}`)).toBeInTheDocument();
    });
  });

  describe("grid created", () => {

    it("disables Commit Row, Save and Validate after the grid is created", async () => {
      renderForm();

      act(() => {
        lastGridProps?.created();
      });

      await waitFor(() => {
        expect(gridMock.enableToolbarItems).toHaveBeenCalledWith(["playersGrid_commit_row"], false);
      });
      // no pending changes yet
      expect(gridMock.toolbarModule.enableItems).toHaveBeenCalledWith(["playersGrid_save"], false);
    });
  });

  describe("Syncfusion add", () => {

    it("sets the new row id and player_id when Syncfusion starts add", () => {
      renderForm();
      const newRow = { first_name: "", last_name: "", feeTotal: 0 } as playerEntryRow;

      callActionBegin({ requestType: "add", data: newRow });

      expect(newRow.id).toBe("ply_new_123");
      expect(newRow.player_id).toBe("ply_new_123");
    });

    it("enables Commit Row and disables Save and Validate when add completes", async () => {
      renderForm();

      await callActionComplete({ requestType: "add", form: document.createElement("form") });

      expect(gridMock.enableToolbarItems).toHaveBeenCalledWith(["playersGrid_commit_row"], true);
      expect(gridMock.enableToolbarItems).toHaveBeenCalledWith(["playersGrid_save"], false);
      expect(gridMock.enableToolbarItems).toHaveBeenCalledWith(["playersGrid_validate"], false);
    });

    it("focuses First Name when add completes", async () => {
      renderForm();
      const form = document.createElement("form");
      const firstName = document.createElement("input");
      firstName.id = "playersGridfirst_name";
      form.appendChild(firstName);
      document.body.appendChild(form);

      callActionBegin({ requestType: "add", data: {} as playerEntryRow });
      await callActionComplete({ requestType: "add", form });

      await waitFor(() => expect(firstName).toHaveFocus());
      form.remove();
    });
  });

  describe("Syncfusion delete", () => {

    it("cancels Syncfusion delete and opens confirm modal", () => {
      const { getRowsState } = renderForm();
      const rowToDelete = getRowsState()[0];
      const args = { requestType: "delete", data: [rowToDelete], cancel: false };

      callActionBegin(args);

      expect(args.cancel).toBe(true);
      const dlg = screen.getByRole("dialog", { name: "confirm" });
      expect(within(dlg).getByTestId("confirm-title")).toHaveTextContent("Confirm Delete");
      expect(within(dlg).getByTestId("confirm-message")).toHaveTextContent(
        `Do you want to delete: ${rowToDelete.first_name} ${rowToDelete.last_name}`,
      );
    });

    it("accepts a single row object as the delete data", () => {
      const { getRowsState } = renderForm();
      const rowToDelete = getRowsState()[1];

      callActionBegin({ requestType: "delete", data: rowToDelete, cancel: false });

      expect(screen.getByTestId("confirm-message")).toHaveTextContent(
        `Do you want to delete: ${rowToDelete.first_name} ${rowToDelete.last_name}`,
      );
    });

    it("removes the row and refreshes the grid totals when confirm Yes is clicked", async () => {
      const { getRowsState } = renderForm();
      const startLen = getRowsState().length;
      const rowToDelete = getRowsState()[0];

      callActionBegin({ requestType: "delete", data: [rowToDelete], cancel: false });
      await clickConfirm("yes");

      expect(getRowsState()).toHaveLength(startLen - 1);
      expect(getRowsState().some((row) => row.id === rowToDelete.id)).toBe(false);

      await waitFor(() => expect(gridMock.refresh).toHaveBeenCalled());
      expect(gridMock.aggregateModule.refresh).toHaveBeenCalledWith(
        getRowsState(),
        gridMock.element,
      );
    });

    it("asks before leaving after a row is deleted", async () => {
      const { getRowsState } = renderForm();

      callActionBegin({ requestType: "delete", data: [getRowsState()[0]], cancel: false });
      await clickConfirm("yes");
      await callToolbarClick("playersGrid_back");

      expect(screen.getByTestId("confirm-title")).toHaveTextContent("Cancel All");
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("does not remove the row when confirm No is clicked", async () => {
      const { getRowsState } = renderForm();
      const startLen = getRowsState().length;
      const rowToDelete = getRowsState()[0];

      callActionBegin({ requestType: "delete", data: [rowToDelete], cancel: false });
      await clickConfirm("no");

      expect(getRowsState()).toHaveLength(startLen);
      expect(screen.queryByRole("dialog", { name: "confirm" })).not.toBeInTheDocument();
    });
  });

  describe("Syncfusion save row", () => {

    describe("required names", () => {

      it.each<[string, Record<string, unknown>, string]>([
        ["first_name is blank", { first_name: "", last_name: "Smith" }, "first_name"],
        ["first_name is only symbols", { first_name: "!!", last_name: "Smith" }, "first_name"],
        ["last_name is blank", { first_name: "John", last_name: "" }, "last_name"],
      ])("cancels save when %s", (_label, names) => {
        renderForm();
        const args = { requestType: "save", data: { ...names } as playerEntryRow, cancel: false };

        callActionBegin(args);

        expect(args.cancel).toBe(true);
      });

      it("focuses the missing name editor", async () => {
        renderForm();
        setEditorInputs({ last_name: "" });
        document.body.appendChild(gridMock.element);

        callActionBegin({
          requestType: "save",
          data: { first_name: "John", last_name: "" } as playerEntryRow,
          cancel: false,
        });

        await waitFor(() => expect(editorInputs.last_name).toHaveFocus());
        gridMock.element.remove();
      });
    });

    describe("row normalization", () => {

      it("cleans names, average, lane and position", () => {
        renderForm();

        const row = normalizeViaSave({
          first_name: "  john!!  ",
          last_name: "  doe!!  ",
          average: "201.9",
          lane: "12.8",
          position: "ab",
        });

        expect(row).toMatchObject({
          first_name: "john",
          last_name: "doe",
          average: 201,
          lane: 12,
          position: "A",
        });
      });

      it.each<[string, unknown]>([
        ["blank", ""],
        ["null", null],
        ["text", "abc"],
      ])("clears an average and lane that are %s", (_label, value) => {
        renderForm();

        const row = normalizeViaSave({ average: value, lane: value });

        expect(row.average).toBeUndefined();
        expect(row.lane).toBeUndefined();
      });

      it("sets the division handicap from the average", () => {
        renderForm();

        const row = normalizeViaSave({ average: 200, [entryFeeColName(divId2)]: 85 });

        expect(row[divEntryHdcpColName(divId2)]).toBe(
          calcHandicap(200, div2.hdcp_from, div2.hdcp_per, div2.int_hdcp, div2.hdcp_for, games),
        );
      });

      it("clears the fee and handicap for a blank division", () => {
        renderForm();

        const row = normalizeViaSave({ [entryFeeColName(divId2)]: "" });

        expect(row[entryFeeColName(divId2)]).toBeUndefined();
        expect(row[divEntryHdcpColName(divId2)]).toBeUndefined();
      });

      // league night: one event with a $0 entry fee -> a $0 division is an entry
      it.each<[string, unknown]>([
        ["the number 0", 0],
        ["the text 0", "0"],
        ["the text $0.00", "$0.00"],
      ])("keeps a $0 division entry and its handicap on league night (%s)", (_label, fee) => {
        renderForm({ tmntFullData: leagueNightTmnt });

        const row = normalizeViaSave(
          { average: 200, [entryFeeColName(divId2)]: fee },
          leagueNightTmnt,
        );

        expect(row[entryFeeColName(divId2)]).toBe(0);
        expect(row[divEntryHdcpColName(divId2)]).toBe(div2Hdcp200);
      });

      it.each<[string, tmntFullType]>([
        ["the event has an entry fee", paidEventTmnt],
        ["there are two events", twoEventTmnt],
      ])("treats a $0 division as blank when %s", (_label, tmntFullData) => {
        renderForm({ tmntFullData });

        const row = normalizeViaSave(
          { average: 200, [entryFeeColName(divId2)]: 0 },
          tmntFullData,
        );

        expect(row[entryFeeColName(divId2)]).toBeUndefined();
        expect(row[divEntryHdcpColName(divId2)]).toBeUndefined();
      });

      it("keeps a paid division entry on league night", () => {
        renderForm({ tmntFullData: leagueNightTmnt });

        const row = normalizeViaSave(
          { average: 200, [entryFeeColName(divId2)]: 25 },
          leagueNightTmnt,
        );

        expect(row[entryFeeColName(divId2)]).toBe(25);
        expect(row[divEntryHdcpColName(divId2)]).toBe(div2Hdcp200);
      });

      it("clears a negative division fee even on league night", () => {
        renderForm({ tmntFullData: leagueNightTmnt });

        const row = normalizeViaSave(
          { average: 200, [entryFeeColName(divId2)]: -5 },
          leagueNightTmnt,
        );

        expect(row[entryFeeColName(divId2)]).toBeUndefined();
        expect(row[divEntryHdcpColName(divId2)]).toBeUndefined();
      });

      // pots and eliminators: 0 is never an entry, even on league night
      it("clears a $0 pot and eliminator on league night", () => {
        renderForm({ tmntFullData: leagueNightTmnt });

        const row = normalizeViaSave(
          { [entryFeeColName(potId1)]: 0, [entryFeeColName(elimId1)]: 0 },
          leagueNightTmnt,
        );

        expect(row[entryFeeColName(potId1)]).toBeUndefined();
        expect(row[entryFeeColName(elimId1)]).toBeUndefined();
      });

      it("calculates the bracket fee and sets the time stamp for a new bracket entry", () => {
        const now = jest.spyOn(Date, "now").mockReturnValue(1_800_000_000_000);
        renderForm();

        const row = normalizeViaSave({
          [entryNumBrktsColName(brktId1)]: 4,
          [timeStampColName(brktId1)]: 0,
        });

        expect(row[entryNumBrktsColName(brktId1)]).toBe(4);
        expect(row[entryFeeColName(brktId1)]).toBe(4 * brktFee);
        expect(row[timeStampColName(brktId1)]).toBe(1_800_000_000_000);
        now.mockRestore();
      });

      it("keeps the existing time stamp when the bracket count changes", () => {
        renderForm();

        const row = normalizeViaSave({
          [entryNumBrktsColName(brktId1)]: 6,
          [timeStampColName(brktId1)]: 1234,
        });

        expect(row[timeStampColName(brktId1)]).toBe(1234);
      });

      it.each<[string, unknown]>([
        ["0", 0],
        ["blank", ""],
        ["a decimal", 2.5],
        ["above maxBrackets", maxBrackets + 1],
      ])("clears the bracket entry for a count of %s", (_label, count) => {
        renderForm();

        const row = normalizeViaSave({
          [entryNumBrktsColName(brktId1)]: count,
          [timeStampColName(brktId1)]: 1234,
        });

        expect(row[entryNumBrktsColName(brktId1)]).toBeUndefined();
        expect(row[entryFeeColName(brktId1)]).toBeUndefined();
        expect(row[timeStampColName(brktId1)]).toBe(0);
      });

      it.each<[string, unknown, number | undefined]>([
        ["0", 0, undefined],
        ["blank", "", undefined],
        ["text", "abc", undefined],
        ["a fee", "20", 20],
      ])("normalizes a pot and eliminator fee of %s", (_label, fee, expected) => {
        renderForm();

        const row = normalizeViaSave({
          [entryFeeColName(potId1)]: fee,
          [entryFeeColName(elimId1)]: fee,
        });

        expect(row[entryFeeColName(potId1)]).toBe(expected);
        expect(row[entryFeeColName(elimId1)]).toBe(expected);
      });

      it("recalculates the fee total from every fee column", () => {
        renderForm();

        const row = normalizeViaSave({
          [entryFeeColName(divId1)]: 85,
          [entryFeeColName(divId2)]: "",
          [entryFeeColName(potId1)]: 20,
          [entryNumBrktsColName(brktId1)]: 4,
          [entryFeeColName(elimId1)]: 5,
          feeTotal: 0,
        });

        const expected = Object.entries(row)
          .filter(([field]) => field.endsWith("_fee"))
          .reduce((total, [, value]) => total + (Number(value) || 0), 0);

        expect(row.feeTotal).toBe(expected);
        expect(row.feeTotal).toBeGreaterThan(85 + 20 + 4 * brktFee + 5 - 1);
      });

      it("replaces the stale row in the grid data source", () => {
        renderForm();

        const row = normalizeViaSave({ first_name: "  Jim!!  " });

        expect(gridMock.dataSource[0]).toEqual(row);
        expect(gridMock.dataSource[0].first_name).toBe("Jim");
      });
    });

    it("syncs normalized rows to parent when save completes", async () => {
      const { getRowsState, setRows } = renderForm();
      const rows = getRowsState();
      gridMock.getCurrentViewRecords.mockReturnValue(rows);

      await callActionComplete({ requestType: "save" });

      expect(setRows).toHaveBeenCalledTimes(1);
      expect(setRows.mock.calls[0][0]).toHaveLength(rows.length);
    });

    it("disables Commit Row and enables Save when save completes", async () => {
      renderForm();

      await callActionComplete({ requestType: "save" });

      expect(gridMock.enableToolbarItems).toHaveBeenCalledWith(["playersGrid_commit_row"], false);
      // pending changes -> Save enabled
      expect(gridMock.toolbarModule.enableItems).toHaveBeenCalledWith(["playersGrid_save"], true);
    });
  });

  describe("Syncfusion cancel and beginEdit", () => {

    it("disables Commit Row when cancel completes", async () => {
      renderForm();

      await callActionComplete({ requestType: "cancel" });

      expect(gridMock.enableToolbarItems).toHaveBeenCalledWith(["playersGrid_commit_row"], false);
    });

    it("enables Commit Row when beginEdit completes", async () => {
      renderForm();

      await callActionComplete({ requestType: "beginEdit", form: document.createElement("form") });

      expect(gridMock.enableToolbarItems).toHaveBeenCalledWith(["playersGrid_commit_row"], true);
    });
  });

  describe("record click focus tracking", () => {

    it("focuses the clicked column's editor when edit starts", async () => {
      renderForm();
      gridMock.getColumnByIndex.mockReturnValue({ field: "last_name" });

      const form = document.createElement("form");
      const lastName = document.createElement("input");
      lastName.id = "playersGridlast_name";
      form.appendChild(lastName);
      document.body.appendChild(form);

      act(() => {
        lastGridProps?.recordClick({ cellIndex: 1 });
      });
      await callActionComplete({ requestType: "beginEdit", form });

      expect(gridMock.getColumnByIndex).toHaveBeenCalledWith(1);
      await waitFor(() => expect(lastName).toHaveFocus());
      form.remove();
    });

    it("uses the cell index from a double click", () => {
      renderForm();
      const cell = document.createElement("td");
      Object.defineProperty(cell, "cellIndex", { value: 3 });

      act(() => {
        lastGridProps?.recordDoubleClick({ cell });
      });

      expect(gridMock.getColumnByIndex).toHaveBeenCalledWith(3);
    });

    it("ignores a click without a cell index", () => {
      renderForm();

      act(() => {
        lastGridProps?.recordClick({});
      });

      expect(gridMock.getColumnByIndex).not.toHaveBeenCalled();
    });
  });

  describe("editor callbacks", () => {

    it("updates Lane-Pos from lane and position", () => {
      renderForm();
      setEditorInputs({ lane: "29", position: "b", lanePos: "" });

      act(() => columnCallbacks().onLaneOrPosChange());

      expect(editorInputs.lanePos.value).toBe("29-B");
    });

    it.each<[string, string, string]>([
      ["lane is blank", "", "A"],
      ["position is blank", "29", ""],
    ])("clears Lane-Pos when %s", (_label, lane, position) => {
      renderForm();
      setEditorInputs({ lane, position, lanePos: "29-A" });

      act(() => columnCallbacks().onLaneOrPosChange());

      expect(editorInputs.lanePos.value).toBe("");
    });

    it("updates the fee total from the fee editors", () => {
      renderForm();
      gridMock.getColumns.mockReturnValue([
        { field: entryFeeColName(divId1) },
        { field: entryFeeColName(potId1) },
        { field: entryFeeColName(brktId1) },
        { field: "average" },
      ]);
      setEditorInputs({
        [entryFeeColName(divId1)]: "85",
        [entryFeeColName(potId1)]: "20",
        [entryFeeColName(brktId1)]: "",
        average: "200",
        feeTotal: "",
      });

      act(() => columnCallbacks().onFeeChange());

      expect(editorInputs.feeTotal.value).toBe("105");
    });

    it("updates the division handicap when the average changes", () => {
      renderForm();
      setEditorInputs({
        average: "200",
        [entryFeeColName(divId2)]: "85",
        [divEntryHdcpColName(divId2)]: "",
      });

      act(() => columnCallbacks().onAverageChange());

      expect(editorInputs[divEntryHdcpColName(divId2)].value).toBe(
        String(calcHandicap(200, div2.hdcp_from, div2.hdcp_per, div2.int_hdcp, div2.hdcp_for, games)),
      );
    });

    it.each<[string, string, string]>([
      ["the average is blank", "", "85"],
      ["the division is blank", "200", ""],
    ])("clears the division handicap when %s", (_label, average, fee) => {
      renderForm();
      setEditorInputs({
        average,
        [entryFeeColName(divId2)]: fee,
        [divEntryHdcpColName(divId2)]: "9",
      });

      act(() => columnCallbacks().onAverageChange());

      expect(editorInputs[divEntryHdcpColName(divId2)].value).toBe("");
    });

    // league night: a $0 division entry still gets a handicap
    it("shows a handicap for a $0 division entry on league night", () => {
      renderForm({ tmntFullData: leagueNightTmnt });
      setEditorInputs({
        average: "200",
        [entryFeeColName(divId2)]: "0",
        [divEntryHdcpColName(divId2)]: "",
      });

      act(() => columnCallbacks().onAverageChange());

      expect(editorInputs[divEntryHdcpColName(divId2)].value).toBe(String(div2Hdcp200));
    });

    it.each<[string, tmntFullType]>([
      ["the event has an entry fee", paidEventTmnt],
      ["there are two events", twoEventTmnt],
    ])("clears the handicap for a $0 division when %s", (_label, tmntFullData) => {
      renderForm({ tmntFullData });
      setEditorInputs({
        average: "200",
        [entryFeeColName(divId2)]: "0",
        [divEntryHdcpColName(divId2)]: "9",
      });

      act(() => columnCallbacks().onAverageChange());

      expect(editorInputs[divEntryHdcpColName(divId2)].value).toBe("");
    });

    it("shows a handicap for a formatted division fee", () => {
      renderForm();
      setEditorInputs({
        average: "200",
        [entryFeeColName(divId2)]: "$1,085.00",
        [divEntryHdcpColName(divId2)]: "",
      });

      act(() => columnCallbacks().onAverageChange());

      expect(editorInputs[divEntryHdcpColName(divId2)].value).toBe(String(div2Hdcp200));
    });

    it("sets the bracket fee and time stamp when the bracket count changes", () => {
      const now = jest.spyOn(Date, "now").mockReturnValue(1_800_000_000_000);
      renderForm();
      const selected = { [timeStampColName(brktId1)]: 0 } as playerEntryRow;
      gridMock.getSelectedRecords.mockReturnValue([selected]);
      setEditorInputs({ [entryNumBrktsColName(brktId1)]: "4", [entryFeeColName(brktId1)]: "" });

      act(() => columnCallbacks().onNumBrktChange(entryNumBrktsColName(brktId1)));

      expect(editorInputs[entryFeeColName(brktId1)].value).toBe(String(4 * brktFee));
      expect(selected[timeStampColName(brktId1)]).toBe(1_800_000_000_000);
      now.mockRestore();
    });

    it("keeps an existing bracket time stamp", () => {
      renderForm();
      const selected = { [timeStampColName(brktId1)]: 1234 } as playerEntryRow;
      gridMock.getSelectedRecords.mockReturnValue([selected]);
      setEditorInputs({ [entryNumBrktsColName(brktId1)]: "6", [entryFeeColName(brktId1)]: "" });

      act(() => columnCallbacks().onNumBrktChange(entryNumBrktsColName(brktId1)));

      expect(selected[timeStampColName(brktId1)]).toBe(1234);
    });

    it.each<[string, string]>([
      ["0", "0"],
      ["blank", ""],
      ["above maxBrackets", String(maxBrackets + 1)],
    ])("clears the bracket fee and time stamp for a count of %s", (_label, count) => {
      renderForm();
      const selected = { [timeStampColName(brktId1)]: 1234 } as playerEntryRow;
      gridMock.getSelectedRecords.mockReturnValue([selected]);
      setEditorInputs({ [entryNumBrktsColName(brktId1)]: count, [entryFeeColName(brktId1)]: "20" });

      act(() => columnCallbacks().onNumBrktChange(entryNumBrktsColName(brktId1)));

      expect(editorInputs[entryFeeColName(brktId1)].value).toBe("");
      expect(selected[timeStampColName(brktId1)]).toBe(0);
    });

    it("ignores a column that is not a bracket count column", () => {
      renderForm();
      setEditorInputs({ [entryFeeColName(brktId1)]: "20" });

      act(() => columnCallbacks().onNumBrktChange(entryFeeColName(divId1)));

      expect(editorInputs[entryFeeColName(brktId1)].value).toBe("20");
    });
  });

  describe("division $0 rule", () => {

    it.each<[string, tmntFullType, boolean]>([
      ["one event with a $0 entry fee", leagueNightTmnt, true],
      ["one event with an entry fee", paidEventTmnt, false],
      ["two events with $0 entry fees", twoEventTmnt, false],
    ])("passes zeroDivFeeAllowed to the columns for %s", (_label, tmntFullData, expected) => {
      renderForm({ tmntFullData });

      expect(columnCallbacks().zeroDivFeeAllowed).toBe(expected);
    });

    it("passes the league night tournament to the finalize validation", async () => {
      renderForm({ tmntFullData: leagueNightTmnt });

      await callToolbarClick("playersGrid_validate");
      await clickConfirm("yes");

      expect(mockValidateFinalizeRows).toHaveBeenCalledWith(
        expect.objectContaining({ tmntData: leagueNightTmnt }),
      );
    });

    it("passes the league night tournament to the extract on save", async () => {
      const { allBrktsList } = renderForm({ tmntFullData: leagueNightTmnt });

      await callToolbarClick("playersGrid_save");

      expect(mockExtractDataFromRows).toHaveBeenCalledWith(
        expect.any(Array),
        leagueNightTmnt,
        allBrktsList,
      );
    });
  });

  describe("toolbar Commit Row", () => {

    it("calls endEdit when Commit Row is clicked while editing", async () => {
      renderForm();
      gridMock.isEdit = true;

      await callToolbarClick("playersGrid_commit_row");

      expect(gridMock.endEdit).toHaveBeenCalledTimes(1);
    });

    it("does not call endEdit when Commit Row is clicked while not editing", async () => {
      renderForm();
      gridMock.isEdit = false;

      await callToolbarClick("playersGrid_commit_row");

      expect(gridMock.endEdit).not.toHaveBeenCalled();
    });
  });

  describe("toolbar Save", () => {

    it("calls endEdit and delays save when Save is clicked while editing", async () => {
      renderForm();
      gridMock.isEdit = true;

      await callToolbarClick("playersGrid_save");

      expect(gridMock.endEdit).toHaveBeenCalledTimes(1);
      expect(mockSaveTmntEntriesData).not.toHaveBeenCalled();
    });

    // Save while editing a row: the save waits until the page has recalculated
    // allBrktsList for the committed row
    describe("pending Save (Save clicked while editing)", () => {

      it("does not save until allBrktsList is updated", async () => {
        const onNavigateAfterSave = jest.fn();
        renderForm({ onNavigateAfterSave });
        gridMock.isEdit = true;

        await callToolbarClick("playersGrid_save");
        await callActionComplete({ requestType: "save" });

        expect(mockSaveTmntEntriesData).not.toHaveBeenCalled();
        expect(onNavigateAfterSave).not.toHaveBeenCalled();
        expect(mockPush).not.toHaveBeenCalled();
      });

      it("saves and navigates when allBrktsList is updated", async () => {
        const onNavigateAfterSave = jest.fn();
        const { updateAllBrktsList } = renderForm({ onNavigateAfterSave });
        gridMock.isEdit = true;

        await callToolbarClick("playersGrid_save");
        await callActionComplete({ requestType: "save" });
        await updateAllBrktsList();

        expect(mockSaveTmntEntriesData).toHaveBeenCalledTimes(1);
        const tmntToSave = mockSaveTmntEntriesData.mock.calls[0][0] as tmntFullType;
        expect(tmntToSave.stage.stage).toBe(SquadStage.ENTRIES);
        expect(onNavigateAfterSave).toHaveBeenCalledTimes(1);
        expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
      });

      it("saves the committed rows with the updated allBrktsList", async () => {
        const { setRows, allBrktsList, updateAllBrktsList } = renderForm();
        gridMock.isEdit = true;

        await callToolbarClick("playersGrid_save");
        await callActionComplete({ requestType: "save" });
        const updated = await updateAllBrktsList();

        const [savedRows, , savedBrkts] = mockExtractDataFromRows.mock.calls[0];
        // toBe: the same rows sent to the page, and the new record, not the old one
        expect(savedRows).toBe(setRows.mock.calls[0][0]);
        expect(savedBrkts).toBe(updated);
        expect(savedBrkts).not.toBe(allBrktsList);
      });

      it("saves only once when allBrktsList changes again", async () => {
        const { updateAllBrktsList } = renderForm();
        gridMock.isEdit = true;

        await callToolbarClick("playersGrid_save");
        await callActionComplete({ requestType: "save" });
        await updateAllBrktsList();
        await updateAllBrktsList();

        expect(mockSaveTmntEntriesData).toHaveBeenCalledTimes(1);
      });

      it("does not save when allBrktsList changes after Commit Row", async () => {
        const { updateAllBrktsList } = renderForm();
        gridMock.isEdit = true;

        await callToolbarClick("playersGrid_commit_row");
        await callActionComplete({ requestType: "save" });
        await updateAllBrktsList();

        expect(mockSaveTmntEntriesData).not.toHaveBeenCalled();
        expect(mockPush).not.toHaveBeenCalled();
      });

      // a Save that did not finish must not run after a later row commit
      it.each<[string, Record<string, unknown>]>([
        ["first name", { first_name: "", last_name: "Smith" }],
        ["last name", { first_name: "John", last_name: "" }],
      ])("forgets the pending Save when the %s is blank", async (_label, names) => {
        const { updateAllBrktsList } = renderForm();
        gridMock.isEdit = true;

        await callToolbarClick("playersGrid_save");
        callActionBegin({ requestType: "save", data: { ...names }, cancel: false });
        // the user fixes the name, and the row is committed (Enter key)
        await callActionComplete({ requestType: "save" });
        await updateAllBrktsList();

        expect(mockSaveTmntEntriesData).not.toHaveBeenCalled();
        expect(mockPush).not.toHaveBeenCalled();
      });

      it("forgets the pending Save when the row edit is cancelled", async () => {
        const { updateAllBrktsList } = renderForm();
        gridMock.isEdit = true;

        await callToolbarClick("playersGrid_save");
        await callActionComplete({ requestType: "cancel" });
        // a later row edit is committed
        await callActionComplete({ requestType: "save" });
        await updateAllBrktsList();

        expect(mockSaveTmntEntriesData).not.toHaveBeenCalled();
      });

      it("forgets the pending Save when the grid's validation stops it and Commit Row is clicked", async () => {
        const { updateAllBrktsList } = renderForm();
        gridMock.isEdit = true;

        // validation fails: endEdit is called, but no actionBegin or actionComplete
        await callToolbarClick("playersGrid_save");
        await callToolbarClick("playersGrid_commit_row");
        await callActionComplete({ requestType: "save" });
        await updateAllBrktsList();

        expect(mockSaveTmntEntriesData).not.toHaveBeenCalled();
      });
    });

    it("saves and stays on the page when Save is clicked while not editing", async () => {
      renderForm();
      gridMock.isEdit = false;

      await callToolbarClick("playersGrid_save");

      await waitFor(() => expect(mockSaveTmntEntriesData).toHaveBeenCalledTimes(1));
      const tmntToSave = mockSaveTmntEntriesData.mock.calls[0][0] as tmntFullType;

      expect(tmntToSave.stage.stage).toBe(SquadStage.ENTRIES);
      // no randomized brackets to save
      expect(mockExtractFullBrktsData).toHaveBeenCalledWith({});
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("builds the saved tournament from the extracted data", async () => {
      const { allBrktsList } = renderForm();

      await callToolbarClick("playersGrid_save");

      const tmntToSave = mockSaveTmntEntriesData.mock.calls[0][0] as tmntFullType;
      expect(mockExtractDataFromRows).toHaveBeenCalledWith(
        expect.any(Array),
        mockTmntFullData,
        allBrktsList,
      );
      expect(tmntToSave).toMatchObject({
        tmnt: mockTmntFullData.tmnt,
        players: mockTmntFullData.players,
        divEntries: mockTmntFullData.divEntries,
        potEntries: mockTmntFullData.potEntries,
        brktEntries: mockTmntFullData.brktEntries,
        elimEntries: mockTmntFullData.elimEntries,
        moneys: mockTmntFullData.moneys,
        oneBrkts: mockTmntFullData.oneBrkts,
        brktSeeds: mockTmntFullData.brktSeeds,
      });
    });

    it("extracts the entries with the allBrktsList prop", async () => {
      const { allBrktsList } = renderForm();

      await callToolbarClick("playersGrid_save");

      expect(mockExtractDataFromRows.mock.calls[0][2]).toBe(allBrktsList);
    });

    it("extracts the entries with an empty record when allBrktsList is not passed", async () => {
      renderForm({ allBrktsList: null });

      await callToolbarClick("playersGrid_save");

      expect(mockExtractDataFromRows).toHaveBeenCalledWith(
        expect.any(Array),
        mockTmntFullData,
        {},
      );
      expect(mockSaveTmntEntriesData).toHaveBeenCalledTimes(1);
    });

    it("does not add a bye player for a plain Save, even when allBrktsList has byes", async () => {
      renderForm({ allBrktsList: makeAllBrktsList(1) });

      await callToolbarClick("playersGrid_save");

      const tmntToSave = mockSaveTmntEntriesData.mock.calls[0][0] as tmntFullType;
      expect(tmntToSave.players).toHaveLength(mockTmntFullData.players.length);
    });

    it("accepts toolbar ids without the grid prefix", async () => {
      renderForm();

      await callToolbarClick("save");

      expect(mockSaveTmntEntriesData).toHaveBeenCalledTimes(1);
    });

    // a plain Save stays on the page, so the page must keep working after it
    it("does not call onNavigateAfterSave for a plain Save", async () => {
      const onNavigateAfterSave = jest.fn();
      renderForm({ onNavigateAfterSave });

      await callToolbarClick("playersGrid_save");

      expect(onNavigateAfterSave).not.toHaveBeenCalled();
    });

    it("can enable Commit Row again after a plain Save", async () => {
      renderForm();

      await callToolbarClick("playersGrid_save");
      gridMock.enableToolbarItems.mockClear();
      await callActionComplete({ requestType: "beginEdit", form: document.createElement("form") });

      expect(gridMock.enableToolbarItems).toHaveBeenCalledWith(["playersGrid_commit_row"], true);
    });

    it("does not ask before leaving after a successful save", async () => {
      renderForm();

      await callActionComplete({ requestType: "save" });
      await callToolbarClick("playersGrid_save");
      mockPush.mockClear();
      await callToolbarClick("playersGrid_back");

      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("shows WaitModal when save status is saving", () => {
      mockSaveStatus = "saving";

      renderForm();

      expect(screen.getByRole("dialog", { name: "wait-modal" })).toHaveTextContent("Saving...");
    });

    it("calls onSaved with the saved rows after a plain Save", async () => {
      const onSaved = jest.fn();
      const { setRows } = renderForm({ onSaved });

      await callToolbarClick("playersGrid_save");

      expect(onSaved).toHaveBeenCalledTimes(1);
      // the same rows the form passed to setRows
      expect(onSaved.mock.calls[0][0]).toBe(setRows.mock.calls[0][0]);
    });

    it("does not call onSaved when the plain Save fails", async () => {
      unwrapImpl = () => Promise.reject(new Error("DB down"));
      const onSaved = jest.fn();
      renderForm({ onSaved });

      await callToolbarClick("playersGrid_save");

      expect(onSaved).not.toHaveBeenCalled();
    });    
  });

  describe("toolbar Validate & Save", () => {

    it("shows an error when Validate is clicked with no rows", async () => {
      renderForm({ rows: [] });

      await callToolbarClick("playersGrid_validate");

      const dlg = screen.getByRole("dialog", { name: "error-modal" });
      expect(within(dlg).getByTestId("error-title")).toHaveTextContent("No rows to validate");
      expect(within(dlg).getByTestId("error-message")).toHaveTextContent(
        "Enter player data before validating.",
      );
    });

    it("closes the error when Close is clicked", async () => {
      const user = userEvent.setup();
      renderForm({ rows: [] });

      await callToolbarClick("playersGrid_validate");
      const dlg = screen.getByRole("dialog", { name: "error-modal" });
      await user.click(within(dlg).getByRole("button", { name: /close/i }));

      expect(screen.queryByRole("dialog", { name: "error-modal" })).not.toBeInTheDocument();
    });

    it("opens the validate confirmation", async () => {
      renderForm();

      await callToolbarClick("playersGrid_validate");

      const dlg = screen.getByRole("dialog", { name: "confirm" });
      expect(within(dlg).getByTestId("confirm-title")).toHaveTextContent("Validate Bowlers");
      expect(within(dlg).getByTestId("confirm-message")).toHaveTextContent(
        /validate all bowler entries/i,
      );
    });

    it("does nothing when the validate confirmation is answered No", async () => {
      renderForm();

      await callToolbarClick("playersGrid_validate");
      await clickConfirm("no");

      expect(mockValidateFinalizeRows).not.toHaveBeenCalled();
      expect(mockSaveTmntEntriesData).not.toHaveBeenCalled();
    });

    it("shows the validation error and focuses the bad cell", async () => {
      const { getRowsState } = renderForm();
      const row = getRowsState()[0];
      gridMock.getColumns.mockReturnValue([{ field: "first_name" }, { field: "last_name" }]);
      mockValidateFinalizeRows.mockReturnValue({
        id: row.id,
        column: "last_name",
        msg: "Last Name required",
      });

      await callToolbarClick("playersGrid_validate");
      await clickConfirm("yes");

      const errDlg = screen.getByRole("dialog", { name: "error-modal" });
      expect(within(errDlg).getByTestId("error-title")).toHaveTextContent("Validate Error");
      expect(within(errDlg).getByTestId("error-message")).toHaveTextContent("Last Name required");
      expect(mockValidateFinalizeRows).toHaveBeenCalledWith({
        rows: getRowsState(),
        tmntData: mockTmntFullData,
      });
      expect(gridMock.selectRow).toHaveBeenCalledWith(0);
      expect(gridMock.selectCell).toHaveBeenCalledWith({ rowIndex: 0, cellIndex: 1 });
      expect(mockSaveTmntEntriesData).not.toHaveBeenCalled();
    });

    it("shows an error when bracket randomization fails", async () => {
      mockRandomizeOk = false;
      renderForm();

      await callToolbarClick("playersGrid_validate");
      await clickConfirm("yes");

      const errDlg = screen.getByRole("dialog", { name: "error-modal" });
      expect(within(errDlg).getByTestId("error-title")).toHaveTextContent("Brackets Error");
      expect(within(errDlg).getByTestId("error-message")).toHaveTextContent(
        "Mock bracket randomize error",
      );
      expect(mockSaveTmntEntriesData).not.toHaveBeenCalled();
    });

    it("finalizes, saves at the SCORES stage and navigates", async () => {
      const onNavigateAfterSave = jest.fn();
      renderForm({ onNavigateAfterSave });

      await callToolbarClick("playersGrid_validate");
      await clickConfirm("yes");

      await waitFor(() => expect(mockSaveTmntEntriesData).toHaveBeenCalledTimes(1));
      const tmntToSave = mockSaveTmntEntriesData.mock.calls[0][0] as tmntFullType;

      expect(tmntToSave.stage.stage).toBe(SquadStage.SCORES);
      expect(onNavigateAfterSave).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("saves the randomized bracket lists, not the allBrktsList prop", async () => {
      const { allBrktsList } = renderForm();

      await callToolbarClick("playersGrid_validate");
      await clickConfirm("yes");

      const entriesBrkts = mockExtractDataFromRows.mock.calls[0][2] as AllBrktsList;
      const brktIds = mockTmntFullData.brkts.map((brkt) => brkt.id);

      // one randomized list per bracket, by bracket id
      expect(Object.keys(entriesBrkts).sort()).toEqual([...brktIds].sort());
      brktIds.forEach((brktId) => {
        expect(entriesBrkts[brktId].brktId).toBe(brktId);
        expect(entriesBrkts[brktId]).not.toBe(allBrktsList![brktId]);
      });
      // entries, money and saved brackets all use the same lists
      expect(mockExtractFullBrktsData).toHaveBeenCalledTimes(1);
      expect(mockExtractFullBrktsData.mock.calls[0]).toEqual([entriesBrkts]);
    });

    it("adds the bye player when a bracket needs one", async () => {
      mockOneByeCount = 1;
      renderForm();

      await callToolbarClick("playersGrid_validate");
      await clickConfirm("yes");

      await waitFor(() => expect(mockSaveTmntEntriesData).toHaveBeenCalledTimes(1));
      const savedBrkts = mockExtractFullBrktsData.mock.calls[0][0] as AllBrktsList;
      const tmntToSave = mockSaveTmntEntriesData.mock.calls[0][0] as tmntFullType;
      const byeId = Object.values(savedBrkts)[0].byePlayer.id;

      expect(tmntToSave.players.filter((p) => p.id === byeId)).toHaveLength(1);
    });

    it("does not add a bye player when no bracket needs one", async () => {
      renderForm();

      await callToolbarClick("playersGrid_validate");
      await clickConfirm("yes");

      await waitFor(() => expect(mockSaveTmntEntriesData).toHaveBeenCalledTimes(1));
      const tmntToSave = mockSaveTmntEntriesData.mock.calls[0][0] as tmntFullType;
      expect(tmntToSave.players).toHaveLength(mockTmntFullData.players.length);
    });
  });

  // Validate & Save has no bracket lists to randomize, but must still move the
  // tournament to the SCORES stage, so players cannot be edited
  describe("tournament with no brackets", () => {

    it("saves at the SCORES stage and navigates for Validate & Save", async () => {
      const onNavigateAfterSave = jest.fn();
      renderForm({ tmntFullData: noBrktsTmnt, allBrktsList: {}, onNavigateAfterSave });

      await callToolbarClick("playersGrid_validate");
      await clickConfirm("yes");

      await waitFor(() => expect(mockSaveTmntEntriesData).toHaveBeenCalledTimes(1));
      const tmntToSave = mockSaveTmntEntriesData.mock.calls[0][0] as tmntFullType;

      expect(tmntToSave.stage.stage).toBe(SquadStage.SCORES);
      expect(onNavigateAfterSave).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
      expect(screen.queryByRole("dialog", { name: "error-modal" })).not.toBeInTheDocument();
    });

    it("extracts with empty bracket records and adds no bye player for Validate & Save", async () => {
      renderForm({ tmntFullData: noBrktsTmnt, allBrktsList: {} });

      await callToolbarClick("playersGrid_validate");
      await clickConfirm("yes");

      await waitFor(() => expect(mockSaveTmntEntriesData).toHaveBeenCalledTimes(1));
      const tmntToSave = mockSaveTmntEntriesData.mock.calls[0][0] as tmntFullType;

      expect(mockExtractDataFromRows).toHaveBeenCalledWith(expect.any(Array), noBrktsTmnt, {});
      expect(mockExtractFullBrktsData).toHaveBeenCalledWith({});
      expect(tmntToSave.players).toHaveLength(noBrktsTmnt.players.length);
    });

    it("stays at the ENTRIES stage for a plain Save", async () => {
      renderForm({ tmntFullData: noBrktsTmnt, allBrktsList: {} });

      await callToolbarClick("playersGrid_save");

      const tmntToSave = mockSaveTmntEntriesData.mock.calls[0][0] as tmntFullType;
      expect(tmntToSave.stage.stage).toBe(SquadStage.ENTRIES);
      expect(mockPush).not.toHaveBeenCalled();
    });
  });

  // pots, brackets and eliminators are all optional
  describe("tournament with no pots, brackets or eliminators", () => {

    const optionalTmnts: [string, tmntFullType][] = [
      ["no pots", noPotsTmnt],
      ["no eliminators", noElimsTmnt],
      ["no pots, brackets or eliminators", divsOnlyTmnt],
    ];

    it.each(optionalTmnts)(
      "Validate & Save saves at the SCORES stage and navigates with %s",
      async (_label, tmntFullData) => {
        renderForm({ tmntFullData });

        await callToolbarClick("playersGrid_validate");
        await clickConfirm("yes");

        await waitFor(() => expect(mockSaveTmntEntriesData).toHaveBeenCalledTimes(1));
        const tmntToSave = mockSaveTmntEntriesData.mock.calls[0][0] as tmntFullType;

        expect(tmntToSave.stage.stage).toBe(SquadStage.SCORES);
        expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
        expect(screen.queryByRole("dialog", { name: "error-modal" })).not.toBeInTheDocument();
      },
    );

    it.each(optionalTmnts)(
      "Save stays at the ENTRIES stage with %s",
      async (_label, tmntFullData) => {
        renderForm({ tmntFullData });

        await callToolbarClick("playersGrid_save");

        const tmntToSave = mockSaveTmntEntriesData.mock.calls[0][0] as tmntFullType;
        expect(tmntToSave.stage.stage).toBe(SquadStage.ENTRIES);
        expect(mockPush).not.toHaveBeenCalled();
      },
    );
  });

  describe("save errors", () => {

    beforeEach(() => {
      unwrapImpl = () => Promise.reject(new Error("DB down"));
    });

    it("shows an error and stays on the page when a plain Save fails", async () => {
      renderForm();

      await callToolbarClick("playersGrid_save");

      expect(mockSaveTmntEntriesData).toHaveBeenCalledTimes(1);
      expect(mockPush).not.toHaveBeenCalled();
      expect(screen.getByTestId("error-title")).toHaveTextContent("Save Error");
    });

    it("still asks before leaving after a failed Save", async () => {
      renderForm();

      await callActionComplete({ requestType: "save" });
      await callToolbarClick("playersGrid_save");
      await callToolbarClick("playersGrid_back");

      expect(screen.getByTestId("confirm-title")).toHaveTextContent("Cancel All");
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("does not navigate when a pending Save fails", async () => {
      const { updateAllBrktsList } = renderForm();
      gridMock.isEdit = true;

      await callToolbarClick("playersGrid_save");
      await callActionComplete({ requestType: "save" });
      await updateAllBrktsList();

      await waitFor(() => expect(mockSaveTmntEntriesData).toHaveBeenCalledTimes(1));
      expect(mockPush).not.toHaveBeenCalled();
      expect(screen.getByTestId("error-title")).toHaveTextContent("Save Error");
    });

    it("does not navigate when Validate & Save fails to save", async () => {
      renderForm();

      await callToolbarClick("playersGrid_validate");
      await clickConfirm("yes");

      await waitFor(() => expect(mockSaveTmntEntriesData).toHaveBeenCalledTimes(1));
      expect(mockPush).not.toHaveBeenCalled();
      expect(screen.getByTestId("error-title")).toHaveTextContent("Save Error");
    });
  });

  describe("toolbar Back", () => {

    it("navigates immediately when there are no rows", async () => {
      renderForm({ rows: [] });

      await callToolbarClick("playersGrid_back");

      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("navigates immediately when there are no pending changes", async () => {
      renderForm();

      await callToolbarClick("playersGrid_back");

      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
      expect(screen.queryByRole("dialog", { name: "confirm" })).not.toBeInTheDocument();
    });

    it("asks before leaving when there are pending changes", async () => {
      renderForm();

      await callActionComplete({ requestType: "save" });
      await callToolbarClick("playersGrid_back");

      const dlg = screen.getByRole("dialog", { name: "confirm" });
      expect(within(dlg).getByTestId("confirm-title")).toHaveTextContent("Cancel All");
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("navigates when the leave confirmation is answered Yes", async () => {
      renderForm();

      await callActionComplete({ requestType: "save" });
      await callToolbarClick("playersGrid_back");
      await clickConfirm("yes");

      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("stays when the leave confirmation is answered No", async () => {
      renderForm();

      await callActionComplete({ requestType: "save" });
      await callToolbarClick("playersGrid_back");
      await clickConfirm("no");

      expect(mockPush).not.toHaveBeenCalled();
    });
  });

  describe("run tournament url", () => {

    /** the mock tournament with a different tmnt id */
    const tmntWithId = (id: string): tmntFullType => ({
      ...mockTmntFullData,
      tmnt: { ...mockTmntFullData.tmnt, id },
    });

    it("does not call notFound for a valid tournament id", () => {
      renderForm();

      expect(mockNotFound).not.toHaveBeenCalled();
    });

    it("builds the Back url from the tournament in Redux", async () => {
      const otherId = "tmt_00000000000000000000000000000099";
      renderForm({ tmntFullData: tmntWithId(otherId) });

      await callToolbarClick("playersGrid_back");

      expect(mockPush).toHaveBeenCalledWith(`/dataEntry/${otherId}/runTmnt`);
    });

    describe("invalid tournament id in Redux", () => {
      let consoleSpy: jest.SpyInstance;

      beforeEach(() => {
        // React logs the error thrown during render; keep the output clean
        consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      });

      afterEach(() => {
        consoleSpy.mockRestore();
      });

      it.each<[string, string]>([
        ["is empty", ""],
        ["is not a tournament id", "bad"],
        ["has the wrong prefix", "usr_00000000000000000000000000000099"],
      ])("shows the not-found page when the tournament id %s", (_label, id) => {
        expect(() => renderForm({ tmntFullData: tmntWithId(id) })).toThrow(
          "NEXT_NOT_FOUND",
        );

        // React retries a render that throws, so notFound() can be called
        // more than once; only that it was called matters
        expect(mockNotFound).toHaveBeenCalled();
      });

      it("does not render the grid or navigate", () => {
        expect(() => renderForm({ tmntFullData: tmntWithId("bad") })).toThrow(
          "NEXT_NOT_FOUND",
        );

        expect(lastGridProps).toBeNull();
        expect(screen.queryByTestId("GridComponentMock")).not.toBeInTheDocument();
        expect(mockPush).not.toHaveBeenCalled();
      });
    });
  });

  describe("read only mode", () => {

    it("shows the read only warning", () => {
      renderForm({ enableEditing: false });

      expect(
        screen.getByText("This tournament has been validated. Player editing is disabled."),
      ).toBeInTheDocument();
    });

    it("turns off editing in the grid", () => {
      renderForm({ enableEditing: false });

      expect(lastGridProps?.editSettings).toMatchObject({
        allowEditing: false,
        allowAdding: false,
        allowDeleting: false,
      });
      expect(lastGridProps?.readOnly).toBe(true);
    });

    it("disables Commit Row, Save and Validate but keeps Back enabled", async () => {
      renderForm({ enableEditing: false });

      act(() => {
        lastGridProps?.created();
      });

      await waitFor(() => {
        expect(gridMock.enableToolbarItems).toHaveBeenCalledWith(["playersGrid_back"], true);
      });
      expect(gridMock.enableToolbarItems).toHaveBeenCalledWith(["playersGrid_commit_row"], false);
      expect(gridMock.enableToolbarItems).toHaveBeenCalledWith(["playersGrid_save"], false);
      expect(gridMock.enableToolbarItems).toHaveBeenCalledWith(["playersGrid_validate"], false);
    });

    it("navigates immediately when Back is clicked", async () => {
      renderForm({ enableEditing: false });

      await callToolbarClick("playersGrid_back");

      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });
  });
});
