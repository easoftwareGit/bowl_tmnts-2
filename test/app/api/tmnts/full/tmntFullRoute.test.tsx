/**
 * @jest-environment node
 */
// test/app/api/tmnts/full/tmntFullRoute.test.tsx
// Tests for src/app/api/tmnts/full/[id]/route.ts using mocked prisma and auth.
// No database or server needed.
//
// PUT runs an interactive transaction: prisma.$transaction(async (tx) => ...).
// Here $transaction calls that function with `txClient`, a wrapper around
// prismaMock that records the name of every call made through it (e.g.
// "tmnt.deleteMany") in `txCalls`. So the tests can check that every read
// and write goes through the transaction, and in what order.
//
// Ownership: only the tmnt's owner can PUT it. Inside the transaction PUT
// reads the existing tmnt's user_id (tmnt.findUnique) and rolls back if it
// belongs to someone else. tmnt.user_id in the body must also be the
// logged-in user's id.
//
// Stage rows are managed independently of the tmnt (created by the client
// after a NEW tmnt is saved, changed by the stage routes). PUT reads the
// existing stage rows INSIDE the transaction (stage.findMany) and re-creates
// them unchanged after the squads (stage.createMany). The stage sent in the
// request body is never written.
//
// sanitizeFullTmnt, validateFullTmnt and tmntFullDataForPrisma are the REAL
// functions, so the request body must be valid full tmnt data (mockTmntFullData).
import { NextResponse } from "next/server";
import { GET, PUT } from "@/app/api/tmnts/full/[id]/route";
import { prismaMock } from "../../../../prismaMock";
import { getDirector } from "@/lib/auth/guards";
import type { DirectorAuth } from "@/lib/auth/guards";
import { tmntFullDataForPrisma } from "@/app/api/tmnts/tmntDataForPrisma";
import type { tmntFullType } from "@/lib/types/types";
import { mockTmntFullData } from "../../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import { Prisma, SquadStage } from "@prisma/client";
import { ErrorCode } from "@/lib/enums/enums";
import { cloneDeep } from "lodash";

// Replace the auth check with a mock function each test can control
jest.mock("@/lib/auth/guards", () => ({
  getDirector: jest.fn(),
}));
const mockGetDirector = getDirector as jest.MockedFunction<typeof getDirector>;

// Keep the real tmntFullDataForPrisma, but wrap it in a jest.fn so a test
// can make it return { ok: false, error } (the route's "invalid tmnt data"
// 422 branch) or change what it converted
jest.mock("@/app/api/tmnts/tmntDataForPrisma", () => {
  const actual = jest.requireActual("@/app/api/tmnts/tmntDataForPrisma");
  return { ...actual, tmntFullDataForPrisma: jest.fn() };
});
const mockTmntFullDataForPrisma = tmntFullDataForPrisma as jest.MockedFunction<
  typeof tmntFullDataForPrisma
>;
const actualTmntFullDataForPrisma = jest.requireActual(
  "@/app/api/tmnts/tmntDataForPrisma"
).tmntFullDataForPrisma as typeof tmntFullDataForPrisma;

// The URL only needs to be valid; the route reads the id from params, not the URL
const url = "http://localhost:3000/api/tmnts/full";

// Next.js passes route params as a Promise; this builds the 2nd argument
const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

const getRequest = (id: string) => new Request(`${url}/${id}`);

