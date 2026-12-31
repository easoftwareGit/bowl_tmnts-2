// test/app/(private)/dataEntry/scoresForm/scoresForm.interactions.test.tsx
// interaction tests for src/app/(private)/dataEntry/scoresForm/scoresForm.tsx

import React from "react";
import {
  act,
  createEvent,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// these are needed for the form and before the form is imported
jest.mock("@/lib/syncfusion-license", () => ({}));

jest.mock("react-redux");
jest.mock("next/navigation");

import ScoresEntryForm from "@/app/(private)/dataEntry/scoresForm/scoresForm";
import type { scoreEntryRow } from "@/app/(private)/dataEntry/scoresForm/scoreRows";
import { extractGameScores } from "@/app/(private)/dataEntry/scoresForm/scoreRows";
import { createScoreColumns } from "@/app/(private)/dataEntry/scoresForm/sfCreateScoreColumns";
import { updateGamesForSquad } from "@/redux/features/gamesForSquad/gamesForSquadSlice";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";

/*********
 * Mocks *
 *********/

// The mock grid below uses mockGrid and mockGridProps only when it renders,
// which is after this file's top-level code has run, so the factory may
// refer to them. (Names must start with "mock" for jest.mock factories.)

type MockGridProps = Record<string, any>;

let mockGridProps: MockGridProps = {};

const mockGrid = {
  editModule: {
    batchSave: jest.fn(),
    batchCancel: jest.fn(),
    formObj: { validate: jest.fn() },
  },
  clearSelection: jest.fn(),
  toolbarModule: {
    enableItems: jest.fn(),
  },
  getCurrentViewRecords: jest.fn(),
  getColumns: jest.fn(),
  selectCell: jest.fn(),
  editCell: jest.fn(),
  saveCell: jest.fn(),
  setCellValue: jest.fn(),
};

jest.mock("@syncfusion/ej2-react-grids", () => {
  const React = require("react");

  const toolbarButtons: [string, string][] = [
    ["edit", "Edit"],
    ["save", "Save"],
    ["done", "Save and Close"],
    ["undo_all", "Cancel"],
    ["back", "Back"],
  ];

  const MockGridComponent = React.forwardRef(
    (props: MockGridProps, ref: unknown) => {
      mockGridProps = props;
      React.useImperativeHandle(ref, () => mockGrid);

      return (
        <div>
          {toolbarButtons.map(([id, text]) => (
            <button
              key={id}
              onClick={() => props.toolbarClick({ item: { id } })}
            >
              {text}
            </button>
          ))}
          <input aria-label="not in a cell" />
          <table>
            <tbody>
              <tr>
                {/* a score cell in edit mode: Syncfusion's numeric editor has
                    the input the user types in and a hidden input */}
                <td className="e-rowcell" data-testid="score-cell">
                  <input aria-label="score editor" />
                  <input type="hidden" data-testid="hidden-score" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      );
    },
  );

  MockGridComponent.displayName = "MockGridComponent";

  return {
    GridComponent: MockGridComponent,
    ColumnsDirective: ({ children }: MockGridProps) => <>{children}</>,
    ColumnDirective: () => null,
    Inject: () => null,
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

// keep the real formatPlusMinus, mock only extractGameScores
jest.mock("@/app/(private)/dataEntry/scoresForm/scoreRows", () => ({
  ...jest.requireActual("@/app/(private)/dataEntry/scoresForm/scoreRows"),
  extractGameScores: jest.fn(() => []),
}));

// Only the save thunk is replaced; the selectors stay real, so they
// read mockState.
jest.mock("@/redux/features/gamesForSquad/gamesForSquadSlice", () => ({
  __esModule: true,
  ...jest.requireActual<
    typeof import("@/redux/features/gamesForSquad/gamesForSquadSlice")
  >("@/redux/features/gamesForSquad/gamesForSquadSlice"),
  updateGamesForSquad: jest.fn((payload: unknown) => ({
    type: "gamesForSquad/updateGamesForSquad",
    payload,
  })),
}));

jest.mock("@/components/modal/waitModal", () => ({
  __esModule: true,
  default: ({ show, message }: { show: boolean; message: string }) =>
    show ? <div role="status">{message}</div> : null,
}));

jest.mock("@/components/modal/confirmModal", () => ({
  __esModule: true,
  cancelConfTitle: "Confirm",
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
      <div role="dialog" aria-label="confirm">
        <div>{title}</div>
        <div>{message}</div>
        <button onClick={onConfirm}>Yes</button>
        <button onClick={onCancel}>No</button>
      </div>
    ) : null,
}));

const mockPush = jest.fn();
const mockUnwrap = jest.fn();
const mockDispatch = jest.fn();

const mockUseDispatch = jest.mocked(useDispatch);
const mockUseSelector = jest.mocked(useSelector);
const mockUseRouter = jest.mocked(useRouter);
const mockCreateScoreColumns = jest.mocked(createScoreColumns);
const mockExtractGameScores = jest.mocked(extractGameScores);
const mockUpdateGamesForSquad = jest.mocked(updateGamesForSquad);

/*************
 * Test data *
 *************/

const tmntId = "tmt_123";
const squadId = "sqd_123";
const runTmntUrl = `/dataEntry/${tmntId}/runTmnt`;

const mockTmntFullData = {
  tmnt: {
    id: tmntId,
    tmnt_name: "Test Tournament",
  },
  // squads[0]: currently only one squad per tournament
  squads: [{ id: squadId }],
};

const mockGames = [
  {
    id: "gam_1",
    squad_id: squadId,
    player_id: "ply_1",
    game_num: 1,
    score: 220,
  },
];

// fresh rows for each test - handleCellSaved changes the row it is given
const makeRows = (): scoreEntryRow[] => [
  {
    id: "ply_1",
    player_id: "ply_1",
    first_name: "John",
    last_name: "Smith",
    average: 200,
    lanePos: "1-1",
    game_1: 220,
    game_2: 210,
    total: 0,
    plus_minus: "",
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
    total: 0,
    plus_minus: "",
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
    total: 0,
    plus_minus: "",
  },
  {
    id: "ply_4",
    player_id: "ply_4",
    first_name: "Jill",
    last_name: "Doe",
    average: 200,
    lanePos: "2-2",
    game_1: 190,
    game_2: 185,
    total: 0,
    plus_minus: "",
  },
];

const makeExtraRow = (): scoreEntryRow => ({
  id: "ply_5",
  player_id: "ply_5",
  first_name: "Jack",
  last_name: "Ryan",
  average: 200,
  lanePos: "3-1",
  game_1: 200,
  game_2: 200,
  total: 0,
  plus_minus: "",
});

let mockState: {
  tmntFullData: { tmntFullData: typeof mockTmntFullData };
  gamesForSquad: {
    games: typeof mockGames;
    loadStatus: string;
    saveStatus: string;
  };
};

/***********
 * Helpers *
 ***********/

type renderOptions = {
  rows?: scoreEntryRow[];
  dataWasChanged?: boolean;
  enableEditing?: boolean;
};

const renderComponent = ({
  rows = makeRows(),
  dataWasChanged = false,
  enableEditing,
}: renderOptions = {}) => {
  const props = {
    rows,
    setRows: jest.fn(),
    dataWasChanged,
    enableEditing,
    onDataChanged: jest.fn(),
    onDataReset: jest.fn(),
    onNavigateAfterSave: jest.fn(),
    onSaveComplete: jest.fn(),
  };

  const utils = render(<ScoresEntryForm {...props} />);

  return { ...utils, props };
};

// call the grid's toolbarClick directly (used with fake timers)
const clickToolbar = (id: string) => {
  act(() => {
    mockGridProps.toolbarClick({ item: { id } });
  });
};

// fire the grid's actionComplete event and wait for the async handler
const fireActionComplete = async (requestType = "batchsave") => {
  await act(async () => {
    await mockGridProps.actionComplete({ requestType });
  });
};

const fireCellSaved = (
  rowData: scoreEntryRow | undefined,
  columnName: string,
  value: unknown,
) => {
  act(() => {
    mockGridProps.cellSaved({ rowData, columnName, value });
  });
};

// fire the grid's cellEdit event, which it sends when a cell opens for editing
const startEdit = (rowIndex: number | undefined, columnName: string) => {
  act(() => {
    mockGridProps.cellEdit({ rowIndex, columnName });
  });
};

// the onAutoCommit callback the form passes to createScoreColumns
const getOnAutoCommit = (): (() => void) => {
  const calls = mockCreateScoreColumns.mock.calls;
  const lastCall = calls[calls.length - 1];
  const onAutoCommit = lastCall?.[1];
  if (!onAutoCommit) throw new Error("onAutoCommit was not passed");
  return onAutoCommit;
};

/*********
 * Tests *
 *********/

describe("ScoresEntryForm interactions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGridProps = {};

    mockState = {
      tmntFullData: { tmntFullData: mockTmntFullData },
      gamesForSquad: {
        games: mockGames,
        loadStatus: "succeeded",
        saveStatus: "idle",
      },
    };
    mockUseSelector.mockImplementation((selector) =>
      (selector as (state: typeof mockState) => unknown)(mockState),
    );

    mockUseRouter.mockReturnValue({
      push: mockPush,
      back: jest.fn(),
      forward: jest.fn(),
      refresh: jest.fn(),
      replace: jest.fn(),
      prefetch: jest.fn(),
    });

    mockUnwrap.mockResolvedValue(undefined);
    mockDispatch.mockImplementation(() => ({ unwrap: mockUnwrap }));
    mockUseDispatch.mockReturnValue(mockDispatch);

    mockExtractGameScores.mockReturnValue([]);
    mockGrid.getCurrentViewRecords.mockImplementation(
      () => mockGridProps.dataSource,
    );
    mockGrid.getColumns.mockReturnValue([
      { field: "first_name" },
      { field: "game_1" },
      { field: "game_2" },
    ]);
  });

  describe("toolbar state", () => {
    // the first-render toolbar state is tested in scoresForm.render.test.tsx
    it("updates the toolbar when dataWasChanged changes", () => {
      const { rerender, props } = renderComponent({ dataWasChanged: false });

      rerender(<ScoresEntryForm {...props} dataWasChanged={true} />);

      expect(mockGrid.toolbarModule.enableItems).toHaveBeenLastCalledWith(
        ["save", "done", "undo_all"],
        true,
      );
    });
  });

  describe("Back", () => {
    it("navigates immediately when there are no changes", async () => {
      const user = userEvent.setup();
      renderComponent({ dataWasChanged: false });

      await user.click(screen.getByRole("button", { name: "Back" }));

      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("asks to confirm when there are changes", async () => {
      const user = userEvent.setup();
      renderComponent({ dataWasChanged: true });

      await user.click(screen.getByRole("button", { name: "Back" }));

      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(screen.getByText(/there are unsaved edits/i)).toBeInTheDocument();
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("cancels edits and navigates when Yes is clicked", async () => {
      const user = userEvent.setup();
      renderComponent({ dataWasChanged: true });

      await user.click(screen.getByRole("button", { name: "Back" }));
      await user.click(screen.getByRole("button", { name: "Yes" }));

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
      });
      expect(mockGrid.editModule.batchCancel).toHaveBeenCalledTimes(1);
      expect(mockGrid.clearSelection).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("stays on the page when No is clicked", async () => {
      const user = userEvent.setup();
      renderComponent({ dataWasChanged: true });

      await user.click(screen.getByRole("button", { name: "Back" }));
      await user.click(screen.getByRole("button", { name: "No" }));

      expect(mockPush).not.toHaveBeenCalled();
      expect(mockGrid.editModule.batchCancel).not.toHaveBeenCalled();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  describe("Cancel", () => {
    it("asks to confirm", async () => {
      const user = userEvent.setup();
      renderComponent({ dataWasChanged: true });

      await user.click(screen.getByRole("button", { name: "Cancel" }));

      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(
        screen.getByText("Do you want to cancel edits?"),
      ).toBeInTheDocument();
    });

    it("cancels the edits and resets the data when Yes is clicked", async () => {
      const user = userEvent.setup();
      const { props } = renderComponent({ dataWasChanged: true });

      await user.click(screen.getByRole("button", { name: "Cancel" }));
      await user.click(screen.getByRole("button", { name: "Yes" }));

      await waitFor(() => {
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      });
      expect(mockGrid.editModule.batchCancel).toHaveBeenCalledTimes(1);
      expect(mockGrid.clearSelection).toHaveBeenCalledTimes(1);
      expect(props.onDataReset).toHaveBeenCalledTimes(1);
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("keeps the edits when No is clicked", async () => {
      const user = userEvent.setup();
      const { props } = renderComponent({ dataWasChanged: true });

      await user.click(screen.getByRole("button", { name: "Cancel" }));
      await user.click(screen.getByRole("button", { name: "No" }));

      await waitFor(() => {
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      });
      expect(mockGrid.editModule.batchCancel).not.toHaveBeenCalled();
      expect(props.onDataReset).not.toHaveBeenCalled();
    });
  });

  describe("Save", () => {
    const gamesToSave = [
      {
        id: "gam_1",
        squad_id: squadId,
        player_id: "ply_1",
        game_num: 1,
        score: 300,
      },
    ];

    it("asks the grid to save the batch when Save is clicked", async () => {
      const user = userEvent.setup();
      renderComponent({ dataWasChanged: true });

      await user.click(screen.getByRole("button", { name: "Save" }));

      expect(mockGrid.editModule.batchSave).toHaveBeenCalledTimes(1);
      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("saves changed games after the grid finishes the batch save", async () => {
      const user = userEvent.setup();
      mockExtractGameScores.mockReturnValue(gamesToSave);
      const { props } = renderComponent({ dataWasChanged: true });

      await user.click(screen.getByRole("button", { name: "Save" }));
      await fireActionComplete();

      expect(mockExtractGameScores).toHaveBeenCalledWith(
        mockGridProps.dataSource,
        mockGames,
        squadId,
      );
      expect(mockUpdateGamesForSquad).toHaveBeenCalledWith({
        squadId,
        games: gamesToSave,
      });
      expect(mockDispatch).toHaveBeenCalledTimes(1);
      expect(mockUnwrap).toHaveBeenCalledTimes(1);
      expect(props.onSaveComplete).toHaveBeenCalledTimes(1);
      expect(props.onSaveComplete).toHaveBeenCalledWith(
        mockGridProps.dataSource,
      );
      expect(props.setRows).toHaveBeenCalledWith(mockGridProps.dataSource);
      expect(props.onNavigateAfterSave).not.toHaveBeenCalled();
    });

    it("gives onSaveComplete and setRows copies of the grid rows", async () => {
      const user = userEvent.setup();
      const { props } = renderComponent({ dataWasChanged: true });

      await user.click(screen.getByRole("button", { name: "Save" }));
      await fireActionComplete();

      const savedRows = props.setRows.mock.calls[0][0];
      expect(savedRows[0]).not.toBe(mockGridProps.dataSource[0]);
    });

    it("does not dispatch when no games changed, but still completes", async () => {
      const user = userEvent.setup();
      const { props } = renderComponent({ dataWasChanged: true });

      await user.click(screen.getByRole("button", { name: "Save" }));
      await fireActionComplete();

      expect(mockDispatch).not.toHaveBeenCalled();
      expect(props.onSaveComplete).toHaveBeenCalledTimes(1);
      expect(props.setRows).toHaveBeenCalledTimes(1);
    });

    it("Save and Close saves, calls onSaveComplete once, and navigates", async () => {
      const user = userEvent.setup();
      mockExtractGameScores.mockReturnValue(gamesToSave);
      const { props } = renderComponent({ dataWasChanged: true });

      await user.click(screen.getByRole("button", { name: "Save and Close" }));
      await fireActionComplete();

      expect(mockGrid.editModule.batchSave).toHaveBeenCalledTimes(1);
      expect(mockDispatch).toHaveBeenCalledTimes(1);
      expect(props.onSaveComplete).toHaveBeenCalledTimes(1);
      expect(props.onNavigateAfterSave).toHaveBeenCalledTimes(1);
      expect(props.setRows).not.toHaveBeenCalled();
    });

    it("ignores actionComplete events that are not a batch save", async () => {
      const user = userEvent.setup();
      const { props } = renderComponent({ dataWasChanged: true });

      await user.click(screen.getByRole("button", { name: "Save" }));
      await fireActionComplete("refresh");

      expect(mockExtractGameScores).not.toHaveBeenCalled();
      expect(props.onSaveComplete).not.toHaveBeenCalled();
    });

    it("ignores a batch save the user did not ask for", async () => {
      const { props } = renderComponent({ dataWasChanged: true });

      await fireActionComplete();

      expect(mockExtractGameScores).not.toHaveBeenCalled();
      expect(props.onSaveComplete).not.toHaveBeenCalled();
    });

    it("handles only one batch save per click", async () => {
      const user = userEvent.setup();
      const { props } = renderComponent({ dataWasChanged: true });

      await user.click(screen.getByRole("button", { name: "Save" }));
      await fireActionComplete();
      await fireActionComplete();

      expect(props.onSaveComplete).toHaveBeenCalledTimes(1);
    });

    it("does not save, and logs an error, when the tournament has no squad", async () => {
      const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      mockState.tmntFullData.tmntFullData = { ...mockTmntFullData, squads: [] };
      mockExtractGameScores.mockReturnValue(gamesToSave);
      const user = userEvent.setup();
      const { props } = renderComponent({ dataWasChanged: true });

      await user.click(screen.getByRole("button", { name: "Save" }));
      await fireActionComplete();

      expect(errorSpy).toHaveBeenCalledWith(
        expect.stringContaining(`tournament ${tmntId} has no squad`),
      );
      expect(mockExtractGameScores).not.toHaveBeenCalled();
      expect(mockDispatch).not.toHaveBeenCalled();
      expect(props.onSaveComplete).not.toHaveBeenCalled();
      expect(props.setRows).not.toHaveBeenCalled();
      errorSpy.mockRestore();
    });

    describe("when saving fails", () => {
      let errorSpy: jest.SpyInstance;

      beforeEach(() => {
        errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
        mockExtractGameScores.mockReturnValue(gamesToSave);
      });

      afterEach(() => {
        errorSpy.mockRestore();
      });

      it("logs the error and does not complete the save", async () => {
        const user = userEvent.setup();
        mockUnwrap.mockRejectedValueOnce(new Error("network down"));
        const { props } = renderComponent({ dataWasChanged: true });

        await user.click(screen.getByRole("button", { name: "Save" }));
        await fireActionComplete();

        expect(errorSpy).toHaveBeenCalledWith(
          "ScoresEntryForm: saving scores failed",
          expect.any(Error),
        );
        expect(props.onSaveComplete).not.toHaveBeenCalled();
        expect(props.setRows).not.toHaveBeenCalled();
        expect(props.onNavigateAfterSave).not.toHaveBeenCalled();
      });

      it("stays on the page when Save and Close fails", async () => {
        const user = userEvent.setup();
        mockUnwrap.mockRejectedValueOnce(new Error("network down"));
        const { props } = renderComponent({ dataWasChanged: true });

        await user.click(
          screen.getByRole("button", { name: "Save and Close" }),
        );
        await fireActionComplete();

        expect(props.onNavigateAfterSave).not.toHaveBeenCalled();
      });

      it("a failed Save and Close does not make the next Save close the page", async () => {
        const user = userEvent.setup();
        mockUnwrap.mockRejectedValueOnce(new Error("network down"));
        const { props } = renderComponent({ dataWasChanged: true });

        await user.click(
          screen.getByRole("button", { name: "Save and Close" }),
        );
        await fireActionComplete();

        await user.click(screen.getByRole("button", { name: "Save" }));
        await fireActionComplete();

        expect(props.onNavigateAfterSave).not.toHaveBeenCalled();
        expect(props.onSaveComplete).toHaveBeenCalledTimes(1);
        expect(props.setRows).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe("cell saved - totals", () => {
    it.each([
      [0, 430, "+30"],
      [1, 405, "+5"],
      [2, 400, "0"],
      [3, 375, "-25"],
    ])(
      "recalculates row %p: total %p, plus/minus %p",
      (index, expectedTotal, expectedPlusMinus) => {
        const rows = makeRows();
        const { props } = renderComponent({ rows });
        const row = rows[index];

        fireCellSaved(row, "game_2", row.game_2);

        expect(row.total).toBe(expectedTotal);
        expect(row.plus_minus).toBe(expectedPlusMinus);
        expect(mockGrid.setCellValue).toHaveBeenCalledWith(
          row.id,
          "total",
          expectedTotal,
        );
        expect(mockGrid.setCellValue).toHaveBeenCalledWith(
          row.id,
          "plus_minus",
          expectedPlusMinus,
        );
        expect(props.onDataChanged).toHaveBeenCalledTimes(1);
      },
    );

    it("uses the newly saved value", () => {
      const rows = makeRows();
      renderComponent({ rows });

      fireCellSaved(rows[0], "game_2", 250);

      expect(rows[0].game_2).toBe(250);
      expect(rows[0].total).toBe(470);
      expect(rows[0].plus_minus).toBe("+70");
    });

    it.each([
      ["null", null],
      ["blank string", ""],
      ["undefined", undefined],
    ])("does not count a cleared (%s) game as bowled", (_label, value) => {
      const rows = makeRows();
      renderComponent({ rows });

      fireCellSaved(rows[0], "game_2", value);

      // only game_1 (220) is bowled: 220 - 200 = +20
      expect(rows[0].total).toBe(220);
      expect(rows[0].plus_minus).toBe("+20");
    });

    it("does not count a cell of only spaces as a game of 0", () => {
      const rows = makeRows();
      renderComponent({ rows });

      fireCellSaved(rows[0], "game_2", "   ");

      // Number("   ") is 0; counting it would give 220 and -180
      expect(rows[0].total).toBe(220);
      expect(rows[0].plus_minus).toBe("+20");
    });

    it("counts a score typed as text, with spaces trimmed", () => {
      const rows = makeRows();
      renderComponent({ rows });

      fireCellSaved(rows[0], "game_2", " 250 ");

      expect(rows[0].total).toBe(470);
      expect(rows[0].plus_minus).toBe("+70");
    });

    it.each([
      ["above 300", 301],
      ["below 0", -1],
      ["not a whole number", 199.5],
      ["not a number", "abc"],
    ])("does not count a score that is %s", (_label, value) => {
      const rows = makeRows();
      renderComponent({ rows });

      fireCellSaved(rows[0], "game_2", value);

      // only game_1 (220) counts, the same as what extractGameScores saves
      expect(rows[0].total).toBe(220);
      expect(rows[0].plus_minus).toBe("+20");
    });

    it("counts a score of 0 as a bowled game", () => {
      const rows = makeRows();
      renderComponent({ rows });

      fireCellSaved(rows[0], "game_2", 0);

      expect(rows[0].total).toBe(220);
      expect(rows[0].plus_minus).toBe("-180");
    });

    it("shows 0 and 0 when every game is cleared", () => {
      const rows = makeRows();
      rows[0].game_1 = null;
      renderComponent({ rows });

      fireCellSaved(rows[0], "game_2", null);

      expect(rows[0].total).toBe(0);
      expect(rows[0].plus_minus).toBe("0");
    });

    it("ignores columns that are not games", () => {
      const rows = makeRows();
      rows[0].average = 999;
      renderComponent({ rows });

      fireCellSaved(rows[0], "game_2", 210);

      expect(rows[0].total).toBe(430);
    });

    it("does nothing when there is no row data", () => {
      const { props } = renderComponent();

      fireCellSaved(undefined, "game_2", 210);

      expect(mockGrid.setCellValue).not.toHaveBeenCalled();
      expect(props.onDataChanged).not.toHaveBeenCalled();
    });
  });

  describe("auto-commit and move to next row", () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it("saves the cell being edited", () => {
      renderComponent();

      startEdit(1, "game_1");
      act(() => getOnAutoCommit()());

      expect(mockGrid.saveCell).toHaveBeenCalledTimes(1);
    });

    it("moves to the same game in the next row after the cell saves", () => {
      const rows = makeRows();
      renderComponent({ rows });

      startEdit(1, "game_1");
      act(() => getOnAutoCommit()());
      fireCellSaved(rows[1], "game_1", 200);
      act(() => {
        jest.runAllTimers();
      });

      expect(mockGrid.editCell).toHaveBeenCalledWith(2, "game_1");
    });

    it("does not move past the last row", () => {
      const rows = makeRows();
      renderComponent({ rows });

      startEdit(3, "game_1");
      act(() => getOnAutoCommit()());
      fireCellSaved(rows[3], "game_1", 200);
      act(() => {
        jest.runAllTimers();
      });

      expect(mockGrid.saveCell).toHaveBeenCalledTimes(1);
      expect(mockGrid.editCell).not.toHaveBeenCalled();
    });

    it("clears the move at the last row, so a later save does not use it", () => {
      const rows = makeRows();
      const { rerender, props } = renderComponent({ rows });

      // auto-commit on the last row: there is no next row to move to
      startEdit(3, "game_1");
      act(() => getOnAutoCommit()());
      fireCellSaved(rows[3], "game_1", 200);
      act(() => {
        jest.runAllTimers();
      });

      // a row is added, then a plain cell save (no auto-commit)
      const moreRows = [...rows, makeExtraRow()];
      rerender(<ScoresEntryForm {...props} rows={moreRows} />);
      startEdit(1, "game_1");
      fireCellSaved(moreRows[1], "game_1", 200);
      act(() => {
        jest.runAllTimers();
      });

      expect(mockGrid.editCell).not.toHaveBeenCalled();
    });

    it("does nothing when no cell is being edited", () => {
      renderComponent();

      act(() => getOnAutoCommit()());

      expect(mockGrid.saveCell).not.toHaveBeenCalled();
    });

    it("does not move after a normal cell save (no auto-commit)", () => {
      const rows = makeRows();
      renderComponent({ rows });

      startEdit(1, "game_1");
      fireCellSaved(rows[1], "game_1", 200);
      act(() => {
        jest.runAllTimers();
      });

      expect(mockGrid.editCell).not.toHaveBeenCalled();
    });

    it("gets the row index from aria-rowindex when rowIndex is missing", () => {
      const rows = makeRows();
      renderComponent({ rows });

      act(() => {
        mockGridProps.cellEdit({
          rowIndex: undefined,
          columnName: "game_2",
          row: { getAttribute: () => "2" }, // aria-rowindex is 1-based
        });
      });
      act(() => getOnAutoCommit()());
      fireCellSaved(rows[1], "game_2", 200);
      act(() => {
        jest.runAllTimers();
      });

      expect(mockGrid.editCell).toHaveBeenCalledWith(2, "game_2");
    });
  });

  describe("up and down arrow keys while editing a score", () => {
    let rows: scoreEntryRow[];

    // stands in for Syncfusion's own keydown listener, which changes the score
    // on the up and down arrow keys
    const editorKeydown = jest.fn();

    beforeEach(() => {
      jest.useFakeTimers();
      rows = makeRows();
    });

    afterEach(() => {
      mockGrid.saveCell.mockReset();
      jest.useRealTimers();
    });

    const runTimers = () =>
      act(() => {
        jest.runAllTimers();
      });

    const getEditor = () =>
      screen.getByRole<HTMLInputElement>("textbox", { name: "score editor" });

    // render the form and open a score cell, with text typed in its editor
    const openCell = (rowIndex: number, columnName: string, text = "200") => {
      const { props, rerender } = renderComponent({ rows });
      startEdit(rowIndex, columnName);

      // like the real grid, saveCell fires cellSaved before it returns
      mockGrid.saveCell.mockImplementation(() => {
        mockGridProps.cellSaved({
          rowData: rows[rowIndex],
          columnName,
          value: text.trim() === "" ? null : Number(text),
        });
      });

      const editor = getEditor();
      editor.value = text;
      editor.addEventListener("keydown", editorKeydown);

      return { editor, props, rerender };
    };

    // press a key, returns the event so a test can check defaultPrevented
    const press = (
      el: HTMLElement,
      key: string,
      options: KeyboardEventInit = {},
    ) => {
      const event = createEvent.keyDown(el, { key, ...options });
      fireEvent(el, event);
      return event;
    };

    describe("moving", () => {
      it.each([
        ["ArrowUp", 1, 0],
        ["ArrowDown", 1, 2],
        ["ArrowUp", 3, 2], // from the last row
        ["ArrowDown", 0, 1], // from the first row
      ])("%s saves row %p and edits the same game in row %p", (key, from, to) => {
        const { editor } = openCell(from, "game_2");

        press(editor, key);
        runTimers();

        expect(mockGrid.saveCell).toHaveBeenCalledTimes(1);
        expect(mockGrid.editCell).toHaveBeenCalledTimes(1);
        expect(mockGrid.editCell).toHaveBeenCalledWith(to, "game_2");
      });

      it("saves the typed score and updates the totals", () => {
        const { editor, props } = openCell(0, "game_2", "250");

        press(editor, "ArrowDown");

        expect(rows[0].game_2).toBe(250);
        expect(rows[0].total).toBe(470);
        expect(rows[0].plus_minus).toBe("+70");
        expect(props.onDataChanged).toHaveBeenCalledTimes(1);
      });

      it.each([
        ["the lowest score", "0"],
        ["the highest score", "300"],
        ["a blank score", ""],
        ["only spaces", "  "],
        ["a score with spaces around it", " 210 "],
      ])("moves off %s", (_label, text) => {
        const { editor } = openCell(1, "game_1", text);

        press(editor, "ArrowDown");
        runTimers();

        expect(mockGrid.editModule.formObj.validate).not.toHaveBeenCalled();
        expect(mockGrid.editCell).toHaveBeenCalledWith(2, "game_1");
      });

      it.each([
        ["ArrowUp", "first", 0],
        ["ArrowDown", "last", 3],
      ])("%s in the %s row does not save or move", (key, _label, rowIndex) => {
        const { editor } = openCell(rowIndex, "game_1");

        press(editor, key);
        runTimers();

        expect(mockGrid.saveCell).not.toHaveBeenCalled();
        expect(mockGrid.editCell).not.toHaveBeenCalled();
      });

      it("uses the new last row after a row is added", () => {
        const { editor, props, rerender } = openCell(3, "game_1");
        rerender(
          <ScoresEntryForm {...props} rows={[...rows, makeExtraRow()]} />,
        );

        press(editor, "ArrowDown");
        runTimers();

        expect(mockGrid.editCell).toHaveBeenCalledWith(4, "game_1");
      });
    });

    describe("never changing the score", () => {
      it.each([
        ["ArrowUp", "a middle", 1],
        ["ArrowDown", "a middle", 1],
        ["ArrowUp", "the first", 0], // no row to move to
        ["ArrowDown", "the last", 3], // no row to move to
      ])("%s in %s row does not reach the editor", (key, _label, rowIndex) => {
        const { editor } = openCell(rowIndex, "game_1", "210");

        const event = press(editor, key);

        expect(editorKeydown).not.toHaveBeenCalled();
        expect(event.defaultPrevented).toBe(true);
        expect(editor.value).toBe("210");
      });

      it.each(["ArrowUp", "ArrowDown"])(
        "%s does not reach the editor with Shift held down",
        (key) => {
          const { editor } = openCell(1, "game_1");

          press(editor, key, { shiftKey: true });

          expect(editorKeydown).not.toHaveBeenCalled();
        },
      );

      it("blocks the key but saves nothing when the form has no open cell", () => {
        renderComponent({ rows });
        const editor = getEditor();
        editor.addEventListener("keydown", editorKeydown);

        const event = press(editor, "ArrowDown");

        expect(event.defaultPrevented).toBe(true);
        expect(editorKeydown).not.toHaveBeenCalled();
        expect(mockGrid.saveCell).not.toHaveBeenCalled();
      });
    });

    describe("a score that is not valid", () => {
      it.each([
        ["above 300", "301"],
        ["below 0", "-1"],
        ["not a whole number", "199.5"],
        ["not a number", "abc"],
      ])("stays in the cell when the score is %s", (_label, text) => {
        const { editor, props } = openCell(1, "game_1", text);

        press(editor, "ArrowDown");
        runTimers();

        expect(mockGrid.saveCell).not.toHaveBeenCalled();
        expect(mockGrid.editCell).not.toHaveBeenCalled();
        expect(props.onDataChanged).not.toHaveBeenCalled();
        expect(editorKeydown).not.toHaveBeenCalled();
      });

      it("shows the error: turns on validateNow for both inputs, then validates", () => {
        const { editor } = openCell(1, "game_1", "999");
        const hidden = screen.getByTestId("hidden-score");
        const atValidate: (string | undefined)[] = [];
        mockGrid.editModule.formObj.validate.mockImplementationOnce(() => {
          atValidate.push(
            editor.dataset.validateNow,
            hidden.dataset.validateNow,
          );
        });

        press(editor, "ArrowUp");

        expect(mockGrid.editModule.formObj.validate).toHaveBeenCalledTimes(1);
        expect(atValidate).toEqual(["true", "true"]);
      });

      it("moves after the score is fixed", () => {
        const { editor } = openCell(1, "game_1", "999");
        press(editor, "ArrowDown");

        editor.value = "199";
        press(editor, "ArrowDown");
        runTimers();

        expect(mockGrid.saveCell).toHaveBeenCalledTimes(1);
        expect(mockGrid.editCell).toHaveBeenCalledWith(2, "game_1");
      });
    });

    it("forgets the move when the grid refuses the save", () => {
      const { editor } = openCell(1, "game_1");
      mockGrid.saveCell.mockImplementation(() => {}); // cellSaved never fires

      press(editor, "ArrowDown");
      // a later plain cell save must not pick up the old move
      fireCellSaved(rows[1], "game_1", 200);
      runTimers();

      expect(mockGrid.saveCell).toHaveBeenCalledTimes(1);
      expect(mockGrid.editCell).not.toHaveBeenCalled();
    });

    describe("keys it leaves alone", () => {
      it.each(["ArrowLeft", "ArrowRight", "Enter", "Tab", "Escape", "5"])(
        "lets the editor handle %s",
        (key) => {
          const { editor } = openCell(1, "game_1");

          const event = press(editor, key);

          expect(editorKeydown).toHaveBeenCalledTimes(1);
          expect(event.defaultPrevented).toBe(false);
          expect(mockGrid.saveCell).not.toHaveBeenCalled();
        },
      );

      it.each(["ArrowUp", "ArrowDown"])(
        "lets the grid handle %s when a cell is selected but not being edited",
        (key) => {
          renderComponent({ rows });
          const cell = screen.getByTestId("score-cell");
          const cellKeydown = jest.fn();
          cell.addEventListener("keydown", cellKeydown);

          const event = press(cell, key);

          expect(cellKeydown).toHaveBeenCalledTimes(1);
          expect(event.defaultPrevented).toBe(false);
          expect(mockGrid.saveCell).not.toHaveBeenCalled();
        },
      );

      it("ignores an input that is not in a grid cell", () => {
        openCell(1, "game_1");

        const event = press(
          screen.getByRole("textbox", { name: "not in a cell" }),
          "ArrowDown",
        );

        expect(event.defaultPrevented).toBe(false);
        expect(mockGrid.saveCell).not.toHaveBeenCalled();
      });
    });
  });

  describe("Edit toolbar button", () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    const runTimers = () =>
      act(() => {
        jest.runAllTimers();
      });

    it("starts editing the first game in the first row by default", () => {
      renderComponent();

      clickToolbar("edit");
      runTimers();

      expect(mockGrid.selectCell).toHaveBeenCalledWith({
        rowIndex: 0,
        cellIndex: 0,
      });
      expect(mockGrid.editCell).toHaveBeenCalledWith(0, "game_1");
    });

    it("starts editing the last clicked game cell", () => {
      renderComponent();

      act(() => {
        mockGridProps.recordClick({ rowIndex: 2, column: { field: "game_2" } });
      });
      clickToolbar("edit");
      runTimers();

      expect(mockGrid.editCell).toHaveBeenCalledWith(2, "game_2");
    });

    it("starts editing the last double-clicked game cell", () => {
      renderComponent();

      act(() => {
        mockGridProps.recordDoubleClick({
          rowIndex: 3,
          column: { field: "game_2" },
        });
      });
      clickToolbar("edit");
      runTimers();

      expect(mockGrid.editCell).toHaveBeenCalledWith(3, "game_2");
    });

    it("uses the first game column when the last click was not on a game", () => {
      renderComponent();

      act(() => {
        mockGridProps.recordClick({
          rowIndex: 1,
          column: { field: "first_name" },
        });
      });
      clickToolbar("edit");
      runTimers();

      expect(mockGrid.editCell).toHaveBeenCalledWith(1, "game_1");
    });

    it("uses row 0 when the last clicked row is out of range", () => {
      renderComponent();

      act(() => {
        mockGridProps.recordClick({ rowIndex: 99, column: { field: "game_2" } });
      });
      clickToolbar("edit");
      runTimers();

      expect(mockGrid.editCell).toHaveBeenCalledWith(0, "game_2");
    });

    it("does nothing when there are no game columns", () => {
      mockGrid.getColumns.mockReturnValue([{ field: "first_name" }]);
      renderComponent();

      clickToolbar("edit");
      runTimers();

      expect(mockGrid.selectCell).not.toHaveBeenCalled();
      expect(mockGrid.editCell).not.toHaveBeenCalled();
    });
  });
});
