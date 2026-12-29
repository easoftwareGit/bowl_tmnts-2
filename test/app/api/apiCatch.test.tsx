/**
 * @jest-environment node
 */
// test/app/api/apiCatch.test.tsx
// tests for src/app/api/apiCatch.ts
import { standardCatchReturn } from "@/app/api/apiCatch";

describe("standardCatchReturn with prisma errors", () => {
  // looks like a real prisma error, with a server path in the message
  const prismaError = (code?: string) =>
    Object.assign(new Error("Invalid invocation in C:\\secret\\route.ts:228"), {
      name: "PrismaClientKnownRequestError",
      code,
    });

  let logSpy: jest.SpyInstance;
  beforeEach(() => {
    logSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    logSpy.mockRestore();
  });

  it.each([
    { code: "P2002", status: 409, text: "Unique constraint violation" },
    { code: "P2003", status: 409, text: "Foreign key constraint violation" },
    { code: "P2025", status: 404, text: "Record not found" },
    { code: undefined, status: 500, text: "Unknown error" },
  ])("returns $status and a safe message for $code", async ({ code, status, text }) => {
    const err = prismaError(code);
    const response = standardCatchReturn(err, "error deleting bowl");

    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({
      message: `error deleting bowl - ${text}`,
    });
    // the full error is still in the server log
    expect(logSpy).toHaveBeenCalledWith("error deleting bowl", err);
  });

  it("still returns the message of other errors", async () => {
    const response = standardCatchReturn(new Error("connection failed"), "error");
    expect(await response.json()).toEqual({ message: "error - connection failed" });
  });
});
