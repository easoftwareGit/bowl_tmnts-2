"use client";

import "@/lib/syncfusion-license";

import {
  scoreEntryRow,
  extractGameScores,
  formatPlusMinus,
  isBlankScore,
} from "./scoreRows";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getGamesForSquadLoadStatus,
  getGamesForSquadSaveStatus,
  selectGamesForSquad,
  updateGamesForSquad,
} from "@/redux/features/gamesForSquad/gamesForSquadSlice";
import type { ClickEventArgs, ItemModel } from "@syncfusion/ej2-navigations";
import {
  ActionEventArgs,
  ColumnDirective,
  ColumnsDirective,
  Edit,
  GridComponent,
  Inject,
  Toolbar,
  type CellEditArgs,
  type CellSaveArgs,
  type EditSettingsModel,
  type RecordClickEventArgs,
  type RecordDoubleClickEventArgs,
} from "@syncfusion/ej2-react-grids";
import {
  createScoreColumns,
  scoreEntryIdColName,
  scoreEntryPlusMinusColName,
  scoreEntryTotalColName,
} from "./sfCreateScoreColumns";
import ConfirmModal, { cancelConfTitle } from "@/components/modal/confirmModal";
import { initModalObj, modalObjectType } from "@/components/modal/modalObjType";
import WaitModal from "@/components/modal/waitModal";
import "./scoresForm.css";
import { sfRowHeight } from "@/lib/syncfusionTools";
import { selectTmntFullData } from "@/redux/features/tmntFullData/tmntFullDataSlice";
import { PAR } from "@/lib/validation/constants";
import { isValidScore } from "@/lib/validation/validation";

/*********
 * Types *
 *********/

type totalType = {
  total: number;
  plusMinus: string;
  totalHdcp: number;
  totalPlusHdcp: number;
};

// CellEditArgs has no rowIndex in its type, but the grid can send one
// at runtime. When it is missing, the row's aria-rowindex is used.
type cellEditArgsWithRow = CellEditArgs & { rowIndex?: number };

/*********************
 * Utility Functions *
 *********************/

/**
 * Calculates the totals for a row of scores
 *
 * A game counts as bowled only when its cell holds a valid score (a whole
 * number from 0 to 300). Blank cells (null, undefined, "" or only spaces) are
 * not bowled. non bowled games are not included in plus_minus. This matches what
 * extractGameScores saves, so the totals on screen match the saved scores.
 *
 * @param {scoreEntryRow} row - The row with game scores to calculate totals
 * @param {number} hdcp - The handicap value per game
 * @returns {totalType} - The calculated totals
 */
const calcRowTotals = (row: scoreEntryRow, hdcp: number): totalType => {
  let total = 0;
  let games = 0;

  Object.entries(row).forEach(([key, value]) => {
    if (!key.startsWith("game_")) return;
    if (isBlankScore(value)) return;

    const num = Number(typeof value === "string" ? value.trim() : value);
    if (!isValidScore(num)) return;

    total += num;
    games++;
  });

  const totalHdcp = hdcp * games;

  return {
    total,
    plusMinus: formatPlusMinus(total - PAR * games),
    totalHdcp,
    totalPlusHdcp: total + totalHdcp,
  };
};

/**
 * Gets the first game column in the grid
 *
 * @param {GridComponent} grid - the grid
 * @returns {string | null} - name of the first game column, or null if none
 */
const getFirstGameField = (grid: GridComponent): string | null => {
  const col = grid.getColumns().find((c) => c.field?.startsWith("game_"));
  return col?.field ?? null;
};

/*********************
 * Toolbar Constants *
 *********************/

const TOOLBAR_IDS = {
  CANCEL: "undo_all",
  BACK: "back",
  EDIT: "edit",
  SAVE: "save",
  SAVE_CLOSE: "done",
} as const;

