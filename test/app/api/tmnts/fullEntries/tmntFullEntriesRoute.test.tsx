/**
 * @jest-environment node
 */
// test/app/api/tmnts/fullEntries/tmntFullEntriesRoute.test.tsx
// Tests for src/app/api/tmnts/fullEntries/[id]/route.ts using mocked prisma and auth.
// No database or server needed.
//
// PUT replaces the entries for ONE squad (the first squad in the body):
// players, div/pot/elim/brkt entries, moneys, one_brkts and brkt seeds, and
// updates that squad's stage.
//
// PUT runs an interactive transaction: prisma.$transaction(async (tx) => ...).
// Here $transaction calls that function with `txClient`, a wrapper around
// prismaMock that records the name of every call made through it (e.g.
// "player.deleteMany") in `txCalls`. So the tests can check that every read
// and write goes through the transaction, and in what order.
//
// Checks inside the transaction, before any write:
//  - ownership: the tmnt exists and belongs to the logged-in user
//  - the squad is in this tmnt, and the stage is that squad's stage
//  - every row points to this squad's brkts/pots/elims, this tmnt's divs and
//    the players in the request
//
// sanitizeFullTmnt, validateFullTmnt and tmntFullDataForPrisma are the REAL
// functions, so the request body must be valid full tmnt data (mockTmntFullData).
import { NextResponse } from "next/server";
import { PUT } from "@/app/api/tmnts/fullEntries/[id]/route";
import { prismaMock } from "../../../../prismaMock";
import { getDirector } from "@/lib/auth/guards";
import type { DirectorAuth } from "@/lib/auth/guards";
import { tmntFullDataForPrisma } from "@/app/api/tmnts/tmntDataForPrisma";
import type { tmntFullType } from "@/lib/types/types";
import { mockTmntFullData } from "../../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import { Prisma, SquadStage } from "@prisma/client";
import { cloneDeep } from "lodash";

// Replace the auth check with a mock function each test can control
jest.mock("@/lib/auth/guards", () => ({
  getDirector: jest.fn(),
}));
const mockGetDirector = getDirector as jest.MockedFunction<typeof getDirector>;

// Keep the real tmntFullDataForPrisma, but wrap it in a jest.fn so a test
// can make it return { ok: false, error } or change what it converted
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
const url = "http://localhost:3000/api/tmnts/fullEntries";

// Next.js passes route params as a Promise; this builds the 2nd argument
const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

