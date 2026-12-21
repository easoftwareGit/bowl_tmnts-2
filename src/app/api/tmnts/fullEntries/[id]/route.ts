import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isValidBtDbId } from "@/lib/validation/validation";
import { ErrorCode } from "@/lib/enums/enums";
import type { tmntFullDataForPrismaType, tmntFullType } from "@/lib/types/types";
import { tmntFullDataForPrisma } from "../../tmntDataForPrisma";
import { standardCatchReturn } from "@/app/api/apiCatch";
import { Prisma, SquadStage } from "@prisma/client";
import { sanitizeFullTmnt, validateFullTmnt } from "@/lib/validation/tmnts/full/validate";
import { getDirector } from "@/lib/auth/guards";

// routes /api/tmnts/fullEntries/:id

/**
 * Thrown inside the PUT transaction to stop it (rolling back every write)
 * and send this status and body to the caller.
 */
class RouteError extends Error {
  constructor(
    public status: number,
    public body: { error: string; details?: string },
  ) {
    super(body.error);
  }
}

/** Prisma error code (e.g. "P2034") of an error, if it has one */
const prismaErrorCode = (error: unknown): unknown =>
  typeof error === "object" && error !== null && "code" in error
    ? (error as { code: unknown }).code
    : undefined;

// Settings for the PUT transaction.
// Serializable: if another request changes these rows after this transaction
// reads them, Postgres aborts one of the two with a serialization error
// (Prisma code P2034) instead of silently losing the other request's change.
// timeout: the default is 5 seconds; a large squad is many sequential writes.
const putTransactionOptions = {
  isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
  timeout: 15_000,
};

/** ids, read from the database, of the rows the entries may point to */
type entriesScope = {
  squadId: string;
  divIds: Set<string>;   // divs of this tmnt
  brktIds: Set<string>;  // brkts of this squad
  potIds: Set<string>;   // pots of this squad
  elimIds: Set<string>;  // elims of this squad
};

/**
 * Checks that every row this route writes belongs to the squad being
 * replaced, so a request can't add rows to another squad or tournament.
 *
 * @param {tmntFullDataForPrismaType} data - converted request data
 * @param {entriesScope} scope - ids the rows may point to
 * @returns {string | null} - what is out of scope, or null if all rows are in scope
 */
const entriesScopeError = (
  data: tmntFullDataForPrismaType,
  scope: entriesScope,
): string | null => {
  const { squadId } = scope;
  // players: in this squad. Entries may only point to these players.
  const playerIds = new Set<string>();
  for (const player of data.playersData) {
    if (player.squad_id !== squadId) {
      return `player ${player.id} is not in squad ${squadId}`;
    }
    if (player.id) playerIds.add(player.id);
  }
  const playerError = (label: string, entryId: string, playerId: string) =>
    playerIds.has(playerId)
      ? null
      : `${label} ${entryId}: player ${playerId} is not in this request`;

  for (const de of data.divEntriesData) {
    if (de.squad_id !== squadId) {
      return `divEntry ${de.id} is not in squad ${squadId}`;
    }
    if (!scope.divIds.has(de.div_id)) {
      return `divEntry ${de.id}: div ${de.div_id} is not in this tmnt`;
    }
    const err = playerError("divEntry", de.id, de.player_id);
    if (err) return err;
  }
  for (const pe of data.potEntriesData) {
    if (!scope.potIds.has(pe.pot_id)) {
      return `potEntry ${pe.id}: pot ${pe.pot_id} is not in squad ${squadId}`;
    }
    const err = playerError("potEntry", pe.id, pe.player_id);
    if (err) return err;
  }
  for (const ee of data.elimEntriesData) {
    if (!scope.elimIds.has(ee.elim_id)) {
      return `elimEntry ${ee.id}: elim ${ee.elim_id} is not in squad ${squadId}`;
    }
    const err = playerError("elimEntry", ee.id, ee.player_id);
    if (err) return err;
  }
  for (const be of data.brktEntriesData) {
    if (!scope.brktIds.has(be.brkt_id)) {
      return `brktEntry ${be.id}: brkt ${be.brkt_id} is not in squad ${squadId}`;
    }
    const err = playerError("brktEntry", be.id, be.player_id);
    if (err) return err;
  }
  for (const money of data.moneysData) {
    if (money.squad_id !== squadId) {
      return `money ${money.id} is not in squad ${squadId}`;
    }
  }
  for (const oneBrkt of data.oneBrktsData) {
    if (!scope.brktIds.has(oneBrkt.brkt_id)) {
      return `oneBrkt ${oneBrkt.id}: brkt ${oneBrkt.brkt_id} is not in squad ${squadId}`;
    }
  }
  return null;
};

