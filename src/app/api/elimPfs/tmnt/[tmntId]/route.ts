import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isValidBtDbId } from "@/lib/validation/validation";
import { standardCatchReturn } from "@/app/api/apiCatch";
import { elimPfDataForPrisma } from "../../elimPfsDataForPisma";
import { elimPfDataType, elimPfType, validElimPfsType } from "@/lib/types/types";
import { isElimPfSaveDataType, validateElimPfs } from "@/lib/validation/elimPfs/validate";
import { ErrorCode } from "@/lib/enums/enums";

// routes /api/elimPfs/tmnt/:tmntId

type replaceElimPfsResult =
  | { ok: true; count: number; elimPfs: elimPfDataType[] }
  | { ok: false; error: string };

export async function GET(
  request: Request,  
  { params }: { params: Promise<{ tmntId: string }> }
) {
  try {
    const { tmntId } = await params;    
    // check if tmntId is a valid tmnt id
    if (!isValidBtDbId(tmntId, "tmt")) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }
    const elimPfs = await prisma.elim_PF.findMany({
      where: {
        elim: {
          div: {
            tmnt_id: tmntId,
          }
        },
      },
      orderBy: [
        { elim_id: "asc" },
        { position: "asc" },
      ],
    });
    return NextResponse.json({ elimPfs }, { status: 200 });
  } catch (error) {
    return standardCatchReturn(error, "error getting elimPfs for tournament");
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ tmntId: string }> },
) {
  try {
    const { tmntId } = await params;

    if (!isValidBtDbId(tmntId, "tmt")) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }

    // get the data to save; malformed JSON is a bad request, not a 500
    let passedElimPfData: unknown;
    try {
      passedElimPfData = await request.json();
    } catch {
      return NextResponse.json({ error: "invalid request" }, { status: 400 });
    }

    // make sure data is in correct format
    if (!isElimPfSaveDataType(passedElimPfData)) {
      return NextResponse.json({ error: "invalid request" }, { status: 400 });
    }

    const passedElimPfs: elimPfType[] = passedElimPfData.elimPfData;

    // replace the prize funds for the whole tmnt
    const result: replaceElimPfsResult = await prisma.$transaction(async (tx) => {
      // the valid elim ids come from the database, not the request,
      // so prize funds can only be saved for elims in this tournament.
      const tmntElims = await tx.elim.findMany({
        where: { div: { tmnt_id: tmntId } },
        select: { id: true },
      });
      const elimIds: string[] = tmntElims.map((elim) => elim.id);

      // validate the data; empty elimPfs is OK
      let validElimPfs: validElimPfsType = { elimPfs: [], errorCode: ErrorCode.NONE };
      if (passedElimPfs.length > 0) {
        validElimPfs = validateElimPfs(passedElimPfs, elimIds);
      }
      if (validElimPfs.errorCode !== ErrorCode.NONE) {
        // nothing has been written yet, so returning here is safe
        let errMsg: string;
        switch (validElimPfs.errorCode) {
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
        return { ok: false, error: errMsg };
      }

      // convert to prisma format
      const elimPfsToCreate = validElimPfs.elimPfs.map(elimPfDataForPrisma);
      if (elimPfsToCreate.some((row) => row === null)) {
        return { ok: false, error: "invalid data" };
      }
      const prismaElimPfs = elimPfsToCreate.filter(
        (row): row is elimPfDataType => row !== null,
      );

      // 1) delete all elimPfs for the tournament
      await tx.elim_PF.deleteMany({
        where: { elim_id: { in: elimIds } },
      });

      // 2) create new elimPfs for the tournament
      const created = await tx.elim_PF.createMany({
        data: prismaElimPfs,
      });

      return { ok: true, count: created.count, elimPfs: prismaElimPfs };
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 422 });
    }

    return NextResponse.json(
      {
        message: "elimPfs replaced",
        count: result.count,
        elimPfs: result.elimPfs,
      },
      { status: 200 },
    );
  } catch (error) {
    return standardCatchReturn(error, "error replacing elimPfs for tournament");
  }
}
