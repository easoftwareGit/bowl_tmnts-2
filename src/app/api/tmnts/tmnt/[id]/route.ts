import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isValidBtDbId } from "@/lib/validation/validation";
import { standardCatchReturn } from "@/app/api/apiCatch";
import { getDirector } from "@/lib/auth/guards";

// routes /api/tmnts/tmnt/:id

/**
 * Thrown inside the DELETE transaction to stop it (nothing is deleted) and
 * send this status and body to the caller.
 */
class RouteError extends Error {
  constructor(
    public status: number,
    public body: { error: string; details?: string },
  ) {
    super(body.error);
  }
}

/**
 * Deletes a tmnt (and, by cascade, all its child rows).
 *
 * Only the tmnt's owner can delete it: the logged-in user must be a director
 * or admin, and the tmnt's user_id must be the logged-in user's id.
 *
 * Returns:
 *  - 200 { count: 1 } when deleted
 *  - 404 { error: "not found" } when there is no tmnt with this id
 *  - 403 { error: "not authorized", ... } when the tmnt belongs to another user
 */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  // only a logged-in director (or admin) can delete a tournament
  const director = await getDirector();
  if (!director.ok) return director.response;
  const userId = director.userId;

  try {
    const { id } = await params;
    if (!isValidBtDbId(id, "tmt")) {
      return NextResponse.json({ error: "invalid request" }, { status: 404 });
    }

    // the owner check and the delete run in one transaction
    const count = await prisma.$transaction(async (tx) => {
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
      // user_id in the where too: if the owner changed after the check
      // above, this deletes nothing instead of another user's tmnt
      const result = await tx.tmnt.deleteMany({
        where: { id, user_id: userId },
      });
      if (result.count === 0) {
        throw new RouteError(404, { error: "not found" });
      }
      return result.count;
    });

    return NextResponse.json({ count }, { status: 200 });
  } catch (error) {
    if (error instanceof RouteError) {
      return NextResponse.json(error.body, { status: error.status });
    }
    return standardCatchReturn(error, "error deleting tmnt");
  }
}
