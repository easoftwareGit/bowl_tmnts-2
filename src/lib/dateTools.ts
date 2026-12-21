import { isValid, parseISO } from "date-fns";
import { validTime } from "./validation/validation";
import { DateInput } from "./types/types";

// ---- app time zone ----

const DEFAULT_APP_TIME_ZONE = "America/Los_Angeles";

/**
 * returns timeZone if it is a valid IANA time zone name, otherwise the default
 *
 * @param {string | undefined} timeZone - time zone name, e.g. "America/New_York"
 * @returns {string} - a valid time zone name
 */
const resolveTimeZone = (timeZone: string | undefined): string => {
  if (!timeZone) return DEFAULT_APP_TIME_ZONE;
  try {
    // throws a RangeError for an unknown time zone
    new Intl.DateTimeFormat("en-US", { timeZone });
    return timeZone;
  } catch {
    console.warn(
      `NEXT_PUBLIC_APP_TIME_ZONE "${timeZone}" is not a valid time zone; using ${DEFAULT_APP_TIME_ZONE}`
    );
    return DEFAULT_APP_TIME_ZONE;
  }
};

/**
 * The time zone that decides what "today" is, on the server AND in the
 * browser, so both always agree on the date. The server's own time zone
 * (often UTC on a cloud host) does not matter.
 * Default: America/Los_Angeles. To change it, set NEXT_PUBLIC_APP_TIME_ZONE
 * to an IANA time zone name, e.g. NEXT_PUBLIC_APP_TIME_ZONE=America/New_York
 */
export const APP_TIME_ZONE = resolveTimeZone(process.env.NEXT_PUBLIC_APP_TIME_ZONE);

/** pads a number to 2 digits: 5 => "05" */
const pad2 = (n: number): string => n.toString().padStart(2, '0');

