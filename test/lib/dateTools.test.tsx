// test/lib/dateTools.test.tsx
// tests for src/lib/dateTools.ts
//
// Most date functions here depend on the time zone of the machine running
// Jest. Expected values are built from local date parts (new Date(y, m, d))
// or from UTC values (Date.UTC / "...Z" strings) so the tests pass in any
// time zone. The daylight-saving tests use a winter date and a summer date:
// in a time zone without DST they still pass, they just can't catch a DST bug.
//
// "today" (todayStr and friends) is the date in APP_TIME_ZONE, whatever time
// zone Jest runs in. Those tests set the clock to fixed UTC moments.
import {
  dateTo_UTC_yyyyMMdd,
  dateTo_UTC_MMddyyyy,
  todayStr,
  todayYearStr,
  todayStrMMddyyyy,
  twelveHourto24Hour,
  getHoursFromTime,
  getMinutesFromTime,
  dateTo_yyyyMMdd,
  dateTo_MMddyyyy,
  startOfDayFromString,
  endOfDayFromString,
  nowOnDayFromString,
  getYearMonthDays,
  getMonthDay,
  getTimeString,
  startOfTodayUTC,
  validDateString,
  removeTimeFromISODateStr,
  valid_yyyyMMdd,
  yyyyMMdd_To_MMddyyyy,
  ymdType,
  dateStringToTimeStamp,
  toIso,
  getMonthDayYear,
  toValidDateOrNull,
  dateInTimeZone_yyyyMMdd,
  APP_TIME_ZONE,
} from "@/lib/dateTools";
import type { DateInput } from "@/lib/types/types";
import { addDays } from "date-fns";

// local date parts of a Date, for comparing without time zone math
const localParts = (d: Date | null) =>
  d && {
    year: d.getFullYear(),
    month: d.getMonth(),
    day: d.getDate(),
    hours: d.getHours(),
    minutes: d.getMinutes(),
    seconds: d.getSeconds(),
    ms: d.getMilliseconds(),
  };

