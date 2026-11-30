import type { tmntFullType } from "@/lib/types/types";
import {
  divEntryHdcpColName,
  entryFeeColName,
  entryNumBrktsColName,
  feeColNameEnd,
  timeStampColName,
} from "./sfCreatePlayerColumns";
import { cloneDeep } from "lodash";
import { isValidBtDbId } from "@/lib/validation/validation";
import { isZeroDivFeeAllowed, parseDivEntryFee } from "@/lib/validation/divEntryFee";

export const playerEntryData: { [key: string]: any } = {
  id: "",
  player_id: "",
  first_name: "",
  last_name: "",
  average: 0,
  lane: 0,
  position: "",
  lanePos: "",
  feeTotal: 0,
};

export type playerEntryRow = typeof playerEntryData;

/**
 * Converts a bracket entry time stamp to milliseconds.
 * Accepts a number (ms), Date, bigint, numeric string or ISO date string.
 * A missing or invalid time stamp uses the current time, so the entry
 * sorts after the existing entries instead of before all of them.
 *
 * @param {unknown} value - time stamp from the bracket entry
 * @returns {number} - time stamp in milliseconds, never 0
 */
const toTimeStamp = (value: unknown): number => {
  if (value instanceof Date) {
    const ms = value.getTime();
    if (Number.isFinite(ms)) return ms;
  } else if (typeof value === "number" || typeof value === "bigint") {
    const ms = Number(value);
    if (Number.isFinite(ms) && ms > 0) return ms;
  } else if (typeof value === "string" && value.trim() !== "") {
    const asNumber = Number(value);
    if (Number.isFinite(asNumber) && asNumber > 0) return asNumber;
    const parsed = Date.parse(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return Date.now();
};

/**
 * populates rows for data entry grid
 *
 * @param {tmntFullType} tmntFullData - tmnt full data
 * @returns {playerEntryRow[]} - array of playerEntryRow
 */

export const populatePlayerRows = (tmntFullData: tmntFullType): playerEntryRow[] => {
  const pRows: playerEntryRow[] = [];
  // populate all players
  tmntFullData?.players?.forEach((player) => {
    // if a player, not a bye, then add player to pRows
    if (isValidBtDbId(player.id, 'ply')) { 
      const pRow: playerEntryRow = cloneDeep(playerEntryData);
      pRow.id = player.id;
      pRow.player_id = player.id;
      pRow.first_name = player.first_name;
      pRow.last_name = player.last_name;
      pRow.average = player.average;
      pRow.lane = player.lane;
      pRow.position = player.position;
      pRow.lanePos = `${player.lane}-${player.position}`;
      pRows.push(pRow);
    }
  });
  // populate division fee(s) and hdcp(s)
  const zeroDivFeeAllowed = isZeroDivFeeAllowed(tmntFullData?.events);
  tmntFullData?.divEntries?.forEach((divEntry) => {
    // find player row
    const pRow = pRows.find((row) => row.player_id === divEntry.player_id);
    if (!pRow) return;
    // creates columns if not yet created or populates columns
    const fee = parseDivEntryFee(divEntry.fee, zeroDivFeeAllowed);
    if (fee === null) return; // $0 entry in a paid or multi-event tournament
    pRow[entryFeeColName(divEntry.div_id)] = fee;
    pRow[divEntryHdcpColName(divEntry.div_id)] = Number(divEntry.hdcp) || 0;
  });
  // populate pot fees
  tmntFullData?.potEntries?.forEach((potEntry) => {
    const pRow = pRows.find((row) => row.player_id === potEntry.player_id);
    if (!pRow) return;    
    pRow[entryFeeColName(potEntry.pot_id)] = Number(potEntry.fee) || 0;

  });
  // populate bracket entries & fee(s)
  tmntFullData?.brktEntries?.forEach((brktEntry) => {
    const pRow = pRows.find((row) => row.player_id === brktEntry.player_id);
    if (!pRow) return;    
    pRow[entryNumBrktsColName(brktEntry.brkt_id)] = Number(brktEntry.num_brackets) || 0;
    pRow[entryFeeColName(brktEntry.brkt_id)] = Number(brktEntry.fee) || 0;
    pRow[timeStampColName(brktEntry.brkt_id)] = toTimeStamp(brktEntry.time_stamp);
  });
  // populate elimination fee(s)
  tmntFullData?.elimEntries?.forEach((elimEntry) => {
    const pRow = pRows.find((row) => row.player_id === elimEntry.player_id);
    if (!pRow) return;    
    pRow[entryFeeColName(elimEntry.elim_id)] = Number(elimEntry.fee) || 0;
  });
  pRows.forEach((row) => {
    let feeTotal = 0;
    for (const key of Object.keys(row)) {
      if (!key.endsWith(feeColNameEnd)) continue;

      const n = Number(row[key]);
      feeTotal += Number.isFinite(n) ? n : 0;
    }
    row.feeTotal = feeTotal;
  });
  return pRows;
};
