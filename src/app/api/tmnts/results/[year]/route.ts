import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { validYear } from "@/lib/validation/validation";
import { endOfDayFromString, startOfDayFromString, todayStr } from "@/lib/dateTools";

// routes /api/tmnts/results/:year

// PUBLIC route: no auth check. It never returns user ids (such as the
// tmnt's user_id) or database error details: errors are logged on the
// server and the caller gets a generic message.

/**
 * Parses a skip or take query value.
 *
 * @param {string | null} value - query string value
 * @returns {number | undefined | null} - the number, undefined if not set
 *   (missing or blank), or null if set but not a whole number >= 0
 */
const parseCount = (value: string | null): number | undefined | null => {
  if (!value) return undefined;
  // digits only: rejects "abc", "-1", "1.5", "10abc" and " 1"
  if (!/^\d+$/.test(value)) return null;
  const num = Number(value);
  return Number.isSafeInteger(num) ? num : null;
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ year: string }> }
) {
  try {
    const { year } = await params;

    if (!validYear(year)) {
      return NextResponse.json({ error: 'Invalid parameter' }, { status: 400 });
    }

    const skip = parseCount(request.nextUrl.searchParams.get('skip'));
    const take = parseCount(request.nextUrl.searchParams.get('take'));
    if (skip === null || take === null) {
      return NextResponse.json(
        { error: "skip and take must be whole numbers 0 or greater" },
        { status: 400 },
      );
    }

    // "today" is the date in the app time zone (see APP_TIME_ZONE in
    // dateTools), not the server's time zone
    const today = todayStr();
    const isThisYear = today.startsWith(`${year}-`);
    // Jan 1st 00:00 to Dec 31st 23:59:59.999, built the same way tmnt
    // start dates are saved (startOfDayFromString), so a tmnt on Jan 1st or
    // Dec 31st is always in its own year, whatever the server's time zone.
    // results only: for the current year, stop at the end of today
    const jan1st = startOfDayFromString(`${year}-01-01`) as Date;
    const maxDate = endOfDayFromString(isThisYear ? today : `${year}-12-31`) as Date;

    const tmnts = await prisma.tmnt.findMany({
      where: {
        start_date: {
          lte: maxDate,
          gte: jan1st
        }
      },
      orderBy: [
        {
          start_date: 'desc'
        }
      ],
      select: {
        id: true,
        // no user_id: this route is public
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
      },
      skip,
      take,
    })

    return NextResponse.json({ tmnts }, { status: 200 });
  } catch (error) {
    // log the details on the server only; this route is public
    console.error("Error getting tmnt results", error);
    return NextResponse.json({ error: "server error" }, { status: 500 });
  }
}
