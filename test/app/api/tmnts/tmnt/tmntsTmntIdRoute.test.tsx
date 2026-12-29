/**
 * @jest-environment node
 */
// test/app/api/tmnts/tmnt/tmntsTmntIdRoute.test.tsx
// Tests for src/app/api/tmnts/tmnt/[id]/route.ts using mocked prisma and auth.
// No database or server needed.
//
// Only the tmnt's owner can delete it. DELETE runs an interactive
// transaction: prisma.$transaction(async (tx) => ...). It reads the tmnt's
// owner (tmnt.findUnique), then deletes it (tmnt.deleteMany).
// Here $transaction calls that function with `txClient`, a wrapper around
// prismaMock that records every call made through it in `txCalls`, so the
// tests can check both calls go through the transaction, in order.
import { NextResponse } from "next/server";
import { DELETE } from "@/app/api/tmnts/tmnt/[id]/route";
import { prismaMock } from "../../../../prismaMock";
import { getDirector } from "@/lib/auth/guards";
import type { DirectorAuth } from "@/lib/auth/guards";

// Replace the auth check with a mock function each test can control
jest.mock("@/lib/auth/guards", () => ({
  getDirector: jest.fn(),
}));
const mockGetDirector = getDirector as jest.MockedFunction<typeof getDirector>;

// The URL only needs to be valid; the route reads the id from params, not the URL
const url = "http://localhost:3000/api/tmnts/tmnt";

// Next.js passes route params as a Promise; this builds the 2nd argument
const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

// builds the DELETE request for a tmnt
const deleteRequest = (id: string) =>
  new Request(`${url}/${id}`, { method: "DELETE" });

const toDelTmntId = "tmt_e134ac14c5234d708d26037ae812ac33";
const notFoundId = "tmt_01234567890123456789012345678901"; // valid format, not in "db"
const nonTmntId = "evt_01234567890123456789012345678901"; // valid format, wrong table

const directorId = "usr_5bcefb5d314fff1ff5da6521a2fa7bde";
const otherUserId = "usr_0123456789abcdef0123456789abcdef";

