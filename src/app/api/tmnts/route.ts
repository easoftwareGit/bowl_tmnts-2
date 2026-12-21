import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { standardCatchReturn } from "../apiCatch";

// routes /api/tmnts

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
        { message: "skip and take must be whole numbers 0 or greater" },
        { status: 400 },
      );
    }
    const tmnts = await prisma.tmnt.findMany({ skip, take });
    return NextResponse.json({ tmnts }, { status: 200 });
  } catch (error) {
    return standardCatchReturn(error, "error getting tmnts");
  }
}