// builds the PUT request with a JSON body
const putRequest = (id: string, body: unknown) =>
  new Request(`${url}/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  });

const mock = mockTmntFullData;
const tmntId = mock.tmnt.id;
const squadId = mock.squads[0].id;
const eventId = mock.squads[0].event_id;
const stageId = mock.stage.id;
const otherTmntId = "tmt_01234567890123456789012345678901"; // valid format, different tmnt
const nonTmntId = "evt_01234567890123456789012345678901"; // valid format, wrong table
const otherSquadId = "sqd_0123456789abcdef0123456789abcdef";
const otherId = (prefix: string) => `${prefix}_fedcba9876543210fedcba9876543210`;

// the logged-in director owns the mock tmnt
const directorId = mock.tmnt.user_id;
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
  const data = cloneDeep(mock);
  data.brktEntries.forEach((be) => {
    be.num_refunds = 0;
  });
  return data;
};

// the ids the database "has" for this squad and tmnt
const idRows = (rows: { id: string }[]) => rows.map((row) => ({ id: row.id }));
const squadBrkts = () => idRows(mock.brkts.filter((b) => b.squad_id === squadId));
const squadPots = () => idRows(mock.pots.filter((p) => p.squad_id === squadId));
const squadElims = () => idRows(mock.elims.filter((e) => e.squad_id === squadId));
const tmntDivs = () => idRows(mock.divs);

// the stage row stage.update returns
const updatedStageRow = {
  id: stageId,
  squad_id: squadId,
  stage: SquadStage.ENTRIES,
  stage_set_at: new Date("2026-10-01T10:00:00.000Z"),
  scores_started_at: null,
  stage_override_enabled: false,
  stage_override_at: null,
  stage_override_reason: "",
};

// checks for a 200; on failure jest prints the response body too, so a
// validation error says what failed
const expectOk = async (response: Response) => {
  const body = await response.json();
  expect({ status: response.status, body }).toMatchObject({ status: 200 });
};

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
const checkReads = [
  "tmnt.findUnique",
  "squad.findUnique",
  "event.findUnique",
  "stage.findUnique",
  "brkt.findMany",
  "pot.findMany",
  "elim.findMany",
  "div.findMany",
];
const writes = [
  "player.deleteMany",
  "one_Brkt.deleteMany",
  "money.deleteMany",
  "player.createMany",
  "div_Entry.createMany",
  "pot_Entry.createMany",
  "elim_Entry.createMany",
  "money.createMany",
  "stage.update",
  "brkt_Entry.createMany",
];
const lastWrites = ["one_Brkt.createMany", "brkt_Seed.createMany"];

// every write method PUT may use
const writeMocks = (): unknown[] => [
  prismaMock.player.deleteMany,
  prismaMock.one_Brkt.deleteMany,
  prismaMock.money.deleteMany,
  prismaMock.player.createMany,
  prismaMock.div_Entry.createMany,
  prismaMock.pot_Entry.createMany,
  prismaMock.elim_Entry.createMany,
  prismaMock.money.createMany,
  prismaMock.stage.update,
  prismaMock.brkt_Entry.createMany,
  prismaMock.brkt_Entry.create,
  prismaMock.one_Brkt.createMany,
  prismaMock.brkt_Seed.createMany,
];

const expectNoWrites = () => {
  writeMocks().forEach((fn) => expect(fn).not.toHaveBeenCalled());
};

// checks a 422 from the scope checks, with nothing written
const expectOutOfScope = async (response: Response, details: string) => {
  const body = await response.json();
  expect(response.status).toBe(422);
  expect(body).toEqual({ error: "entries not in squad", details });
  expectNoWrites();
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

  // default database: the tmnt belongs to the director, the squad is in the
  // tmnt, the stage is the squad's stage, and the squad's brkts, pots, elims
  // and the tmnt's divs are the ones in the mock data
  prismaMock.tmnt.findUnique.mockResolvedValue({ user_id: directorId } as never);
  prismaMock.squad.findUnique.mockResolvedValue({ event_id: eventId } as never);
  prismaMock.event.findUnique.mockResolvedValue({ tmnt_id: tmntId } as never);
  prismaMock.stage.findUnique.mockResolvedValue({ squad_id: squadId } as never);
  prismaMock.brkt.findMany.mockResolvedValue(squadBrkts() as never);
  prismaMock.pot.findMany.mockResolvedValue(squadPots() as never);
  prismaMock.elim.findMany.mockResolvedValue(squadElims() as never);
  prismaMock.div.findMany.mockResolvedValue(tmntDivs() as never);
  prismaMock.stage.update.mockResolvedValue(updatedStageRow as never);

  // interactive transaction: run the route's function with the recording client
  (prismaMock.$transaction as unknown as jest.Mock).mockImplementation(
    async (fn: (tx: unknown) => Promise<unknown>) => fn(txClient)
  );
});

describe("Tmnts - API: /api/tmnts/fullEntries/:id", () => {
  describe("mock data sanity", () => {
    // the tests assume every entry row in the mock belongs to squads[0].
    // If one of these fails, fix the mock (or the test assumptions), not the route.
    it("has rows in every entry collection", () => {
      expect(mock.players.length).toBeGreaterThan(0);
      expect(mock.divEntries.length).toBeGreaterThan(0);
      expect(mock.potEntries.length).toBeGreaterThan(0);
      expect(mock.elimEntries.length).toBeGreaterThan(0);
      expect(mock.brktEntries.length).toBeGreaterThan(0);
      expect(mock.moneys.length).toBeGreaterThan(0);
      expect(mock.oneBrkts.length).toBeGreaterThan(0);
    });

    it("has every player, divEntry and money in squads[0]", () => {
      mock.players.forEach((p) => expect(p.squad_id).toBe(squadId));
      mock.divEntries.forEach((de) => expect(de.squad_id).toBe(squadId));
      mock.moneys.forEach((m) => expect(m.squad_id).toBe(squadId));
    });

    it("has every pot, elim and brkt entry pointing to a squads[0] pot, elim or brkt", () => {
      const pots = squadPots().map((p) => p.id);
      const elims = squadElims().map((e) => e.id);
      const brkts = squadBrkts().map((b) => b.id);
      mock.potEntries.forEach((pe) => expect(pots).toContain(pe.pot_id));
      mock.elimEntries.forEach((ee) => expect(elims).toContain(ee.elim_id));
      mock.brktEntries.forEach((be) => expect(brkts).toContain(be.brkt_id));
      mock.oneBrkts.forEach((ob) => expect(brkts).toContain(ob.brkt_id));
    });

    it("has the stage for squads[0]", () => {
      expect(mock.stage.squad_id).toBe(squadId);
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

    it("should return 403 when another director sends the owner's tmnt", async () => {
      mockGetDirector.mockResolvedValue(loggedInAs(otherUserId));

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(response.status).toBe(403);
      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it("should return 403 and write nothing when the tmnt belongs to another user", async () => {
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
      expectNoWrites();
    });

    it("should apply the same owner rule to admins", async () => {
      mockGetDirector.mockResolvedValue(loggedInAs(directorId, "ADMIN"));
      prismaMock.tmnt.findUnique.mockResolvedValue({ user_id: otherUserId } as never);

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(response.status).toBe(403);
      expectNoWrites();
    });

    it("should return 404 and write nothing when the tmnt does not exist", async () => {
      // entries can only be saved for a tmnt that is already in the database
      prismaMock.tmnt.findUnique.mockResolvedValue(null);

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(404);
      expect(body).toEqual({ error: "not found" });
      expect(txCalls).toEqual(["tmnt.findUnique"]);
      expectNoWrites();
    });

    it("should check ownership first, inside the transaction, by tmnt id", async () => {
      await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(txCalls[0]).toBe("tmnt.findUnique");
      expect(prismaMock.tmnt.findUnique).toHaveBeenCalledWith({
        where: { id: tmntId },
        select: { user_id: true },
      });
    });

    it("should let the owner replace their entries", async () => {
      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(response.status).toBe(200);
    });
  });

  describe("PUT - squad and stage checks", () => {
    it("should look up the squad's tmnt through its event", async () => {
      await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(prismaMock.squad.findUnique).toHaveBeenCalledWith({
        where: { id: squadId },
        select: { event_id: true },
      });
      expect(prismaMock.event.findUnique).toHaveBeenCalledWith({
        where: { id: eventId },
        select: { tmnt_id: true },
      });
    });

    it("should return 422 and write nothing when the squad is not in the database", async () => {
      prismaMock.squad.findUnique.mockResolvedValue(null);

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(422);
      expect(body).toEqual({
        error: "invalid squad",
        details: `squad ${squadId} is not in tmnt ${tmntId}`,
      });
      expect(prismaMock.event.findUnique).not.toHaveBeenCalled();
      expectNoWrites();
    });

    it("should return 422 and write nothing when the squad belongs to another tmnt", async () => {
      // SECURITY: the owner's tmnt id, but another tournament's squad
      prismaMock.event.findUnique.mockResolvedValue({ tmnt_id: otherTmntId } as never);

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(422);
      expect(body.error).toBe("invalid squad");
      expectNoWrites();
    });

    it("should return 422 and write nothing when the stage is not in the database", async () => {
      prismaMock.stage.findUnique.mockResolvedValue(null);

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(422);
      expect(body).toEqual({
        error: "invalid stage",
        details: `stage ${stageId} is not the stage for squad ${squadId}`,
      });
      expectNoWrites();
    });

    it("should return 422 and write nothing when the stage belongs to another squad", async () => {
      prismaMock.stage.findUnique.mockResolvedValue({ squad_id: otherSquadId } as never);

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(422);
      expect(body.error).toBe("invalid stage");
      expect(prismaMock.stage.update).not.toHaveBeenCalled();
      expectNoWrites();
    });

    it("should read the squad's brkts, pots and elims and the tmnt's divs", async () => {
      await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      const byId = { select: { id: true } };
      expect(prismaMock.brkt.findMany).toHaveBeenCalledWith({ where: { squad_id: squadId }, ...byId });
      expect(prismaMock.pot.findMany).toHaveBeenCalledWith({ where: { squad_id: squadId }, ...byId });
      expect(prismaMock.elim.findMany).toHaveBeenCalledWith({ where: { squad_id: squadId }, ...byId });
      expect(prismaMock.div.findMany).toHaveBeenCalledWith({ where: { tmnt_id: tmntId }, ...byId });
    });
  });

  describe("PUT - rows outside the squad", () => {
    // SECURITY: each of these would add or change rows in another squad or
    // tournament. Changing the converted data (not the body) keeps the
    // body valid for validateFullTmnt, so only the scope check can stop it.
    const convertedWith = (
      change: (data: Extract<ReturnType<typeof tmntFullDataForPrisma>, { ok: true }>["data"]) => void,
    ) =>
      mockTmntFullDataForPrisma.mockImplementationOnce((input) => {
        const result = actualTmntFullDataForPrisma(input);
        if (result.ok) change(result.data);
        return result;
      });

    it("should return 422 when a player is in another squad", async () => {
      const playerId = mock.players[0].id;
      convertedWith((d) => { d.playersData[0].squad_id = otherSquadId; });

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      await expectOutOfScope(response, `player ${playerId} is not in squad ${squadId}`);
    });

    it("should return 422 when a divEntry is in another squad", async () => {
      const entryId = mock.divEntries[0].id;
      convertedWith((d) => { d.divEntriesData[0].squad_id = otherSquadId; });

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      await expectOutOfScope(response, `divEntry ${entryId} is not in squad ${squadId}`);
    });

    it("should return 422 when a divEntry points to another tmnt's div", async () => {
      const entryId = mock.divEntries[0].id;
      const divId = otherId("div");
      convertedWith((d) => { d.divEntriesData[0].div_id = divId; });

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      await expectOutOfScope(response, `divEntry ${entryId}: div ${divId} is not in this tmnt`);
    });

    it("should return 422 when a potEntry points to another squad's pot", async () => {
      const entryId = mock.potEntries[0].id;
      const potId = otherId("pot");
      convertedWith((d) => { d.potEntriesData[0].pot_id = potId; });

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      await expectOutOfScope(response, `potEntry ${entryId}: pot ${potId} is not in squad ${squadId}`);
    });

    it("should return 422 when an elimEntry points to another squad's elim", async () => {
      const entryId = mock.elimEntries[0].id;
      const elimId = otherId("elm");
      convertedWith((d) => { d.elimEntriesData[0].elim_id = elimId; });

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      await expectOutOfScope(response, `elimEntry ${entryId}: elim ${elimId} is not in squad ${squadId}`);
    });

    it("should return 422 when a brktEntry points to another squad's brkt", async () => {
      const entryId = mock.brktEntries[0].id;
      const brktId = otherId("brk");
      convertedWith((d) => { d.brktEntriesData[0].brkt_id = brktId; });

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      await expectOutOfScope(response, `brktEntry ${entryId}: brkt ${brktId} is not in squad ${squadId}`);
    });

    it.each([
      { label: "divEntry", key: "divEntriesData" },
      { label: "potEntry", key: "potEntriesData" },
      { label: "elimEntry", key: "elimEntriesData" },
      { label: "brktEntry", key: "brktEntriesData" },
    ] as const)("should return 422 when a $label is for a player not in the request", async ({ label, key }) => {
      const playerId = otherId("ply");
      let entryId = "";
      convertedWith((d) => {
        entryId = d[key][0].id;
        d[key][0].player_id = playerId;
      });

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      await expectOutOfScope(
        response,
        `${label} ${entryId}: player ${playerId} is not in this request`,
      );
    });

    it("should return 422 when a money is in another squad", async () => {
      const moneyId = mock.moneys[0].id;
      convertedWith((d) => { d.moneysData[0].squad_id = otherSquadId; });

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      await expectOutOfScope(response, `money ${moneyId} is not in squad ${squadId}`);
    });

    it("should return 422 when a oneBrkt points to another squad's brkt", async () => {
      const oneBrktId = mock.oneBrkts[0].id;
      const brktId = otherId("brk");
      convertedWith((d) => { d.oneBrktsData[0].brkt_id = brktId; });

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      await expectOutOfScope(
        response,
        `oneBrkt ${oneBrktId}: brkt ${brktId} is not in squad ${squadId}`,
      );
    });

    it("should check scope against the database, not the request body", async () => {
      // the body's brkts are fine, but the database says this squad has none
      prismaMock.brkt.findMany.mockResolvedValue([]);

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(422);
      expect(body.error).toBe("entries not in squad");
      expectNoWrites();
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
        desc: "no squads",
        change: (d: tmntFullType) => { d.squads = []; },
      },
      {
        desc: "invalid squads",
        change: (d: tmntFullType) => { d.squads[0].id = "invalid"; },
      },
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

  describe("PUT - conversion for prisma fails", () => {
    // what tmntFullDataForPrisma reports for a bad row: a string naming the
    // collection, index and id. The route passes it through as "details".
    const conversionError = `brktEntries[0] (id ${mock.brktEntries[0].id}): invalid time_stamp`;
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

      expect(mockTmntFullDataForPrisma).toHaveBeenCalledTimes(1);
      expect(firstArg(mockTmntFullDataForPrisma).tmnt.id).toBe(tmntId);
    });
  });

  describe("PUT - success", () => {
    it("should return success and the updated stage", async () => {
      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(200);
      // the response is JSON, so the stage's Date becomes an ISO string
      expect(body).toEqual({
        success: true,
        stage: JSON.parse(JSON.stringify(updatedStageRow)),
      });
    });

    it("should run every read and write through the transaction, checks first", async () => {
      await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(txCalls).toEqual([...checkReads, ...writes, ...lastWrites]);
    });

    it("should delete only this squad's players, one_brkts and moneys", async () => {
      await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(prismaMock.player.deleteMany).toHaveBeenCalledWith({
        where: { squad_id: squadId },
      });
      expect(prismaMock.one_Brkt.deleteMany).toHaveBeenCalledWith({
        where: { brkt_id: { in: squadBrkts().map((b) => b.id) } },
      });
      expect(prismaMock.money.deleteMany).toHaveBeenCalledWith({
        where: { squad_id: squadId },
      });
    });

    it("should not delete or change the tmnt, events, divs, squads, pots, brkts or elims", async () => {
      await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(prismaMock.tmnt.deleteMany).not.toHaveBeenCalled();
      expect(prismaMock.tmnt.create).not.toHaveBeenCalled();
      expect(prismaMock.event.createMany).not.toHaveBeenCalled();
      expect(prismaMock.div.createMany).not.toHaveBeenCalled();
      expect(prismaMock.squad.createMany).not.toHaveBeenCalled();
      expect(prismaMock.pot.createMany).not.toHaveBeenCalled();
      expect(prismaMock.brkt.createMany).not.toHaveBeenCalled();
      expect(prismaMock.elim.createMany).not.toHaveBeenCalled();
      expect(prismaMock.lane.createMany).not.toHaveBeenCalled();
    });

    it("should re-create every entry row", async () => {
      const tmnt = baseTmnt();

      await PUT(putRequest(tmntId, tmnt), ctx(tmntId));

      expect(firstArg(prismaMock.player.createMany).data).toHaveLength(tmnt.players.length);
      expect(firstArg(prismaMock.div_Entry.createMany).data).toHaveLength(tmnt.divEntries.length);
      expect(firstArg(prismaMock.pot_Entry.createMany).data).toHaveLength(tmnt.potEntries.length);
      expect(firstArg(prismaMock.elim_Entry.createMany).data).toHaveLength(tmnt.elimEntries.length);
      expect(firstArg(prismaMock.money.createMany).data).toHaveLength(tmnt.moneys.length);
      expect(firstArg(prismaMock.one_Brkt.createMany).data).toHaveLength(tmnt.oneBrkts.length);
      expect(firstArg(prismaMock.brkt_Seed.createMany).data).toHaveLength(tmnt.brktSeeds.length);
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

  describe("PUT - stage update", () => {
    it("should update the squad's stage by id with values from the body", async () => {
      const tmnt = baseTmnt();
      tmnt.stage.stage = SquadStage.ENTRIES;
      tmnt.stage.stage_override_enabled = false;
      tmnt.stage.stage_override_reason = "";
      const before = Date.now();

      await expectOk(await PUT(putRequest(tmntId, tmnt), ctx(tmntId)));

      const after = Date.now();
      const args = firstArg(prismaMock.stage.update);
      expect(args.where).toEqual({ id: stageId });
      expect(args.data).toEqual({
        stage: SquadStage.ENTRIES,
        stage_set_at: expect.any(Date),
        stage_override_enabled: false,
        scores_started_at: null,
        stage_override_at: null,
        stage_override_reason: "",
      });
      // the app sets the stage date to "now"
      const setAt = (args.data.stage_set_at as Date).getTime();
      expect(setAt).toBeGreaterThanOrEqual(before);
      expect(setAt).toBeLessThanOrEqual(after);
    });

    it("should set scores_started_at to the stage date when the stage is SCORES", async () => {
      const tmnt = baseTmnt();
      tmnt.stage.stage = SquadStage.SCORES;
      // validation needs a scores start time for a SCORES stage; the route
      // replaces it with the stage date
      tmnt.stage.scores_started_at = tmnt.stage.stage_set_at;

      await expectOk(await PUT(putRequest(tmntId, tmnt), ctx(tmntId)));

      const data = firstArg(prismaMock.stage.update).data;
      expect(data.stage).toBe(SquadStage.SCORES);
      expect(data.scores_started_at).toEqual(data.stage_set_at);
    });

    it("should set stage_override_at to the stage date when override is enabled", async () => {
      const tmnt = baseTmnt();
      tmnt.stage.stage_override_enabled = true;
      tmnt.stage.stage_override_reason = "test reason";
      // validation needs an override time when the override is enabled; the
      // route replaces it with the stage date
      tmnt.stage.stage_override_at = tmnt.stage.stage_set_at;

      await expectOk(await PUT(putRequest(tmntId, tmnt), ctx(tmntId)));

      const data = firstArg(prismaMock.stage.update).data;
      expect(data.stage_override_enabled).toBe(true);
      expect(data.stage_override_at).toEqual(data.stage_set_at);
      expect(data.stage_override_reason).toBe("test reason");
    });

    it("should not change the stage's squad", async () => {
      await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(firstArg(prismaMock.stage.update).data).not.toHaveProperty("squad_id");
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

      // createMany, then the single create, then one_brkts and seeds
      expect(txCalls).toEqual([
        ...checkReads,
        ...writes,
        "brkt_Entry.create",
        ...lastWrites,
      ]);
    });

    it("should still call createMany (with no rows) when every brkt entry has refunds", async () => {
      const tmnt = baseTmnt();
      tmnt.brktEntries.forEach((be) => {
        be.num_refunds = 1;
      });

      const response = await PUT(putRequest(tmntId, tmnt), ctx(tmntId));

      expect(response.status).toBe(200);
      expect(firstArg(prismaMock.brkt_Entry.createMany).data).toEqual([]);
      expect(prismaMock.brkt_Entry.create).toHaveBeenCalledTimes(
        tmnt.brktEntries.length
      );
    });

    it("should split brkt entries using the converted data, not the request body", async () => {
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
      (prismaMock.$transaction as unknown as jest.Mock).mockRejectedValue({ code: "P2034" });

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(409);
      expect(body).toEqual({
        error: "conflict",
        details: "these entries were changed by another request at the same time; try again",
      });
    });

    it("should stop writing when a write fails part way", async () => {
      prismaMock.player.createMany.mockRejectedValue({ code: "P2002" });

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));

      expect(response.status).toBe(409);
      // nothing after the failed write ran; the database rolls back the rest
      expect(txCalls[txCalls.length - 1]).toBe("player.createMany");
      expect(prismaMock.stage.update).not.toHaveBeenCalled();
      expect(prismaMock.brkt_Seed.createMany).not.toHaveBeenCalled();
    });

    it("should return 409 when the transaction hits a duplicate id", async () => {
      (prismaMock.$transaction as unknown as jest.Mock).mockRejectedValue({ code: "P2002" });

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(409);
      expect(body).toEqual({ message: "error replacing tmnt entries data" });
    });

    it("should return 409 for a Prisma foreign key error", async () => {
      (prismaMock.$transaction as unknown as jest.Mock).mockRejectedValue({ code: "P2003" });

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(409);
      expect(body).toEqual({ message: "error replacing tmnt entries data" });
    });

    it("should return 404 when a record is not found", async () => {
      // e.g. stage.update finds no row
      (prismaMock.$transaction as unknown as jest.Mock).mockRejectedValue({ code: "P2025" });

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(404);
      expect(body).toEqual({ message: "error replacing tmnt entries data" });
    });

    it("should return 500 when the transaction throws", async () => {
      (prismaMock.$transaction as unknown as jest.Mock).mockRejectedValue(
        new Error("connection failed")
      );

      const response = await PUT(putRequest(tmntId, baseTmnt()), ctx(tmntId));
      const body = await response.json();

      expect(response.status).toBe(500);
      expect(body).toEqual({ message: "error replacing tmnt entries data - connection failed" });
    });
  });
});
