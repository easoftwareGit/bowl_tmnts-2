/**
 * @jest-environment node
 */
// test/app/api/tmnts/results/tmntResultsRoute.test.tsx
// Tests for src/app/api/tmnts/results/route.ts using mocked prisma.
// No database or server needed.
import { NextRequest } from "next/server";
import { GET } from "@/app/api/tmnts/results/route";
import { prismaMock } from "../../../../prismaMock";
import {
  APP_TIME_ZONE,
  dateInTimeZone_yyyyMMdd,
  endOfDayFromString,
  todayStr,
} from "@/lib/dateTools";

// The URL only needs to be valid; no server is running
const url = "http://localhost:3000/api/tmnts/results";

// builds the GET request, with optional skip and take query params
const getRequest = (query = "") => new NextRequest(url + query);

// NextResponse.json() converts Date objects to ISO strings, so compare the
// response body to a JSON round-tripped copy of the mock data
const toJson = <T,>(data: T) => JSON.parse(JSON.stringify(data));

// rows shaped like the route's select: tmnt fields plus the bowl's fields,
// newest first like the route's orderBy
const mockResults = [
  {
    id: "tmt_0123388a8fc4641a2e37233f1d6bebd1",
    tmnt_name: "Christmas Classic",
    start_date: new Date("2024-12-20T08:00:00.000Z"),
    bowl: {
      bowl_name: "Yosemite Lanes",
      city: "Modesto",
      state: "CA",
      url: "http://yosemitelanesbowling.com",
    },
  },
  {
    id: "tmt_fd99387c33d9c78aba290286576ddce5",
    tmnt_name: "Gold Pin",
    start_date: new Date("2022-10-23T07:00:00.000Z"),
    bowl: {
      bowl_name: "Earl Anthony's Dublin Bowl",
      city: "Dublin",
      state: "CA",
      url: "https://www.earlanthonysdublinbowl.com",
    },
  },
];

// the select the route sends to prisma (no user_id: the route is public)
const expectedSelect = {
  id: true,
  tmnt_name: true,
  start_date: true,
  bowl: {
    select: {
      bowl_name: true,
      city: true,
      state: true,
      url: true,
    },
  },
};

// returns the one argument object passed to prisma.tmnt.findMany()
const findManyArgs = () => {
  expect(prismaMock.tmnt.findMany).toHaveBeenCalledTimes(1);
  return prismaMock.tmnt.findMany.mock.calls[0][0];
};

