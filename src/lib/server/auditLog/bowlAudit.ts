import "server-only";
import type { AuditAction, Bowl, Prisma } from "@prisma/client";
import { ErrorCode } from "@/lib/enums/enums";
import { btDbUuid } from "@/lib/uuid";
import {
  maxAuditUserNameLength,
  validateAuditLog,
  type auditLogEntryType,
  type BowlSnapshot,
} from "@/lib/validation/auditLog/validate";

type BowlAuditParams = {
  action: AuditAction;
  user: { userId: string; userName: string }; // from getDirector()
  oldBowl: Bowl | null;
  newBowl: Bowl | null;
};

/**
 * picks the audited fields from a bowl
 *
 * @param {BowlSnapshot} bowl - bowl row, or any object with the bowl fields
 * @returns {BowlSnapshot} - only the audited fields
 */
export const toBowlSnapshot = (bowl: BowlSnapshot): BowlSnapshot => ({
  id: bowl.id,
  bowl_name: bowl.bowl_name,
  city: bowl.city,
  state: bowl.state,
  url: bowl.url,
});

/**
 * gets a bowl and locks its row until the transaction ends, so two users
 * saving at the same moment can't record the wrong old values
 *
 * @param {Prisma.TransactionClient} tx - the current transaction
 * @param {string} id - bowl id
 * @returns {Promise<Bowl | null>} - the bowl, or null if not found
 */
export const getBowlForUpdate = async (
  tx: Prisma.TransactionClient,
  id: string
): Promise<Bowl | null> => {
  await tx.$queryRaw`SELECT id FROM "Bowl" WHERE id = ${id} FOR UPDATE`;
  return tx.bowl.findUnique({ where: { id } });
};

/**
 * writes one audit log row for a bowl change. Call it in the same transaction
 * as the change: if it throws, the change is rolled back too.
 *
 * @param {Prisma.TransactionClient} tx - the current transaction
 * @param {BowlAuditParams} params - who changed what
 * @throws {Error} - if the audit data is invalid
 */
export const writeBowlAudit = async (
  tx: Prisma.TransactionClient,
  { action, user, oldBowl, newBowl }: BowlAuditParams
): Promise<void> => {
  const entry: auditLogEntryType = {
    id: btDbUuid("aud"),
    table_name: "Bowl",
    row_id: newBowl?.id ?? oldBowl?.id ?? "",
    action,
    user_id: user.userId,
    user_name: user.userName.trim().slice(0, maxAuditUserNameLength),
    old_data: oldBowl && toBowlSnapshot(oldBowl),
    new_data: newBowl && toBowlSnapshot(newBowl),
  };

  if (validateAuditLog(entry) !== ErrorCode.NONE) {
    throw new Error("invalid audit log data");
  }

  await tx.auditLog.create({
    data: {
      ...entry,
      // undefined leaves the column NULL
      old_data: entry.old_data ?? undefined,
      new_data: entry.new_data ?? undefined,
    },
  });
};
