import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isValidBtDbId } from "@/lib/validation/validation";
import { standardCatchReturn } from "@/app/api/apiCatch";
import { divPfDataForPrisma } from "../../divPfsDataForPrisma";
import { divPfDataType, divPfType, validDivPfsType } from "@/lib/types/types";
import { isDivPfSaveDataType, validateDivPfs } from "@/lib/validation/divPfs/validate";
import { ErrorCode } from "@/lib/enums/enums";

// routes /api/divPfs/tmnt/:tmntId

type replaceDivPfsResult =
  | { ok: true; count: number; divPfs: divPfDataType[] }
  | { ok: false; error: string };

export async function GET(
  request: Request,  
  { params }: { params: Promise<{ tmntId: string }> }
) {
  try {
    const {tmntId} = await params;
    // check if tmntId is a valid div id
    if (!isValidBtDbId(tmntId, "tmt")) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }
    const divPfs = await prisma.div_PF.findMany({
      where: {
        div: {
          tmnt_id: tmntId,
        },
      },
      orderBy: [
        { div_id: "asc" },
        { position: "asc" },
      ],
    });

    return NextResponse.json({ divPfs }, { status: 200 });
  } catch (error) {
    return standardCatchReturn(error, "error getting divPfs for tournament");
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
    let passedDivPfData: unknown;
    try {
      passedDivPfData = await request.json();
    } catch {
      return NextResponse.json({ error: "invalid request" }, { status: 400 });
    }

    // make sure data is in correct format
    if (!isDivPfSaveDataType(passedDivPfData)) {
      return NextResponse.json({ error: "invalid request" }, { status: 400 });
    }

    const passedDivPfs: divPfType[] = passedDivPfData.divPfData;

    // replace the prize funds for the whole tmnt
    const result: replaceDivPfsResult = await prisma.$transaction(async (tx) => {
      // the valid division ids come from the database, not the request,
      // so prize funds can only be saved for divisions in this tournament.
      const tmntDivs = await tx.div.findMany({
        where: { tmnt_id: tmntId },
        select: { id: true },
      });
      const divIds: string[] = tmntDivs.map((div) => div.id);

      // validate the data; empty divPfs is OK
      let validDivPfs: validDivPfsType = { divPfs: [], errorCode: ErrorCode.NONE };
      if (passedDivPfs.length > 0) {
        validDivPfs = validateDivPfs(passedDivPfs, divIds);
      }
      if (validDivPfs.errorCode !== ErrorCode.NONE) {
        // nothing has been written yet, so returning here is safe
        let errMsg: string;
        switch (validDivPfs.errorCode) {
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
      const divPfsToCreate = validDivPfs.divPfs.map(divPfDataForPrisma);
      if (divPfsToCreate.some((row) => row === null)) {
        return { ok: false, error: "invalid data" };
      }
      const prismaDivPfs = divPfsToCreate.filter(
        (row): row is divPfDataType => row !== null,
      );

      // 1) delete all divPfs for the tournament
      await tx.div_PF.deleteMany({
        where: { div_id: { in: divIds } },
      });

      // 2) create new divPfs for the tournament
      const created = await tx.div_PF.createMany({
        data: prismaDivPfs,
      });

      return { ok: true, count: created.count, divPfs: prismaDivPfs };
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 422 });
    }

    return NextResponse.json(
      {
        message: "divPfs replaced",
        count: result.count,
        divPfs: result.divPfs,
      },
      { status: 200 },
    );
  } catch (error) {
    return standardCatchReturn(error, "error replacing divPfs for tournament");
  }
}

// export async function PUT(
//   request: Request,
//   { params }: { params: Promise<{ tmntId: string }> },
// ) {
//   try {
//     const { tmntId } = await params;

//     if (!isValidBtDbId(tmntId, "tmt")) {
//       return NextResponse.json({ error: "not found" }, { status: 404 });
//     }

//     // get the data to save
//     const passedDivPfData: unknown = await request.json();
//     // make sure data is in correct format
//     if (!isDivPfSaveDataType(passedDivPfData)) {
//       return NextResponse.json(
//         { error: "invalid request" },
//         { status: 400 },
//       );
//     }

//     const passedDivPfs: divPfType[] = passedDivPfData.divPfData;

//     // the valid division ids come from the database, not the request,
//     // so prize funds can only be saved for divisions in this tournament.    
//     const tmntDivs = await prisma.div.findMany({
//       where: { tmnt_id: tmntId },
//       select: { id: true },
//     });
//     const divIds: string[] = tmntDivs.map((div) => div.id);

//     // validate the data
//     let validDivPfs: validDivPfsType = { divPfs: [], errorCode: ErrorCode.NONE };
//     // empty divPfs is OK
//     if (passedDivPfs.length > 0) {
//       validDivPfs = validateDivPfs(passedDivPfs, divIds);
//     }    
//     if (validDivPfs.errorCode !== ErrorCode.NONE) {
//       let errMsg: string;
//       switch (validDivPfs.errorCode) {
//         case ErrorCode.MISSING_DATA:
//           errMsg = 'missing data'
//           break;
//         case ErrorCode.INVALID_DATA:
//           errMsg = 'invalid data'
//           break;
//         case ErrorCode.OTHER_ERROR:
//           errMsg = 'other error'
//           break;
//         default:
//           errMsg = 'unknown error'
//           break;
//       }
//       return NextResponse.json({ error: errMsg }, { status: 422 });
//     }    

//     // convert to prisma format
//     const divPfsToCreate = validDivPfs.divPfs
//       .map((divPf) => divPfDataForPrisma(divPf));
//     if (divPfsToCreate.some((row) => row === null)) {
//       return NextResponse.json(
//         { error: "invalid data" },
//         { status: 422 },
//       );
//     }
//     const prismaDivPfs = divPfsToCreate as divPfDataType[];
    
//     // replace the prize funds for the whole tmnt
//     const result = await prisma.$transaction(async (tx) => {

//       // 1) delete all divPfs for the tournament
//       await tx.div_PF.deleteMany({
//         where: {
//           div: {
//             tmnt_id: tmntId,
//           },
//         },
//       });

//       // 2) create new divPfs for the tournament
//       const created = await tx.div_PF.createMany({
//         data: prismaDivPfs,
//       });

//       return created;
//     });

//     return NextResponse.json(
//       { 
//         message: "divPfs replaced",
//         count: result.count,
//         divPfs: prismaDivPfs,
//       },
//       { status: 200 },
//     );
//   } catch (error) {
//     return standardCatchReturn(error, "error replacing divPfs for tournament");
//   }
// }

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ tmntId: string }> },
) {
  try {
    const { tmntId } = await params;

    if (!isValidBtDbId(tmntId, "tmt")) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }

    const result = await prisma.div_PF.deleteMany({
      where: {
        div: {
          tmnt_id: tmntId,
        },
      },
    });
    return NextResponse.json({ count: result.count }, { status: 200 });
  } catch (error) {
    return standardCatchReturn(error, "error deleting divPfs for tournament");
  }
}