const toolbarOptions: (string | ItemModel)[] = [
  {
    text: "Double-click to edit a score",
    tooltipText: "Double-click to edit a score",
    id: TOOLBAR_IDS.EDIT,
    prefixIcon: "e-icons e-edit",
  },
  {
    text: "Save",
    tooltipText: "Save the scores",
    id: TOOLBAR_IDS.SAVE,
    prefixIcon: "e-icons e-check",
  },
  {
    text: "Save and Close",
    tooltipText: "Save the scores and return to the Run Tournament page",
    id: TOOLBAR_IDS.SAVE_CLOSE,
    prefixIcon: "e-icons e-update",
  },
  {
    text: "Cancel",
    tooltipText: "cancel all changes since last save",
    id: TOOLBAR_IDS.CANCEL,
    prefixIcon: "e-icons e-cancel",
  },
  {
    text: "Back",
    tooltipText: "Back to the Run Tournament page",
    id: TOOLBAR_IDS.BACK,
    prefixIcon: "e-icons e-back",
  },
];

interface ChildProps {
  rows: scoreEntryRow[];
  setRows: React.Dispatch<React.SetStateAction<scoreEntryRow[]>>;
  enableEditing?: boolean;
  dataWasChanged: boolean;
  onDataChanged: () => void;
  onDataReset: () => void;
  onNavigateAfterSave?: () => void;
  onSaveComplete?: (savedRows: scoreEntryRow[]) => void;
}

