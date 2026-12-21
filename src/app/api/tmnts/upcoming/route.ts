import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { endOfDayFromString, todayStr } from "@/lib/dateTools";

// routes /api/tmnts/upcoming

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

export async function GET(request: NextRequest) {

  try {
    const skip = parseCount(request.nextUrl.searchParams.get("skip"));
    const take = parseCount(request.nextUrl.searchParams.get("take"));
    if (skip === null || take === null) {
      return NextResponse.json(
        { error: "skip and take must be whole numbers 0 or greater" },
        { status: 400 },
      );
    }

    // upcoming: tmnts that start after the end of today. This is the exact
    // opposite of /api/tmnts/results (start_date <= end of today), so every
    // tmnt is in one list or the other, never both. A tmnt starting today
    // is in results.
    // todayStr() is today's date in the app time zone, worked out on every request
    const eot = endOfDayFromString(todayStr()) as Date;

    const tmnts = await prisma.tmnt.findMany({
      where: {
        start_date: {
          gt: eot
        }
      },
      orderBy: [
        {
          start_date: 'asc'
        }
      ],
      select: {
        id: true,
        // no user_id: this route is public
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
      },
      skip,
      take,
    })
    return NextResponse.json({ tmnts }, { status: 200 });
  } catch (error) {
    // log the details on the server only; this route is public
    console.error("Error getting upcoming tmnts", error);
    return NextResponse.json({ error: "server error" }, { status: 500 });
  }
}
