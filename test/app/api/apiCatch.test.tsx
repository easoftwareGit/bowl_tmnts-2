// test/app/api/apiCatch.test.tsx
// tests for src/app/api/apiCatch.ts
import { NextResponse } from "next/server";
import {
  getErrorStatus,
  additionalErrorMsg,
  standardCatchReturn,
} from "@/app/api/apiCatch";

jest.mock("next/server", () => ({
  NextResponse: {
    json: jest.fn(),
  },
}));

describe("apiCatch", () => {
  const jsonMock = NextResponse.json as unknown as jest.Mock;

  beforeEach(() => {
    jsonMock.mockReset();
    jsonMock.mockReturnValue({ mocked: true });
  });

  describe("getErrorStatus", () => {
    it("returns 409 for P2002", () => {
      expect(getErrorStatus("P2002")).toBe(409);
    });

    it("returns 409 for P2003", () => {
      expect(getErrorStatus("P2003")).toBe(409);
    });

    it("returns 404 for P2025", () => {
      expect(getErrorStatus("P2025")).toBe(404);
    });

    it("returns 500 for unknown code", () => {
      expect(getErrorStatus("XYZ")).toBe(500);
    });

    it("returns 500 for an empty string", () => {
      expect(getErrorStatus("")).toBe(500);
    });

    it("returns 500 when code is undefined", () => {
      expect(getErrorStatus(undefined)).toBe(500);
    });

    it("returns 500 when called with no argument", () => {
      expect(getErrorStatus()).toBe(500);
    });

    it("is case sensitive (lowercase code is unknown)", () => {
      expect(getErrorStatus("p2002")).toBe(500);
    });
  });

  describe("additionalErrorMsg", () => {
    it("returns 'Unique constraint violation' for P2002", () => {
      expect(additionalErrorMsg("P2002")).toBe("Unique constraint violation");
    });

    it("returns 'Foreign key constraint violation' for P2003", () => {
      expect(additionalErrorMsg("P2003")).toBe(
        "Foreign key constraint violation"
      );
    });

    it("returns 'Record not found' for P2025", () => {
      expect(additionalErrorMsg("P2025")).toBe("Record not found");
    });

    it("returns 'Unknown error' for an unknown code", () => {
      expect(additionalErrorMsg("XYZ")).toBe("Unknown error");
    });

    it("returns 'Unknown error' for an empty string", () => {
      expect(additionalErrorMsg("")).toBe("Unknown error");
    });

    it("returns 'Unknown error' when code is undefined", () => {
      expect(additionalErrorMsg(undefined)).toBe("Unknown error");
    });

    it("returns 'Unknown error' when called with no argument", () => {
      expect(additionalErrorMsg()).toBe("Unknown error");
    });

    it("is case sensitive (lowercase code is unknown)", () => {
      expect(additionalErrorMsg("p2002")).toBe("Unknown error");
    });
  });

  describe("standardCatchReturn", () => {
    // status comes from err.code; message is errMsg, plus " - err.message"
    // when err has a string message

    it("returns 409 when error code is P2002", () => {
      const err = { code: "P2002" };

      const result = standardCatchReturn(err, "route error");

      expect(jsonMock).toHaveBeenCalledWith(
        { message: "route error" },
        { status: 409 }
      );
      expect(result).toEqual({ mocked: true });
    });

    it("returns 409 when error code is P2003", () => {
      const err = { code: "P2003" };

      standardCatchReturn(err, "route error");

      expect(jsonMock).toHaveBeenCalledWith(
        { message: "route error" },
        { status: 409 }
      );
    });

    it("returns 404 when error code is P2025", () => {
      const err = { code: "P2025" };

      standardCatchReturn(err, "not found");

      expect(jsonMock).toHaveBeenCalledWith(
        { message: "not found" },
        { status: 404 }
      );
    });

    it("returns 500 when error code is unknown", () => {
      const err = { code: "XYZ" };

      standardCatchReturn(err, "route error");

      expect(jsonMock).toHaveBeenCalledWith(
        { message: "route error" },
        { status: 500 }
      );
    });

    it("appends err.message and uses the code status when err has both", () => {
      const err = { code: "P2002", message: "duplicate key" };

      standardCatchReturn(err, "route error");

      expect(jsonMock).toHaveBeenCalledWith(
        { message: "route error - duplicate key" },
        { status: 409 }
      );
    });

    it("returns 500 and appends err.message when err has no code", () => {
      const err = { message: "boom" };

      standardCatchReturn(err, "route error");

      expect(jsonMock).toHaveBeenCalledWith(
        { message: "route error - boom" },
        { status: 500 }
      );
    });

    it("handles a real Error instance", () => {
      standardCatchReturn(new Error("boom"), "route error");

      expect(jsonMock).toHaveBeenCalledWith(
        { message: "route error - boom" },
        { status: 500 }
      );
    });

    it("handles an Error instance with a prisma code", () => {
      // same shape as PrismaClientKnownRequestError: an Error with a code
      const err = Object.assign(new Error("Record to update not found."), {
        code: "P2025",
      });

      standardCatchReturn(err, "route error");

      expect(jsonMock).toHaveBeenCalledWith(
        { message: "route error - Record to update not found." },
        { status: 404 }
      );
    });

    it("does not append an empty message", () => {
      const err = { code: "P2002", message: "" };

      standardCatchReturn(err, "route error");

      expect(jsonMock).toHaveBeenCalledWith(
        { message: "route error" },
        { status: 409 }
      );
    });

    it("ignores err.message when it is not a string", () => {
      const err = { code: "P2002", message: 123 };

      standardCatchReturn(err, "route error");

      expect(jsonMock).toHaveBeenCalledWith(
        { message: "route error" },
        { status: 409 }
      );
    });

    it("returns 500 when err.code exists but is not a string", () => {
      const err = { code: 123 };

      standardCatchReturn(err, "route error");

      expect(jsonMock).toHaveBeenCalledWith(
        { message: "route error" },
        { status: 500 }
      );
    });

    it("returns 500 when err is null", () => {
      standardCatchReturn(null, "route error");

      expect(jsonMock).toHaveBeenCalledWith(
        { message: "route error" },
        { status: 500 }
      );
    });

    it("returns 500 when err is undefined", () => {
      standardCatchReturn(undefined, "route error");

      expect(jsonMock).toHaveBeenCalledWith(
        { message: "route error" },
        { status: 500 }
      );
    });

    it("returns 500 and ignores the value when err is a primitive", () => {
      standardCatchReturn("boom", "route error");

      expect(jsonMock).toHaveBeenCalledWith(
        { message: "route error" },
        { status: 500 }
      );
    });

    it("calls NextResponse.json exactly once", () => {
      standardCatchReturn({ code: "P2002" }, "route error");

      expect(jsonMock).toHaveBeenCalledTimes(1);
    });
  });
});
