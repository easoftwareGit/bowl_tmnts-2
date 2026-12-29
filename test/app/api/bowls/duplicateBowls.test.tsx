/**
 * @jest-environment node
 */
// test/app/api/bowls/duplicateBowls.test.tsx
// Tests for src/app/api/bowls/duplicateBowl.ts.
// No mocks, database or server needed.
import {
  duplicateBowlReturn,
  isDuplicateBowlError,
} from "@/app/api/bowls/duplicateBowl";

// builds the message prisma uses when a unique index or primary key is violated
const uniqueMessage = (indexName: string) =>
  "Invalid `tx.bowl.create()` invocation\n" +
  `Unique constraint failed on the constraint: \`${indexName}\``;

// what prisma throws for a bowl with the same name, city and state
const duplicateError = {
  code: "P2002",
  message: uniqueMessage("Bowl_name_city_state_key"),
};

// Older prisma versions have the column names in message. The index name is
// only in PostgreSQL's original message.
const olderPrismaError = (columns: string, indexName: string) => ({
  code: "P2002",
  message: `Unique constraint failed on the fields: (\`${columns}\`)`,
  meta: {
    driverAdapterError: {
      cause: {
        originalMessage: `duplicate key value violates unique constraint "${indexName}"`,
      },
    },
  },
});

describe("duplicateBowl", () => {
  describe("isDuplicateBowlError()", () => {
    it("should return true for a duplicate name, city and state", () => {
      expect(isDuplicateBowlError(duplicateError)).toBe(true);
    });

    it("should return true when the error is an Error object, like prisma throws", () => {
      const err = Object.assign(new Error(duplicateError.message), {
        name: "PrismaClientKnownRequestError",
        code: "P2002",
      });

      expect(isDuplicateBowlError(err)).toBe(true);
    });

    it("should return true for a duplicate from an older prisma version", () => {
      const err = olderPrismaError("lower(bowl_name", "Bowl_name_city_state_key");

      expect(isDuplicateBowlError(err)).toBe(true);
    });

    it("should return false for a duplicate bowl id from an older prisma version", () => {
      const err = olderPrismaError("id", "Bowl_pkey");

      expect(isDuplicateBowlError(err)).toBe(false);
    });

    it.each([
      { desc: "no meta", meta: undefined },
      { desc: "an empty meta", meta: {} },
      { desc: "no cause", meta: { driverAdapterError: {} } },
    ])("should return false for an older error with $desc", ({ meta }) => {
      const err = { ...olderPrismaError("id", "Bowl_pkey"), meta };

      expect(isDuplicateBowlError(err)).toBe(false);
    });

    it("should return false for a duplicate bowl id", () => {
      // also P2002, but from the primary key
      const err = { code: "P2002", message: uniqueMessage("Bowl_pkey") };

      expect(isDuplicateBowlError(err)).toBe(false);
    });

    it.each(["P2003", "P2025", undefined])(
      "should return false when the code is %s",
      (code) => {
        expect(isDuplicateBowlError({ ...duplicateError, code })).toBe(false);
      }
    );

    it.each([
      { desc: "missing", message: undefined },
      { desc: "blank", message: "" },
      { desc: "not a string", message: 123 },
    ])("should return false when the message is $desc", ({ message }) => {
      expect(isDuplicateBowlError({ code: "P2002", message })).toBe(false);
    });

    it("should return false for an ordinary error", () => {
      expect(isDuplicateBowlError(new Error("connection failed"))).toBe(false);
    });

    it.each([
      { desc: "null", err: null },
      { desc: "undefined", err: undefined },
      { desc: "a string", err: duplicateError.message },
      { desc: "a number", err: 2002 },
      { desc: "an empty object", err: {} },
    ])("should return false when the error is $desc", ({ err }) => {
      expect(isDuplicateBowlError(err)).toBe(false);
    });
  });

  describe("duplicateBowlReturn()", () => {
    it("should return status 409 and the message shown to the user", async () => {
      const response = duplicateBowlReturn();

      expect(response.status).toBe(409);
      expect(await response.json()).toEqual({
        message: "Bowl not saved. A bowl with this name, city and state already exists.",
      });
    });

    it("should return a new response each time", () => {
      // a response body can only be read once, so it can't be shared
      expect(duplicateBowlReturn()).not.toBe(duplicateBowlReturn());
    });
  });
});
