import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { validYear } from "@/lib/validation/validation";
import { endOfDayFromString } from "@/lib/dateTools";

// routes /api/tmnts/years/:year

// PUBLIC route: no auth check. It never returns database error details:
// errors are logged on the server and the caller gets a generic message.

/**
 * Gets the distinct years that have tmnts, up to and including year,
 * newest first: { years: [{ year: 2024 }, { year: 2023 }, ...] }
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ year: string }> }
) {
  try {
    const { year } = await params;
    if (!validYear(year)) {
      return NextResponse.json({ error: 'Invalid parameter' }, { status: 400 });
    }

    // end of Dec 31st, built the same way tmnt start dates are saved
    const lastDOY = endOfDayFromString(`${year}-12-31`);

    // $queryRaw with a tagged template: ${lastDOY} is sent to the database as
    // a query parameter ($1), never pasted into the SQL text, so this is safe
    // even without the validYear check above.
    const years = await prisma.$queryRaw`
      SELECT DISTINCT extract(year from start_date) AS "year"
      FROM "Tmnt"
      WHERE start_date <= ${lastDOY}
      ORDER BY "year" DESC;`;

    return NextResponse.json({ years }, { status: 200 });
  } catch (error) {
    // log the details on the server only; this route is public
    console.error("Error getting tmnt years", error);
    return NextResponse.json({ error: "server error" }, { status: 500 });
  }
}