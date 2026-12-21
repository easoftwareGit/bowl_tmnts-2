import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isValidBtDbId } from "@/lib/validation/validation";
import { ErrorCode } from "@/lib/enums/enums";
import type { tmntFullType } from "@/lib/types/types";
import { tmntFullDataForPrisma } from "../../tmntDataForPrisma";
import { standardCatchReturn } from "@/app/api/apiCatch";
import { sanitizeFullTmnt, validateFullTmnt } from "@/lib/validation/tmnts/full/validate";
import { Prisma } from "@prisma/client";
import { getDirector } from "@/lib/auth/guards";

// routes /api/tmnts/full/:id

// GET is PUBLIC: no auth check. It never returns database error details:
// errors are logged on the server and the caller gets a generic message.
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {

  try {
    const { id } = await params;
    if (!isValidBtDbId(id, "tmt")) {
      return NextResponse.json({ error: "invalid request" }, { status: 404 });
    }

    // perform prisma query here
    const tmntFullData = await prisma.tmnt.findUnique({
      where: { id: id },
      include: {
        bowl: true,   // hosting bowling center
        events: {
          include: {
            squads: {
              include: {
                lanes: {
                  orderBy: {
                    lane_number: "asc", // sort lanes ascending
                  },
                },
                players: {
                  orderBy: [
                    {
                      squad_id: 'asc',
                    },
                    {
                      lane: 'asc',
                    },
                    {
                      position: 'asc',
                    },
                  ],
                },
                moneys: {
                  orderBy: {
                    sort_order: "asc",
                  },
                },
                stage: true,
              },
              orderBy: {
                sort_order: "asc",
              },
            },
          },
        },
        divs: {
          include: {
            brkts: {
              include: {
                brkt_entries: {
                  include: {
                    brkt_refunds: true,
                  },
                },
                one_brkts: {
                  include: {
                    brkt_seeds: true,
                  },
                }
              },
              orderBy: {
                sort_order: "asc",
              },
            },
            div_entries: {
              select: {
                id: true,
                squad_id: true,
                div_id: true,
                player_id: true,
                fee: true,
                player: {
                  select: {
                    average: true,
                  },
                },
                div: {
                  select: {
                    hdcp_from: true,
                    int_hdcp: true,
                    hdcp_per: true,
                  },
                },
              },
            },
            elims: {
              include: {
                elim_entries: true
              },
              orderBy: {
                sort_order: "asc", // sort elims ascending
              },
            },
            pots: {
              include: {
                pot_entries: true
              },
              orderBy: {
                sort_order: "asc", // sort pots ascending
              },
            },
          },
          orderBy: {
            sort_order: "asc", // sort divs ascending
          },
        },
      },
    });

    if (!tmntFullData) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }
    return NextResponse.json({ tmntFullData }, { status: 200 });
  } catch (error) {
    // log the details on the server only; this route is public
    console.error("Error getting tmnt full data", error);
    return NextResponse.json({ error: "server error" }, { status: 500 });
  }
}

/**
 * Thrown inside the PUT transaction when the tmnt already exists and belongs
 * to another user. Throwing rolls the transaction back before any write.
 */
class NotOwnerError extends Error {}

/** Prisma error code (e.g. "P2034") of an error, if it has one */
const prismaErrorCode = (error: unknown): unknown =>
  typeof error === "object" && error !== null && "code" in error
    ? (error as { code: unknown }).code
    : undefined;

// Settings for the PUT transaction.
// Serializable: if another request changes this tmnt's rows (for example a
// stage row) after this transaction reads them, Postgres aborts one of the
// two with a serialization error (Prisma code P2034) instead of silently
// losing the other request's change.
// timeout: the default is 5 seconds; a large tmnt is many sequential writes.
const putTransactionOptions = {
  isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
  timeout: 15_000,
};

