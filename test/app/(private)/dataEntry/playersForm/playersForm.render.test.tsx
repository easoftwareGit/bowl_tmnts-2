// test/app/(private)/dataEntry/playersForm/playersForm.render.test.tsx
// render tests for src/app/(private)/dataEntry/playersForm/playersForm.tsx
// (toolbar, delete, validate and save behavior are in playersForm.interactions.test.tsx)

import React from "react";
import { render, screen, act, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { cloneDeep } from "lodash";

import tmntFullDataReducer from "@/redux/features/tmntFullData/tmntFullDataSlice";
import type { tmntFullDataState } from "@/redux/features/tmntFullData/tmntFullDataSlice";
import bowlsReducer from "@/redux/features/bowls/bowlsSlice";
import {
  mockBowl,
  mockTmntFullData,
} from "../../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import { ioStatusType } from "@/redux/statusTypes";
import type { bowlType, tmntFullType } from "@/lib/types/types";
import type { BracketList } from "@/components/brackets/bracketListClass";
import { sfRowHeight } from "@/lib/syncfusionTools";
import { createAggregates } from "@/app/(private)/dataEntry/playersForm/sfPlayerAggregates";

import PlayersEntryForm from "@/app/(private)/dataEntry/playersForm/playersForm";
import {
  playerEntryRow,
  populatePlayerRows,
} from "@/app/(private)/dataEntry/playersForm/populatePlayerRows";

// ---------------------------------------------------------------------------
// module mocks
// ---------------------------------------------------------------------------

const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter() {
    return { push: mockPush, prefetch: jest.fn() };
  },
}));

jest.mock("@/lib/syncfusion-license", () => ({}));

jest.mock("@/components/modal/confirmModal", () => ({
  __esModule: true,
  delConfTitle: "Confirm Delete",
  cancelConfTitle: "Cancel All",
  default: ({ show, title, message }: { show: boolean; title: string; message: string }) =>
    show ? (
      <div data-testid="ModalConfirmMock" role="dialog" aria-label="confirm">
        <div data-testid="confirm-title">{title}</div>
        <div data-testid="confirm-message">{message}</div>
      </div>
    ) : (
      <div data-testid="ModalConfirmMock" data-show="false" />
    ),
}));

jest.mock("@/components/modal/waitModal", () => ({
  __esModule: true,
  default: ({ show, message }: { show: boolean; message: string }) =>
    show ? (
      <div role="dialog" aria-label="wait-modal">
        {message}
      </div>
    ) : (
      <div data-testid="WaitModalMock" data-show="false" />
    ),
}));

