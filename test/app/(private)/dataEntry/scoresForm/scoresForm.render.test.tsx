// test/app/(private)/dataEntry/scoresForm/scoresForm.render.test.tsx
// render tests for src/app/(private)/dataEntry/scoresForm/scoresForm.tsx

import React from "react";
import { render, screen } from "@testing-library/react";

jest.mock("@/lib/syncfusion-license", () => ({}));

jest.mock("react-redux");
jest.mock("next/navigation");

import ScoresEntryForm from "@/app/(private)/dataEntry/scoresForm/scoresForm";
import type { scoreEntryRow } from "@/app/(private)/dataEntry/scoresForm/scoreRows";
import { createScoreColumns } from "@/app/(private)/dataEntry/scoresForm/sfCreateScoreColumns";
import type { syncfusionColumnDef } from "@/lib/types/types";
import { Edit, Toolbar } from "@syncfusion/ej2-react-grids";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";

/*********
 * Mocks *
 *********/

// The mocks below use these only when the form renders, which is after this
// file's top-level code has run, so the factories may refer to them.
// (Names must start with "mock" for jest.mock factories.)

type MockProps = Record<string, any>;

let mockGridProps: MockProps = {};
const mockColumnDirective = jest.fn((_props: MockProps) => null);
const mockInject = jest.fn((_props: MockProps) => null);
const mockEnableItems = jest.fn();

jest.mock("@syncfusion/ej2-react-grids", () => {
  const React = require("react");

  const MockGridComponent = React.forwardRef(
    (props: MockProps, ref: unknown) => {
      mockGridProps = props;

      React.useImperativeHandle(ref, () => ({
        toolbarModule: {
          enableItems: mockEnableItems,
        },
      }));

      return <div data-testid="scores-grid">{props.children}</div>;
    },
  );

  MockGridComponent.displayName = "MockGridComponent";

  return {
    GridComponent: MockGridComponent,
    ColumnsDirective: ({ children }: MockProps) => <>{children}</>,
    ColumnDirective: (props: MockProps) => mockColumnDirective(props),
    Inject: (props: MockProps) => mockInject(props),
    Edit: jest.fn(),
    Toolbar: jest.fn(),
  };
});

// keep the real column names, mock only the column builder
jest.mock("@/app/(private)/dataEntry/scoresForm/sfCreateScoreColumns", () => ({
  ...jest.requireActual(
    "@/app/(private)/dataEntry/scoresForm/sfCreateScoreColumns",
  ),
  createScoreColumns: jest.fn(() => []),
}));

// Only the save thunk is replaced; the selectors stay real, so they
// read mockState.
jest.mock("@/redux/features/gamesForSquad/gamesForSquadSlice", () => ({
  __esModule: true,
  ...jest.requireActual<
    typeof import("@/redux/features/gamesForSquad/gamesForSquadSlice")
  >("@/redux/features/gamesForSquad/gamesForSquadSlice"),
  updateGamesForSquad: jest.fn(),
}));

jest.mock("@/components/modal/waitModal", () => ({
  __esModule: true,
  default: ({ show, message }: MockProps) =>
    show ? <div role="status">{message}</div> : null,
}));

jest.mock("@/components/modal/confirmModal", () => ({
  __esModule: true,
  cancelConfTitle: "Confirm",
  default: ({ show }: MockProps) =>
    show ? <div role="dialog">Confirm Dialog</div> : null,
}));

const mockUseDispatch = jest.mocked(useDispatch);
const mockUseSelector = jest.mocked(useSelector);
const mockUseRouter = jest.mocked(useRouter);
const mockCreateScoreColumns = jest.mocked(createScoreColumns);

/*************
 * Test data *
 *************/

const mockTmntFullData = {
  tmnt: {
    id: "tmt_123",
    tmnt_name: "Test Tournament",
  },
  // squads[0]: currently only one squad per tournament
  squads: [{ id: "sqd_123" }],
};

const mockRows: scoreEntryRow[] = [
  {
    id: "ply_1",
    player_id: "ply_1",
    first_name: "John",
    last_name: "Smith",
    average: 200,
    lanePos: "1-1",
    game_1: 220,
    game_2: 210,
    total: 430,
    plus_minus: "+30",
  },
  {
    id: "ply_2",
    player_id: "ply_2",
    first_name: "Jane",
    last_name: "Smith",
    average: 200,
    lanePos: "1-2",
    game_1: 195,
    game_2: 210,
    total: 405,
    plus_minus: "+5",
  },
  {
    id: "ply_3",
    player_id: "ply_3",
    first_name: "Joe",
    last_name: "Doe",
    average: 200,
    lanePos: "2-1",
    game_1: 190,
    game_2: 210,
    total: 400,
    plus_minus: "0",
  },
];

