import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDirector } from "@/lib/auth/guards";
import { ErrorCode } from "@/lib/enums/enums";
import { standardCatchReturn } from "../apiCatch";
import { duplicateBowlReturn, isDuplicateBowlError } from "./duplicateBowl";
import type { bowlType } from "@/lib/types/types";
import { initBowl } from "@/lib/db/initVals";
import { sanitizeBowl, validateBowl } from "@/lib/validation/bowls/validate";
import { writeBowlAudit } from "@/lib/server/auditLog/bowlAudit";

// routes /api/bowls

export async function GET(request: NextRequest) {
  try {
    const bowls = await prisma.bowl.findMany({
      orderBy: {
        bowl_name: 'asc',
      }
    })
    return NextResponse.json({ bowls }, { status: 200 });
  } catch (error) {
    return standardCatchReturn(error, "error getting bowls");
  }
}

export async function POST(request: NextRequest) {
  // any director or admin can create a bowl
  const director = await getDirector();
  if (!director.ok) return director.response;

  try {
    const { id, bowl_name, city, state, url } = await request.json();

    const toCheck: bowlType = {
      ...initBowl,
      id,
      bowl_name,
      city,
      state,
      url
    }
    const toPost = sanitizeBowl(toCheck);
    const errCode = validateBowl(toPost);
    if (errCode !== ErrorCode.NONE) {
      let errMsg: string;
      switch (errCode) {
        case ErrorCode.MISSING_DATA:
          errMsg = 'missing data'
          break;
        case ErrorCode.INVALID_DATA:
          errMsg = 'invalid data'
          break;
        case ErrorCode.OTHER_ERROR:
          errMsg = 'other error'
          break;
        default:
          errMsg = 'unknown error'
          break;
      }
      return NextResponse.json(
        { error: errMsg },
        { status: 422 }
      )
    }

    const bowl = await prisma.$transaction(async (tx) => {
      const newBowl = await tx.bowl.create({
        data: {
          id: toPost.id,
          bowl_name: toPost.bowl_name,
          city: toPost.city,
          state: toPost.state,
          url: toPost.url
        }
      });
      await writeBowlAudit(tx, {
        action: "CREATE",
        user: director,
        oldBowl: null,
        newBowl,
      });
      return newBowl;
    });
    return NextResponse.json({ bowl }, { status: 201 });
  } catch (error) {
    if (isDuplicateBowlError(error)) return duplicateBowlReturn();
    return standardCatchReturn(error, "error creating bowl");
  }
}