/**
 * Replaces a full tmnt: deletes the tmnt (cascades to every child table)
 * and re-creates it from the request body, in one transaction.
 *
 * Only the tmnt's owner can PUT it:
 *  - the logged-in user must be a director or admin
 *  - tmnt.user_id in the body must be the logged-in user's id
 *  - if the tmnt already exists, its user_id must be the logged-in user's id
 * If the tmnt does not exist yet, PUT creates it.
 */
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  // only a logged-in director (or admin) can put a tournament
  const director = await getDirector();
  if (!director.ok) return director.response;
  const userId = director.userId;

  try {
    const { id } = await params;
    if (!isValidBtDbId(id, "tmt")) {
      return NextResponse.json({ error: "invalid request" }, { status: 404 });
    }

    // a body that is not JSON, or is JSON but not an object, is a bad request
    let tmntFullData: tmntFullType;
    try {
      tmntFullData = await request.json();
    } catch {
      return NextResponse.json({ error: "invalid request body" }, { status: 400 });
    }
    if (tmntFullData === null || typeof tmntFullData !== "object" || Array.isArray(tmntFullData)) {
      return NextResponse.json({ error: "invalid request body" }, { status: 400 });
    }

    // sanitizeFullTmnt maps every table, so a body that is missing a table
    // (or has a table that is not an array) throws. That is bad data from the
    // caller, not a server error, so return 422, not 500.
    let toPut: tmntFullType;
    try {
      toPut = sanitizeFullTmnt(tmntFullData);
    } catch {
      return NextResponse.json(
        {
          error: "validation failed",
          details: "request body is missing tmnt data or a tmnt table is not an array",
        },
        { status: 422 }
      );
    }
    // validate tmnt full data
    const validationResult = validateFullTmnt(toPut);
    if (validationResult.errorCode !== ErrorCode.NONE) {
      return NextResponse.json(
        { error: "validation failed", details: validationResult },
        { status: 422 }
      );
    }
    if (toPut.tmnt.id !== id) {
      return NextResponse.json(
        {
          error: "tmnt id mismatch",
          details: `tmnt.id in the request body (${toPut.tmnt.id}) does not match the tmnt id in the URL (${id})`,
        },
        { status: 422 }
      );
    }
    // a director can only save a tmnt as their own
    if (toPut.tmnt.user_id !== userId) {
      return NextResponse.json(
        {
          error: "not authorized",
          details: "tmnt.user_id must be the id of the logged-in user",
        },
        { status: 403 }
      );
    }

    // 1 - prepare data before sending to prisma
    // 1a - convert tmntData to prisma data
    const converted = tmntFullDataForPrisma(toPut);
    if (!converted.ok) {
      // validation passed but conversion failed: the details say which row
      return NextResponse.json(
        { error: "invalid tmnt data", details: converted.error },
        { status: 422 }
      );
    }
    const prismaTmntFullData = converted.data;

    // brktEntries has 1-1 child data in brktRefunds.
    // cannot use createMany for brktEntries w/ refunds
    // so split brktEntries into 2 groups: w/o refunds and w/ refunds
    // 1b - filter brktEntries w/o refunds and with refunds
    // use the converted entries: their time_stamp is already a checked Date
    const beNoRefunds = prismaTmntFullData.brktEntriesData.filter(
      (brktEntry) => !brktEntry.num_refunds || brktEntry.num_refunds <= 0
    );
    const beYesRefunds = prismaTmntFullData.brktEntriesData.filter(
      (brktEntry) => brktEntry.num_refunds != null && brktEntry.num_refunds > 0
    );
    const squadIds = prismaTmntFullData.squadsData.map((s) => s.id);

    // Interactive transaction: the ownership check, the stage read and every
    // write run together, so nothing can change in between. Any throw rolls
    // back everything.
    await prisma.$transaction(async (tx) => {
      // 2 - ownership: an existing tmnt must belong to the logged-in user
      const existing = await tx.tmnt.findUnique({
        where: { id },
        select: { user_id: true },
      });
      if (existing && existing.user_id !== userId) {
        throw new NotOwnerError();
      }

      // 3 - preserve existing stage rows (stage is managed independently;
      //     this route only carries them through the delete/recreate)
      const existingStages = await tx.stage.findMany({
        where: { squad_id: { in: squadIds } },
      });

      // 4 - delete parent tmnt, deletes all tmnt children, grandchildren...
      await tx.tmnt.deleteMany({ where: { id } });

      // 5 - replace all tmnt data, child and grandchild tables in correct order
      // 5a - required parent table
      await tx.tmnt.create({ data: prismaTmntFullData.tmntData });

      // 5b - required child tables
      await tx.event.createMany({ data: prismaTmntFullData.eventsData });
      await tx.div.createMany({ data: prismaTmntFullData.divsData });
      await tx.squad.createMany({ data: prismaTmntFullData.squadsData });
      // restore stages unchanged (empty for a new tmnt)
      await tx.stage.createMany({ data: existingStages });
      await tx.lane.createMany({ data: prismaTmntFullData.lanesData });

      // 5c - optional child tables - user creates/edits a tmnt
      await tx.pot.createMany({ data: prismaTmntFullData.potsData });
      await tx.brkt.createMany({ data: prismaTmntFullData.brktsData });
      await tx.elim.createMany({ data: prismaTmntFullData.elimsData });

      // 5d - optional child tables - from player entries
      await tx.player.createMany({ data: prismaTmntFullData.playersData });
      await tx.div_Entry.createMany({ data: prismaTmntFullData.divEntriesData });
      await tx.pot_Entry.createMany({ data: prismaTmntFullData.potEntriesData });
      await tx.elim_Entry.createMany({ data: prismaTmntFullData.elimEntriesData });
      await tx.money.createMany({ data: prismaTmntFullData.moneysData });

      // 5e1 - brktEntries w/o refunds
      if (beNoRefunds.length > 0) {
        await tx.brkt_Entry.createMany({
          data: beNoRefunds.map((be) => ({
            id: be.id,
            brkt_id: be.brkt_id,
            player_id: be.player_id,
            num_brackets: be.num_brackets,
            time_stamp: be.time_stamp,
          })),
        });
      }
      // 5e2 - brktEntries w/ refunds
      for (const be of beYesRefunds) {
        await tx.brkt_Entry.create({
          data: {
            id: be.id,
            brkt_id: be.brkt_id,
            player_id: be.player_id,
            num_brackets: be.num_brackets,
            time_stamp: be.time_stamp,
            brkt_refunds: {
              create: {
                num_refunds: be.num_refunds!,
              },
            },
          },
          include: { brkt_refunds: true },
        });
      }
      // 5f - brkts and seeds
      await tx.one_Brkt.createMany({ data: prismaTmntFullData.oneBrktsData });
      await tx.brkt_Seed.createMany({ data: prismaTmntFullData.brktSeedsData });
    }, putTransactionOptions);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    if (error instanceof NotOwnerError) {
      return NextResponse.json(
        {
          error: "not authorized",
          details: "this tmnt belongs to another user",
        },
        { status: 403 }
      );
    }
    if (prismaErrorCode(error) === "P2034") {
      // serialization failure: another request changed this tmnt at the same time
      return NextResponse.json(
        {
          error: "conflict",
          details: "this tmnt was changed by another request at the same time; try again",
        },
        { status: 409 }
      );
    }
    return standardCatchReturn(error, "Error replacing tmnt data");
  }
}