// what getDirector returns
const loggedInAs = (userId: string, role = "DIRECTOR"): DirectorAuth => ({
  ok: true,
  userId,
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

// ---- transaction client ----

// names of the prisma calls made through the transaction client, in order
let txCalls: string[] = [];

// prismaMock, but every model method call is recorded in txCalls first.
// If the route used `prisma.x` instead of `tx.x` inside the transaction,
// the call would still reach prismaMock but would NOT be in txCalls.
const txClient = new Proxy(prismaMock, {
  get(target, model) {
    const delegate = (target as unknown as Record<string | symbol, unknown>)[model];
    if (typeof model !== "string" || model.startsWith("$") || delegate == null) {
      return delegate;
    }
    return new Proxy(delegate as object, {
      get(d, method) {
        const fn = (d as Record<string | symbol, unknown>)[method];
        if (typeof fn !== "function") return fn;
        return (...args: unknown[]) => {
          txCalls.push(`${model}.${String(method)}`);
          return (fn as (...a: unknown[]) => unknown)(...args);
        };
      },
    });
  },
});

beforeEach(() => {
  mockGetDirector.mockReset();
  txCalls = [];

  // default for every test: the owner of the tmnt is logged in, and the
  // tmnt is in the database
  mockGetDirector.mockResolvedValue(loggedInAs(directorId));
  prismaMock.tmnt.findUnique.mockResolvedValue({ user_id: directorId } as never);
  prismaMock.tmnt.deleteMany.mockResolvedValue({ count: 1 });

  // interactive transaction: run the route's function with the recording client
  (prismaMock.$transaction as unknown as jest.Mock).mockImplementation(
    async (fn: (tx: unknown) => Promise<unknown>) => fn(txClient)
  );
});

describe("Tmnts - API: /api/tmnts/tmnt/:id", () => {
  describe("DELETE by ID", () => {
    it("should delete the logged-in director's tmnt by ID", async () => {
      const response = await DELETE(deleteRequest(toDelTmntId), ctx(toDelTmntId));
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body).toEqual({ count: 1 });
      expect(prismaMock.tmnt.deleteMany).toHaveBeenCalledTimes(1);
    });

    it("should look up the owner, then delete, both inside the transaction", async () => {
      await DELETE(deleteRequest(toDelTmntId), ctx(toDelTmntId));

      expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);
      expect(txCalls).toEqual(["tmnt.findUnique", "tmnt.deleteMany"]);
      expect(prismaMock.tmnt.findUnique).toHaveBeenCalledWith({
        where: { id: toDelTmntId },
        select: { user_id: true },
      });
    });

    it("should only delete a tmnt owned by the logged-in user", async () => {
      await DELETE(deleteRequest(toDelTmntId), ctx(toDelTmntId));

      // the owner is in the delete's where too, not only in the check
      expect(prismaMock.tmnt.deleteMany).toHaveBeenCalledWith({
        where: { id: toDelTmntId, user_id: directorId },
      });
    });

    it("should return 404 and delete nothing when the tmnt is not found", async () => {
      prismaMock.tmnt.findUnique.mockResolvedValue(null);

      const response = await DELETE(deleteRequest(notFoundId), ctx(notFoundId));
      const body = await response.json();

      expect(response.status).toBe(404);
      expect(body).toEqual({ error: "not found" });
      expect(prismaMock.tmnt.deleteMany).not.toHaveBeenCalled();
    });

    it("should return 403 and delete nothing when the tmnt belongs to another user", async () => {
      prismaMock.tmnt.findUnique.mockResolvedValue({ user_id: otherUserId } as never);

      const response = await DELETE(deleteRequest(toDelTmntId), ctx(toDelTmntId));
      const body = await response.json();

      expect(response.status).toBe(403);
      expect(body).toEqual({
        error: "not authorized",
        details: "this tmnt belongs to another user",
      });
      expect(txCalls).toEqual(["tmnt.findUnique"]);
      expect(prismaMock.tmnt.deleteMany).not.toHaveBeenCalled();
    });

    it("should apply the same owner rule to admins", async () => {
      mockGetDirector.mockResolvedValue(loggedInAs(directorId, "ADMIN"));
      prismaMock.tmnt.findUnique.mockResolvedValue({ user_id: otherUserId } as never);

      const response = await DELETE(deleteRequest(toDelTmntId), ctx(toDelTmntId));

      expect(response.status).toBe(403);
      expect(prismaMock.tmnt.deleteMany).not.toHaveBeenCalled();
    });

    it("should return 404 when the tmnt is gone by the time of the delete", async () => {
      // e.g. deleted, or given to another user, by another request after the
      // owner check: the delete matches nothing
      prismaMock.tmnt.deleteMany.mockResolvedValue({ count: 0 });

      const response = await DELETE(deleteRequest(toDelTmntId), ctx(toDelTmntId));
      const body = await response.json();

      expect(response.status).toBe(404);
      expect(body).toEqual({ error: "not found" });
    });

    it.each([
      { desc: "ID is invalid", id: "test" },
      { desc: "ID is valid, but not a tmnt ID", id: nonTmntId },
      { desc: "ID is empty", id: "" },
    ])("should return 404 when $desc", async ({ id }) => {
      const response = await DELETE(deleteRequest(id), ctx(id));
      const body = await response.json();

      expect(response.status).toBe(404);
      expect(body).toEqual({ error: "invalid request" });
      // invalid ids are rejected before the database is called
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
      expect(prismaMock.tmnt.deleteMany).not.toHaveBeenCalled();
    });

    it("should return 401 when not logged in", async () => {
      mockGetDirector.mockResolvedValue(notLoggedIn());

      const response = await DELETE(deleteRequest(toDelTmntId), ctx(toDelTmntId));
      const body = await response.json();

      expect(response.status).toBe(401);
      expect(body).toEqual({ message: "not logged in" });
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it("should return 403 when the user is not a director or admin", async () => {
      mockGetDirector.mockResolvedValue(notAuthorized());

      const response = await DELETE(deleteRequest(toDelTmntId), ctx(toDelTmntId));
      const body = await response.json();

      expect(response.status).toBe(403);
      expect(body).toEqual({ message: "not authorized" });
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it("should check auth before validating the ID", async () => {
      mockGetDirector.mockResolvedValue(notLoggedIn());

      const response = await DELETE(deleteRequest("test"), ctx("test"));

      // 401, not 404: auth runs first
      expect(response.status).toBe(401);
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it("should return 500 when the database throws", async () => {
      prismaMock.tmnt.deleteMany.mockRejectedValue(new Error("connection failed"));

      const response = await DELETE(deleteRequest(toDelTmntId), ctx(toDelTmntId));
      const body = await response.json();

      expect(response.status).toBe(500);
      expect(body).toEqual({ message: "error deleting tmnt - connection failed" });
    });

    it("should return 500 when the owner lookup throws", async () => {
      prismaMock.tmnt.findUnique.mockRejectedValue(new Error("connection failed"));

      const response = await DELETE(deleteRequest(toDelTmntId), ctx(toDelTmntId));

      expect(response.status).toBe(500);
      expect(prismaMock.tmnt.deleteMany).not.toHaveBeenCalled();
    });

    it("should return 409 for a Prisma foreign key error", async () => {
      // e.g. child rows reference the tmnt and the relation does not cascade;
      // standardCatchReturn only checks err.code, so a plain object works
      prismaMock.tmnt.deleteMany.mockRejectedValue({ code: "P2003" });

      const response = await DELETE(deleteRequest(toDelTmntId), ctx(toDelTmntId));
      const body = await response.json();

      expect(response.status).toBe(409);
      expect(body).toEqual({ message: "error deleting tmnt" });
    });
  });
});
