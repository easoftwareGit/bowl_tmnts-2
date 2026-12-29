import { ErrorCode } from "@/lib/enums/enums";
import {
  isSameBowl,
  maxAuditUserNameLength,
  validateAuditLog,
  type auditLogEntryType,
} from "@/lib/validation/auditLog/validate";

const bowlId = "bwl_" + "a".repeat(32);
const oldBowl = {
  id: bowlId,
  bowl_name: "Old Lanes",
  city: "Reno",
  state: "NV",
  url: "https://old.com",
};
const newBowl = { ...oldBowl, bowl_name: "New Lanes" };

const updateEntry: auditLogEntryType = {
  id: "aud_" + "b".repeat(32),
  table_name: "Bowl",
  row_id: bowlId,
  action: "UPDATE",
  user_id: "usr_" + "c".repeat(32),
  user_name: "Jane Doe",
  old_data: oldBowl,
  new_data: newBowl,
};

describe("validateAuditLog", () => {
  it("accepts valid CREATE, UPDATE and DELETE entries", () => {
    expect(validateAuditLog(updateEntry)).toBe(ErrorCode.NONE);
    expect(
      validateAuditLog({ ...updateEntry, action: "CREATE", old_data: null })
    ).toBe(ErrorCode.NONE);
    expect(
      validateAuditLog({ ...updateEntry, action: "DELETE", new_data: null })
    ).toBe(ErrorCode.NONE);
  });

  it.each(["id", "table_name", "row_id", "action", "user_id", "user_name"])(
    "returns MISSING_DATA when %s is blank",
    (field) => {
      expect(validateAuditLog({ ...updateEntry, [field]: "" })).toBe(
        ErrorCode.MISSING_DATA
      );
    }
  );

  it("returns MISSING_DATA when there is no entry", () => {
    expect(validateAuditLog(null as any)).toBe(ErrorCode.MISSING_DATA);
  });

  it.each([
    ["wrong id type", { id: updateEntry.user_id }],
    ["unknown table", { table_name: "User" }],
    ["row_id that is not a bowl", { row_id: updateEntry.user_id }],
    ["user_id that is not a user", { user_id: bowlId }],
    ["unknown action", { action: "HACK" }],
    ["user_name of only spaces", { user_name: "   " }],
    ["user_name too long", { user_name: "x".repeat(maxAuditUserNameLength + 1) }],
    ["CREATE with old data", { action: "CREATE" }],
    ["DELETE with new data", { action: "DELETE" }],
    ["UPDATE without old data", { old_data: null }],
    ["UPDATE without new data", { new_data: null }],
    ["UPDATE with no changes", { new_data: oldBowl }],
    ["snapshot of another bowl", { new_data: { ...newBowl, id: "bwl_" + "d".repeat(32) } }],
    ["snapshot with an extra field", { new_data: { ...newBowl, hack: "x" } }],
    ["snapshot with a non string value", { new_data: { ...newBowl, city: 5 } }],
    ["snapshot that is an array", { new_data: [newBowl] }],
  ])("returns INVALID_DATA for %s", (_name, changes) => {
    const entry = { ...updateEntry, ...changes } as auditLogEntryType;
    expect(validateAuditLog(entry)).toBe(ErrorCode.INVALID_DATA);
  });
});

describe("isSameBowl", () => {
  it("compares all fields", () => {
    expect(isSameBowl(oldBowl, { ...oldBowl })).toBe(true);
    expect(isSameBowl(oldBowl, newBowl)).toBe(false);
  });
});