jest.mock("@/components/modal/errorModal", () => ({
  __esModule: true,
  default: ({ show, title, message }: { show: boolean; title: string; message: string }) =>
    show ? (
      <div data-testid="ModalErrorMsgMock" role="dialog" aria-label="error-modal">
        <div data-testid="error-title">{title}</div>
        <div data-testid="error-message">{message}</div>
      </div>
    ) : (
      <div data-testid="ModalErrorMsgMock" data-show="false" />
    ),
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

// ---------------------------------------------------------------------------
// Syncfusion grid mock: records the props the form passes in
// ---------------------------------------------------------------------------

type ColumnDef = Record<string, any>;
type ColumnGroupProps = {
  headerText: string;
  columns: ColumnDef[];
  customAttributes?: unknown;
  textAlign?: string;
};

let lastGridProps: Record<string, any> | null = null;
// keyed by header / field so re-renders replace entries instead of adding duplicates
const mockColumnGroups = new Map<string, ColumnGroupProps>();
const mockAggregateCols = new Map<string, Record<string, unknown>>();
const mockEnableToolbarItems = jest.fn();
const mockToolbarEnableItems = jest.fn();

jest.mock("@syncfusion/ej2-react-grids", () => ({
  __esModule: true,

  GridComponent: React.forwardRef<unknown, Record<string, any>>(function GridComponentMock(
    props,
    ref,
  ) {
    lastGridProps = props;

    const gridObj = React.useRef<Record<string, unknown> | null>(null);
    if (!gridObj.current) {
      const element = document.createElement("div");
      element.id = "playersGrid";
      ["commit_row", "save", "validate", "back"].forEach((id) => {
        const button = document.createElement("button");
        button.id = `playersGrid_${id}`;
        element.appendChild(button);
      });
      gridObj.current = {
        element,
        getColumns: jest.fn(() => []),
        getCurrentViewRecords: jest.fn(() => props.dataSource ?? []),
        getSelectedRecords: jest.fn(() => []),
        getColumnByIndex: jest.fn(),
        enableToolbarItems: mockEnableToolbarItems,
        refresh: jest.fn(),
        endEdit: jest.fn(),
        aggregateModule: { refresh: jest.fn() },
        toolbarModule: { enableItems: mockToolbarEnableItems },
      };
    }
    gridObj.current.dataSource = props.dataSource;

    React.useImperativeHandle(ref, () => gridObj.current);

    return <div data-testid="GridComponentMock">{props.children}</div>;
  }),

  ColumnsDirective: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="ColumnsDirectiveMock">{children}</div>
  ),
  ColumnDirective: (props: ColumnGroupProps) => {
    mockColumnGroups.set(props.headerText, props);
    return <div data-testid="ColumnDirectiveMock" data-headertext={props.headerText} />;
  },
  AggregatesDirective: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="AggregatesDirectiveMock">{children}</div>
  ),
  AggregateDirective: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  AggregateColumnsDirective: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  AggregateColumnDirective: (props: Record<string, unknown>) => {
    mockAggregateCols.set(String(props.field), props);
    return <div data-testid="AggregateColumnDirectiveMock" data-field={String(props.field)} />;
  },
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

const makeStore = (tmntFullData: tmntFullType = mockTmntFullData, bowls: bowlType[] = [mockBowl]) => {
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

// bracket lists by bracket id, same as allBrktsList in the edit players page
type AllBrktsList = Record<string, BracketList>;

// a new allBrktsList record, like the one the page builds each time rows change.
// rendering does not read the lists, so simple objects are enough
const makeAllBrktsList = (): AllBrktsList =>
  Object.fromEntries(
    mockTmntFullData.brkts.map((brkt) => [
      brkt.id,
      { brktId: brkt.id, fullCount: 1, oneByeCount: 0 } as unknown as BracketList,
    ]),
  );

const renderForm = (opts?: {
  rows?: playerEntryRow[];
  tmntFullData?: tmntFullType;
  enableEditing?: boolean;
  // undefined: a default record is passed; null: the prop is not passed
  allBrktsList?: AllBrktsList | null;
}) => {
  const tmntFullData = opts?.tmntFullData ?? mockTmntFullData;
  const rows = opts?.rows ?? populatePlayerRows(tmntFullData);
  const store = makeStore(tmntFullData);
  const setRows = jest.fn();

  const formWith = (allBrktsList: AllBrktsList | undefined) => (
    <Provider store={store}>
      <PlayersEntryForm
        rows={rows}
        setRows={setRows}
        allBrktsList={allBrktsList}
        enableEditing={opts?.enableEditing}
      />
    </Provider>
  );

  const { rerender } = render(
    formWith(
      opts?.allBrktsList === null
        ? undefined
        : (opts?.allBrktsList ?? makeAllBrktsList()),
    ),
  );

  // rerenders the form with the same rows and a new allBrktsList
  const updateAllBrktsList = () => rerender(formWith(makeAllBrktsList()));

  return { rows, setRows, updateAllBrktsList };
};

const columnByField = (field: string): ColumnDef => {
  const col = [...mockColumnGroups.values()]
    .flatMap((group) => group.columns)
    .find((c) => c.field === field);
  if (!col) throw new Error(`no column ${field}`);
  return col;
};

const readonlyWarning = "This tournament has been validated. Player editing is disabled.";

// ---------------------------------------------------------------------------
// tests
// ---------------------------------------------------------------------------

describe("PlayersEntryForm - render", () => {

  beforeEach(() => {
    jest.clearAllMocks();
    mockSaveStatus = "idle";
    lastGridProps = null;
    mockColumnGroups.clear();
    mockAggregateCols.clear();
  });

  describe("headings", () => {

    it("shows the tournament name and number of entries", () => {
      const { rows } = renderForm();

      expect(screen.getByRole("heading", { level: 5 })).toHaveTextContent(
        `Tournament: ${mockTmntFullData.tmnt.tmnt_name}`,
      );
      expect(screen.getByRole("heading", { level: 6 })).toHaveTextContent(
        `Entries: ${rows.length}`,
      );
    });

    it("shows 0 entries when there are no rows", () => {
      renderForm({ rows: [] });

      expect(screen.getByRole("heading", { level: 6 })).toHaveTextContent(/^Entries: 0$/);
    });

    it("does not show the read only warning when editing is enabled", () => {
      renderForm();

      expect(screen.queryByText(readonlyWarning)).not.toBeInTheDocument();
    });
  });

  describe("grid", () => {

    it("passes the grid settings", () => {
      renderForm();

      expect(lastGridProps).toMatchObject({
        id: "playersGrid",
        height: "450",
        allowResizing: true,
        allowSorting: true,
        gridLines: "Both",
        rowHeight: sfRowHeight,
        disabled: false,
        readOnly: false,
      });
    });

    it("passes the rows as copies, so the grid cannot change the parent's rows", () => {
      const { rows } = renderForm();
      const dataSource = lastGridProps?.dataSource as playerEntryRow[];

      expect(dataSource).toEqual(rows);
      dataSource.forEach((row, i) => expect(row).not.toBe(rows[i]));
    });

    it("passes the edit settings", () => {
      renderForm();

      expect(lastGridProps?.editSettings).toEqual({
        allowEditing: true,
        allowAdding: true,
        allowDeleting: true,
        mode: "Normal",
        newRowPosition: "Bottom",
        showDeleteConfirmDialog: false,
      });
    });

    it("passes the toolbar items in order", () => {
      renderForm();

      expect(lastGridProps?.toolbar).toEqual([
        "Add",
        "Edit",
        "Delete",
        "Cancel",
        expect.objectContaining({ text: "Commit Row", id: "commit_row" }),
        expect.objectContaining({ text: "Save", id: "save" }),
        expect.objectContaining({ text: "Validate & Save", id: "validate" }),
        expect.objectContaining({ text: "Back", id: "back" }),
      ]);
    });

    it("passes all grid event handlers", () => {
      renderForm();

      [
        "actionBegin",
        "actionComplete",
        "created",
        "recordClick",
        "recordDoubleClick",
        "toolbarClick",
      ].forEach((name) => {
        expect(typeof lastGridProps?.[name]).toBe("function");
      });
    });

    it("sets the toolbar after the grid is created: Commit Row off, Validate on, Save off", async () => {
      renderForm();

      act(() => {
        lastGridProps?.created?.();
      });

      await waitFor(() => {
        expect(mockEnableToolbarItems).toHaveBeenCalledWith(["playersGrid_commit_row"], false);
      });
      expect(mockEnableToolbarItems).toHaveBeenCalledWith(["playersGrid_validate"], true);
      // no pending changes yet
      expect(mockToolbarEnableItems).toHaveBeenCalledWith(["playersGrid_save"], false);
    });
  });

  describe("columns", () => {

    it("renders the six column groups in order", () => {
      renderForm();

      expect(
        screen.getAllByTestId("ColumnDirectiveMock").map((el) => el.getAttribute("data-headertext")),
      ).toEqual(["Players", "Divisions", "Pots", "Brackets", "Eliminators", "Total"]);
    });

    it("builds columns from the tournament's divisions, pots, brackets and eliminators", () => {
      renderForm();
      const { divs, pots, brkts, elims } = mockTmntFullData;

      expect(mockColumnGroups.get("Divisions")?.columns).toHaveLength(divs.length * 2);
      expect(mockColumnGroups.get("Pots")?.columns).toHaveLength(pots.length);
      expect(mockColumnGroups.get("Brackets")?.columns).toHaveLength(brkts.length * 2);
      expect(mockColumnGroups.get("Eliminators")?.columns).toHaveLength(elims.length);
    });

    it("makes first and last name required", () => {
      renderForm();

      expect(columnByField("first_name").validationRules.required).toEqual([
        true,
        "First Name is required",
      ]);
      expect(columnByField("last_name").validationRules.required).toEqual([
        true,
        "Last Name is required",
      ]);
    });

    it("uses custom editors for lane and position", () => {
      renderForm();

      for (const field of ["lane", "position"]) {
        const edit = columnByField(field).edit;

        expect(edit).toEqual({
          create: expect.any(Function),
          read: expect.any(Function),
          write: expect.any(Function),
          destroy: expect.any(Function),
        });
      }
    });

    it("uses the squad's lanes for the lane range", () => {
      renderForm();
      const laneNumbers = mockTmntFullData.lanes.map((l) => l.lane_number);
      const minLane = laneNumbers[0];
      const maxLane = laneNumbers[laneNumbers.length - 1];

      expect(columnByField("lane").validationRules.laneRange[1]).toBe(
        `Lane must be an integer from ${minLane} to ${maxLane}`,
      );
    });

    it("uses lanes 1 to 2 when the squad has no lanes", () => {
      const tmntFullData = cloneDeep(mockTmntFullData);
      tmntFullData.lanes = [];

      renderForm({ tmntFullData });

      expect(columnByField("lane").validationRules.laneRange[1]).toBe(
        "Lane must be an integer from 1 to 2",
      );
    });

    it("renders only player and total columns when there are no divisions, pots, brackets or eliminators", () => {
      const tmntFullData = cloneDeep(mockTmntFullData);
      tmntFullData.divs = [];
      tmntFullData.pots = [];
      tmntFullData.brkts = [];
      tmntFullData.elims = [];

      renderForm({ tmntFullData, rows: [] });

      expect(mockColumnGroups.get("Players")?.columns.length).toBeGreaterThan(0);
      ["Divisions", "Pots", "Brackets", "Eliminators"].forEach((header) => {
        expect(mockColumnGroups.get(header)?.columns).toHaveLength(0);
      });
      expect(mockColumnGroups.get("Total")?.columns).toHaveLength(1);
    });
  });

  // pots, brackets and eliminators are all optional
  describe("columns with no pots, brackets or eliminators", () => {

    it.each<[string, "pots" | "brkts" | "elims"]>([
      ["Pots", "pots"],
      ["Brackets", "brkts"],
      ["Eliminators", "elims"],
    ])("leaves only the %s group empty when the tournament has none", (header, key) => {
      const tmntFullData = cloneDeep(mockTmntFullData);
      tmntFullData[key] = [];

      renderForm({ tmntFullData });

      expect(mockColumnGroups.get(header)?.columns).toHaveLength(0);
      ["Divisions", "Pots", "Brackets", "Eliminators"]
        .filter((other) => other !== header)
        .forEach((other) => {
          expect(mockColumnGroups.get(other)?.columns.length).toBeGreaterThan(0);
        });
    });
  });

  // allBrktsList is only used when saving, so it must not change what is shown
  describe("allBrktsList prop", () => {

    it("renders the grid when allBrktsList is not passed", () => {
      const { rows } = renderForm({ allBrktsList: null });

      expect(screen.getByTestId("GridComponentMock")).toBeInTheDocument();
      expect(lastGridProps?.dataSource).toEqual(rows);
    });

    it("does not save or change the rows when the form is first rendered", () => {
      const { setRows } = renderForm();

      expect(mockSaveTmntEntriesData).not.toHaveBeenCalled();
      expect(setRows).not.toHaveBeenCalled();
    });

    it("does not save or change the rows when only allBrktsList changes", () => {
      const { setRows, updateAllBrktsList } = renderForm();

      updateAllBrktsList();

      expect(mockSaveTmntEntriesData).not.toHaveBeenCalled();
      expect(setRows).not.toHaveBeenCalled();
    });

    it("does not give the grid new data when only allBrktsList changes", () => {
      const { updateAllBrktsList } = renderForm();
      const dataSource = lastGridProps?.dataSource;

      updateAllBrktsList();

      // toBe: the same array, so the grid does not reload its rows
      expect(lastGridProps?.dataSource).toBe(dataSource);
    });
  });

  describe("totals row", () => {

    it("renders one aggregate per total, in order", () => {
      renderForm();
      const { divs, pots, brkts, elims } = mockTmntFullData;
      const expected = createAggregates(divs, pots, brkts, elims).map((a) => a.field);

      expect(
        screen
          .getAllByTestId("AggregateColumnDirectiveMock")
          .map((el) => el.getAttribute("data-field")),
      ).toEqual(expected);
    });

    it("passes the aggregate settings through", () => {
      renderForm();

      expect(mockAggregateCols.get("feeTotal")).toMatchObject({
        field: "feeTotal",
        type: "Sum",
        format: "C2",
      });
    });
  });

  describe("modals", () => {

    it("renders the confirm, error and wait modals hidden", () => {
      renderForm();

      expect(screen.getByTestId("ModalConfirmMock")).toHaveAttribute("data-show", "false");
      expect(screen.getByTestId("ModalErrorMsgMock")).toHaveAttribute("data-show", "false");
      expect(screen.getByTestId("WaitModalMock")).toHaveAttribute("data-show", "false");
    });

    it("shows the wait modal while saving", () => {
      mockSaveStatus = "saving";

      renderForm();

      expect(screen.getByRole("dialog", { name: "wait-modal" })).toHaveTextContent("Saving...");
    });

    it.each<ioStatusType>(["idle", "succeeded", "failed"])(
      "hides the wait modal when the save status is %s",
      (status) => {
        mockSaveStatus = status;

        renderForm();

        expect(screen.queryByRole("dialog", { name: "wait-modal" })).not.toBeInTheDocument();
      },
    );
  });

  describe("read only mode", () => {

    it("shows the read only warning", () => {
      renderForm({ enableEditing: false });

      expect(screen.getByText(readonlyWarning)).toBeInTheDocument();
    });

    it("turns off editing in the grid", () => {
      renderForm({ enableEditing: false });

      expect(lastGridProps?.editSettings).toEqual({
        allowEditing: false,
        allowAdding: false,
        allowDeleting: false,
        mode: "Normal",
        newRowPosition: "Bottom",
        showDeleteConfirmDialog: false,
      });
      expect(lastGridProps).toMatchObject({ disabled: true, readOnly: true });
    });

    it("keeps the same toolbar items", () => {
      renderForm({ enableEditing: false });

      expect(lastGridProps?.toolbar).toHaveLength(8);
      expect(lastGridProps?.toolbar).toEqual(
        expect.arrayContaining([expect.objectContaining({ text: "Back", id: "back" })]),
      );
    });

    it("disables Commit Row, Save and Validate but keeps Back enabled", async () => {
      renderForm({ enableEditing: false });

      act(() => {
        lastGridProps?.created?.();
      });

      await waitFor(() => {
        expect(mockEnableToolbarItems).toHaveBeenCalledWith(["playersGrid_back"], true);
      });
      expect(mockEnableToolbarItems).toHaveBeenCalledWith(["playersGrid_commit_row"], false);
      expect(mockEnableToolbarItems).toHaveBeenCalledWith(["playersGrid_save"], false);
      expect(mockEnableToolbarItems).toHaveBeenCalledWith(["playersGrid_validate"], false);
    });
  });
});
