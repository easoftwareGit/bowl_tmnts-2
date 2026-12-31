/**
 * @jest-environment node
 */
// test/app/api/tmnts/user/tmntUserRoute.test.tsx
// Tests for src/app/api/tmnts/user/[userId]/route.ts using mocked prisma and auth.
// No database or server needed.
//
// A director can only get their own tmnts: the userId in the URL must be
// the logged-in user's id.
import { NextResponse } from "next/server";
import type { Tmnt } from "@prisma/client";
import { GET } from "@/app/api/tmnts/user/[userId]/route";
import { prismaMock } from "../../../../prismaMock";
import { getDirector } from "@/lib/auth/guards";
import type { DirectorAuth } from "@/lib/auth/guards";

// Replace the auth check with a mock function each test can control
jest.mock("@/lib/auth/guards", () => ({
  getDirector: jest.fn(),
}));
const mockGetDirector = getDirector as jest.MockedFunction<typeof getDirector>;

// The URL only needs to be valid; the route reads the userId from params, not the URL
const url = "http://localhost:3000/api/tmnts/user";

// Next.js passes route params as a Promise; this builds the 2nd argument
const ctx = (userId: string) => ({ params: Promise.resolve({ userId }) });

// builds the GET request for a user
const getRequest = (userId: string) => new Request(`${url}/${userId}`);

// NextResponse.json() converts Date objects to ISO strings
const toJson = <T,>(data: T) => JSON.parse(JSON.stringify(data));

const userId = "usr_5bcefb5d314fff1ff5da6521a2fa7bde";
const notFoundUserId = "usr_01234567890123456789012345678901"; // valid format, not in "db"
const nonUserId = "tmt_f4d563425ba04b7dac3a97c0a90fc2c9"; // valid format, wrong table

const dublinBowl = {
  bowl_name: "Earl Anthony's Dublin Bowl",
  city: "Dublin",
  state: "CA",
  url: "https://www.earlanthonysdublinbowl.com",
};

// events for a tmnt with one event and one squad, which is at the given stage
const withStage = (stage: string) => [{ squads: [{ stage: { stage } }] }];

// rows shaped like the route's select: tmnt columns (including max_score_300,
// which getUserTmnts uses) plus bowl { name, city, state, url } and
// events { squads { stage } }, already sorted newest to oldest, the way the
// database would return them
const mockUserTmnts = [
  {
    id: "tmt_ce35f0c119aa49fd9b89aa86cb980a6a",
    tmnt_name: "New Years Eve",
    start_date: new Date("2026-12-31T08:00:00.000Z"),
    end_date: new Date("2026-12-31T08:00:00.000Z"),
    max_score_300: true,
    bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
    user_id: userId,
    bowl: dublinBowl,
    events: withStage("DEFINE"),
  },
  {
    id: "tmt_718fe20f53dd4e539692c6c64f991bbe",
    tmnt_name: "2-Day event",
    start_date: new Date("2023-12-20T08:00:00.000Z"),
    end_date: new Date("2023-12-21T08:00:00.000Z"),
    max_score_300: false,
    bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
    user_id: userId,
    bowl: dublinBowl,
    events: withStage("FINISHED"),
  },
  {
    id: "tmt_fd99387c33d9c78aba290286576ddce5",
    tmnt_name: "Gold Pin",
    start_date: new Date("2022-10-23T07:00:00.000Z"),
    end_date: new Date("2022-10-23T07:00:00.000Z"),
    max_score_300: false,
    bowl_id: "bwl_561540bd64974da9abdd97765fdb3659",
    user_id: userId,
    bowl: dublinBowl,
    events: [], // not fully defined: no events, so no squads or stage
  },
];
// the select adds nested bowl and events, and drops createdAt/updatedAt, so
// the rows don't match the full Tmnt type that findMany's mock expects
const asTmnts = (rows: unknown) => rows as Tmnt[];

// what the route should send to prisma.tmnt.findMany()
const expectedFindMany = (id: string) => ({
  where: { user_id: id },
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
              select: { stage: true },
            },
          },
          orderBy: { sort_order: "asc" },
        },
      },
    },
  },
  orderBy: { start_date: "desc" },
});

const otherUserId = "usr_0123456789abcdef0123456789abcdef";

// what getDirector returns
const loggedInAs = (id: string, role = "DIRECTOR"): DirectorAuth => ({
  ok: true,
  userId: id,
  userName: "Jane Doe",
  role,
});
const notLoggedIn = (): DirectorAuth => ({
  ok: false,
  response: NextResponse.json({ message: "not logged in" }, { status: 401 }),
});
const notAuthorized = (): DirectorAuth => ({
  ok: false,
  response: NextResponse.json({ message: "not authorized" }, { status: 403 }),
});

beforeEach(() => {
  mockGetDirector.mockReset();
  // default for every test: the user in the URL is the logged-in director
  mockGetDirector.mockResolvedValue(loggedInAs(userId));
});