/**
 * Replaces the entries for one squad of a tmnt: players, div/pot/elim/brkt
 * entries, moneys, one_brkts and brkt seeds. Also updates the squad's stage.
 * The squad is the first squad in the request body.
 *
 * CURRENTLY ONLY 1 SQUAD PER TOURNAMENT. See "MULTIPLE SQUADS" below for
 * what must change when a tournament can have more than one squad.
 *
 * Only the tmnt's owner can PUT:
 *  - the logged-in user must be a director or admin
 *  - tmnt.user_id in the body must be the logged-in user's id
 *  - the tmnt must exist and its user_id must be the logged-in user's id
 * Every row written must belong to that squad (see entriesScopeError).
 */
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  // only a logged-in director (or admin) can put tournament entries
  const director = await getDirector();
  if (!director.ok) return director.response;
  const userId = director.userId;

  try {
    const { id } = await params;
    if (!isValidBtDbId(id, "tmt")) {
      return NextResponse.json({ error: "invalid request" }, { status: 404 });
    }

    // a body that is not JSON, or is JSON but not an object, is a bad request
    let tmntFullEntriesData: tmntFullType;
    try {
      tmntFullEntriesData = await request.json();
    } catch {
      return NextResponse.json({ error: "invalid request body" }, { status: 400 });
    }
    if (
      tmntFullEntriesData === null ||
      typeof tmntFullEntriesData !== "object" ||
      Array.isArray(tmntFullEntriesData)
    ) {
      return NextResponse.json({ error: "invalid request body" }, { status: 400 });
    }

    const toPut = sanitizeFullTmnt(tmntFullEntriesData);
    // validate tmnt full entries data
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
    // a director can only save entries for a tmnt as their own
    if (toPut.tmnt.user_id !== userId) {
      return NextResponse.json(
        {
          error: "not authorized",
          details: "tmnt.user_id must be the id of the logged-in user",
        },
        { status: 403 }
      );
    }

    // validateFullTmnt requires squads, so these two checks are a safety net
    const squads = toPut.squads;
    if (!squads || squads.length === 0) {
      return NextResponse.json(
        { error: "missing squad data" },
        { status: 422 }
      );
    }
    // MULTIPLE SQUADS: currently only 1 squad per tournament, so the squad
    // to replace is squads[0]. When a tmnt can have more than one squad:
    //  - the caller must say which squad to replace (e.g. a squad id in the
    //    URL or body), instead of using squads[0]
    //  - the body must hold only that squad's players, entries, moneys and
    //    one_brkts: entriesScopeError rejects (422) any row from another squad
    //  - tmntFullType has ONE stage; it will need the stage for this squad
    // The checks inside the transaction (squad in tmnt, stage for squad,
    // rows in squad) already work per squad and need no change.
    const squadId = squads[0].id;
    if (!isValidBtDbId(squadId, "sqd")) {
      return NextResponse.json(
        { error: "invalid squad id" },
        { status: 422 }
      );
    }

    // 1 - convert tmntData to prisma data
    const converted = tmntFullDataForPrisma(toPut);
    if (!converted.ok) {
      // validation passed but conversion failed: the details say which row
      return NextResponse.json(
        { error: "invalid tmnt data", details: converted.error },
        { status: 422 }
      );
    }
    const prismaTmntFullEntriesData = converted.data;

    // 1.1 - the app sets the stage date
    const stageDate = new Date();
    const stage = prismaTmntFullEntriesData.stageData;

    // brktEntries has 1-1 child data in brktRefunds.
    // cannot use createMany for brktEntries w/ refunds
    // so split brktEntries into 2 groups: w/o refunds and w/ refunds
    // 1.2 - filter brktEntries w/o refunds and with refunds
    // use the converted entries: their time_stamp is already a checked Date
    const beNoRefunds = prismaTmntFullEntriesData.brktEntriesData.filter(
      (brktEntry) => !brktEntry.num_refunds || brktEntry.num_refunds <= 0
    );
    const beYesRefunds = prismaTmntFullEntriesData.brktEntriesData.filter(
      (brktEntry) =>
        brktEntry.num_refunds != null && brktEntry.num_refunds > 0
    );

    // run replace - check, then delete/create in one transaction
    // Use Prisma interactive transaction (tx callback) because:
    // T1) The ownership and squad checks must see the same data the writes change.
    // T2) We read brkt IDs inside the transaction and use them for dependent deletes.
    // T3) We perform multiple sequential deletes/inserts that must commit/rollback together.
    // T4) We have conditional/looped writes (brktEntries with refunds).
    const result = await prisma.$transaction(async (tx) => {
      // 2 - checks. Any throw rolls back the transaction before any write.
      // 2a - the tmnt must exist and belong to the logged-in user
      const tmnt = await tx.tmnt.findUnique({
        where: { id },
        select: { user_id: true },
      });
      if (!tmnt) {
        throw new RouteError(404, { error: "not found" });
      }
      if (tmnt.user_id !== userId) {
        throw new RouteError(403, {
          error: "not authorized",
          details: "this tmnt belongs to another user",
        });
      }

      // 2b - the squad must be in this tmnt (squad -> event -> tmnt)
      const squad = await tx.squad.findUnique({
        where: { id: squadId },
        select: { event_id: true },
      });
      const event = squad
        ? await tx.event.findUnique({
            where: { id: squad.event_id },
            select: { tmnt_id: true },
          })
        : null;
      if (!event || event.tmnt_id !== id) {
        throw new RouteError(422, {
          error: "invalid squad",
          details: `squad ${squadId} is not in tmnt ${id}`,
        });
      }

      // 2c - the stage must be this squad's stage
      const existingStage = await tx.stage.findUnique({
        where: { id: stage.id },
        select: { squad_id: true },
      });
      if (!existingStage || existingStage.squad_id !== squadId) {
        throw new RouteError(422, {
          error: "invalid stage",
          details: `stage ${stage.id} is not the stage for squad ${squadId}`,
        });
      }

      // 2d - every row must point to this squad's brkts, pots and elims,
      //      this tmnt's divs, and the players in this request
      const [brkts, pots, elims, divs] = [
        await tx.brkt.findMany({ where: { squad_id: squadId }, select: { id: true } }),
        await tx.pot.findMany({ where: { squad_id: squadId }, select: { id: true } }),
        await tx.elim.findMany({ where: { squad_id: squadId }, select: { id: true } }),
        await tx.div.findMany({ where: { tmnt_id: id }, select: { id: true } }),
      ];
      const brktIds = brkts.map((brkt) => brkt.id);
      const scopeError = entriesScopeError(prismaTmntFullEntriesData, {
        squadId,
        brktIds: new Set(brktIds),
        potIds: new Set(pots.map((pot) => pot.id)),
        elimIds: new Set(elims.map((elim) => elim.id)),
        divIds: new Set(divs.map((div) => div.id)),
      });
      if (scopeError) {
        throw new RouteError(422, { error: "entries not in squad", details: scopeError });
      }

      // 3 - delete data in database
      // 3a - deleting player data also deletes divEntries, potEntries,
      // elimEntries and brktEntries
      await tx.player.deleteMany({ where: { squad_id: squadId } });
      // 3b - delete one_brkt data (also deletes brktSeeds)
      await tx.one_Brkt.deleteMany({ where: { brkt_id: { in: brktIds } } });
      // 3c - delete moneys data
      await tx.money.deleteMany({ where: { squad_id: squadId } });

      // 4 - replace data with edited data
      await tx.player.createMany({
        data: prismaTmntFullEntriesData.playersData,
      });
      await tx.div_Entry.createMany({
        data: prismaTmntFullEntriesData.divEntriesData,
      });
      await tx.pot_Entry.createMany({
        data: prismaTmntFullEntriesData.potEntriesData,
      });
      await tx.elim_Entry.createMany({
        data: prismaTmntFullEntriesData.elimEntriesData,
      });
      await tx.money.createMany({
        data: prismaTmntFullEntriesData.moneysData,
      });

      // 4a - update stage
      const updatedStage = await tx.stage.update({
        where: { id: stage.id },
        data: {
          stage: stage.stage,
          stage_set_at: stageDate,
          stage_override_enabled: stage.stage_override_enabled,
          scores_started_at: stage.stage === SquadStage.SCORES ? stageDate : null,
          stage_override_at: stage.stage_override_enabled ? stageDate : null,
          stage_override_reason: stage.stage_override_reason,
        },
      });

      // 4b1 - create brktEntries w/o refunds
      await tx.brkt_Entry.createMany({
        data: beNoRefunds.map((be) => ({
          id: be.id,
          brkt_id: be.brkt_id,
          player_id: be.player_id,
          num_brackets: be.num_brackets,
          time_stamp: be.time_stamp,
        })),
      });
      // 4b2 - create brktEntries w/ refunds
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
      // 4c - one_brkts and seeds
      await tx.one_Brkt.createMany({
        data: prismaTmntFullEntriesData.oneBrktsData,
      });
      await tx.brkt_Seed.createMany({
        data: prismaTmntFullEntriesData.brktSeedsData,
      });

      return { success: true, stage: updatedStage };
    }, putTransactionOptions);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof RouteError) {
      return NextResponse.json(error.body, { status: error.status });
    }
    if (prismaErrorCode(error) === "P2034") {
      // serialization failure: another request changed these rows at the same time
      return NextResponse.json(
        {
          error: "conflict",
          details: "these entries were changed by another request at the same time; try again",
        },
        { status: 409 }
      );
    }
    return standardCatchReturn(error, "error replacing tmnt entries data");
  }
}