describe("Tmnts - API: /api/tmnts/results", () => {
  describe("GET", () => {
    it("should get the tmnt results", async () => {
      // what prisma.tmnt.findMany() returns for this test
      prismaMock.tmnt.findMany.mockResolvedValue(mockResults as never);

      const response = await GET(getRequest());
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.tmnts).toHaveLength(2);
      expect(body.tmnts).toEqual(toJson(mockResults));
      // the bowl info is under "bowl" (singular)
      expect(body.tmnts[0].bowl.bowl_name).toBe("Yosemite Lanes");
    });

    it("should not ask the database for user_id", async () => {
      prismaMock.tmnt.findMany.mockResolvedValue(mockResults as never);

      await GET(getRequest());

      const args = findManyArgs();
      expect(args?.select).not.toHaveProperty("user_id");
      // the bowl select has no user fields either
      expect(Object.keys(args?.select?.bowl as object)).toEqual(["select"]);
      expect(
        Object.keys((args?.select?.bowl as { select: object }).select).sort()
      ).toEqual(["bowl_name", "city", "state", "url"]);
    });

    it("should ask the database for tmnts up to the end of today, newest first", async () => {
      prismaMock.tmnt.findMany.mockResolvedValue(mockResults as never);

      await GET(getRequest());

      // no skip or take in the URL, so both are undefined
      expect(prismaMock.tmnt.findMany).toHaveBeenCalledWith({
        where: {
          start_date: {
            lte: endOfDayFromString(todayStr()),
          },
        },
        orderBy: [{ start_date: "desc" }],
        select: expectedSelect,
        skip: undefined,
        take: undefined,
      });
    });

    it("should use today's date at request time, not when the server started", async () => {
      prismaMock.tmnt.findMany.mockResolvedValue([]);
      // two requests on different days, with the same running server
      const nowSpy = jest.spyOn(Date, "now");
      try {
        nowSpy.mockReturnValue(new Date("2035-06-15T12:00:00.000Z").getTime());
        await GET(getRequest());
        const firstDay = endOfDayFromString(todayStr());

        nowSpy.mockReturnValue(new Date("2035-06-20T12:00:00.000Z").getTime());
        await GET(getRequest());
        const laterDay = endOfDayFromString(todayStr());

        const calls = prismaMock.tmnt.findMany.mock.calls;
        expect(calls).toHaveLength(2);
        expect(calls[0][0]?.where?.start_date).toEqual({ lte: firstDay });
        expect(calls[1][0]?.where?.start_date).toEqual({ lte: laterDay });
        // the second request moved forward with the clock
        expect(laterDay).not.toEqual(firstDay);
      } finally {
        nowSpy.mockRestore();
      }
    });

    it("should end at the end of today in the app time zone, not the server's", async () => {
      // 01:00 UTC on Jun 16 is still Jun 15 in the US. On a server running
      // in UTC, the old todayStr gave Jun 16 here.
      prismaMock.tmnt.findMany.mockResolvedValue([]);
      const now = "2035-06-16T01:00:00.000Z";
      const nowSpy = jest.spyOn(Date, "now").mockReturnValue(new Date(now).getTime());
      try {
        await GET(getRequest());

        const today = dateInTimeZone_yyyyMMdd(new Date(now), APP_TIME_ZONE);
        expect(findManyArgs()?.where?.start_date).toEqual({
          lte: endOfDayFromString(today),
        });
      } finally {
        nowSpy.mockRestore();
      }
    });

    it("should pass skip and take to the database as numbers", async () => {
      prismaMock.tmnt.findMany.mockResolvedValue(mockResults as never);

      await GET(getRequest("?skip=10&take=5"));

      const args = findManyArgs();
      expect(args?.skip).toBe(10);
      expect(args?.take).toBe(5);
    });

    it("should pass only skip when take is missing", async () => {
      prismaMock.tmnt.findMany.mockResolvedValue(mockResults as never);

      await GET(getRequest("?skip=3"));

      const args = findManyArgs();
      expect(args?.skip).toBe(3);
      expect(args?.take).toBeUndefined();
    });

    it("should pass only take when skip is missing", async () => {
      prismaMock.tmnt.findMany.mockResolvedValue(mockResults as never);

      await GET(getRequest("?take=20"));

      const args = findManyArgs();
      expect(args?.skip).toBeUndefined();
      expect(args?.take).toBe(20);
    });

    it("should treat empty skip and take as not set", async () => {
      prismaMock.tmnt.findMany.mockResolvedValue(mockResults as never);

      await GET(getRequest("?skip=&take="));

      const args = findManyArgs();
      expect(args?.skip).toBeUndefined();
      expect(args?.take).toBeUndefined();
    });

    it("should pass skip=0 and take=0 as numbers, not as unset", async () => {
      prismaMock.tmnt.findMany.mockResolvedValue([]);

      await GET(getRequest("?skip=0&take=0"));

      const args = findManyArgs();
      expect(args?.skip).toBe(0);
      expect(args?.take).toBe(0);
    });

    it.each([
      ["skip is not a number", "?skip=abc"],
      ["take is not a number", "?take=abc"],
      ["skip is negative", "?skip=-1"],
      ["take is negative", "?take=-1"],
      ["skip is a decimal", "?skip=1.5"],
      ["take has trailing text", "?take=10abc"],
      ["skip is too large", "?skip=99999999999999999999"],
      ["skip is valid but take is not", "?skip=1&take=abc"],
    ])("should return 400 and not query the database when %s", async (_label, query) => {
      const response = await GET(getRequest(query));
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body).toEqual({
        error: "skip and take must be whole numbers 0 or greater",
      });
      expect(prismaMock.tmnt.findMany).not.toHaveBeenCalled();
    });

    it("should return an empty array when there are no tmnt results", async () => {
      prismaMock.tmnt.findMany.mockResolvedValue([]);

      const response = await GET(getRequest());
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.tmnts).toEqual([]);
    });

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
        prismaMock.tmnt.findMany.mockRejectedValue(new Error("connection failed"));

        const response = await GET(getRequest());
        const body = await response.json();

        expect(response.status).toBe(500);
        expect(body).toEqual({ error: "server error" });
      });

      it("should not send database error details to the caller", async () => {
        prismaMock.tmnt.findMany.mockRejectedValue(
          new Error(
            "Invalid `prisma.tmnt.findMany()` invocation: Can't reach database server at `db.internal:5432`"
          )
        );

        const response = await GET(getRequest());
        const text = await response.text();

        expect(text).not.toContain("prisma");
        expect(text).not.toContain("db.internal");
        expect(text).not.toContain("5432");
      });

      it("should log the database error on the server", async () => {
        const dbError = new Error("connection failed");
        prismaMock.tmnt.findMany.mockRejectedValue(dbError);

        await GET(getRequest());

        expect(consoleErrorSpy).toHaveBeenCalledWith("Error getting tmnt results", dbError);
      });

      it("should return 500 for a Prisma error with a code", async () => {
        prismaMock.tmnt.findMany.mockRejectedValue({ code: "P2025" });

        const response = await GET(getRequest());
        const body = await response.json();

        expect(response.status).toBe(500);
        expect(body).toEqual({ error: "server error" });
      });
    });
  });
});
