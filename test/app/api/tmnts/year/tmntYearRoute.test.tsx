/**
 * @jest-environment node
 */
// test/app/api/tmnts/year/tmntYearRoute.test.tsx
// Tests for src/app/api/tmnts/years/[year]/route.ts using mocked prisma.
// No database or server needed.
//
// The route uses prisma.$queryRaw as a tagged template:
//   prisma.$queryRaw`SELECT ... WHERE start_date <= ${lastDOY} ...`
// so the mock is called with (sqlParts, lastDOY): sqlParts is the SQL text
// split where each ${} value goes, and the values come after it.
import { NextRequest } from "next/server";
import { GET } from "@/app/api/tmnts/years/[year]/route";
import { prismaMock } from "../../../../prismaMock";
import { endOfDayFromString } from "@/lib/dateTools";

// The URL only needs to be valid; the route reads the year from params, not the URL
const url = "http://localhost:3000/api/tmnts/years";

// Next.js passes route params as a Promise; this builds the 2nd argument
const ctx = (year: string) => ({ params: Promise.resolve({ year }) });

// builds the GET request for a year
const getRequest = (year: string) => new NextRequest(`${url}/${year}`);

// rows shaped like the raw SQL result: SELECT DISTINCT ... AS "year".
// extract() returns a numeric in PostgreSQL 14+, which Prisma returns as a
// Decimal, and a Decimal becomes a string in JSON. So the years are strings.
// (If the SQL is changed to extract(...)::int, they become numbers.)
const mockYears = [{ year: "2024" }, { year: "2023" }, { year: "2022" }];

// the SQL text and values the route sent to $queryRaw; each ${} value is
// shown as $1, $2... the way Prisma sends it to the database
const rawQuery = () => {
  expect(prismaMock.$queryRaw).toHaveBeenCalledTimes(1);
  const [parts, ...values] = (prismaMock.$queryRaw as unknown as jest.Mock).mock.calls[0];
  const sql = (parts as readonly string[]).reduce(
    (text, part, i) => (i === 0 ? part : `${text}$${i}${part}`),
    ""
  );
  return { sql, values };
};

describe("Tmnts - API: /api/tmnts/years/:year", () => {
  describe("GET", () => {
    it("should get the tmnt years up to and including the year", async () => {
      // what prisma.$queryRaw returns for this test
      prismaMock.$queryRaw.mockResolvedValue(mockYears);

      const response = await GET(getRequest("2024"), ctx("2024"));
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.years).toHaveLength(3);
      expect(body.years).toEqual(mockYears);
      // passed through unchanged: the route does not convert the years
      expect(typeof body.years[0].year).toBe("string");
    });

    it("should pass the end of the last day of the year as a query parameter", async () => {
      prismaMock.$queryRaw.mockResolvedValue(mockYears);

      await GET(getRequest("2024"), ctx("2024"));

      const { sql, values } = rawQuery();
      expect(values).toEqual([endOfDayFromString("2024-12-31")]);
      // the year is a parameter, never part of the SQL text
      expect(sql).toMatch(/start_date\s*<=\s*\$1/);
      expect(sql).not.toContain("2024");
    });

    it("should query distinct years from Tmnt, newest first", async () => {
      prismaMock.$queryRaw.mockResolvedValue(mockYears);

      await GET(getRequest("2024"), ctx("2024"));

      const { sql } = rawQuery();
      expect(sql).toMatch(/SELECT DISTINCT extract\(year from start_date\) AS "year"/i);
      expect(sql).toContain('FROM "Tmnt"');
      expect(sql).toMatch(/ORDER BY "year" DESC/i);
    });

    it("should not use $queryRawUnsafe", async () => {
      prismaMock.$queryRaw.mockResolvedValue(mockYears);

      await GET(getRequest("2024"), ctx("2024"));

      expect(prismaMock.$queryRawUnsafe).not.toHaveBeenCalled();
    });

    it("should return an empty array when there are no tmnts", async () => {
      prismaMock.$queryRaw.mockResolvedValue([]);

      const response = await GET(getRequest("2024"), ctx("2024"));
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.years).toEqual([]);
    });

    // runs the same test once for each invalid year
    it.each(["", "abcd", "20a4", "24", "20244", "2024; DROP TABLE"])(
      "should return 400 and not query the database for invalid year '%s'",
      async (year) => {
        const response = await GET(getRequest(year), ctx(year));
        const body = await response.json();

        expect(response.status).toBe(400);
        expect(body).toEqual({ error: "Invalid parameter" });
        expect(prismaMock.$queryRaw).not.toHaveBeenCalled();
      }
    );

    describe("database errors", () => {
      let consoleErrorSpy: jest.SpyInstance;

      beforeEach(() => {
        // the route logs errors; keep the test output clean
        consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => undefined);
      });

      afterEach(() => {
        consoleErrorSpy.mockRestore();
      });

      it("should return 500 with a generic message when the database throws", async () => {
        prismaMock.$queryRaw.mockRejectedValue(new Error("connection failed"));

        const response = await GET(getRequest("2024"), ctx("2024"));
        const body = await response.json();

        expect(response.status).toBe(500);
        expect(body).toEqual({ error: "server error" });
      });

      it("should not send database error details to the caller", async () => {
        prismaMock.$queryRaw.mockRejectedValue(
          new Error(
            'Raw query failed. Code: `42P01`. Message: `relation "Tmnt" does not exist` at `db.internal:5432`'
          )
        );

        const response = await GET(getRequest("2024"), ctx("2024"));
        const text = await response.text();

        expect(text).not.toContain("Tmnt");
        expect(text).not.toContain("db.internal");
        expect(text).not.toContain("5432");
      });

      it("should log the database error on the server", async () => {
        const dbError = new Error("connection failed");
        prismaMock.$queryRaw.mockRejectedValue(dbError);

        await GET(getRequest("2024"), ctx("2024"));

        expect(consoleErrorSpy).toHaveBeenCalledWith("Error getting tmnt years", dbError);
      });

      it("should return 500 for a Prisma error with a code", async () => {
        prismaMock.$queryRaw.mockRejectedValue({ code: "P2010" });

        const response = await GET(getRequest("2024"), ctx("2024"));
        const body = await response.json();

        expect(response.status).toBe(500);
        expect(body).toEqual({ error: "server error" });
      });
    });
  });
});