/**
* formats a date into a string using yyyy-MM-dd, using the UTC date
*
* @param date
* @returns {*} string - date formatted as yyyy-MM-dd  2024-10-26
*/
export const dateTo_UTC_yyyyMMdd = (date: Date): string => {
  if (!isValid(date)) return '';
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`
}

/**
* formats a date into a string using yyyy-MM-dd, using the local date
*
* @param date
* @returns {*} string - date formatted as yyyy-MM-dd  2024-10-26
*/
export const dateTo_yyyyMMdd = (date: Date): string => {
  if (!isValid(date)) return '';
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

/**
* formats a date into a string using MM/dd/yyyy, using the UTC date
*
* @param date
* @returns {*} string - date formatted as MM/dd/yyyy  10/26/2024
*/
export const dateTo_UTC_MMddyyyy = (date: Date): string => {
  if (!isValid(date)) return '';
  return `${pad2(date.getUTCMonth() + 1)}/${pad2(date.getUTCDate())}/${date.getUTCFullYear()}`
}

/**
* formats a date into a string using MM/dd/yyyy, using the local date
*
* @param date - a Date, or an ISO date string
* @returns {*} string - date formatted as MM/dd/yyyy  10/26/2024
*/
export const dateTo_MMddyyyy = (date: Date | string): string => {
  if (typeof date === 'string') {
    date = parseISO(date);
  }
  if (!isValid(date)) return '';
  return `${pad2(date.getMonth() + 1)}/${pad2(date.getDate())}/${date.getFullYear()}`
}

/**
 * gets the year, month (1-12) and day from a date string with NO TIME,
 * in YYYY-MM-DD or MM/DD/YYYY format
 *
 * @param {string} dateStr - date string to split
 * @returns - { year, month, day }, or null if dateStr is not a valid date
 */
const dateParts = (
  dateStr: string
): { year: number; month: number; day: number } | null => {
  if (!validDateString(dateStr)) return null;
  if (dateStr[4] === '-') {
    // YYYY-MM-DD
    return {
      year: Number(dateStr.substring(0, 4)),
      month: Number(dateStr.substring(5, 7)),
      day: Number(dateStr.substring(8, 10)),
    };
  }
  // MM/DD/YYYY
  return {
    year: Number(dateStr.substring(6, 10)),
    month: Number(dateStr.substring(0, 2)),
    day: Number(dateStr.substring(3, 5)),
  };
};

/**
 * returns the end of a day (23:59:59.999 local time) from a date string
 * NO TIME IN STRING
 *
 * @param dateStr - date in YYYY-MM-DD or MM/DD/YYYY format
 * @returns {Date | null} - end of the day, or null if dateStr is not a valid date
 */
export const endOfDayFromString = (dateStr: string): Date | null => {
  const parts = dateParts(dateStr);
  if (!parts) return null;
  return new Date(parts.year, parts.month - 1, parts.day, 23, 59, 59, 999);
}

/**
 * returns the day but with now as the time (hours, minutes and seconds;
 * milliseconds are 0), in local time
 * NO TIME IN STRING
 *
 * @param dateStr - date in YYYY-MM-DD or MM/DD/YYYY format
 * @returns {Date | null} - the day at now, or null if dateStr is not a valid date
 */
export const nowOnDayFromString = (dateStr: string): Date | null => {
  const parts = dateParts(dateStr);
  if (!parts) return null;
  const now = new Date();
  return new Date(
    parts.year,
    parts.month - 1,
    parts.day,
    now.getHours(),
    now.getMinutes(),
    now.getSeconds()
  );
}

/**
 * returns the start of a day (00:00:00.000 local time) from a date string
 * NO TIME IN STRING
 *
 * @param dateStr - date in YYYY-MM-DD or MM/DD/YYYY format
 * @returns {Date | null} - start of the day, or null if dateStr is not a valid date
 */
export const startOfDayFromString = (dateStr: string): Date | null => {
  const parts = dateParts(dateStr);
  if (!parts) return null;
  return new Date(parts.year, parts.month - 1, parts.day);
}

/**
 * formats a moment in time as the yyyy-MM-dd date it is in a time zone
 * e.g. 2026-12-07T01:00:00Z is "2026-12-06" in America/Los_Angeles
 *
 * @param {Date} date - moment in time to format
 * @param {string} timeZone - IANA time zone name, e.g. "America/Los_Angeles"
 * @returns {string} - date formatted as yyyy-MM-dd, or '' if date is not valid
 */
export const dateInTimeZone_yyyyMMdd = (date: Date, timeZone: string): string => {
  if (!isValid(date)) return '';
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

/**
 * returns today's date in yyyy-MM-dd format, in the app time zone
 * (APP_TIME_ZONE), not the time zone of the machine running the code.
 * Worked out each time it is called, so a long-running server always gets
 * the current date.
 *
 * @param {string} timeZone - time zone to use; defaults to APP_TIME_ZONE
 * @returns {string} - today's date in yyyy-MM-dd format
 */
export const todayStr = (timeZone: string = APP_TIME_ZONE): string =>
  // Date.now() (not new Date()) so tests can control the clock with jest.spyOn
  dateInTimeZone_yyyyMMdd(new Date(Date.now()), timeZone);

/**
 * returns today's year as a string in yyyy format, in the app time zone.
 * Worked out each time it is called.
 *
 * @returns {string} - today's year in yyyy format
 */
export const todayYearStr = (): string => todayStr().substring(0, 4);

/**
 * returns today's date in MM/dd/yyyy format, in the app time zone.
 * Worked out each time it is called.
 *
 * @returns {string} - today's date in MM/dd/yyyy format
 */
export const todayStrMMddyyyy = (): string => yyyyMMdd_To_MMddyyyy(todayStr());

export type ymdType = {
  year: number
  month: number
  days: number
}

/**
 * returns true if dateStr is a real date in the format YYYY-MM-DD
 * (e.g. 2023-02-30 is false: February has no 30th)
 *
 * @param {string} dateStr - date in YYYY-MM-DD format
 * @returns {boolean} - true if dateStr is a valid date string
 */
export const valid_yyyyMMdd = (dateStr: string): boolean => {
  if (typeof dateStr !== 'string' || dateStr.length !== 10) return false;
  const regex = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/
  if (!regex.test(dateStr)) return false;
  // the regex allows days 01-31 in any month; check the day exists
  const year = Number(dateStr.substring(0, 4));
  const month = Number(dateStr.substring(5, 7)) - 1;
  const day = Number(dateStr.substring(8, 10));
  const date = new Date(Date.UTC(year, month, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month &&
    date.getUTCDate() === day
  );
}

/**
 * converts YYYY-MM-DD to MM/dd/yyyy
 *
 * @param {string} dateStr - date in YYYY-MM-DD format
 * @returns {string} - date in MM/dd/yyyy
 */
export const yyyyMMdd_To_MMddyyyy = (dateStr: string): string => {
  if (!valid_yyyyMMdd(dateStr)) return '';
  const [year, month, day] = dateStr.split('-');
  return `${month}/${day}/${year}`
}

/**
 * returns the ymd from a date string
 * NOTE: month is 0 indexed
 *
 * @param dateStr - date in YYYY-MM-DD format
 * @returns {ymdType} - {year, month, days} or {year: 0, month: -1, days: 0}
 */
export const getYearMonthDays = (dateStr: string): ymdType => {
  const ymd: ymdType = { year: 0, month: -1, days: 0 }
  if (!valid_yyyyMMdd(dateStr)) return ymd;
  ymd.year = Number(dateStr.substring(0, 4));
  ymd.month = Number(dateStr.substring(5, 7)) - 1;
  ymd.days = Number(dateStr.substring(8, 10));
  return ymd
}

/**
 * returns midnight UTC on today's date in the app time zone (todayStr())
 *
 * @returns {Date} - start of today in UTC
 */
export const startOfTodayUTC = (): Date => {
  const todayYmd = getYearMonthDays(todayStr())
  return new Date(Date.UTC(todayYmd.year, todayYmd.month, todayYmd.days, 0, 0, 0, 0))
}

/**
 * converts YYYY-MM-dd to MMM dd
 *
 * @param {string} dateStr - date in YYYY-MM-dd format
 * @returns {string} - date in MMM dd (day keeps its leading 0: "Jan 05")
 */
export const getMonthDay = (dateStr: string): string => {
  if (!valid_yyyyMMdd(dateStr)) return '';
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthIndex = Number(dateStr.substring(5, 7)) - 1;
  const month = monthNames[monthIndex];
  return month + ' ' + dateStr.substring(8, 10)
}

/**
 * converts YYYY-MM-dd to MMM dd, YYYY
 *
 * @param {string} dateStr - date in YYYY-MM-dd format
 * @returns {string} - date in MMM dd, YYYY
 */
export const getMonthDayYear = (dateStr: string): string => {
  const monthDay = getMonthDay(dateStr)
  if (!monthDay) return '';
  return monthDay + ', ' + dateStr.substring(0, 4)
}

/**
 * returns true if dateStr is a valid date string NO TIME IN FORMAT
 *
 * @param {string} dateStr - string in MM/dd/yyyy or YYYY-MM-DD format
 * @returns - true if dateStr is a valid date string
 */
export const validDateString = (dateStr: string): boolean => {
  if (typeof dateStr !== 'string' || dateStr.length !== 10) return false
  if (dateStr[4] === '-') {
    const regex = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
    if (!regex.test(dateStr)) return false;
    const date = parseISO(dateStr);
    return isValid(date) && dateStr === dateTo_yyyyMMdd(date);
  } else if (dateStr[2] === '/') {
    const regex = /^(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])\/\d{4}$/;
    if (!regex.test(dateStr)) return false;
    const date = new Date(dateStr)
    return isValid(date) && dateStr === dateTo_MMddyyyy(date);
  } else {
    return false
  }
}

/**
 * removes time values from an ISO date string
 *
 * @param {string} dateStr - ISO date string to with time values to remove
 * @returns - string with time values removed YYYY-MM-DD
 */
export const removeTimeFromISODateStr = (dateStr: string): string => {
  if (typeof dateStr !== 'string' || dateStr.length === 0) return '';
  const noTimeDateStr = dateStr.split('T')[0];
  if (noTimeDateStr.length !== 10) return ''
  if (validDateString(noTimeDateStr)) {
    return noTimeDateStr
  }
  return ''
}

/**
 * formats the UTC time of a date as a 24 hour time string
 *
 * @param {Date} timeAsDate
 * @return {*} {string} - HH:MM (UTC) or '' if not a valid date
 */
export const getTimeString = (timeAsDate: Date): string => {
  if (!(timeAsDate instanceof Date) || !isValid(timeAsDate)) return "";
  return `${pad2(timeAsDate.getUTCHours())}:${pad2(timeAsDate.getUTCMinutes())}`;
}

/**
 * converts a 12 hour format time into a 24 hour format time
 * HH:MM AM => HH:MM,  HH:MM PM -> HH+12:MM
 * a time with no AM/PM is treated as already 24 hour (00-23)
 * note: NO SECONDS!!!
 *
 * @param {string} time - HH:MM AM/PM (01-12 hours), or HH:MM (00-23 hours)
 * @return {*} {string} - a 24 hour time string, or '' if time is not valid
 */
export const twelveHourto24Hour = (time: string): string => {
  if (typeof time !== 'string') return '';
  // optional space before AM/PM;   is the narrow no-break space some
  // versions of toLocaleTimeString put there
  const match = /^(\d{2}):(\d{2})(?:[  ]?(AM|PM))?$/i.exec(time.trim());
  if (!match) return '';
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const ampm = match[3]?.toUpperCase();
  if (minutes > 59) return '';
  if (ampm) {
    // 12 hour clock: 01 to 12
    if (hours < 1 || hours > 12) return '';
    if (ampm === 'PM' && hours !== 12) {
      hours += 12;
    } else if (ampm === 'AM' && hours === 12) {
      hours = 0;
    }
  } else if (hours > 23) {
    return '';
  }
  return `${pad2(hours)}:${pad2(minutes)}`;
}

/**
 * gets the hours from a 24 hour time string HH:MM
 *
 * @param {string} time valid 24 hour time => HH:MM
 * @return {*} number - 0 to 23 for the hour, or -1 if time is not valid
 */
export const getHoursFromTime = (time: string): number => {
  if (!validTime(time)) return -1
  return parseInt(time.substring(0, 2), 10)
}

/**
 * gets the minute from a 24 hour time string HH:MM
 *
 * @param time valid 24 hour time => HH:MM
 * @return {*} number - 0 to 59 for the minute, or -1 if time is not valid
 */
export const getMinutesFromTime = (time: string): number => {
  if (!validTime(time)) return -1
  return parseInt(time.substring(3, 5), 10)
}

/**
 * converts a date string to a number
 *
 * @param {string} dateStr - date string to convert to number
 * @returns {number | NaN} - number of milliseconds or NaN
 */
export const dateStringToTimeStamp = (dateStr: string): number => {
  if (typeof dateStr !== 'string' || dateStr.length === 0) return NaN
  const date = parseISO(dateStr)
  if (!isValid(date)) return NaN
  return date.getTime()
}

/**
 * checks if an object is a valid date object
 *
 * @param d {unknown} - object to check if a valid date object
 * @returns {boolean} - true if a valid date object, otherwise false
 */
const isValidDateObject = (d: unknown): d is Date =>
  d instanceof Date && !isNaN(d.getTime());

/**
 * converts value to a valid date or null
 *
 * @param {DateInput} value - value to convert to a valid date or to null
 * @returns {Date | null} - valid date or null
 */
export const toValidDateOrNull = (value: DateInput): Date | null => {
  if (value == null) return null; // returns null for null or undefined

  if (isValidDateObject(value)) return value;

  // if value is a number, then treat value as milliseconds
  if (typeof value === "number") {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  // if value is a string, then treat value as ISO string or "1234567890123"
  if (typeof value === "string") {
    const trimmed = value.trim(); // remove leading and trailing whitespace
    if (!trimmed) return null;

    // if all digits, treat it as milliseconds
    if (/^\d+$/.test(trimmed)) {
      const d = new Date(Number(trimmed));
      return Number.isNaN(d.getTime()) ? null : d;
    }

    // let it through and let Date.parse() handle it
    const d = new Date(trimmed);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  // if got here, not a valid date, so return null
  return null;
};

/**
 * converts a date to an ISO string
 *
 * @param {Date | null | undefined} d - date to convert to ISO string
 * @returns {string | null} - ISO string or null
 */
export const toIso = (d: Date | null | undefined): string | null => {
  if (!d) return null;

  // Invalid Date -> d.getTime() is NaN
  if (Number.isNaN(d.getTime())) return null;

  return d.toISOString();
};
