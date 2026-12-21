import { isValidBtDbId } from "@/lib/validation/validation";
import { maxTmntNameLength, minDate, maxDate } from "@/lib/validation/constants";
import { ErrorCode } from "@/lib/enums/enums";
import { sanitizeBtDbId, sanitizeTournamentName } from "@/lib/validation/sanitize";
import { isValid, compareAsc } from "date-fns";
import type { idTypes, tmntFullType, tmntType } from "@/lib/types/types";
import { blankTmnt } from "@/lib/db/initVals";
import { validDateString } from "@/lib/dateTools";

/**
 * checks for required data and returns error code if missing
 *
 * @param tmnt - tournament data to check
 * @returns - {ErrorCode.MISSING_DATA, ErrorCode.NONE, ErrorCode.OTHER_ERROR}
 */
const gotTmntData = (tmnt: tmntType): ErrorCode => {
  try {
    if (!tmnt
      || !tmnt.id
      || !sanitizeTournamentName(tmnt.tmnt_name)
      || !tmnt.start_date_str
      || !tmnt.end_date_str
      || !tmnt.bowl_id
      || !tmnt.user_id
      // missing = null/undefined. wrong type is checked in validTmntData
      || tmnt.max_score_300 === undefined
      || tmnt.max_score_300 === null)
    {
      return ErrorCode.MISSING_DATA
    }
    return ErrorCode.NONE
  } catch (error) {
    return ErrorCode.OTHER_ERROR
  }
}

export const validTmntName = (tmntName: string): boolean => {
  const sanitized = sanitizeTournamentName(tmntName);
  return (sanitized.length > 0 && sanitized.length <= maxTmntNameLength)
}

/**
 * checks if start and end dates are valid
 *  - both must be valid date strings
 *  - both must be in the range minDate to maxDate
 *  - end cannot be before start
 *
 * @param startDateStr - start date as string
 * @param endDateStr - end date as string
 * @returns - boolean: true if dates are valid
 */
export const validTmntDates = (startDateStr: string, endDateStr: string): boolean => {
  if (!startDateStr || !endDateStr) return false
  if (typeof startDateStr !== 'string' || typeof endDateStr !== 'string') return false
  if (!validDateString(startDateStr) || !validDateString(endDateStr)) return false

  const startDate = new Date(startDateStr)
  const endDate = new Date(endDateStr)
  if (!isValid(startDate) || !isValid(endDate)) return false

  // if date not in valid range
  if (compareAsc(startDate, minDate) < 0 || compareAsc(startDate, maxDate) > 0) {
    return false
  }
  if (compareAsc(endDate, minDate) < 0 || compareAsc(endDate, maxDate) > 0) {
    return false
  }
  // start must be before or equal to end
  return compareAsc(startDate, endDate) <= 0
}

/**
 * checks if foreign key is valid
 *
 * @param FkId - foreign key
 * @param idType - id type - 'usr' or 'bwl'
 * @returns boolean - true if foreign key is valid
 */
export const validTmntFkId = (FkId: string, idType: idTypes): boolean => {
  if (!FkId || !isValidBtDbId(FkId, idType)) {
    return false
  }
  return (idType === 'bwl' || idType === 'usr')
}

/**
 * checks if tournament data is valid
 *
 * @param tmnt - tournament data to check
 * @returns - {ErrorCode.INVALID_DATA, ErrorCode.NONE, ErrorCode.OTHER_ERROR}
 */
const validTmntData = (tmnt: tmntType): ErrorCode => {
  try {
    if (!tmnt) return ErrorCode.INVALID_DATA
    if (!isValidBtDbId(tmnt.id, 'tmt')) {
      return ErrorCode.INVALID_DATA
    }
    if (!validTmntName(tmnt.tmnt_name)) {
      return ErrorCode.INVALID_DATA
    }
    if (!validTmntDates(tmnt.start_date_str, tmnt.end_date_str)) {
      return ErrorCode.INVALID_DATA
    }
    if (!validTmntFkId(tmnt.bowl_id, 'bwl')) {
      return ErrorCode.INVALID_DATA
    }
    if (!validTmntFkId(tmnt.user_id, 'usr')) {
      return ErrorCode.INVALID_DATA
    }
    if (typeof tmnt.max_score_300 !== 'boolean') {
      return ErrorCode.INVALID_DATA
    }
    return ErrorCode.NONE;
  } catch (error) {
    return ErrorCode.OTHER_ERROR
  }
}