// a small set of column definitions, to check they reach the grid
const mockEdit = { params: { min: 0 } };
const mockValidationRules = { scoreRangeRule: [() => true, "bad score"] };

const mockColumns = [
  {
    field: "id",
    headerText: "ID",
    isPrimaryKey: true,
    visible: false,
  },
  {
    field: "first_name",
    headerText: "First Name",
    width: "110",
    allowEditing: false,
    customAttributes: { class: "readonly-col" },
  },
  {
    field: "game_1",
    headerText: "Gm 1",
    width: "80",
    allowEditing: true,
    textAlign: "Right",
    type: "number",
    editType: "numericedit",
    edit: mockEdit,
    validationRules: mockValidationRules,
  },
  {
    field: "plus_minus",
    headerText: "   +/-",
    width: "80",
    allowEditing: false,
    textAlign: "Right",
    customAttributes: { class: "readonly-col" },
  },
] as unknown as syncfusionColumnDef[];

let mockState: {
  tmntFullData: { tmntFullData: typeof mockTmntFullData | null };
  gamesForSquad: { games: unknown[]; loadStatus: string; saveStatus: string };
};

/***********
 * Helpers *
 ***********/

type renderOptions = {
  rows?: scoreEntryRow[];
  enableEditing?: boolean;
  dataWasChanged?: boolean;
};

const makeProps = ({
  rows = mockRows,
  enableEditing,
  dataWasChanged = false,
}: renderOptions = {}) => ({
  rows,
  setRows: jest.fn(),
  enableEditing,
  dataWasChanged,
  onDataChanged: jest.fn(),
  onDataReset: jest.fn(),
  onNavigateAfterSave: jest.fn(),
  onSaveComplete: jest.fn(),
});

const renderComponent = (options: renderOptions = {}) =>
  render(<ScoresEntryForm {...makeProps(options)} />);

/*********
 * Tests *
 *********/

