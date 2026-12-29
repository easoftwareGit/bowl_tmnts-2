import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDirector } from "@/lib/auth/guards";
import { ErrorCode } from "@/lib/enums/enums";
import { standardCatchReturn } from "@/app/api/apiCatch";
import {
  duplicateBowlReturn,
  isDuplicateBowlError,
} from "@/app/api/bowls/duplicateBowl";
import type { bowlType } from "@/lib/types/types";
import { initBowl } from "@/lib/db/initVals";
import { isValidBtDbId } from "@/lib/validation/validation";
import { sanitizeBowl, validateBowl } from "@/lib/validation/bowls/validate";
import { isSameBowl } from "@/lib/validation/auditLog/validate";
import {
  getBowlForUpdate,
  toBowlSnapshot,
  writeBowlAudit,
} from "@/lib/server/auditLog/bowlAudit";

// routes /api/bowls/bowl/:id

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!isValidBtDbId(id, "bwl")) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }

    const bowl = await prisma.bowl.findUnique({
      where: {
        id: id,
      },
    });
    if (!bowl) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }
    return NextResponse.json({ bowl }, { status: 200 });
  } catch (error) {
    return standardCatchReturn(error, "error getting bowl");
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  // any director or admin can put a bowl
  const director = await getDirector();
  if (!director.ok) return director.response;

  try {
    const { id } = await params;
    if (!isValidBtDbId(id, "bwl")) {
      return NextResponse.json({ error: "Invalid bowl id" }, { status: 404 });
    }

    const { bowl_name, city, state, url } = await req.json();
    const toCheck: bowlType = {
      ...initBowl,
      id,
      bowl_name,
      city,
      state,
      url,
    };

    const toPut = sanitizeBowl(toCheck);
    const errCode = validateBowl(toPut);
    if (errCode !== ErrorCode.NONE) {
      const errorMessages = {
        [ErrorCode.MISSING_DATA]: "missing data",
        [ErrorCode.INVALID_DATA]: "invalid data",
        [ErrorCode.OTHER_ERROR]: "unknown error",
      };
      return NextResponse.json(
        { error: errorMessages[errCode as keyof typeof errorMessages] },
        { status: 422 }
      );
    }

    const data = {
      bowl_name: toPut.bowl_name,
      city: toPut.city,
      state: toPut.state,
      url: toPut.url,
    };

    // still an upsert, but split in two so the audit log knows which one it was
    const bowl = await prisma.$transaction(async (tx) => {
      const oldBowl = await getBowlForUpdate(tx, id);

      if (!oldBowl) {
        const created = await tx.bowl.create({ data: { id, ...data } });
        await writeBowlAudit(tx, {
          action: "CREATE",
          user: director,
          oldBowl: null,
          newBowl: created,
        });
        return created;
      }

      // nothing changed: don't save, don't log
      if (isSameBowl(toBowlSnapshot(oldBowl), { id, ...data })) return oldBowl;

      const updated = await tx.bowl.update({ where: { id }, data });
      await writeBowlAudit(tx, {
        action: "UPDATE",
        user: director,
        oldBowl,
        newBowl: updated,
      });
      return updated;
    });

    return NextResponse.json({ bowl }, { status: 200 });
  } catch (error) {
    if (isDuplicateBowlError(error)) return duplicateBowlReturn();
    return standardCatchReturn(error, "error upserting bowl");
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  // any director or admin can patch a bowl
  const director = await getDirector();
  if (!director.ok) return director.response;

  try {
    const { id } = await params;
    if (!isValidBtDbId(id, "bwl")) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }

    // populate toCheck with fake data
    const toCheck: bowlType = {
      ...initBowl,
      id: "bwl_00000000000000000000000000000000",
      bowl_name: "Fake Lanes",
      city: "Faveville",
      state: "CA",
      url: "http://fakelanes.com",
    };

    const json = await request.json();
    // re-populate toCheck with json data, only for fields that are in json
    const patchFields = (["bowl_name", "city", "state", "url"] as const).filter(
      (field) => Object.hasOwn(json, field)
    );
    if (patchFields.length === 0) {
      return NextResponse.json({ error: "no data to patch" }, { status: 400 });
    }
    patchFields.forEach((field) => {
      toCheck[field] = json[field];
    });

    const toBePatched = sanitizeBowl(toCheck);
    const errCode = validateBowl(toBePatched);
    if (errCode !== ErrorCode.NONE) {
      let errMsg: string;
      switch (errCode as ErrorCode) {
        case ErrorCode.MISSING_DATA:
          errMsg = "missing data";
          break;
        case ErrorCode.INVALID_DATA:
          errMsg = "invalid data";
          break;
        default:
          errMsg = "unknown error";
          break;
      }
      return NextResponse.json({ error: errMsg }, { status: 422 });
    }

    // only the fields that were sent
    const data: Partial<Omit<bowlType, "id">> = {};
    patchFields.forEach((field) => {
      data[field] = toBePatched[field];
    });

    const bowl = await prisma.$transaction(async (tx) => {
      const oldBowl = await getBowlForUpdate(tx, id);
      if (!oldBowl) return null;

      const oldValues = toBowlSnapshot(oldBowl);
      // nothing changed: don't save, don't log
      if (isSameBowl(oldValues, { ...oldValues, ...data })) return oldBowl;

      const updated = await tx.bowl.update({ where: { id }, data });
      await writeBowlAudit(tx, {
        action: "UPDATE",
        user: director,
        oldBowl,
        newBowl: updated,
      });
      return updated;
    });

    if (!bowl) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }
    return NextResponse.json({ bowl }, { status: 200 });
  } catch (error) {
    if (isDuplicateBowlError(error)) return duplicateBowlReturn();
    return standardCatchReturn(error, "error patching bowl");
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  // any director or admin can delete a bowl
  const director = await getDirector();
  if (!director.ok) return director.response;

  try {
    const { id } = await params;
    if (!isValidBtDbId(id, "bwl")) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }

    const { count, tmntCount } = await prisma.$transaction(async (tx) => {
      const oldBowl = await getBowlForUpdate(tx, id);
      if (!oldBowl) return { count: 0, tmntCount: 0 };

      // the bowl is locked, so no tournament can be linked to it after this count
      const tmntCount = await tx.tmnt.count({ where: { bowl_id: id } });
      if (tmntCount > 0) return { count: 0, tmntCount };

      await tx.bowl.delete({ where: { id } });
      await writeBowlAudit(tx, {
        action: "DELETE",
        user: director,
        oldBowl,
        newBowl: null,
      });
      return { count: 1, tmntCount: 0 };
    });

    if (tmntCount > 0) {
      const tmnts = tmntCount === 1 ? "1 tournament" : `${tmntCount} tournaments`;
      return NextResponse.json(
        { message: `This bowl is used by ${tmnts}, so it can't be deleted.` },
        { status: 409 }
      );
    }
    return NextResponse.json({ count }, { status: 200 });
  } catch (error) {
    return standardCatchReturn(error, "error deleting bowl");
  }
}
