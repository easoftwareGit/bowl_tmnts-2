import type { AuditAction } from "@prisma/client";
import { ErrorCode } from "@/lib/enums/enums";
import { isValidBtDbId } from "@/lib/validation/validation";

/** Tables that are audited. Must match the CHECK constraint in the migration. */
export const auditTables = ["Bowl"] as const;
export type AuditTable = (typeof auditTables)[number];

/** Must match the CHECK constraint in the migration. */
export const maxAuditUserNameLength = 200;

/** The bowl fields saved in old_data and new_data. */
export const bowlSnapshotFields = [
  "id",
  "bowl_name",
  "city",
  "state",
  "url",
] as const;
export type BowlSnapshot = Record<(typeof bowlSnapshotFields)[number], string>;

export type auditLogEntryType = {
  id: string;
  table_name: AuditTable;
  row_id: string;
  action: AuditAction;
  user_id: string;
  user_name: string;
  old_data: BowlSnapshot | null;
  new_data: BowlSnapshot | null;
};

/**
 * checks that a snapshot has exactly the bowl fields, all strings, and is for
 * the audited row.
 *
 * Does not check the values against the current bowl rules. The routes already
 * do that for new data, and an old bowl that breaks a newer rule must still be
 * able to be fixed or deleted.
 *
 * @param {unknown} data - snapshot to check
 * @param {string} rowId - id of the audited bowl
 * @returns {boolean} - true if snapshot is valid
 */
const isValidBowlSnapshot = (data: unknown, rowId: string): boolean => {
  if (!data || typeof data !== "object" || Array.isArray(data)) return false;
  const record = data as Record<string, unknown>;
  return (
    Object.keys(record).length === bowlSnapshotFields.length &&
    bowlSnapshotFields.every((field) => typeof record[field] === "string") &&
    record.id === rowId
  );
};

/**
 * checks if two snapshots have the same values
 *
 * @param {BowlSnapshot} a - first snapshot
 * @param {BowlSnapshot} b - second snapshot
 * @returns {boolean} - true if all fields match
 */
export const isSameBowl = (a: BowlSnapshot, b: BowlSnapshot): boolean =>
  bowlSnapshotFields.every((field) => a[field] === b[field]);

/**
 * validates an audit log entry before it is written
 *
 * @param {auditLogEntryType} entry - entry to check
 * @returns {ErrorCode} - ErrorCode.NONE if valid, else MISSING_DATA or INVALID_DATA
 */
export const validateAuditLog = (entry: auditLogEntryType): ErrorCode => {
  if (!entry) return ErrorCode.MISSING_DATA;

  const { id, table_name, row_id, action, user_id, user_name } = entry;
  const { old_data, new_data } = entry;

  if (!id || !table_name || !row_id || !action || !user_id || !user_name) {
    return ErrorCode.MISSING_DATA;
  }
  if (
    !isValidBtDbId(id, "aud") ||
    !auditTables.includes(table_name) ||
    !isValidBtDbId(row_id, "bwl") ||
    !isValidBtDbId(user_id, "usr") ||
    typeof user_name !== "string" ||
    user_name.trim().length === 0 ||
    user_name.length > maxAuditUserNameLength
  ) {
    return ErrorCode.INVALID_DATA;
  }

  const gotOld = isValidBowlSnapshot(old_data, row_id);
  const gotNew = isValidBowlSnapshot(new_data, row_id);
  let valid = false;
  switch (action) {
    case "CREATE":
      valid = old_data === null && gotNew;
      break;
    case "UPDATE":
      valid = gotOld && gotNew && !isSameBowl(old_data!, new_data!);
      break;
    case "DELETE":
      valid = gotOld && new_data === null;
      break;
  }
  return valid ? ErrorCode.NONE : ErrorCode.INVALID_DATA;
};