describe("ScoresEntryForm render", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGridProps = {};

    mockState = {
      tmntFullData: { tmntFullData: mockTmntFullData },
      gamesForSquad: { games: [], loadStatus: "succeeded", saveStatus: "idle" },
    };
    mockUseSelector.mockImplementation((selector) =>
      (selector as (state: typeof mockState) => unknown)(mockState),
    );

    mockUseDispatch.mockReturnValue(jest.fn());

    mockUseRouter.mockReturnValue({
      push: jest.fn(),
      replace: jest.fn(),
      refresh: jest.fn(),
      prefetch: jest.fn(),
      back: jest.fn(),
      forward: jest.fn(),
    });

    mockCreateScoreColumns.mockReturnValue([]);
  });

  describe("heading", () => {
    it("renders the tournament name", () => {
      renderComponent();

      expect(
        screen.getByRole("heading", { name: "Tournament: Test Tournament" }),
      ).toBeInTheDocument();
    });

    it("renders the player count", () => {
      renderComponent();

      expect(
        screen.getByRole("heading", { name: "Players: 3" }),
      ).toBeInTheDocument();
    });

    it("renders 0 players when there are no rows", () => {
      renderComponent({ rows: [] });

      expect(
        screen.getByRole("heading", { name: "Players: 0" }),
      ).toBeInTheDocument();
    });

    it("renders without tournament data", () => {
      mockState.tmntFullData.tmntFullData = null;

      renderComponent();

      expect(
        screen.getByRole("heading", { name: "Tournament:" }),
      ).toBeInTheDocument();
      expect(screen.getByTestId("scores-grid")).toBeInTheDocument();
    });
  });

  describe("modals", () => {
    it("shows no wait message and no dialog when idle", () => {
      renderComponent();

      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("shows the loading message while games load", () => {
      mockState.gamesForSquad.loadStatus = "loading";

      renderComponent();

      expect(screen.getByText("Loading...")).toBeInTheDocument();
      expect(screen.queryByText("Saving...")).not.toBeInTheDocument();
    });

    it("shows the saving message while games save", () => {
      mockState.gamesForSquad.saveStatus = "saving";

      renderComponent();

      expect(screen.getByText("Saving...")).toBeInTheDocument();
      expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
    });

    it("does not show the dialog even when there are unsaved changes", () => {
      renderComponent({ dataWasChanged: true });

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  describe("grid", () => {
    it("renders the grid", () => {
      renderComponent();

      expect(screen.getByTestId("scores-grid")).toBeInTheDocument();
    });

    it("gives the grid copies of the rows, not the rows themselves", () => {
      renderComponent();

      expect(mockGridProps.dataSource).toEqual(mockRows);
      mockGridProps.dataSource.forEach((row: scoreEntryRow, i: number) => {
        expect(row).not.toBe(mockRows[i]);
      });
    });

    it("sets the grid options", () => {
      renderComponent();

      expect(mockGridProps).toMatchObject({
        id: "gameScoresGrid",
        allowSelection: true,
        allowSorting: false,
        enableStickyHeader: true,
        gridLines: "Both",
        height: "450",
        selectionSettings: { mode: "Cell" },
      });
      expect(mockGridProps.rowHeight).toEqual(expect.any(Number));
    });

    it("connects the grid event handlers", () => {
      renderComponent();

      [
        "actionComplete",
        "cellSaved",
        "cellEdit",
        "recordClick",
        "recordDoubleClick",
        "toolbarClick",
      ].forEach((handler) => {
        expect(mockGridProps[handler]).toEqual(expect.any(Function));
      });
    });

    it("injects the Edit and Toolbar services", () => {
      renderComponent();

      expect(mockInject).toHaveBeenCalledWith(
        expect.objectContaining({ services: [Edit, Toolbar] }),
      );
    });
  });

  describe("edit settings", () => {
    it("uses batch editing with editing allowed by default", () => {
      renderComponent();

      expect(mockGridProps.editSettings).toEqual({
        allowEditing: true,
        allowAdding: false,
        allowDeleting: false,
        mode: "Batch",
        showConfirmDialog: false,
        showDeleteConfirmDialog: false,
      });
    });

    it("turns off editing when enableEditing is false", () => {
      renderComponent({ enableEditing: false });

      expect(mockGridProps.editSettings.allowEditing).toBe(false);
    });
  });

  describe("toolbar", () => {
    it("shows the toolbar items in order", () => {
      renderComponent();

      expect(
        mockGridProps.toolbar.map((item: MockProps) => [item.id, item.text]),
      ).toEqual([
        ["edit", "Double-click to edit a score"],
        ["save", "Save"],
        ["done", "Save and Close"],
        ["undo_all", "Cancel"],
        ["back", "Back"],
      ]);
    });

    it("gives every toolbar item a tooltip and an icon", () => {
      renderComponent();

      mockGridProps.toolbar.forEach((item: MockProps) => {
        expect(item.tooltipText).toEqual(expect.any(String));
        expect(item.prefixIcon).toMatch(/^e-icons /);
      });
    });

    it.each([false, true])(
      "sets Save, Save and Close and Cancel enabled to %p on first render",
      (dataWasChanged) => {
        renderComponent({ dataWasChanged });

        expect(mockEnableItems).toHaveBeenCalledWith(
          ["save", "done", "undo_all"],
          dataWasChanged,
        );
      },
    );
  });

  describe("columns", () => {
    it("builds the columns from the tournament data and an auto-commit callback", () => {
      renderComponent();

      expect(mockCreateScoreColumns).toHaveBeenCalledWith(
        mockTmntFullData,
        expect.any(Function),
      );
    });

    // rebuilding the columns would replace the editor of a cell that is open
    it("does not rebuild the columns when the form renders again", () => {
      const { rerender } = render(<ScoresEntryForm {...makeProps()} />);

      // the first edit sets dataWasChanged, new rows arrive after a save
      rerender(
        <ScoresEntryForm
          {...makeProps({ dataWasChanged: true, rows: mockRows.slice(0, 2) })}
        />,
      );

      expect(screen.getByText("Players: 2")).toBeInTheDocument();
      expect(mockCreateScoreColumns).toHaveBeenCalledTimes(1);
    });

    it("renders one column for each column definition", () => {
      mockCreateScoreColumns.mockReturnValue(mockColumns);

      renderComponent();

      const fields = mockColumnDirective.mock.calls.map(
        ([props]) => props.field,
      );
      expect(fields).toEqual(["id", "first_name", "game_1", "plus_minus"]);
    });

    it("passes each column definition's settings to its column", () => {
      mockCreateScoreColumns.mockReturnValue(mockColumns);

      renderComponent();

      mockColumns.forEach((col) => {
        expect(mockColumnDirective).toHaveBeenCalledWith(
          expect.objectContaining({ ...col }),
        );
      });
    });

    it("passes the game column's editor and validation rules through unchanged", () => {
      mockCreateScoreColumns.mockReturnValue(mockColumns);

      renderComponent();

      const game1 = mockColumnDirective.mock.calls.find(
        ([props]) => props.field === "game_1",
      )?.[0];
      expect(game1?.edit).toBe(mockEdit);
      expect(game1?.validationRules).toBe(mockValidationRules);
    });

    it("renders no columns when there are no column definitions", () => {
      renderComponent();

      expect(mockColumnDirective).not.toHaveBeenCalled();
    });
  });
});
