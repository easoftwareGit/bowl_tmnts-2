import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isValidBtDbId } from "@/lib/validation/validation";
import { standardCatchReturn } from "@/app/api/apiCatch";
import { getDirector } from "@/lib/auth/guards";

// routes /api/tmnts/user/:userId

/**
 * Gets the tmnts for a user, newest first.
 *
 * A director can only get their own tmnts: the logged-in user must be a
 * director or admin, and userId must be the logged-in user's id.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  // only a logged-in director (or admin) can get a user's tournaments
  const director = await getDirector();
  if (!director.ok) return director.response;

  try {
    const { userId } = await params;
    if (!isValidBtDbId(userId, "usr")) {
      return NextResponse.json({ error: "invalid request" }, { status: 404 });
    }
    // a director can only list their own tournaments
    if (userId !== director.userId) {
      return NextResponse.json(
        {
          error: "not authorized",
          details: "a director can only get their own tmnts",
        },
        { status: 403 }
      );
    }
    const tmnts = await prisma.tmnt.findMany({
      where: {
        user_id: userId
      },
      select: {
        id: true,
        tmnt_name: true,
        start_date: true,
        end_date: true,
        max_score_300: true,
        bowl_id: true,
        user_id: true,
        bowl: {
          select: {
            bowl_name: true,
            city: true,
            state: true,
            url: true,
          },
        },
        events: {
          select: {
            squads: {
              select: {
                stage: {
                  select: {
                    stage: true,
                  },
                },
              },
              orderBy: {
                sort_order: 'asc',
              },
            },
          },
        },
      },
      orderBy: {
        start_date: 'desc'
      }
    })    
    return NextResponse.json({ tmnts }, { status: 200 });
  } catch (error) {
    return standardCatchReturn(error, "error getting tmnts for user");
  }
}
