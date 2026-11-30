import { isTouchDevice } from "@/lib/mobileDevices/mobileDevices";
import { createOptionalIntegerEdit, isOptionalIntegerValid } from "@/lib/syncfusionTools";
import type { syncfusionColumnDef, SyncfusionValidationArgs, tmntFullType } from "@/lib/types/types";
import { maxScore, minScore } from "@/lib/validation/constants";
import { toGameColName } from "./scoreRows";

export const scoreEntryIdColName = "id";
export const scoreEntryPlayerIdColName = "player_id";
export const scoreEntryFirstNameColName = "first_name";
export const scoreEntryLastNameColName = "last_name";
export const scoreEntryLanePosColName = "lanePos";
export const scoreEntryTotalColName = "total";
export const scoreEntryPlusMinusColName = "plus_minus";
export const scoreEntryGameNumColName = "game_num";

/**
 * The field for a game's score column: 1 -> "game_1".
 * The same key populateScoreRows uses for the row's score cell.
 */
export const gameScoreColName = toGameColName;
export const gameScoreColHeaderName = (gameNum: number) => `Gm ${gameNum}`;

/**
 * Creates the Syncfusion grid columns for the scores form.
 *
 * @param {tmntFullType} fullTmntData - the tournament
 * @param {() => void} onAutoCommit - called when a score editor commits on its own
 * @returns {syncfusionColumnDef[]} - the grid columns, or [] before the
 *   tournament data has loaded
 * @throws {Error} - when the tournament has no division or no squad. A
 *   tournament cannot be saved without them, so this means the data in the
 *   database is wrong.
 */
export const createScoreColumns = (
  fullTmntData: tmntFullType,
  onAutoCommit?: () => void,
): syncfusionColumnDef[] => {

  // not loaded yet
  if (!fullTmntData) return [];

  const tmntId = fullTmntData.tmnt?.id ?? "(no id)";

  if (!Array.isArray(fullTmntData.divs) || !fullTmntData.divs[0]) {
    throw new Error(
      `createScoreColumns: tournament ${tmntId} has no division. ` +
        `Every tournament must have at least one division.`,
    );
  }

  if (!Array.isArray(fullTmntData.squads) || !fullTmntData.squads[0]) {
    throw new Error(
      `createScoreColumns: tournament ${tmntId} has no squad. ` +
        `Every tournament must have at least one squad.`,
    );
  }

  const isTouch = isTouchDevice();

  const lanePosColWidth = isTouch ? "100" : "100";
  const nameWidth = isTouch ? "110" : "110";

  const gameColWidth = isTouch ? "80" : "80";
  const totalColWidth = isTouch ? "90" : "90";

  const playersColumns: syncfusionColumnDef[] = [
    {
      field: scoreEntryIdColName,
      headerText: "ID",
      isPrimaryKey: true,
      visible: false,
    },
    {
      field: scoreEntryFirstNameColName,
      headerText: "First Name",
      width: nameWidth,
      allowEditing: false,
      customAttributes: { class: "readonly-col" },
    },
    {
      field: scoreEntryLastNameColName,
      headerText: "Last Name",
      width: nameWidth,
      allowEditing: false,
      customAttributes: { class: "readonly-col" },
    },
    {
      field: scoreEntryLanePosColName,
      headerText: "Lane-Pos",
      width: lanePosColWidth,
      textAlign: "Center",
      allowEditing: false,
      customAttributes: { class: "readonly-col" },
    },
  ];

  const gameColumns: syncfusionColumnDef[] = [];
  // squads[0]: currently only one squad per tournament
  const numGames = fullTmntData.squads[0].games ?? 0;
  for (let g = 1; g <= numGames; g++) {
    gameColumns.push({
      field: gameScoreColName(g),
      headerText: gameScoreColHeaderName(g),
      width: gameColWidth,
      allowEditing: true,
      textAlign: "Right",
      type: "number",
      editType: "numericedit",
      edit: createOptionalIntegerEdit({
        placeholder: gameScoreColHeaderName(g),
        min: minScore,
        max: maxScore,
        onAutoCommit,
      }),
      validationRules: {
        scoreRangeRule: [
          (args: SyncfusionValidationArgs) => {
            const input = args.element as HTMLInputElement | undefined;
            const validateNow = input?.dataset.validateNow === "true";

            if (!validateNow) return true;

            return isOptionalIntegerValid(args.value, minScore, maxScore);
          },
          `Score must be an integer from ${minScore} to ${maxScore}`,
        ],
      },
    });
  }

  const totalColumns: syncfusionColumnDef[] = [
    {
      field: scoreEntryTotalColName,
      headerText: "Total",
      width: totalColWidth,
      textAlign: "Right",
      type: "number",
      allowEditing: false,
      customAttributes: { class: "readonly-col" },
    },
    {
      field: scoreEntryPlusMinusColName,
      headerText: "   +/-",
      width: gameColWidth,
      allowEditing: false,
      textAlign: "Right",
      customAttributes: { class: "readonly-col" },
    }
  ];

  return [...playersColumns, ...gameColumns, ...totalColumns];
};