describe("Tmnts - API: /api/tmnts/user/:userId", () => {
  describe("GET tmnts for user", () => {
    it("should get all tmnts for user", async () => {
      prismaMock.tmnt.findMany.mockResolvedValue(asTmnts(mockUserTmnts));

      const response = await GET(getRequest(userId), ctx(userId));
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.tmnts).toHaveLength(3);
      expect(body.tmnts).toEqual(toJson(mockUserTmnts));
      expect(body.tmnts[0].user_id).toBe(userId);
      expect(body.tmnts[2].user_id).toBe(userId);
      expect(body.tmnts[0].bowl).toEqual(dublinBowl);
    });

    it("should query by user_id, select tmnt, bowl and stage columns, newest first", async () => {
      prismaMock.tmnt.findMany.mockResolvedValue(asTmnts(mockUserTmnts));

      await GET(getRequest(userId), ctx(userId));

      expect(prismaMock.tmnt.findMany).toHaveBeenCalledTimes(1);
      expect(prismaMock.tmnt.findMany).toHaveBeenCalledWith(
        expectedFindMany(userId)
      );
    });

    it("should return the tmnts in the order the database returns them", async () => {
      // sorting is done by orderBy in the database; the route must not re-sort
      prismaMock.tmnt.findMany.mockResolvedValue(asTmnts(mockUserTmnts));

      const response = await GET(getRequest(userId), ctx(userId));
      const body = await response.json();

      expect(body.tmnts.map((t: { id: string }) => t.id)).toEqual(
        mockUserTmnts.map((t) => t.id)
      );
    });

    it.each([
      { desc: "no events", events: [] },
      { desc: "an event with no squads", events: [{ squads: [] }] },
      { desc: "a squad with no stage", events: [{ squads: [{ stage: null }] }] },
    ])("should still return a tmnt that has $desc", async ({ events }) => {
      // the route returns the data as is. getUserTmnts sets the default stage
      prismaMock.tmnt.findMany.mockResolvedValue(
        asTmnts([{ ...mockUserTmnts[0], events }])
      );

      const response = await GET(getRequest(userId), ctx(userId));
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.tmnts).toHaveLength(1);
      expect(body.tmnts[0].id).toBe(mockUserTmnts[0].id);
      expect(body.tmnts[0].events).toEqual(events);
    });

    it("should return 200 and an empty array when the user has no tmnts", async () => {
      // logged in as a user with no tmnts in the database
      mockGetDirector.mockResolvedValue(loggedInAs(notFoundUserId));
      prismaMock.tmnt.findMany.mockResolvedValue([]);

      const response = await GET(getRequest(notFoundUserId), ctx(notFoundUserId));
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.tmnts).toHaveLength(0);
      expect(prismaMock.tmnt.findMany).toHaveBeenCalledWith(
        expectedFindMany(notFoundUserId)
      );
    });

    it.each([
      { desc: "user_id is invalid", id: "test" },
      { desc: "user_id is valid, but not a user ID", id: nonUserId },
      { desc: "user_id is empty", id: "" },
    ])("should return 404 when $desc", async ({ id }) => {
      const response = await GET(getRequest(id), ctx(id));
      const body = await response.json();

      expect(response.status).toBe(404);
      expect(body).toEqual({ error: "invalid request" });
      // invalid ids are rejected before the database is called
      expect(prismaMock.tmnt.findMany).not.toHaveBeenCalled();
    });

    it("should return 403 and not query the database for another user's tmnts", async () => {
      mockGetDirector.mockResolvedValue(loggedInAs(otherUserId));

      const response = await GET(getRequest(userId), ctx(userId));
      const body = await response.json();

      expect(response.status).toBe(403);
      expect(body).toEqual({
        error: "not authorized",
        details: "a director can only get their own tmnts",
      });
      expect(prismaMock.tmnt.findMany).not.toHaveBeenCalled();
    });

    it("should apply the same owner rule to admins", async () => {
      mockGetDirector.mockResolvedValue(loggedInAs(otherUserId, "ADMIN"));

      const response = await GET(getRequest(userId), ctx(userId));

      expect(response.status).toBe(403);
      expect(prismaMock.tmnt.findMany).not.toHaveBeenCalled();
    });

    it("should check the user_id format before the owner", async () => {
      // an invalid id is a 404 for everyone, not a 403
      mockGetDirector.mockResolvedValue(loggedInAs(otherUserId));

      const response = await GET(getRequest("test"), ctx("test"));

      expect(response.status).toBe(404);
    });

    it("should return 401 when not logged in", async () => {
      mockGetDirector.mockResolvedValue(notLoggedIn());

      const response = await GET(getRequest(userId), ctx(userId));
      const body = await response.json();

      expect(response.status).toBe(401);
      expect(body).toEqual({ message: "not logged in" });
      expect(prismaMock.tmnt.findMany).not.toHaveBeenCalled();
    });

    it("should return 403 when the user is not a director or admin", async () => {
      mockGetDirector.mockResolvedValue(notAuthorized());

      const response = await GET(getRequest(userId), ctx(userId));
      const body = await response.json();

      expect(response.status).toBe(403);
      expect(body).toEqual({ message: "not authorized" });
      expect(prismaMock.tmnt.findMany).not.toHaveBeenCalled();
    });

    it("should check auth before validating the user_id", async () => {
      mockGetDirector.mockResolvedValue(notLoggedIn());

      const response = await GET(getRequest("test"), ctx("test"));

      // 401, not 404: auth runs first
      expect(response.status).toBe(401);
    });

    it("should return 500 when the database throws", async () => {
      prismaMock.tmnt.findMany.mockRejectedValue(new Error("connection failed"));

      const response = await GET(getRequest(userId), ctx(userId));
      const body = await response.json();

      expect(response.status).toBe(500);
      expect(body).toEqual({ message: "error getting tmnts for user - connection failed" });
    });

    it("should return 404 for a Prisma 'record not found' error", async () => {
      // standardCatchReturn only checks err.code, so a plain object works
      prismaMock.tmnt.findMany.mockRejectedValue({ code: "P2025" });

      const response = await GET(getRequest(userId), ctx(userId));
      const body = await response.json();

      expect(response.status).toBe(404);
      expect(body).toEqual({ message: "error getting tmnts for user" });
    });
  });
});