describe("tests for dateTools", () => {

  describe("dateTo_UTC_yyyyMMdd", () => {
    it("should format a date into a UTC string using yyyy-MM-dd", () => {
      expect(dateTo_UTC_yyyyMMdd(new Date("2022-01-01"))).toBe("2022-01-01");
    });
    it("should use the UTC date, not the local date", () => {
      // 23:30 UTC on Jan 1: the local date is Jan 2 east of UTC
      expect(dateTo_UTC_yyyyMMdd(new Date("2022-01-01T23:30:00Z"))).toBe("2022-01-01");
    });
    it("should pad single-digit months and days", () => {
      expect(dateTo_UTC_yyyyMMdd(new Date(Date.UTC(2024, 0, 5)))).toBe("2024-01-05");
    });
    it("should return empty string when given an invalid date object", () => {
      expect(dateTo_UTC_yyyyMMdd(new Date("invalid-date"))).toBe("");
    });
  });

  describe("dateTo_yyyyMMdd", () => {
    it.each([
      ["a typical date in the middle of the year", new Date(2024, 9, 26), "2024-10-26"],
      ["a single-digit month", new Date(2024, 0, 5), "2024-01-05"],
      ["the end of the year", new Date(2024, 11, 31), "2024-12-31"],
      ["the beginning of the year", new Date(2024, 0, 1), "2024-01-01"],
      ["a leap day", new Date(2020, 1, 29), "2020-02-29"],
      ["a single-digit day", new Date(2024, 9, 6), "2024-10-06"],
    ])("should format %s", (_label, date, expected) => {
      expect(dateTo_yyyyMMdd(date)).toBe(expected);
    });
    it("should return empty string when given an invalid date object", () => {
      expect(dateTo_yyyyMMdd(new Date("invalid-date"))).toBe("");
    });
    it("should return the next day when 1 day is added", () => {
      const date = new Date(2024, 11, 31);
      expect(dateTo_yyyyMMdd(addDays(date, 1))).toBe("2025-01-01");
    });
  });

  describe("dateTo_UTC_MMddyyyy", () => {
    it("should format a date into a UTC string using MM/dd/yyyy", () => {
      expect(dateTo_UTC_MMddyyyy(new Date("2022-01-01"))).toBe("01/01/2022");
    });
    it("should use the UTC date, not the local date", () => {
      expect(dateTo_UTC_MMddyyyy(new Date("2022-01-01T23:30:00Z"))).toBe("01/01/2022");
    });
    it("should return empty string when given an invalid date object", () => {
      expect(dateTo_UTC_MMddyyyy(new Date("invalid-date"))).toBe("");
    });
  });

  describe("dateTo_MMddyyyy", () => {
    const cases: [string, Date, string, string][] = [
      ["a typical date in the middle of the year", new Date(2024, 9, 26), "2024-10-26", "10/26/2024"],
      ["a single-digit month", new Date(2024, 0, 5), "2024-01-05", "01/05/2024"],
      ["the end of the year", new Date(2024, 11, 31), "2024-12-31", "12/31/2024"],
      ["the beginning of the year", new Date(2024, 0, 1), "2024-01-01", "01/01/2024"],
      ["a leap day", new Date(2020, 1, 29), "2020-02-29", "02/29/2020"],
      ["a single-digit day", new Date(2024, 9, 6), "2024-10-06", "10/06/2024"],
    ];

    describe("pass a date", () => {
      it.each(cases)("should format %s", (_label, date, _iso, expected) => {
        expect(dateTo_MMddyyyy(date)).toBe(expected);
      });
      it("should return empty string when given an invalid date object", () => {
        expect(dateTo_MMddyyyy(new Date("invalid-date"))).toBe("");
      });
    });

    describe("pass a string", () => {
      it.each(cases)("should format %s from an ISO string", (_label, date, _iso, expected) => {
        expect(dateTo_MMddyyyy(date.toISOString())).toBe(expected);
      });
      it.each(cases)("should format %s from a yyyy-MM-dd string", (_label, _date, iso, expected) => {
        expect(dateTo_MMddyyyy(iso)).toBe(expected);
      });
      it("should return empty string when given an invalid date string", () => {
        expect(dateTo_MMddyyyy("invalid-date")).toBe("");
        expect(dateTo_MMddyyyy("2024-13-01")).toBe("");
      });
    });
  });

  describe("startOfDayFromString", () => {
    it("should return null if the input date string is invalid", () => {
      expect(startOfDayFromString("invalid-date")).toBeNull();
      expect(startOfDayFromString("2024-13-01")).toBeNull();
      expect(startOfDayFromString("")).toBeNull();
      expect(startOfDayFromString(null as never)).toBeNull();
    });
    it.each([
      ["a valid date", "2024-10-26", [2024, 9, 26]],
      ["the first day of the year", "2020-01-01", [2020, 0, 1]],
      ["the last day of the year", "2020-12-31", [2020, 11, 31]],
      ["July 1st (summer time)", "2020-07-01", [2020, 6, 1]],
      ["Feb 29th of a leap year", "2020-02-29", [2020, 1, 29]],
    ])("should return local midnight for %s", (_label, dateStr, [year, month, day]) => {
      expect(localParts(startOfDayFromString(dateStr))).toEqual({
        year, month, day, hours: 0, minutes: 0, seconds: 0, ms: 0,
      });
    });
    it("should return local midnight for an MM/DD/YYYY string", () => {
      // was 07:00 or 08:00 in US time zones: MM/DD/YYYY strings already
      // parse as local time, and the time zone offset was added again
      expect(localParts(startOfDayFromString("10/26/2024"))).toEqual({
        year: 2024, month: 9, day: 26, hours: 0, minutes: 0, seconds: 0, ms: 0,
      });
    });
    it.each([
      ["Feb 29th of a non leap year", "2021-02-29"],
      ["Feb 30th", "2020-02-30"],
      ["Apr 31st", "2020-04-31"],
    ])("should return null for %s", (_label, dateStr) => {
      expect(startOfDayFromString(dateStr)).toBeNull();
    });
  });

  describe("endOfDayFromString", () => {
    it("should return null if the input date string is invalid", () => {
      expect(endOfDayFromString("invalid-date")).toBeNull();
      expect(endOfDayFromString("2024-13-01")).toBeNull();
      expect(endOfDayFromString("2024-02-30")).toBeNull();
      expect(endOfDayFromString("")).toBeNull();
      expect(endOfDayFromString(null as never)).toBeNull();
    });
    it("should return null for a string with a time", () => {
      // date-only strings only, like startOfDayFromString
      expect(endOfDayFromString("2024-10-26T10:00:00Z")).toBeNull();
    });
    it.each([
      ["a winter date", "2024-01-15", [2024, 0, 15]],
      // was 00:59:59.999 the NEXT day when run in US winter time: it used
      // today's time zone offset instead of the date's
      ["a summer date", "2024-07-04", [2024, 6, 4]],
      ["an MM/DD/YYYY date", "07/04/2024", [2024, 6, 4]],
    ])("should return 23:59:59.999 local time for %s", (_label, dateStr, [year, month, day]) => {
      expect(localParts(endOfDayFromString(dateStr))).toEqual({
        year, month, day, hours: 23, minutes: 59, seconds: 59, ms: 999,
      });
    });
    it("should be 1 ms before the start of the next day, even on a DST change day", () => {
      // US clocks change on 2024-03-10 and 2024-11-03 (those days are 23 and 25 hours)
      ["2024-03-10", "2024-11-03", "2024-06-15"].forEach((dateStr) => {
        const start = startOfDayFromString(dateStr) as Date;
        const end = endOfDayFromString(dateStr) as Date;
        expect(end.getTime()).toBe(addDays(start, 1).getTime() - 1);
      });
    });
    it("should return the end of today for todayStr()", () => {
      const today = todayStr();
      const ymd: ymdType = getYearMonthDays(today);
      expect(localParts(endOfDayFromString(today))).toEqual({
        year: ymd.year, month: ymd.month, day: ymd.days,
        hours: 23, minutes: 59, seconds: 59, ms: 999,
      });
    });
  });

  describe("nowOnDayFromString", () => {
    beforeEach(() => {
      jest.useFakeTimers();
      // "now" is 14:25:36.789 local time
      jest.setSystemTime(new Date(2026, 11, 6, 14, 25, 36, 789));
    });
    afterEach(() => {
      jest.useRealTimers();
    });

    it("should return null if the input date string is invalid", () => {
      expect(nowOnDayFromString("invalid-date")).toBeNull();
      expect(nowOnDayFromString("2024-13-01")).toBeNull();
      expect(nowOnDayFromString("2024-02-30")).toBeNull();
    });
    it.each([
      ["a winter date", "2024-01-15", [2024, 0, 15]],
      ["a summer date", "2024-07-04", [2024, 6, 4]],
      ["an MM/DD/YYYY date", "10/26/2024", [2024, 9, 26]],
    ])("should return the current time on %s, with 0 ms", (_label, dateStr, [year, month, day]) => {
      expect(localParts(nowOnDayFromString(dateStr))).toEqual({
        year, month, day, hours: 14, minutes: 25, seconds: 36, ms: 0,
      });
    });
  });

  describe("APP_TIME_ZONE", () => {
    it("should be a valid time zone name", () => {
      expect(() =>
        new Intl.DateTimeFormat("en-US", { timeZone: APP_TIME_ZONE })
      ).not.toThrow();
    });
  });

  describe("dateInTimeZone_yyyyMMdd", () => {
    // 01:00 UTC on Dec 7 is still Dec 6 in the US, already Dec 7 in Tokyo
    const lateDec6Pacific = new Date("2026-12-07T01:00:00.000Z");

    it.each([
      ["America/Los_Angeles", "2026-12-06"],
      ["America/New_York", "2026-12-06"],
      ["UTC", "2026-12-07"],
      ["Asia/Tokyo", "2026-12-07"],
    ])("should return the date in %s", (timeZone, expected) => {
      expect(dateInTimeZone_yyyyMMdd(lateDec6Pacific, timeZone)).toBe(expected);
    });
    it("should handle summer time", () => {
      // 23:30 PDT on Jul 4, then 00:30 PDT on Jul 5
      expect(dateInTimeZone_yyyyMMdd(new Date("2026-07-05T06:30:00Z"), "America/Los_Angeles")).toBe("2026-07-04");
      expect(dateInTimeZone_yyyyMMdd(new Date("2026-07-05T07:30:00Z"), "America/Los_Angeles")).toBe("2026-07-05");
    });
    it("should pad single-digit months and days", () => {
      expect(dateInTimeZone_yyyyMMdd(new Date("2026-01-05T20:00:00Z"), "America/Los_Angeles")).toBe("2026-01-05");
    });
    it("should return empty string for an invalid date", () => {
      expect(dateInTimeZone_yyyyMMdd(new Date("invalid-date"), "UTC")).toBe("");
    });
    it("should throw for an unknown time zone", () => {
      expect(() => dateInTimeZone_yyyyMMdd(new Date(), "Not/AZone")).toThrow();
    });
  });

  describe("todayStr", () => {
    let nowSpy: jest.SpyInstance;
    const setNow = (iso: string) => nowSpy.mockReturnValue(new Date(iso).getTime());

    beforeEach(() => {
      nowSpy = jest.spyOn(Date, "now");
    });
    afterEach(() => {
      nowSpy.mockRestore();
    });

    it("should return a valid yyyy-MM-dd date", () => {
      nowSpy.mockRestore(); // the real clock
      expect(valid_yyyyMMdd(todayStr())).toBe(true);
    });
    it("should return today's date in APP_TIME_ZONE by default", () => {
      setNow("2026-12-07T01:00:00.000Z");
      expect(todayStr()).toBe(dateInTimeZone_yyyyMMdd(new Date("2026-12-07T01:00:00.000Z"), APP_TIME_ZONE));
    });
    it("should not switch to tomorrow at 4 PM Pacific when the server runs in UTC", () => {
      // 5 PM PST on Dec 6 = 01:00 UTC on Dec 7. Whatever time zone Jest runs
      // in, the Pacific date is still Dec 6.
      setNow("2026-12-07T01:00:00.000Z");
      expect(todayStr("America/Los_Angeles")).toBe("2026-12-06");
      expect(todayStr("UTC")).toBe("2026-12-07");
    });
    it("should change at midnight in the time zone", () => {
      setNow("2026-12-07T07:59:59.999Z"); // 23:59:59.999 PST Dec 6
      expect(todayStr("America/Los_Angeles")).toBe("2026-12-06");
      setNow("2026-12-07T08:00:00.000Z"); // 00:00 PST Dec 7
      expect(todayStr("America/Los_Angeles")).toBe("2026-12-07");
    });
    it("should work out the date each time it is called", () => {
      // a long-running server: the clock moves 5 days between calls
      setNow("2035-06-15T20:00:00.000Z");
      const first = todayStr("America/Los_Angeles");
      setNow("2035-06-20T20:00:00.000Z");
      const later = todayStr("America/Los_Angeles");

      expect(first).toBe("2035-06-15");
      expect(later).toBe("2035-06-20");
    });
  });

  describe("todayYearStr", () => {
    let nowSpy: jest.SpyInstance;

    beforeEach(() => {
      nowSpy = jest.spyOn(Date, "now");
    });
    afterEach(() => {
      nowSpy.mockRestore();
    });

    it("should return the year of todayStr()", () => {
      nowSpy.mockRestore(); // the real clock
      expect(todayYearStr()).toBe(todayStr().substring(0, 4));
      expect(todayYearStr()).toMatch(/^\d{4}$/);
    });
    it("should work out the year each time it is called", () => {
      // mid-June: the same year in every time zone
      nowSpy.mockReturnValue(new Date("2035-06-15T12:00:00Z").getTime());
      expect(todayYearStr()).toBe("2035");
      nowSpy.mockReturnValue(new Date("2036-06-15T12:00:00Z").getTime());
      expect(todayYearStr()).toBe("2036");
    });
  });

  describe("todayStrMMddyyyy", () => {
    let nowSpy: jest.SpyInstance;

    beforeEach(() => {
      nowSpy = jest.spyOn(Date, "now");
    });
    afterEach(() => {
      nowSpy.mockRestore();
    });

    it("should return the same date as todayStr(), formatted as MM/dd/yyyy", () => {
      nowSpy.mockRestore(); // the real clock
      expect(todayStrMMddyyyy()).toBe(yyyyMMdd_To_MMddyyyy(todayStr()));
    });
    it("should work out the date each time it is called", () => {
      const inAppZone = (iso: string) =>
        yyyyMMdd_To_MMddyyyy(dateInTimeZone_yyyyMMdd(new Date(iso), APP_TIME_ZONE));
      nowSpy.mockReturnValue(new Date("2035-06-15T20:00:00Z").getTime());
      const first = todayStrMMddyyyy();
      nowSpy.mockReturnValue(new Date("2035-06-20T20:00:00Z").getTime());
      const later = todayStrMMddyyyy();

      expect(first).toBe(inAppZone("2035-06-15T20:00:00Z"));
      expect(later).toBe(inAppZone("2035-06-20T20:00:00Z"));
      expect(later).not.toBe(first);
    });
  });

  describe("startOfTodayUTC", () => {
    it("should return midnight UTC", () => {
      expect(startOfTodayUTC().toISOString()).toMatch(/T00:00:00\.000Z$/);
    });
    it("should be on the date todayStr() returns", () => {
      expect(dateTo_UTC_yyyyMMdd(startOfTodayUTC())).toBe(todayStr());
    });
  });

  describe("validDateString", () => {
    it.each([
      ["a valid date", "2023-10-15", "10/15/2023"],
      ["a leading 0 in the month", "2023-03-15", "03/15/2023"],
      ["a leading 0 in the day", "2023-10-05", "10/05/2023"],
      ["a leap day", "2024-02-29", "02/29/2024"],
    ])("should return true for %s", (_label, ymd, mdy) => {
      expect(validDateString(ymd)).toBe(true);
      expect(validDateString(mdy)).toBe(true);
    });
    it("should return false for an empty string, null, undefined or a non-string", () => {
      expect(validDateString("")).toBe(false);
      expect(validDateString(null as never)).toBe(false);
      expect(validDateString(undefined as never)).toBe(false);
      expect(validDateString(20231005 as never)).toBe(false);
    });
    it("should return false for a full date with time", () => {
      expect(validDateString("2023-10-05T14:30:00.000Z")).toBe(false);
    });
    it.each([
      ["an invalid month", "2023-13-05", "13/13/2023"],
      ["an invalid day", "2023-02-30", "02/30/2023"],
      ["Feb 29th of a non leap year", "2021-02-29", "02/29/2021"],
      ["extra characters", "2023-10-05extra", "10/05/2023extra"],
      ["missing characters", "2023-10", "10/2023"],
      ["non-numeric characters", "2023-10-0A", "10/0A/2023"],
      ["leading spaces", "   2023-10-05", "   10/05/2023"],
      ["swapped separators", "2023/10/05", "10-05-2023"],
    ])("should return false for %s", (_label, ymd, mdy) => {
      expect(validDateString(ymd)).toBe(false);
      expect(validDateString(mdy)).toBe(false);
    });
  });

  describe("removeTimeFromISODateStr", () => {
    it("should return the date without the time for an ISO date string with time", () => {
      expect(removeTimeFromISODateStr("2023-10-05T14:48:00.000Z")).toBe("2023-10-05");
    });
    it("should return the date unchanged when there is no time", () => {
      expect(removeTimeFromISODateStr("2023-10-05")).toBe("2023-10-05");
    });
    it.each([
      ["an invalid string", "invalid-date-string"],
      ["an invalid month", "2023-13-05T14:48:00.000Z"],
      ["an impossible day", "2023-02-30T14:48:00.000Z"],
      ["only a time", "14:48:00.000Z"],
      ["an empty string", ""],
      ["null", null],
      ["a number", 20231005],
    ])("should return empty string for %s", (_label, input) => {
      expect(removeTimeFromISODateStr(input as never)).toBe("");
    });
  });

  describe("valid_yyyyMMdd", () => {
    it("should return true for a valid YYYY-MM-DD date string", () => {
      expect(valid_yyyyMMdd("2023-10-05")).toBe(true);
    });
    it("should return true for Feb 29th of a leap year", () => {
      expect(valid_yyyyMMdd("2024-02-29")).toBe(true);
    });
    it.each([
      // the format is right, but the day does not exist
      ["Feb 30th", "2023-02-30"],
      ["Feb 29th of a non leap year", "2023-02-29"],
      ["Apr 31st", "2023-04-31"],
      ["Nov 31st", "2023-11-31"],
      // the format is wrong
      ["an invalid month", "2023-13-05"],
      ["a date with time", "2023-10-05T14:48:00.000Z"],
      ["just text", "invalid-date-string"],
      ["a single-digit day", "2024-10-5"],
      ["MM/DD/YYYY", "10/05/2023"],
      ["an empty string", ""],
      ["null", null],
      ["undefined", undefined],
      ["a number", 20231005],
    ])("should return false for %s", (_label, input) => {
      expect(valid_yyyyMMdd(input as never)).toBe(false);
    });
  });

  describe("yyyyMMdd_To_MMddyyyy", () => {
    it("should convert a valid YYYY-MM-DD date string", () => {
      expect(yyyyMMdd_To_MMddyyyy("2023-10-05")).toBe("10/05/2023");
    });
    it.each([
      ["an invalid month", "2023-13-05"],
      ["an impossible day", "2023-02-30"],
      ["a date with time", "2023-10-05T14:48:00.000Z"],
      ["just text", "invalid-date-string"],
      ["a single-digit day", "2024-10-5"],
      ["MM/DD/YYYY", "10/05/2023"],
      ["an empty string", ""],
      ["null", null],
      ["undefined", undefined],
    ])("should return empty string for %s", (_label, input) => {
      expect(yyyyMMdd_To_MMddyyyy(input as never)).toBe("");
    });
  });

  describe("getYearMonthDays", () => {
    it.each([
      ["a valid date", "2023-10-05", { year: 2023, month: 9, days: 5 }],
      ["single-digit months and days", "2023-03-07", { year: 2023, month: 2, days: 7 }],
      ["a leap day", "2020-02-29", { year: 2020, month: 1, days: 29 }],
      ["the end of a month", "2023-01-31", { year: 2023, month: 0, days: 31 }],
      ["the end of a year", "2022-12-31", { year: 2022, month: 11, days: 31 }],
    ])("should return year, 0-indexed month and days for %s", (_label, dateStr, expected) => {
      expect(getYearMonthDays(dateStr)).toEqual(expected);
    });
    it.each([
      ["an empty string", ""],
      ["an invalid month", "2023-13-05"],
      ["an impossible day", "2023-02-30"],
      ["non-numeric characters", "2023-1a-05"],
      ["surrounding whitespace", "  2023-10-05  "],
    ])("should return the default ymd object for %s", (_label, dateStr) => {
      expect(getYearMonthDays(dateStr)).toEqual({ year: 0, month: -1, days: 0 });
    });
  });

  describe("getMonthDay", () => {
    it("should return the month and day for a valid date string", () => {
      expect(getMonthDay("2023-12-25")).toBe("Dec 25");
    });
    it("should keep the leading zero in a single-digit day", () => {
      expect(getMonthDay("2023-01-05")).toBe("Jan 05");
    });
    it("should return the same month and day for different years", () => {
      expect(getMonthDay("2023-12-25")).toBe("Dec 25");
      expect(getMonthDay("2022-12-25")).toBe("Dec 25");
      expect(getMonthDay("2021-12-25")).toBe("Dec 25");
    });
    it.each([
      ["an empty string", ""],
      ["MM-DD-YYYY", "12-25-2023"],
      ["the wrong length", "2023-12-2"],
      ["month 00", "2023-00-15"],
      ["month 13", "2023-13-15"],
      ["day 00", "2023-12-00"],
      ["day 32", "2023-12-32"],
      ["an impossible day", "2023-02-30"],
      ["slashes", "2023/12/25"],
    ])("should return empty string for %s", (_label, dateStr) => {
      expect(getMonthDay(dateStr)).toBe("");
    });
  });

  describe("getMonthDayYear", () => {
    it("converts YYYY-MM-dd to MMM dd, YYYY", () => {
      expect(getMonthDayYear("2026-08-12")).toBe("Aug 12, 2026");
    });
    it("converts January date correctly", () => {
      expect(getMonthDayYear("2026-01-01")).toBe("Jan 01, 2026");
    });
    it("converts December date correctly", () => {
      expect(getMonthDayYear("2026-12-31")).toBe("Dec 31, 2026");
    });
    it.each([
      ["an invalid date", "2026-13-01"],
      ["an impossible day", "2026-02-30"],
      ["an invalid date format", "08/12/2026"],
      ["an empty string", ""],
    ])("returns an empty string for %s", (_label, dateStr) => {
      expect(getMonthDayYear(dateStr)).toBe("");
    });
  });

  describe("getTimeString", () => {
    it.each([
      ["an afternoon time", "2023-10-10T14:30:00Z", "14:30"],
      ["midnight", "2023-10-10T00:00:00Z", "00:00"],
      ["noon", "2023-10-10T12:00:00Z", "12:00"],
      ["single-digit hours and minutes", "2023-10-10T05:07:00Z", "05:07"],
      ["a late time", "2023-10-10T23:45:00Z", "23:45"],
      ["a time with seconds and ms (dropped)", "2023-10-10T14:30:45.123Z", "14:30"],
      ["a time on a DST change day", "2023-03-26T02:30:00Z", "02:30"],
      ["a summer date", "2023-07-04T18:15:00Z", "18:15"],
    ])("should return the UTC time for %s", (_label, iso, expected) => {
      expect(getTimeString(new Date(iso))).toBe(expected);
    });
    it("should return the UTC time, whatever the local time zone", () => {
      const date = new Date(Date.UTC(2023, 10, 10, 9, 5));
      expect(getTimeString(date)).toBe("09:05");
    });
    it("should return empty string for an invalid Date object", () => {
      expect(getTimeString(new Date("invalid-date-string"))).toBe("");
    });
    it("should return empty string for null, undefined or a non-Date", () => {
      expect(getTimeString(null as never)).toBe("");
      expect(getTimeString(undefined as never)).toBe("");
      expect(getTimeString("2023-10-10T14:30:00Z" as never)).toBe("");
    });
  });

  describe("twelveHourto24Hour", () => {
    it.each([
      ["01:00 PM", "13:00"],
      ["11:45 PM", "23:45"],
      ["12:00 PM", "12:00"],
      ["12:30 AM", "00:30"],
      ["01:15 AM", "01:15"],
      ["12:00 am", "00:00"], // lower case
      ["02:30PM", "14:30"], // no space
      ["02:30 PM", "14:30"], // narrow no-break space, from toLocaleTimeString
      ["13:00", "13:00"], // already 24 hour
      ["00:00", "00:00"],
      ["23:59", "23:59"],
    ])("should convert %s to %s", (time, expected) => {
      expect(twelveHourto24Hour(time)).toBe(expected);
    });
    it.each([
      ["-1:00"],
      ["01:-1"],
      ["1:0"],
      ["AB:00"],
      ["12:XY"],
      ["12:3x"],
      ["12:60 PM"],
      ["25:00 PM"],
      ["24:00"],
      ["13:00 PM"], // was "25:00": AM/PM hours must be 01 to 12
      ["00:30 AM"], // no hour 00 on a 12 hour clock
      ["01:00 XM"],
      ["01:00:00 PM"], // no seconds
      [""],
    ])("should return an empty string for %p", (time) => {
      expect(twelveHourto24Hour(time)).toBe("");
    });
    it("should return an empty string for null or a non-string", () => {
      expect(twelveHourto24Hour(null as never)).toBe("");
      expect(twelveHourto24Hour(1300 as never)).toBe("");
    });
  });

  describe("getHoursFromTime", () => {
    it("should return the correct hours from a valid time string", () => {
      expect(getHoursFromTime("09:30")).toBe(9);
      expect(getHoursFromTime("15:45")).toBe(15);
      expect(getHoursFromTime("00:00")).toBe(0);
    });
    it("should return -1 for an invalid time string", () => {
      expect(getHoursFromTime("abc")).toBe(-1);
      expect(getHoursFromTime("")).toBe(-1);
      expect(getHoursFromTime("12:60")).toBe(-1);
      expect(getHoursFromTime("25:00")).toBe(-1);
      expect(getHoursFromTime("-1:00")).toBe(-1);
    });
  });

  describe("getMinutesFromTime", () => {
    it("should return the correct minutes from a valid time string", () => {
      expect(getMinutesFromTime("12:34")).toBe(34);
      expect(getMinutesFromTime("12:05")).toBe(5);
    });
    it("should return -1 for an invalid time string", () => {
      expect(getMinutesFromTime("12:34:56")).toBe(-1);
      expect(getMinutesFromTime("ab:09")).toBe(-1);
      expect(getMinutesFromTime("")).toBe(-1);
    });
  });

  describe("dateStringToTimeStamp", () => {
    it.each([
      ["a UTC ISO date string", "2023-12-25T10:30:00.000Z", "2023-12-25T10:30:00.000Z"],
      ["an ISO date string with an offset", "2023-12-25T10:30:00.000+02:00", "2023-12-25T08:30:00.000Z"],
      ["a date in another year", "1999-01-01T00:00:00.000Z", "1999-01-01T00:00:00.000Z"],
      ["a date before 1970 (negative)", "1965-12-25T10:30:00.000Z", "1965-12-25T10:30:00.000Z"],
      ["a time during a DST change", "2023-03-12T02:30:00.000Z", "2023-03-12T02:30:00.000Z"],
    ])("should convert %s to milliseconds", (_label, input, utc) => {
      expect(dateStringToTimeStamp(input)).toBe(new Date(utc).getTime());
    });
    it.each([
      ["an invalid date string", "not-a-date"],
      ["a malformed ISO date string", "2023-13-40T25:61:00.000Z"],
      ["an empty string", ""],
      ["null", null],
      ["undefined", undefined],
      ["a number", 12345],
    ])("should return NaN for %s", (_label, input) => {
      expect(dateStringToTimeStamp(input as never)).toBeNaN();
    });
  });

  describe("toValidDateOrNull", () => {
    it("should return null for null or undefined", () => {
      expect(toValidDateOrNull(null)).toBeNull();
      expect(toValidDateOrNull(undefined)).toBeNull();
    });
    it("should return the same Date object for a valid Date", () => {
      const date = new Date("2024-10-26T12:00:00.000Z");
      expect(toValidDateOrNull(date)).toBe(date);
    });
    it("should return null for an invalid Date", () => {
      expect(toValidDateOrNull(new Date("invalid-date"))).toBeNull();
    });
    it("should treat a number as milliseconds", () => {
      expect(toValidDateOrNull(0)).toEqual(new Date(0));
      expect(toValidDateOrNull(1700000000000)).toEqual(new Date(1700000000000));
    });
    it("should return null for NaN or a number out of the Date range", () => {
      expect(toValidDateOrNull(NaN)).toBeNull();
      expect(toValidDateOrNull(8.65e15)).toBeNull();
    });
    it("should treat a string of digits as milliseconds", () => {
      expect(toValidDateOrNull("1700000000000")).toEqual(new Date(1700000000000));
      expect(toValidDateOrNull("  1700000000000  ")).toEqual(new Date(1700000000000));
    });
    it("should parse an ISO date string", () => {
      expect(toValidDateOrNull("2024-10-26T12:34:56.789Z")).toEqual(
        new Date("2024-10-26T12:34:56.789Z")
      );
    });
    it("should return null for an empty, blank or unparseable string", () => {
      expect(toValidDateOrNull("")).toBeNull();
      expect(toValidDateOrNull("   ")).toBeNull();
      expect(toValidDateOrNull("not a date")).toBeNull();
    });
    it("should return null for other types", () => {
      expect(toValidDateOrNull({} as unknown as DateInput)).toBeNull();
      expect(toValidDateOrNull(true as unknown as DateInput)).toBeNull();
    });
  });

  describe("toIso", () => {
    it("should return ISO string for a valid Date", () => {
      const d = new Date("2024-10-26T12:34:56.789Z");
      expect(toIso(d)).toBe("2024-10-26T12:34:56.789Z");
    });
    it("should return null when given null", () => {
      expect(toIso(null)).toBeNull();
    });
    it("should return null when given undefined", () => {
      expect(toIso(undefined)).toBeNull();
    });
    it("should return null for an invalid Date object, without throwing", () => {
      const bad = new Date("invalid-date");
      expect(() => toIso(bad)).not.toThrow();
      expect(toIso(bad)).toBeNull();
    });
  });

});