// builds the PUT request with a JSON body
const putRequest = (id: string, body: unknown) =>
  new Request(`${url}/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  });

const tmntId = mockTmntFullData.tmnt.id;
const otherTmntId = "tmt_01234567890123456789012345678901"; // valid format, different tmnt
const nonTmntId = "evt_01234567890123456789012345678901"; // valid format, wrong table

// the logged-in director owns the mock tmnt
const directorId = mockTmntFullData.tmnt.user_id;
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

// valid full tmnt data with no brkt refunds, so each test starts from a
// known state
const baseTmnt = (): tmntFullType => {
  const data = cloneDeep(mockTmntFullData);
  data.brktEntries.forEach((be) => {
    be.num_refunds = 0;
  });
  return data;
};

// a stage row as stage.findMany returns it from the database
const setAt = new Date("2026-10-01T10:00:00.000Z");
const dbStageRow = (squadId: string, overrides: Record<string, unknown> = {}) => ({
  id: "stg_0123456789abcdef0123456789abcdef",
  squad_id: squadId,
  stage: SquadStage.DEFINE,
  stage_set_at: setAt,
  scores_started_at: null,
  stage_override_enabled: false,
  stage_override_at: null,
  stage_override_reason: "",
  ...overrides,
});

// first argument of the first call to a mock, typed loosely for checking
const firstArg = (fn: unknown) => (fn as jest.Mock).mock.calls[0][0];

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

// every prisma call PUT makes, in route order
const readCalls = ["tmnt.findUnique", "stage.findMany"];
const fixedWrites = [
  "tmnt.deleteMany",
  "tmnt.create",
  "event.createMany",
  "div.createMany",
  "squad.createMany",
  "stage.createMany",
  "lane.createMany",
  "pot.createMany",
  "brkt.createMany",
  "elim.createMany",
  "player.createMany",
  "div_Entry.createMany",
  "pot_Entry.createMany",
  "elim_Entry.createMany",
  "money.createMany",
];
const lastWrites = ["one_Brkt.createMany", "brkt_Seed.createMany"];

// every write method PUT may use
const writeMocks = (): unknown[] => [
  prismaMock.tmnt.deleteMany,
  prismaMock.tmnt.create,
  prismaMock.event.createMany,
  prismaMock.div.createMany,
  prismaMock.squad.createMany,
  prismaMock.stage.createMany,
  prismaMock.lane.createMany,
  prismaMock.pot.createMany,
  prismaMock.brkt.createMany,
  prismaMock.elim.createMany,
  prismaMock.player.createMany,
  prismaMock.div_Entry.createMany,
  prismaMock.pot_Entry.createMany,
  prismaMock.elim_Entry.createMany,
  prismaMock.money.createMany,
  prismaMock.brkt_Entry.createMany,
  prismaMock.brkt_Entry.create,
  prismaMock.one_Brkt.createMany,
  prismaMock.brkt_Seed.createMany,
];

const expectNoWrites = () => {
  writeMocks().forEach((fn) => expect(fn).not.toHaveBeenCalled());
};

beforeEach(() => {
  // these jest.fn mocks are not reset by prismaMock, so clear their calls
  // (and any leftover mock...Once values) before each test
  mockGetDirector.mockReset();
  mockTmntFullDataForPrisma.mockReset();
  txCalls = [];

  // default for every test: the owner of the mock tmnt is logged in
  mockGetDirector.mockResolvedValue(loggedInAs(directorId));
  mockTmntFullDataForPrisma.mockImplementation(actualTmntFullDataForPrisma);

  // default: the tmnt exists and belongs to the logged-in director
  prismaMock.tmnt.findUnique.mockResolvedValue({ user_id: directorId } as never);
  // default: no stage rows yet
  prismaMock.stage.findMany.mockResolvedValue([]);
  // interactive transaction: run the route's function with the recording client
  (prismaMock.$transaction as unknown as jest.Mock).mockImplementation(
    async (fn: (tx: unknown) => Promise<unknown>) => fn(txClient)
  );
});

describe("Tmnts - API: /api/tmnts/full/:id", () => {
  describe("GET", () => {
    // what findUnique returns; only needs to round trip through JSON
    const dbTmntFull = {
      id: tmntId,
      tmnt_name: mockTmntFullData.tmnt.tmnt_name,
      bowl: { id: mockTmntFullData.tmnt.bowl_id },
      events: [],
      divs: [],
    };

    it("should GET without checking auth", async () => {
      prismaMock.tmnt.findUnique.mockResolvedValue(dbTmntFull as never);
      mockGetDirector.mockResolvedValue(notLoggedIn());

      const response = await GET(getRequest(tmntId), ctx(tmntId));

      // GET is public; only PUT requires a director
      expect(response.status).toBe(200);
      expect(mockGetDirector).not.toHaveBeenCalled();
    });

    it("should GET full tmnt data", async () => {
      prismaMock.tmnt.findUnique.mockResolvedValue(dbTmntFull as never);

      const response = await GET(getRequest(tmntId), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.tmntFullData).toEqual(dbTmntFull);
      expect(prismaMock.tmnt.findUnique).toHaveBeenCalledTimes(1);
    });

    it("should query by id and include all child tables in sort order", async () => {
      prismaMock.tmnt.findUnique.mockResolvedValue(dbTmntFull as never);

      await GET(getRequest(tmntId), ctx(tmntId));

      const args = firstArg(prismaMock.tmnt.findUnique);
      expect(args.where).toEqual({ id: tmntId });
      expect(args.include.bowl).toBe(true);

      // events -> squads -> lanes, players, moneys, stage
      const squads = args.include.events.include.squads;
      expect(squads.orderBy).toEqual({ sort_order: "asc" });
      expect(squads.include.lanes.orderBy).toEqual({ lane_number: "asc" });
      expect(squads.include.players.orderBy).toEqual([
        { squad_id: "asc" },
        { lane: "asc" },
        { position: "asc" },
      ]);
      expect(squads.include.moneys.orderBy).toEqual({ sort_order: "asc" });
      expect(squads.include.stage).toBe(true);

      // divs -> brkts, div_entries, elims, pots
      const divs = args.include.divs;
      expect(divs.orderBy).toEqual({ sort_order: "asc" });
      expect(divs.include.brkts.orderBy).toEqual({ sort_order: "asc" });
      expect(divs.include.brkts.include.brkt_entries).toEqual({
        include: { brkt_refunds: true },
      });
      expect(divs.include.brkts.include.one_brkts).toEqual({
        include: { brkt_seeds: true },
      });
      expect(divs.include.div_entries.select).toEqual(
        expect.objectContaining({
          id: true,
          squad_id: true,
          div_id: true,
          player_id: true,
          fee: true,
          player: { select: { average: true } },
          div: { select: { hdcp_from: true, int_hdcp: true, hdcp_per: true } },
        })
      );
      expect(divs.include.elims).toEqual({
        include: { elim_entries: true },
        orderBy: { sort_order: "asc" },
      });
      expect(divs.include.pots).toEqual({
        include: { pot_entries: true },
        orderBy: { sort_order: "asc" },
      });
    });

    it.each([
      { desc: "ID is invalid", id: "test" },
      { desc: "ID is valid, but not a tmnt ID", id: nonTmntId },
      { desc: "ID is empty", id: "" },
    ])("should return 404 when $desc", async ({ id }) => {
      const response = await GET(getRequest(id), ctx(id));
      const body = await response.json();

      expect(response.status).toBe(404);
      expect(body).toEqual({ error: "invalid request" });
      expect(prismaMock.tmnt.findUnique).not.toHaveBeenCalled();
    });

    it("should return 404 when the tmnt is not found", async () => {
      prismaMock.tmnt.findUnique.mockResolvedValue(null);

      const response = await GET(getRequest(otherTmntId), ctx(otherTmntId));
      const body = await response.json();

      expect(response.status).toBe(404);
      expect(body).toEqual({ error: "not found" });
    });

    describe("database errors", () => {
      let consoleErrorSpy: jest.SpyInstance;

      beforeEach(() => {
        // the route logs errors; keep the test output clean
        consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => undefined);
      });

      afterEach(() => {
        consoleErrorSpy.mockRestore();
      });

      it("should return 500 with a generic message when prisma throws", async () => {
        prismaMock.tmnt.findUnique.mockRejectedValue(new Error("connection failed"));

        const response = await GET(getRequest(tmntId), ctx(tmntId));
        const body = await response.json();

        expect(response.status).toBe(500);
        expect(body).toEqual({ error: "server error" });
      });

      it("should not send database error details to the caller", async () => {
        prismaMock.tmnt.findUnique.mockRejectedValue(
          new Error(
            "Invalid `prisma.tmnt.findUnique()` invocation: Can't reach database server at `db.internal:5432`"
          )
        );

        const response = await GET(getRequest(tmntId), ctx(tmntId));
        const text = await response.text();

        expect(text).not.toContain("prisma");
        expect(text).not.toContain("db.internal");
        expect(text).not.toContain("5432");
      });

      it("should log the database error on the server", async () => {
        const dbError = new Error("connection failed");
        prismaMock.tmnt.findUnique.mockRejectedValue(dbError);

        await GET(getRequest(tmntId), ctx(tmntId));

        expect(consoleErrorSpy).toHaveBeenCalledWith(
          "Error getting tmnt full data",
          dbError
        );
      });

      it("should return 500 for a Prisma error with a code", async () => {
        prismaMock.tmnt.findUnique.mockRejectedValue({ code: "P2025" });

        const response = await GET(getRequest(tmntId), ctx(tmntId));
        const body = await response.json();

        expect(response.status).toBe(500);
        expect(body).toEqual({ error: "server error" });
      });
    });
  });

  describe("PUT - auth", () => {
    it("should return 401 when not logged in", async () => {
      mockGetDirector.mockResolvedValue(notLoggedIn());

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(401);
      expect(body).toEqual({ message: "not logged in" });
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it("should return 403 when the user is not a director or admin", async () => {
      mockGetDirector.mockResolvedValue(notAuthorized());

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(403);
      expect(body).toEqual({ message: "not authorized" });
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it("should check auth before validating the ID", async () => {
      mockGetDirector.mockResolvedValue(notLoggedIn());

      const response = await PUT(putRequest("test", baseTmnt()), ctx("test"));

      // 401, not 404: auth runs first
      expect(response.status).toBe(401);
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });
  });

  describe("PUT - ownership", () => {
    it("should return 403 when tmnt.user_id in the body is another user", async () => {
      const tmnt = baseTmnt();
      tmnt.tmnt.user_id = otherUserId;

      const response = await PUT(putRequest(tmntId, tmnt), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(403);
      expect(body).toEqual({
        error: "not authorized",
        details: "tmnt.user_id must be the id of the logged-in user",
      });
      // rejected before the transaction starts
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it("should return 403 when the body is someone else's tmnt, saved as theirs", async () => {
      // another director, sending the owner's tmnt unchanged
      mockGetDirector.mockResolvedValue(loggedInAs(otherUserId));

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(response.status).toBe(403);
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it("should return 403 and write nothing when the existing tmnt belongs to another user", async () => {
      // body says the logged-in director owns it, but the database says otherwise
      prismaMock.tmnt.findUnique.mockResolvedValue({ user_id: otherUserId } as never);

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(403);
      expect(body).toEqual({
        error: "not authorized",
        details: "this tmnt belongs to another user",
      });
      expect(txCalls).toEqual(["tmnt.findUnique"]);
      expect(prismaMock.stage.findMany).not.toHaveBeenCalled();
      expectNoWrites();
    });

    it("should apply the same owner rule to admins", async () => {
      mockGetDirector.mockResolvedValue(loggedInAs(directorId, "ADMIN"));
      prismaMock.tmnt.findUnique.mockResolvedValue({ user_id: otherUserId } as never);

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(response.status).toBe(403);
      expectNoWrites();
    });

    it("should check ownership inside the transaction, by tmnt id", async () => {
      await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(txCalls[0]).toBe("tmnt.findUnique");
      expect(prismaMock.tmnt.findUnique).toHaveBeenCalledWith({
        where: { id: tmntId },
        select: { user_id: true },
      });
    });

    it("should let the owner replace their existing tmnt", async () => {
      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(response.status).toBe(200);
      expect(prismaMock.tmnt.deleteMany).toHaveBeenCalledWith({ where: { id: tmntId } });
    });

    it("should create a new tmnt for the logged-in director", async () => {
      // tmnt is not in the database yet
      prismaMock.tmnt.findUnique.mockResolvedValue(null);

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(response.status).toBe(200);
      expect(firstArg(prismaMock.tmnt.create).data.user_id).toBe(directorId);
    });

    it("should save the tmnt with the logged-in director's id as user_id", async () => {
      await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(firstArg(prismaMock.tmnt.create).data.user_id).toBe(directorId);
    });
  });

  describe("PUT - invalid requests", () => {
    it.each([
      { desc: "ID is invalid", id: "test" },
      { desc: "ID is valid, but not a tmnt ID", id: nonTmntId },
      { desc: "ID is empty", id: "" },
    ])("should return 404 when $desc", async ({ id }) => {
      const response = await PUT(putRequest(id, baseTmnt()), ctx(id));
      const body = await response.json();

      expect(response.status).toBe(404);
      expect(body).toEqual({ error: "invalid request" });
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it("should return 400 when the body is not valid JSON", async () => {
      const request = new Request(`${url}/${tmntId}`, {
        method: "PUT",
        body: "{ not json",
        headers: { "Content-Type": "application/json" },
      });

      const response = await PUT(request, ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body).toEqual({ error: "invalid request body" });
      expect(mockTmntFullDataForPrisma).not.toHaveBeenCalled();
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it("should return 400 when the body is empty", async () => {
      const request = new Request(`${url}/${tmntId}`, { method: "PUT" });

      const response = await PUT(request, ctx(tmntId));

      expect(response.status).toBe(400);
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it.each([
      { desc: "null", body: null },
      { desc: "a string", body: "tmnt" },
      { desc: "a number", body: 123 },
      { desc: "an array", body: [] },
    ])("should return 400 when the body is $desc", async ({ body: reqBody }) => {
      const response = await PUT(putRequest(tmntId, reqBody), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body).toEqual({ error: "invalid request body" });
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it("should return 422 with a clear message when the URL id does not match tmnt.id", async () => {
      const response = await PUT(
        putRequest(otherTmntId, baseTmnt()),
        ctx(otherTmntId)
      );
      const body = await response.json();

      expect(response.status).toBe(422);
      expect(body).toEqual({
        error: "tmnt id mismatch",
        details: `tmnt.id in the request body (${tmntId}) does not match the tmnt id in the URL (${otherTmntId})`,
      });
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    // same invalid data as the integration test
    it.each([
      {
        desc: "invalid tmnt data",
        change: (d: tmntFullType) => { d.tmnt.tmnt_name = ""; },
      },
      {
        desc: "max_score_300 is not a boolean",
        change: (d: tmntFullType) => {
          d.tmnt.max_score_300 = "true" as unknown as boolean;
        },
      },
      {
        desc: "max_score_300 is null",
        change: (d: tmntFullType) => {
          d.tmnt.max_score_300 = null as unknown as boolean;
        },
      },
      {
        desc: "no events",
        change: (d: tmntFullType) => { d.events = []; },
      },
      {
        desc: "invalid events",
        change: (d: tmntFullType) => { d.events[0].id = "invalid"; },
      },
      {
        desc: "no divs",
        change: (d: tmntFullType) => { d.divs = []; },
      },
      {
        desc: "invalid divs",
        change: (d: tmntFullType) => { d.divs[0].id = "invalid"; },
      },
      {
        desc: "no squads",
        change: (d: tmntFullType) => { d.squads = []; },
      },
      {
        desc: "invalid squads",
        change: (d: tmntFullType) => { d.squads[0].id = "invalid"; },
      },
      // validateFullTmnt still checks the stage in the body, even though
      // PUT no longer writes it. If stage validation is removed from
      // validateFullTmnt, delete these two cases.
      {
        desc: "no stage",
        change: (d: tmntFullType) => {
          d.stage = null as unknown as tmntFullType["stage"];
        },
      },
      {
        desc: "invalid stage",
        change: (d: tmntFullType) => { d.stage.id = "invalid"; },
      },
      {
        desc: "no lanes",
        change: (d: tmntFullType) => { d.lanes = []; },
      },
      {
        desc: "invalid lanes",
        change: (d: tmntFullType) => { d.lanes[0].id = "invalid"; },
      },
      {
        desc: "invalid pots",
        change: (d: tmntFullType) => { d.pots[0].id = "invalid"; },
      },
      {
        desc: "invalid brkts",
        change: (d: tmntFullType) => { d.brkts[0].id = "invalid"; },
      },
      {
        desc: "invalid elims",
        change: (d: tmntFullType) => { d.elims[0].id = "invalid"; },
      },
      {
        desc: "invalid divEntries",
        change: (d: tmntFullType) => { d.divEntries[0].id = "invalid"; },
      },
      {
        desc: "invalid potEntries",
        change: (d: tmntFullType) => { d.potEntries[0].id = "invalid"; },
      },
      {
        desc: "invalid elimEntries",
        change: (d: tmntFullType) => { d.elimEntries[0].id = "invalid"; },
      },
      {
        desc: "invalid brktEntries",
        change: (d: tmntFullType) => { d.brktEntries[0].id = "invalid"; },
      },
      {
        desc: "invalid oneBrkts",
        change: (d: tmntFullType) => { d.oneBrkts[0].id = "invalid"; },
      },
      {
        desc: "invalid moneys",
        change: (d: tmntFullType) => { d.moneys[0].id = "invalid"; },
      },
    ])("should return 422 with $desc", async ({ change }) => {
      const invalid = baseTmnt();
      change(invalid);

      const response = await PUT(putRequest(tmntId, invalid), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(422);
      expect(body.error).toBe("validation failed");
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });
  });

  describe("PUT - invalid moneys", () => {
    // index of a money row with each kind of optional parent in the mock
    const potMoneyIdx = mockTmntFullData.moneys.findIndex((m) => m.pot_id);
    const brktMoneyIdx = mockTmntFullData.moneys.findIndex((m) => m.brkt_id);
    const elimMoneyIdx = mockTmntFullData.moneys.findIndex((m) => m.elim_id);

    it("mock data has money rows for pots, brkts and elims", () => {
      expect(potMoneyIdx).toBeGreaterThanOrEqual(0);
      expect(brktMoneyIdx).toBeGreaterThanOrEqual(0);
      expect(elimMoneyIdx).toBeGreaterThanOrEqual(0);
    });

    it.each([
      {
        desc: "a bad category",
        change: (d: tmntFullType) => { d.moneys[0].category = "BAD" as never; },
        errorCode: "MISSING_DATA", // sanitized to blank
      },
      {
        desc: "a bad flow",
        change: (d: tmntFullType) => { d.moneys[0].flow = "BAD" as never; },
        errorCode: "MISSING_DATA", // sanitized to blank
      },
      {
        desc: "a negative amount",
        change: (d: tmntFullType) => { d.moneys[0].amount = -1; },
        errorCode: "INVALID_DATA",
      },
      {
        desc: "both pot_id and brkt_id",
        change: (d: tmntFullType) => {
          d.moneys[potMoneyIdx].brkt_id = mockTmntFullData.brkts[0].id;
        },
        errorCode: "INVALID_DATA",
      },
      {
        desc: "a pot_id not in the tmnt",
        change: (d: tmntFullType) => {
          d.moneys[potMoneyIdx].pot_id = "pot_99999999999999999999999999999999";
        },
        errorCode: "MISSING_DATA",
      },
      {
        desc: "a brkt_id not in the tmnt",
        change: (d: tmntFullType) => {
          d.moneys[brktMoneyIdx].brkt_id = "brk_99999999999999999999999999999999";
        },
        errorCode: "MISSING_DATA",
      },
      {
        desc: "an elim_id not in the tmnt",
        change: (d: tmntFullType) => {
          d.moneys[elimMoneyIdx].elim_id = "elm_99999999999999999999999999999999";
        },
        errorCode: "MISSING_DATA",
      },
      {
        desc: "an event_id not in the tmnt",
        change: (d: tmntFullType) => {
          d.moneys[0].event_id = "evt_99999999999999999999999999999999";
        },
        errorCode: "MISSING_DATA",
      },
    ])("should return 422 for a money row with $desc", async ({ change, errorCode }) => {
      const invalid = baseTmnt();
      change(invalid);

      const response = await PUT(putRequest(tmntId, invalid), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(422);
      expect(body.error).toBe("validation failed");
      expect(body.details.errorTable).toBe("moneys");
      expect(body.details.errorCode).toBe(
        ErrorCode[errorCode as keyof typeof ErrorCode]
      );
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it.each(["moneys", "events", "pots"] as const)(
      "should return 422, not 500, when the body has no %s",
      async (key) => {
        const invalid = baseTmnt() as unknown as Record<string, unknown>;
        delete invalid[key];

        const response = await PUT(putRequest(tmntId, invalid), ctx(tmntId));
        const body = await response.json();

        expect(response.status).toBe(422);
        expect(body.error).toBe("validation failed");
        expect(prismaMock.$transaction).not.toHaveBeenCalled();
      },
    );

    it("should return 422, not 500, when the body is an empty object", async () => {
      const response = await PUT(putRequest(tmntId, {}), ctx(tmntId));

      expect(response.status).toBe(422);
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });
  });

  describe("PUT - conversion for prisma fails", () => {
    // what tmntFullDataForPrisma reports for a bad row: a string naming the
    // collection, index and id. The route passes it through as "details".
    const conversionError = `brktEntries[0] (id ${mockTmntFullData.brktEntries[0].id}): invalid time_stamp`;
    const conversionFailed = () =>
      mockTmntFullDataForPrisma.mockReturnValueOnce({
        ok: false,
        error: conversionError,
      });

    it("should return 422 with the conversion error as details", async () => {
      conversionFailed();

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(422);
      expect(body).toEqual({ error: "invalid tmnt data", details: conversionError });
    });

    it("should not start the transaction", async () => {
      conversionFailed();

      await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it("should convert the sanitized, validated data", async () => {
      await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      // called once, after validation passed, with the tmnt from the body
      expect(mockTmntFullDataForPrisma).toHaveBeenCalledTimes(1);
      expect(firstArg(mockTmntFullDataForPrisma).tmnt.id).toBe(tmntId);
    });
  });

  describe("PUT - success", () => {
    it("should PUT (replace) a full tmnt, all child, grandchild tables", async () => {
      const tmnt = baseTmnt();

      const response = await PUT(putRequest(tmntId, tmnt), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body).toEqual({ success: true });
      expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);

      // delete the tmnt (cascades to all children), then re-create it all
      expect(prismaMock.tmnt.deleteMany).toHaveBeenCalledWith({
        where: { id: tmntId },
      });
      expect(firstArg(prismaMock.tmnt.create).data).toEqual(
        expect.objectContaining({
          id: tmntId,
          tmnt_name: tmnt.tmnt.tmnt_name,
        })
      );
      expect(firstArg(prismaMock.event.createMany).data).toHaveLength(tmnt.events.length);
      expect(firstArg(prismaMock.div.createMany).data).toHaveLength(tmnt.divs.length);
      expect(firstArg(prismaMock.squad.createMany).data).toHaveLength(tmnt.squads.length);
      expect(firstArg(prismaMock.lane.createMany).data).toHaveLength(tmnt.lanes.length);
      expect(firstArg(prismaMock.pot.createMany).data).toHaveLength(tmnt.pots.length);
      expect(firstArg(prismaMock.brkt.createMany).data).toHaveLength(tmnt.brkts.length);
      expect(firstArg(prismaMock.elim.createMany).data).toHaveLength(tmnt.elims.length);
      expect(firstArg(prismaMock.player.createMany).data).toHaveLength(tmnt.players.length);
      expect(firstArg(prismaMock.div_Entry.createMany).data).toHaveLength(
        tmnt.divEntries.length
      );
      expect(firstArg(prismaMock.pot_Entry.createMany).data).toHaveLength(
        tmnt.potEntries.length
      );
      expect(firstArg(prismaMock.elim_Entry.createMany).data).toHaveLength(
        tmnt.elimEntries.length
      );
      expect(firstArg(prismaMock.money.createMany).data).toHaveLength(tmnt.moneys.length);
      expect(firstArg(prismaMock.one_Brkt.createMany).data).toHaveLength(
        tmnt.oneBrkts.length
      );
      expect(firstArg(prismaMock.brkt_Seed.createMany).data).toHaveLength(
        tmnt.brktSeeds.length
      );
    });

    it.each([true, false])("should save tmnt max_score_300 = %p", async (maxScore300) => {
      const tmnt = baseTmnt();
      tmnt.tmnt.max_score_300 = maxScore300;

      const response = await PUT(putRequest(tmntId, tmnt), ctx(tmntId));

      expect(response.status).toBe(200);
      expect(firstArg(prismaMock.tmnt.create).data.max_score_300).toBe(maxScore300);
    });

    it("should run every read and write through the transaction, in order", async () => {
      await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(txCalls).toEqual([
        ...readCalls,
        ...fixedWrites,
        "brkt_Entry.createMany",
        ...lastWrites,
      ]);
    });

    it("should use a serializable transaction with a longer timeout", async () => {
      await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);
      const [fn, options] = (prismaMock.$transaction as unknown as jest.Mock).mock.calls[0];
      // interactive form: a function, not an array of queries
      expect(typeof fn).toBe("function");
      expect(options).toEqual({
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        timeout: 15_000,
      });
    });
  });

  describe("PUT - moneys", () => {
    it("should write every money row with its category, flow, amount and parent ids", async () => {
      const tmnt = baseTmnt();

      const response = await PUT(putRequest(tmntId, tmnt), ctx(tmntId));

      expect(response.status).toBe(200);
      const moneyData = firstArg(prismaMock.money.createMany).data;
      expect(moneyData).toHaveLength(tmnt.moneys.length);
      tmnt.moneys.forEach((money, i) => {
        expect(moneyData[i]).toEqual(
          expect.objectContaining({
            id: money.id,
            event_id: money.event_id,
            squad_id: money.squad_id,
            div_id: money.div_id,
            category: money.category,
            flow: money.flow,
            pot_id: money.pot_id,
            brkt_id: money.brkt_id,
            elim_id: money.elim_id,
            sort_order: money.sort_order,
          })
        );
        // amount may be converted (e.g. to a Decimal), so compare as a number
        expect(Number(moneyData[i].amount)).toBe(money.amount);
      });
    });

    it("should write moneys after the pots, brkts and elims they point to", async () => {
      await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      const moneyIdx = txCalls.indexOf("money.createMany");
      expect(moneyIdx).toBeGreaterThan(txCalls.indexOf("pot.createMany"));
      expect(moneyIdx).toBeGreaterThan(txCalls.indexOf("brkt.createMany"));
      expect(moneyIdx).toBeGreaterThan(txCalls.indexOf("elim.createMany"));
      expect(moneyIdx).toBeGreaterThan(txCalls.indexOf("squad.createMany"));
    });

    it("should save a tmnt with no moneys", async () => {
      const tmnt = baseTmnt();
      tmnt.moneys = [];

      const response = await PUT(putRequest(tmntId, tmnt), ctx(tmntId));

      expect(response.status).toBe(200);
      expect(prismaMock.money.createMany).toHaveBeenCalledWith({ data: [] });
    });

    it("should write the sanitized money amount", async () => {
      const tmnt = baseTmnt();
      tmnt.moneys[1].amount = "765.000" as unknown as number;

      const response = await PUT(putRequest(tmntId, tmnt), ctx(tmntId));

      expect(response.status).toBe(200);
      const moneyData = firstArg(prismaMock.money.createMany).data;
      expect(Number(moneyData[1].amount)).toBe(765);
    });
  });

  describe("PUT - stage rows", () => {
    it("should read existing stages for the tmnt's squads", async () => {
      const tmnt = baseTmnt();

      await PUT(putRequest(tmntId, tmnt), ctx(tmntId));

      expect(prismaMock.stage.findMany).toHaveBeenCalledTimes(1);
      expect(prismaMock.stage.findMany).toHaveBeenCalledWith({
        where: { squad_id: { in: tmnt.squads.map((s) => s.id) } },
      });
    });

    it("should read stages inside the transaction, before deleting the tmnt", async () => {
      await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      // in txCalls = made through the transaction client
      expect(txCalls).toContain("stage.findMany");
      expect(txCalls.indexOf("stage.findMany")).toBeLessThan(
        txCalls.indexOf("tmnt.deleteMany")
      );
    });

    it("should re-create no stages for a new tmnt", async () => {
      prismaMock.tmnt.findUnique.mockResolvedValue(null);

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(response.status).toBe(200);
      expect(prismaMock.stage.createMany).toHaveBeenCalledWith({ data: [] });
      expect(prismaMock.stage.create).not.toHaveBeenCalled();
    });

    it("should re-create existing stages unchanged when editing a tmnt", async () => {
      const tmnt = baseTmnt();
      const existing = [dbStageRow(tmnt.squads[0].id)];
      prismaMock.stage.findMany.mockResolvedValue(existing as never);

      const response = await PUT(putRequest(tmntId, tmnt), ctx(tmntId));

      expect(response.status).toBe(200);
      expect(prismaMock.stage.createMany).toHaveBeenCalledWith({ data: existing });
    });

    it("should keep stage_set_at, scores and override values from the database", async () => {
      const tmnt = baseTmnt();
      const scoresAt = new Date("2026-10-02T15:30:00.000Z");
      const overrideAt = new Date("2026-10-02T16:00:00.000Z");
      const existing = [
        dbStageRow(tmnt.squads[0].id, {
          stage: SquadStage.SCORES,
          scores_started_at: scoresAt,
          stage_override_enabled: true,
          stage_override_at: overrideAt,
          stage_override_reason: "test reason",
        }),
      ];
      prismaMock.stage.findMany.mockResolvedValue(existing as never);

      await PUT(putRequest(tmntId, tmnt), ctx(tmntId));

      const stageData = firstArg(prismaMock.stage.createMany).data;
      expect(stageData).toHaveLength(1);
      expect(stageData[0]).toEqual({
        id: existing[0].id,
        squad_id: tmnt.squads[0].id,
        stage: SquadStage.SCORES,
        stage_set_at: setAt, // NOT reset to now
        scores_started_at: scoresAt,
        stage_override_enabled: true,
        stage_override_at: overrideAt,
        stage_override_reason: "test reason",
      });
    });

    it("should ignore the stage sent in the request body", async () => {
      const tmnt = baseTmnt();
      // body stage differs from the database row in every way that matters
      tmnt.stage.id = "stg_fedcba9876543210fedcba9876543210";
      tmnt.stage.stage = SquadStage.ENTRIES;
      const existing = [dbStageRow(tmnt.squads[0].id)];
      prismaMock.stage.findMany.mockResolvedValue(existing as never);

      const response = await PUT(putRequest(tmntId, tmnt), ctx(tmntId));

      expect(response.status).toBe(200);
      expect(prismaMock.stage.create).not.toHaveBeenCalled();
      const stageData = firstArg(prismaMock.stage.createMany).data;
      expect(stageData[0].id).toBe(existing[0].id);
      expect(stageData[0].stage).toBe(SquadStage.DEFINE);
    });

    it("should re-create stages right after squads and before lanes", async () => {
      await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(txCalls.indexOf("stage.createMany")).toBe(
        txCalls.indexOf("squad.createMany") + 1
      );
      expect(txCalls.indexOf("stage.createMany")).toBeLessThan(
        txCalls.indexOf("lane.createMany")
      );
    });

    it("should return 500 and write nothing when reading stages fails", async () => {
      prismaMock.stage.findMany.mockRejectedValue(new Error("connection failed"));

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(500);
      expect(body).toEqual({ message: "Error replacing tmnt data - connection failed" });
      expectNoWrites();
    });
  });

  describe("PUT - brkt entries and refunds", () => {
    it("should createMany all brkt entries when none have refunds", async () => {
      const tmnt = baseTmnt();

      const response = await PUT(putRequest(tmntId, tmnt), ctx(tmntId));

      expect(response.status).toBe(200);
      const beData = firstArg(prismaMock.brkt_Entry.createMany).data;
      expect(beData).toHaveLength(tmnt.brktEntries.length);
      expect(beData.map((be: { id: string }) => be.id)).toEqual(
        tmnt.brktEntries.map((be) => be.id)
      );
      // time_stamp comes from the converted data, already a Date
      beData.forEach((be: { time_stamp: unknown }) => {
        expect(be.time_stamp).toBeInstanceOf(Date);
      });
      expect(prismaMock.brkt_Entry.create).not.toHaveBeenCalled();
    });

    it("should create brkt entries with refunds one at a time, with brkt_refunds", async () => {
      const tmnt = baseTmnt();
      tmnt.brktEntries[0].num_brackets = 100;
      tmnt.brktEntries[0].num_refunds = 92;
      const withRefund = tmnt.brktEntries[0];

      const response = await PUT(putRequest(tmntId, tmnt), ctx(tmntId));

      expect(response.status).toBe(200);
      // the refund entry is left out of createMany
      const beData = firstArg(prismaMock.brkt_Entry.createMany).data;
      expect(beData).toHaveLength(tmnt.brktEntries.length - 1);
      expect(beData.map((be: { id: string }) => be.id)).not.toContain(withRefund.id);

      // and created on its own, with its refund child row
      expect(prismaMock.brkt_Entry.create).toHaveBeenCalledTimes(1);
      expect(prismaMock.brkt_Entry.create).toHaveBeenCalledWith({
        data: {
          id: withRefund.id,
          brkt_id: withRefund.brkt_id,
          player_id: withRefund.player_id,
          num_brackets: 100,
          time_stamp: expect.any(Date),
          brkt_refunds: { create: { num_refunds: 92 } },
        },
        include: { brkt_refunds: true },
      });

      // createMany, then the single create, then brkts and seeds
      expect(txCalls).toEqual([
        ...readCalls,
        ...fixedWrites,
        "brkt_Entry.createMany",
        "brkt_Entry.create",
        ...lastWrites,
      ]);
    });

    it("should skip createMany and create every brkt entry when all have refunds", async () => {
      const tmnt = baseTmnt();
      tmnt.brktEntries.forEach((be) => {
        be.num_refunds = 1;
      });

      const response = await PUT(putRequest(tmntId, tmnt), ctx(tmntId));

      expect(response.status).toBe(200);
      expect(prismaMock.brkt_Entry.createMany).not.toHaveBeenCalled();
      expect(prismaMock.brkt_Entry.create).toHaveBeenCalledTimes(
        tmnt.brktEntries.length
      );
      expect(txCalls).toEqual([
        ...readCalls,
        ...fixedWrites,
        ...tmnt.brktEntries.map(() => "brkt_Entry.create"),
        ...lastWrites,
      ]);
    });

    it("should split brkt entries using the converted data, not the request body", async () => {
      // body has no refunds; the converted data gives entry 0 a refund and
      // a fixed time_stamp, so only the converted values can produce this
      const convertedTimeStamp = new Date("2026-10-03T09:00:00.000Z");
      mockTmntFullDataForPrisma.mockImplementationOnce((data) => {
        const result = actualTmntFullDataForPrisma(data);
        if (result.ok) {
          result.data.brktEntriesData[0].num_refunds = 5;
          result.data.brktEntriesData[0].time_stamp = convertedTimeStamp;
        }
        return result;
      });
      const tmnt = baseTmnt();

      const response = await PUT(putRequest(tmntId, tmnt), ctx(tmntId));

      expect(response.status).toBe(200);
      expect(prismaMock.brkt_Entry.create).toHaveBeenCalledTimes(1);
      const created = firstArg(prismaMock.brkt_Entry.create).data;
      expect(created.id).toBe(tmnt.brktEntries[0].id);
      expect(created.time_stamp).toEqual(convertedTimeStamp);
      expect(created.brkt_refunds).toEqual({ create: { num_refunds: 5 } });
      expect(firstArg(prismaMock.brkt_Entry.createMany).data).toHaveLength(
        tmnt.brktEntries.length - 1
      );
    });
  });

  describe("PUT - errors and rollback", () => {
    it("should return 409 with a try-again message on a serialization conflict", async () => {
      // another request changed this tmnt's rows during the transaction
      (prismaMock.$transaction as unknown as jest.Mock).mockRejectedValue({ code: "P2034" });

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(409);
      expect(body).toEqual({
        error: "conflict",
        details: "this tmnt was changed by another request at the same time; try again",
      });
    });

    it("should roll back (stop writing) when a write fails part way", async () => {
      prismaMock.squad.createMany.mockRejectedValue({ code: "P2002" });

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(response.status).toBe(409);
      // nothing after the failed write ran; the database rolls back the rest
      expect(txCalls[txCalls.length - 1]).toBe("squad.createMany");
      expect(prismaMock.stage.createMany).not.toHaveBeenCalled();
      expect(prismaMock.brkt_Seed.createMany).not.toHaveBeenCalled();
    });

    it("should return 409 when the transaction hits a duplicate id (rollback)", async () => {
      // the data is valid, but the database rejects it with a unique
      // constraint error, so the whole transaction rolls back
      (prismaMock.$transaction as unknown as jest.Mock).mockRejectedValue({ code: "P2002" });

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(409);
      expect(body).toEqual({ message: "Error replacing tmnt data" });
      expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);
    });

    it("should return 409 for a Prisma foreign key error", async () => {
      (prismaMock.$transaction as unknown as jest.Mock).mockRejectedValue({ code: "P2003" });

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(409);
      expect(body).toEqual({ message: "Error replacing tmnt data" });
    });

    it("should return 404 when a record is not found", async () => {
      (prismaMock.$transaction as unknown as jest.Mock).mockRejectedValue({ code: "P2025" });

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(404);
      expect(body).toEqual({ message: "Error replacing tmnt data" });
    });

    it("should return 500 when the transaction throws", async () => {
      (prismaMock.$transaction as unknown as jest.Mock).mockRejectedValue(
        new Error("connection failed")
      );

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(500);
      expect(body).toEqual({ message: "Error replacing tmnt data - connection failed" });
    });
  });
});
