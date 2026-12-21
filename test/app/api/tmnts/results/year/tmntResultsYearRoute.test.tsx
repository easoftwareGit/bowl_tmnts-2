/**
 * @jest-environment node
 */
// test/app/api/tmnts/results/year/tmntResultsYearRoute.test.tsx
// Tests for src/app/api/tmnts/results/[year]/route.ts using mocked prisma.
// No database or server needed.
import { NextRequest } from "next/server";
import { GET } from "@/app/api/tmnts/results/[year]/route";
import { prismaMock } from "../../../../../prismaMock";
import {
  APP_TIME_ZONE,
  dateInTimeZone_yyyyMMdd,
  endOfDayFromString,
  startOfDayFromString,
  todayStr,
} from "@/lib/dateTools";
import { maxYear, minYear } from "@/lib/validation/constants";

// The URL only needs to be valid; the route reads the year from params, not the URL
const url = "http://localhost:3000/api/tmnts/results";

// Next.js passes route params as a Promise; this builds the 2nd argument
const ctx = (year: string) => ({ params: Promise.resolve({ year }) });

// builds the GET request for a year, with optional skip and take query params
const getRequest = (year: string, query = "") =>
  new NextRequest(`${url}/${year}${query}`);

// NextResponse.json() converts Date objects to ISO strings, so compare the
// response body to a JSON round-tripped copy of the mock data
const toJson = <T,>(data: T) => JSON.parse(JSON.stringify(data));

// rows shaped like the route's select: tmnt fields plus the bowl's fields,
// newest first like the route's orderBy
const mockResults = [
  {
    id: "tmt_fd99387c33d9c78aba290286576ddce5",
    tmnt_name: "Gold Pin",
    start_date: new Date("2022-10-23T07:00:00.000Z"),
    bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
    bowl: {
      bowl_name: "Earl Anthony's Dublin Bowl",
      city: "Dublin",
      state: "CA",
      url: "https://www.earlanthonysdublinbowl.com",
    },
  },
  {
    id: "tmt_56d916ece6b50e6293300248c6792316",
    tmnt_name: "Yosemite Open",
    start_date: new Date("2022-01-02T08:00:00.000Z"),
    bowl_id: "bwl_8b4a5c35ad1247049532ff53a12def0a",
    bowl: {
      bowl_name: "Yosemite Lanes",
      city: "Modesto",
      state: "CA",
      url: "http://yosemitelanesbowling.com",
    },
  },
];

// the select the route sends to prisma (no user_id: the route is public)
const expectedSelect = {
  id: true,
  tmnt_name: true,
  start_date: true,
  bowl_id: true,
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

describe("Tmnts - API: /api/tmnts/results/:year", () => {
  describe("GET", () => {
    it("should get the tmnt results for the year", async () => {
      // what prisma.tmnt.findMany() returns for this test
      prismaMock.tmnt.findMany.mockResolvedValue(mockResults as never);

      const response = await GET(getRequest("2022"), ctx("2022"));
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.tmnts).toHaveLength(2);
      expect(body.tmnts).toEqual(toJson(mockResults));
      // the bowl info is under "bowl" (singular)
      expect(body.tmnts[0].bowl.bowl_name).toBe("Earl Anthony's Dublin Bowl");
    });

    it("should not ask the database for user_id", async () => {
      prismaMock.tmnt.findMany.mockResolvedValue(mockResults as never);

      await GET(getRequest("2022"), ctx("2022"));

      const args = findManyArgs();
      expect(args?.select).not.toHaveProperty("user_id");
      // the bowl select has no user fields either
      expect(Object.keys(args?.select?.bowl as object)).toEqual(["select"]);
      expect(
        Object.keys((args?.select?.bowl as { select: object }).select).sort()
      ).toEqual(["bowl_name", "city", "state", "url"]);
    });

    it("should ask the database for Jan 1st to Dec 31st of a past year, newest first", async () => {
      prismaMock.tmnt.findMany.mockResolvedValue(mockResults as never);

      await GET(getRequest("2022"), ctx("2022"));

      // no skip or take in the URL, so both are undefined
      expect(prismaMock.tmnt.findMany).toHaveBeenCalledWith({
        where: {
          start_date: {
            lte: endOfDayFromString("2022-12-31"),
            gte: startOfDayFromString("2022-01-01"),
          },
        },
        orderBy: [{ start_date: "desc" }],
        select: expectedSelect,
        skip: undefined,
        take: undefined,
      });
    });

    it("should stop at the end of today when the year is the current year", async () => {
      prismaMock.tmnt.findMany.mockResolvedValue([]);
      const today = todayStr();
      const thisYear = today.substring(0, 4);

      await GET(getRequest(thisYear), ctx(thisYear));

      const args = findManyArgs();
      expect(args?.where?.start_date).toEqual({
        lte: endOfDayFromString(today),
        gte: startOfDayFromString(`${thisYear}-01-01`),
      });
    });

    describe("today in the app time zone", () => {
      // pins "now" to a fixed moment; todayStr() reads the clock with Date.now()
      let nowSpy: jest.SpyInstance;
      const setNow = (iso: string) =>
        nowSpy.mockReturnValue(new Date(iso).getTime());

      beforeEach(() => {
        nowSpy = jest.spyOn(Date, "now");
      });
      afterEach(() => {
        nowSpy.mockRestore();
      });

      it("should use today's date at request time", async () => {
        prismaMock.tmnt.findMany.mockResolvedValue([]);
        setNow("2035-06-15T20:00:00.000Z");
        const first = todayStr();
        await GET(getRequest("2035"), ctx("2035"));
        setNow("2035-06-20T20:00:00.000Z");
        const later = todayStr();
        await GET(getRequest("2035"), ctx("2035"));

        const calls = prismaMock.tmnt.findMany.mock.calls;
        expect(calls[0][0]?.where?.start_date).toEqual({
          lte: endOfDayFromString(first),
          gte: startOfDayFromString("2035-01-01"),
        });
        expect(calls[1][0]?.where?.start_date).toEqual({
          lte: endOfDayFromString(later),
          gte: startOfDayFromString("2035-01-01"),
        });        
        expect(later).not.toBe(first);
      });

      it("should end at the end of today in the app time zone, not the server's", async () => {
        // 01:00 UTC on Jun 16 is still Jun 15 in the US. On a server running
        // in UTC, the old endOfToday() gave Jun 16 here.
        prismaMock.tmnt.findMany.mockResolvedValue([]);
        setNow("2035-06-16T01:00:00.000Z");
        const today = todayStr();

        await GET(getRequest("2035"), ctx("2035"));

        expect(today).toBe(
          dateInTimeZone_yyyyMMdd(new Date("2035-06-16T01:00:00.000Z"), APP_TIME_ZONE)
        );
        expect(findManyArgs()?.where?.start_date).toEqual({
          lte: endOfDayFromString(today),
          gte: startOfDayFromString("2035-01-01"),
        });
      });
    });
  });
});