/**
 * sanitizes tournament data - DOES NOT VALIDATE
 *
 * @param tmnt  - tournament data to sanitize
 * @returns tmnt object with sanitized data
 */
export const sanitizeTmnt = (tmnt: tmntType): tmntType => {
  if (!tmnt) return null as any;
  // blankTmnt has blank id, blank dates and max_score_300: false
  const sanitizedTmnt: tmntType = { ...blankTmnt }
  // max_score_300 starts as null and stays null unless the input is a boolean
  sanitizedTmnt.max_score_300 = null as any; 
  if (tmnt.id) {
    sanitizedTmnt.id = sanitizeBtDbId(tmnt.id);
  }
  sanitizedTmnt.tmnt_name = sanitizeTournamentName(tmnt.tmnt_name)
  if (typeof tmnt.start_date_str === 'string' && validDateString(tmnt.start_date_str)) {
    sanitizedTmnt.start_date_str = tmnt.start_date_str
  }
  if (typeof tmnt.end_date_str === 'string' && validDateString(tmnt.end_date_str)) {
    sanitizedTmnt.end_date_str = tmnt.end_date_str
  }
  if (tmnt.bowl_id) {
    sanitizedTmnt.bowl_id = sanitizeBtDbId(tmnt.bowl_id);
  }
  if (tmnt.user_id) {
    sanitizedTmnt.user_id = sanitizeBtDbId(tmnt.user_id);
  }
  if (typeof tmnt.max_score_300 === 'boolean') {
    sanitizedTmnt.max_score_300 = tmnt.max_score_300
  }
  return sanitizedTmnt
}

/**
 * valildates a tournament data object
 *
 * @param tmnt - tournament data to check
 * @returns - {ErrorCode.MISSING_DATA, ErrorCode.INVALID_DATA, ErrorCode.NONE, ErrorCode.OTHER_ERROR}
 */
export const validateTmnt = (tmnt: tmntType): ErrorCode => {
  try {
    const errCode = gotTmntData(tmnt)
    if (errCode !== ErrorCode.NONE) {
      return errCode
    }
    return validTmntData(tmnt)
  } catch (error) {
    return ErrorCode.OTHER_ERROR
  }
}

export function isTmntFullType(input: unknown): input is tmntFullType {
  return (
    typeof input === "object" &&
    input !== null &&
    "tmnt" in input &&
    "brktEntries" in input &&
    "brktSeeds" in input &&
    "brkts" in input &&
    "divs" in input &&
    "divEntries" in input &&
    "elimEntries" in input &&
    "elims" in input &&
    "events" in input &&
    "lanes" in input &&
    "moneys" in input &&
    "oneBrkts" in input &&
    "players" in input &&
    "potEntries" in input &&
    "pots" in input &&
    "squads" in input &&
    Array.isArray((input as any).brktEntries) &&
    Array.isArray((input as any).brktSeeds) &&
    Array.isArray((input as any).brkts) &&
    Array.isArray((input as any).divs) &&
    Array.isArray((input as any).divEntries) &&
    Array.isArray((input as any).elimEntries) &&
    Array.isArray((input as any).elims) &&
    Array.isArray((input as any).events) &&
    Array.isArray((input as any).lanes) &&
    Array.isArray((input as any).moneys) &&
    Array.isArray((input as any).oneBrkts) &&
    Array.isArray((input as any).players) &&
    Array.isArray((input as any).potEntries) &&
    Array.isArray((input as any).pots) &&
    Array.isArray((input as any).squads)
  );
}

export const exportedForTesting = {
  gotTmntData,
  validTmntData
}