const ScoresEntryForm: React.FC<ChildProps> = ({
  rows,
  setRows,
  enableEditing = true,
  dataWasChanged = false,
  onDataChanged,
  onDataReset,
  onNavigateAfterSave,
  onSaveComplete,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();

  const [confModalObj, setConfModalObj] =
    useState<modalObjectType>(initModalObj);

  /*****************
   * edit settings *
   *****************/

  const editSettings: EditSettingsModel = {
    allowEditing: enableEditing,
    allowAdding: false,
    allowDeleting: false,
    mode: "Batch",
    showConfirmDialog: false,
    showDeleteConfirmDialog: false,
  };

  /****************
   * Redux State  *
   ****************/

  const tmntFullData = useSelector(selectTmntFullData);
  const games = useSelector(selectGamesForSquad);
  const saveStatus = useSelector(getGamesForSquadSaveStatus);
  const loadStatus = useSelector(getGamesForSquadLoadStatus);

  /********
   * Refs *
   ********/

  const gridRef = useRef<GridComponent | null>(null);
  const lastFocusedRowIndexRef = useRef<number | null | undefined>(null);
  const lastFocusedFieldRef = useRef<string | null | undefined>(null);

  const currentEditRef = useRef<{
    rowIndex: number;
    field: string;
  } | null>(null);

  const pendingMoveRef = useRef<{
    rowIndex: number;
    field: string;
  } | null>(null);

  const saveRequestedRef = useRef(false);
  const closeAfterSaveRef = useRef(false);

  /******************
   * Derived Values *
   ******************/

  const runTmntUrl = `/dataEntry/${tmntFullData?.tmnt.id}/runTmnt`;

  /*********************
   * Utility Functions *
   *********************/

  const returnToRunTmnt = useCallback(() => {
    router.push(runTmntUrl);
  }, [router, runTmntUrl]);

  /**
   * Throws away the grid's unsaved edits and clears the edit refs
   *
   * @returns {void}
   */
  const discardGridEdits = (): void => {
    const grid = gridRef.current;
    if (grid) {
      grid.editModule.batchCancel();
      grid.clearSelection();
    }
    currentEditRef.current = null;
    pendingMoveRef.current = null;
  };

  /******************
   * modal Handlers *
   ******************/

  /**
   * runs when the user clicks yes in the confirm modal
   *  - cancel: throw away the edits and stay on the page
   *  - back: throw away the edits and go to the Run Tournament page
   *
   * @returns {void}
   */
  const confirmYes = (): void => {
    const modalId = confModalObj.id;
    setConfModalObj(initModalObj); // hide the modal first, whatever happens

    if (modalId === TOOLBAR_IDS.CANCEL) {
      discardGridEdits();
      onDataReset();
      return;
    }

    if (modalId === TOOLBAR_IDS.BACK) {
      discardGridEdits();
      returnToRunTmnt();
    }
  };

  const confirmNo = (): void => {
    setConfModalObj(initModalObj); // reset modal object (hides modal)
  };

  /****************
   * Grid Helpers *
   ****************/

  /**
   * a mutable copy of the rows for the Syncfusion grid
   * useMemo so this only reruns when rows change, not on every render
   */
  const gridData = useMemo<scoreEntryRow[]>(() => {
    return rows.map((row) => ({ ...row }));
  }, [rows]);

  /**
   * Commits the current edit and moves up or down in the same column
   *
   * @param {1 | -1} rowOffset - 1 for the next row, -1 for the previous row
   * @returns {void}
   */
  const commitAndMove = useCallback((rowOffset: 1 | -1): void => {
    const grid = gridRef.current;
    if (!grid) return;

    const editInfo = currentEditRef.current;
    if (!editInfo) return;

    if (!Number.isInteger(editInfo.rowIndex)) return;

    pendingMoveRef.current = {
      rowIndex: editInfo.rowIndex + rowOffset,
      field: editInfo.field,
    };

    grid.saveCell();
  }, []);

  /**
   * Commits the current edit and moves to the next row
   *
   * @returns {void}
   */
  const autoCommitAndMove = useCallback((): void => {
    commitAndMove(1);
  }, [commitAndMove]);

  /**
   * Makes the up and down arrow keys move between rows while editing a score
   *
   * Syncfusion's numeric editor changes the value on these keys. This runs in
   * the capture phase, before the editor sees the key, so the score is never
   * incremented or decremented. When no score is being edited, the key is left
   * alone and the grid moves the selected cell itself.
   *
   * @param {React.KeyboardEvent<HTMLDivElement>} e - the key down event
   * @returns {void}
   */
  const handleArrowKeys = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>): void => {
      if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;

      const input = e.target;
      if (!(input instanceof HTMLInputElement)) return;
      const cell = input.closest("td.e-rowcell");
      if (!cell) return; // not a score editor

      // always block the key, even when there is no row to move to
      e.preventDefault();
      e.stopPropagation();

      const editInfo = currentEditRef.current;
      if (!editInfo) return;

      const rowOffset = e.key === "ArrowUp" ? -1 : 1;
      const nextRowIndex = editInfo.rowIndex + rowOffset;
      if (nextRowIndex < 0 || nextRowIndex >= gridData.length) return;

      // check what is on screen, so a bad score is never saved by moving off it
      const text = input.value;
      if (!isBlankScore(text) && !isValidScore(Number(text.trim()))) {
        // turn on the score range rule (see createScoreColumns) and show it
        // Syncfusion validates its own hidden input, so set it on every input
        cell.querySelectorAll("input").forEach((el) => {
          el.dataset.validateNow = "true";
        });
        gridRef.current?.editModule.formObj?.validate();
        return;
      }

      commitAndMove(rowOffset);

      // saveCell runs handleCellSaved, which clears the pending move, before it
      // returns. If the grid refused the save, forget the move.
      pendingMoveRef.current = null;
    },
    [commitAndMove, gridData.length],
  );

  /**
   * Starts editing the last clicked game cell, or the first game in the
   * first row
   *
   * @returns {void}
   */
  const beginToolbarEdit = useCallback((): void => {
    const grid = gridRef.current;
    if (!grid) return;

    const firstGameField = getFirstGameField(grid);
    if (!firstGameField) return;

    let rowIndex = lastFocusedRowIndexRef.current ?? 0;
    if (rowIndex < 0 || rowIndex >= gridData.length) {
      rowIndex = 0;
    }

    const lastField = lastFocusedFieldRef.current;
    const field =
      lastField != null && lastField.startsWith("game_")
        ? lastField
        : firstGameField;

    grid.selectCell({ rowIndex, cellIndex: 0 });

    // small timeout helps Syncfusion settle selection first
    setTimeout(() => {
      gridRef.current?.editCell(rowIndex, field);
    }, 0);
  }, [gridData.length]);

  /**
   * Turns Save, Save and Close and Cancel on or off
   *
   * @returns {void}
   */
  const updateToolbarState = useCallback(() => {
    const grid = gridRef.current;
    if (!grid) return;

    grid.toolbarModule.enableItems(
      [TOOLBAR_IDS.SAVE, TOOLBAR_IDS.SAVE_CLOSE, TOOLBAR_IDS.CANCEL],
      dataWasChanged,
    );
  }, [dataWasChanged]);

  /***********
   * Effects *
   ***********/

  useEffect(() => {
    updateToolbarState();
  }, [updateToolbarState]);

  /***********************
   * Grid Event Handlers *
   ***********************/

  const handleActionComplete = useCallback(
    async (args: ActionEventArgs) => {
      if (args.requestType !== "batchsave") return;
      if (!saveRequestedRef.current) return;

      // read and reset both flags before anything can fail, so a failed
      // "Save and Close" does not make the next plain "Save" close the page
      const shouldCloseAfterSave = closeAfterSaveRef.current;
      saveRequestedRef.current = false;
      closeAfterSaveRef.current = false;

      const grid = gridRef.current;
      if (!grid || !tmntFullData) return;

      // squads[0]: currently only one squad per tournament
      const squadId = tmntFullData.squads?.[0]?.id;
      if (!squadId) {
        // createScoreColumns throws before this can happen; this is a guard
        console.error(
          `ScoresEntryForm: tournament ${tmntFullData.tmnt?.id} has no squad, scores were not saved`,
        );
        return;
      }

      const currentRows = grid.getCurrentViewRecords() as scoreEntryRow[];

      try {
        const gamesToSave = extractGameScores(currentRows, games, squadId);
        if (gamesToSave.length > 0) {
          await dispatch(
            updateGamesForSquad({
              squadId,
              games: gamesToSave,
            }),
          ).unwrap();
        }
      } catch (err) {
        // keep the edits on screen and stay on the page so the user can retry
        console.error("ScoresEntryForm: saving scores failed", err);
        return;
      }

      const savedRows = currentRows.map((row) => ({ ...row }));

      currentEditRef.current = null;
      pendingMoveRef.current = null;

      onSaveComplete?.(savedRows);
      if (shouldCloseAfterSave) {
        onNavigateAfterSave?.();
        return;
      }

      setRows(savedRows);
    },
    [dispatch, games, tmntFullData, setRows, onSaveComplete, onNavigateAfterSave],
  );

  const handleCellEdit = useCallback((args: cellEditArgsWithRow): void => {
    let rowIndex = args.rowIndex;

    if (rowIndex == null && args.row) {
      // aria-rowindex is 1-based
      rowIndex = Number(args.row.getAttribute("aria-rowindex")) - 1;
    }

    currentEditRef.current = {
      rowIndex: rowIndex ?? 0,
      field: args.columnName as string,
    };
  }, []);
  
  const handleCellSaved = useCallback(
    (args: CellSaveArgs): void => {
      const grid = gridRef.current;
      if (!grid) return;

      const rowData = args.rowData as scoreEntryRow;
      if (!rowData) return;

      const field = args.columnName as keyof scoreEntryRow;

      // Patch the saved cell value into rowData first.
      rowData[field] = args.value as never;

      const playerHdcp = 0;
      const totalsObj = calcRowTotals(rowData, playerHdcp);
      rowData[scoreEntryTotalColName] = totalsObj.total;
      rowData[scoreEntryPlusMinusColName] = totalsObj.plusMinus;

      const rowId = rowData[scoreEntryIdColName];
      if (rowId) {
        grid.setCellValue(rowId, scoreEntryTotalColName, totalsObj.total);
        grid.setCellValue(rowId, scoreEntryPlusMinusColName, totalsObj.plusMinus);
      }
      onDataChanged();

      // always clear the pending move, even when it is past the last row,
      // so a later plain cell save cannot pick up an old move
      const pendingMove = pendingMoveRef.current;
      pendingMoveRef.current = null;
      currentEditRef.current = null;

      if (
        pendingMove &&
        pendingMove.rowIndex >= 0 &&
        pendingMove.rowIndex < gridData.length
      ) {
        // small timeout lets Syncfusion finish the current save first
        setTimeout(() => {
          gridRef.current?.editCell(pendingMove.rowIndex, pendingMove.field);
        }, 0);
      }
    },
    [gridData.length, onDataChanged],
  );

  const handleRecordClick = useCallback((args: RecordClickEventArgs): void => {
    lastFocusedRowIndexRef.current = args.rowIndex;

    const field = (args.column as { field?: string })?.field;
    if (field) {
      lastFocusedFieldRef.current = field;
    }
  }, []);

  const handleRecordDoubleClick = useCallback(
    (args: RecordDoubleClickEventArgs): void => {
      lastFocusedRowIndexRef.current = args.rowIndex;

      const field = (args.column as { field?: string })?.field;
      if (field) {
        lastFocusedFieldRef.current = field;
      }
    },
    [],
  );

  const toolbarClick = useCallback(
    (args: ClickEventArgs): void => {
      const grid = gridRef.current;
      if (!grid) return;

      switch (args.item.id) {
        case TOOLBAR_IDS.EDIT:
          beginToolbarEdit();
          break;
        case TOOLBAR_IDS.SAVE:
          saveRequestedRef.current = true;
          closeAfterSaveRef.current = false;
          grid.editModule.batchSave();
          break;
        case TOOLBAR_IDS.SAVE_CLOSE:
          saveRequestedRef.current = true;
          closeAfterSaveRef.current = true;
          grid.editModule.batchSave();
          break;
        case TOOLBAR_IDS.CANCEL:
          setConfModalObj({
            show: true,
            id: TOOLBAR_IDS.CANCEL,
            title: cancelConfTitle,
            message: "Do you want to cancel edits?",
          });
          break;
        case TOOLBAR_IDS.BACK:
          if (dataWasChanged) {
            setConfModalObj({
              show: true,
              id: TOOLBAR_IDS.BACK,
              title: cancelConfTitle,
              message:
                "There are unsaved edits. Do you want to cancel edits and return to the Run Tournament page?",
            });
          } else {
            returnToRunTmnt();
          }
          break;
      }
    },
    [beginToolbarEdit, dataWasChanged, returnToRunTmnt],
  );

  /******************
   * Memoized Data  *
   ******************/

  const gameScoreColumns = useMemo(
    () => createScoreColumns(tmntFullData, autoCommitAndMove),
    [tmntFullData, autoCommitAndMove],
  );

  /**********
   * Render *
   **********/

  return (
    <>
      <WaitModal show={loadStatus === "loading"} message="Loading..." />

      <WaitModal show={saveStatus === "saving"} message="Saving..." />

      <ConfirmModal
        show={confModalObj.show}
        title={confModalObj.title}
        message={confModalObj.message}
        onConfirm={confirmYes}
        onCancel={confirmNo}
      />

      <div>
        <h5>Tournament: {tmntFullData?.tmnt.tmnt_name}</h5>
        <h6>Players: {gridData.length}</h6>
      </div>
      <div onKeyDownCapture={handleArrowKeys}>
        <GridComponent
          id="gameScoresGrid"
          ref={gridRef}
          dataSource={gridData}
          allowSelection={true}
          allowSorting={false}
          editSettings={editSettings}
          enableStickyHeader={true}
          gridLines="Both"
          height="450"
          rowHeight={sfRowHeight}
          selectionSettings={{ mode: "Cell" }}
          toolbar={toolbarOptions}
          actionComplete={handleActionComplete}
          cellEdit={handleCellEdit}
          cellSaved={handleCellSaved}
          recordClick={handleRecordClick}
          recordDoubleClick={handleRecordDoubleClick}
          toolbarClick={toolbarClick}
        >
          <ColumnsDirective>
            {gameScoreColumns.map((col) => (
              <ColumnDirective
                allowEditing={col.allowEditing}
                customAttributes={col.customAttributes}
                edit={col.edit}
                editType={col.editType}
                field={col.field}
                headerText={col.headerText}
                isPrimaryKey={col.isPrimaryKey}
                key={col.field}
                textAlign={col.textAlign}
                type={col.type}
                validationRules={col.validationRules}
                visible={col.visible}
                width={col.width}
              />
            ))}
          </ColumnsDirective>
          <Inject services={[Edit, Toolbar]} />
        </GridComponent>
      </div>
    </>
  );
};

export default ScoresEntryForm;
