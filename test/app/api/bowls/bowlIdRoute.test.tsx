/**
 * @jest-environment node
 */
// test/app/api/bowls/bowlIdRoute.test.tsx
// tests for src/app/api/bowls/bowl/[id]/route.ts using mocked prisma and auth.
// No database or server needed.
import { NextResponse } from "next/server";
import type { Bowl } from "@prisma/client";
import { GET, PUT, PATCH, DELETE } from "@/app/api/bowls/bowl/[id]/route";
import { prismaMock } from "../../../prismaMock";
import { mockBowls } from "../../../mocks/bowls/mockBowls";
import { getDirector } from "@/lib/auth/guards";
import {
  maxBowlNameLemgth,
  maxCityLength,
  maxStateLength,
  maxUrlLength,
} from "@/lib/validation/constants";

jest.mock("server-only", () => ({}), { virtual: true });

// Replace the auth check with a mock function each test can control
jest.mock("@/lib/auth/guards", () => ({
  getDirector: jest.fn(),
}));
const mockGetDirector = getDirector as jest.MockedFunction<typeof getDirector>;

// what getDirector() returns for a logged-in director
const director = {
  ok: true as const,
  userId: "usr_" + "c".repeat(32),
  userName: "Jane Doe",
  role: "DIRECTOR",
};

// runs the code inside prisma.$transaction() with the mocked prisma
const mockTransaction = () =>
  (prismaMock.$transaction as unknown as jest.Mock).mockImplementation(
    (fn: (tx: typeof prismaMock) => unknown) => fn(prismaMock)
  );

// The URL only needs to be valid; the route reads the id from params, not the URL
const url = "http://localhost:3000/api/bowls/bowl";

// Next.js passes route params as a Promise; this builds the 2nd argument
const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

// builds a request with an optional JSON body
const jsonRequest = (method: string, body?: unknown) =>
  new Request(url, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  });

// NextResponse.json() converts Date objects to ISO strings
const toJson = <T,>(data: T) => JSON.parse(JSON.stringify(data));

// mockBowls is sorted by bowl_name: [1] is Diablo Lanes
const diablo = mockBowls[1];
const notFoundId = "bwl_01234567890123456789012345678901"; // valid format, not in "db"
const nonBowlId = "tmt_01234567890123456789012345678901"; // valid format, wrong table

const notLoggedIn = () =>
  NextResponse.json({ message: "not logged in" }, { status: 401 });
const notAuthorized = () =>
  NextResponse.json({ message: "not authorized" }, { status: 403 });

// the request was rejected before anything was saved
const expectNoWrites = () => {
  expect(prismaMock.bowl.create).not.toHaveBeenCalled();
  expect(prismaMock.bowl.update).not.toHaveBeenCalled();
  expect(prismaMock.bowl.delete).not.toHaveBeenCalled();
};

beforeEach(() => {
  // default for every test: user is a logged-in director
  mockGetDirector.mockResolvedValue(director);
  mockTransaction();
});

// the error prisma throws for a bowl with the same name, city and state
const duplicateError = {
  code: "P2002",
  message:
    "Unique constraint failed on the constraint: `Bowl_name_city_state_key`",
};
const duplicateMessage = "Bowl not saved. A bowl with this name, city and state already exists.";

describe("Bowls - API: /api/bowls/bowl/:id", () => {
  // ---------------------------------------------------------------- GET
  describe("GET by ID", () => {
    it("should get a bowl by ID", async () => {
      prismaMock.bowl.findUnique.mockResolvedValue(diablo);

      const response = await GET(jsonRequest("GET"), ctx(diablo.id));
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.bowl).toEqual(toJson(diablo));
      expect(prismaMock.bowl.findUnique).toHaveBeenCalledWith({
        where: { id: diablo.id },
      });
    });

    it.each([
      { desc: "ID is invalid", id: "invalid" },
      { desc: "ID is valid, but not a bowl ID", id: nonBowlId },
    ])("should return 404 when $desc", async ({ id }) => {
      const response = await GET(jsonRequest("GET"), ctx(id));

      expect(response.status).toBe(404);
      // invalid ids are rejected before the database is called
      expect(prismaMock.bowl.findUnique).not.toHaveBeenCalled();
    });

    it("should return 404 when ID is not found", async () => {
      prismaMock.bowl.findUnique.mockResolvedValue(null);

      const response = await GET(jsonRequest("GET"), ctx(notFoundId));

      expect(response.status).toBe(404);
    });

    it("should return 500 when the database throws", async () => {
      prismaMock.bowl.findUnique.mockRejectedValue(new Error("connection failed"));

      const response = await GET(jsonRequest("GET"), ctx(diablo.id));
      const body = await response.json();

      expect(response.status).toBe(500);
      expect(body).toEqual({ message: "error getting bowl - connection failed" });
    });
  });

  // ---------------------------------------------------------------- PUT
  describe("PUT by ID", () => {
    const putData = {
      bowl_name: "Updated Bowl Name",
      city: "Updated City",
      state: "US",
      url: "https://www.updated.com",
    };

    beforeEach(() => {
      // default for PUT tests: the bowl exists, so PUT updates it
      prismaMock.bowl.findUnique.mockResolvedValue(diablo);
    });

    it("should update a bowl when the ID exists", async () => {
      prismaMock.bowl.update.mockResolvedValue({ ...diablo, ...putData });

      const response = await PUT(jsonRequest("PUT", putData), ctx(diablo.id));
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.bowl).toEqual(toJson({ ...diablo, ...putData }));
      expect(prismaMock.bowl.update).toHaveBeenCalledWith({
        where: { id: diablo.id },
        data: putData,
      });
      expect(prismaMock.bowl.create).not.toHaveBeenCalled();
    });

    it("should insert a bowl when the ID does not exist", async () => {
      const inserted = { ...diablo, id: notFoundId, ...putData };
      prismaMock.bowl.findUnique.mockResolvedValue(null);
      prismaMock.bowl.create.mockResolvedValue(inserted);

      const response = await PUT(jsonRequest("PUT", putData), ctx(notFoundId));
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.bowl).toEqual(toJson(inserted));
      expect(prismaMock.bowl.create).toHaveBeenCalledWith({
        data: { id: notFoundId, ...putData },
      });
      expect(prismaMock.bowl.update).not.toHaveBeenCalled();
    });

    it("should return 401 when not logged in", async () => {
      mockGetDirector.mockResolvedValue({ ok: false, response: notLoggedIn() });

      const response = await PUT(jsonRequest("PUT", putData), ctx(diablo.id));

      expect(response.status).toBe(401);
      expectNoWrites();
    });

    it("should return 403 when the user is not a director or admin", async () => {
      mockGetDirector.mockResolvedValue({ ok: false, response: notAuthorized() });

      const response = await PUT(jsonRequest("PUT", putData), ctx(diablo.id));

      expect(response.status).toBe(403);
      expectNoWrites();
    });

    it.each([
      { desc: "ID is invalid", id: "invalid" },
      { desc: "ID is valid, but not a bowl ID", id: nonBowlId },
    ])("should return 404 when $desc", async ({ id }) => {
      const response = await PUT(jsonRequest("PUT", putData), ctx(id));

      expect(response.status).toBe(404);
      expectNoWrites();
    });

    it.each(["bowl_name", "city", "state", "url"])(
      "should return 422 when %s is missing",
      async (field) => {
        const response = await PUT(
          jsonRequest("PUT", { ...putData, [field]: "" }),
          ctx(diablo.id)
        );

        expect(response.status).toBe(422);
        expectNoWrites();
      }
    );

    it("should return 422 when url is invalid", async () => {
      const response = await PUT(
        jsonRequest("PUT", { ...putData, url: "invalid url" }),
        ctx(diablo.id)
      );

      expect(response.status).toBe(422);
      expectNoWrites();
    });

    it("should update a bowl with sanitized data", async () => {
      const toSanitize = {
        bowl_name: "   <script>Test Bowl Name</script>  ",
        city: "%3Cdiv%3ETest City%3C/div%3E%20%3Cp%3E!%3C/p%3E",
        state: "**** TS ****",
        url: "http://example.com/<script>alert('XSS')</script>",
      };
      const sanitized = {
        bowl_name: "scriptTest Bowl Namescript",
        city: "CdivETest CityCdivECpECpE",
        state: "TS",
        url: "http://example.com/%3Cscript%3Ealert('XSS')%3C/script%3E",
      };
      prismaMock.bowl.update.mockResolvedValue({ ...diablo, ...sanitized });

      const response = await PUT(jsonRequest("PUT", toSanitize), ctx(diablo.id));

      expect(response.status).toBe(200);
      // the real check: SANITIZED data was sent to the database
      expect(prismaMock.bowl.update).toHaveBeenCalledWith({
        where: { id: diablo.id },
        data: sanitized,
      });
    });

    it("should return 409 when an update makes a duplicate bowl", async () => {
      prismaMock.bowl.update.mockRejectedValue(duplicateError);

      const response = await PUT(jsonRequest("PUT", putData), ctx(diablo.id));

      expect(response.status).toBe(409);
      expect(await response.json()).toEqual({ message: duplicateMessage });
    });

    it("should return 409 when inserting a duplicate bowl", async () => {
      prismaMock.bowl.findUnique.mockResolvedValue(null);
      prismaMock.bowl.create.mockRejectedValue(duplicateError);

      const response = await PUT(jsonRequest("PUT", putData), ctx(notFoundId));

      expect(response.status).toBe(409);
      expect(await response.json()).toEqual({ message: duplicateMessage });
    });

    it("should return 500 when the database throws", async () => {
      prismaMock.bowl.update.mockRejectedValue(new Error("connection failed"));

      const response = await PUT(jsonRequest("PUT", putData), ctx(diablo.id));
      const body = await response.json();

      expect(response.status).toBe(500);
      expect(body).toEqual({ message: "error upserting bowl - connection failed" });
    });
  });

  // ---------------------------------------------------------------- PATCH
  describe("PATCH by ID", () => {
    // what the route should send to prisma.bowl.update():
    // only the patched field is sent; the rest are left unchanged
    const expectedUpdate = (id: string, field: string, value: string) => ({
      where: { id },
      data: { [field]: value },
    });

    beforeEach(() => {
      // default for PATCH tests: the bowl exists
      prismaMock.bowl.findUnique.mockResolvedValue(diablo);
    });

    it.each([
      { field: "bowl_name", value: "new name" },
      { field: "city", value: "new city" },
      { field: "state", value: "NS" },
      { field: "url", value: "http://newurl.com" },
    ])("should patch $field", async ({ field, value }) => {
      const patched = { ...diablo, [field]: value } as Bowl;
      prismaMock.bowl.update.mockResolvedValue(patched);

      const response = await PATCH(
        jsonRequest("PATCH", { [field]: value }),
        ctx(diablo.id)
      );
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.bowl).toEqual(toJson(patched));
      expect(prismaMock.bowl.update).toHaveBeenCalledWith(
        expectedUpdate(diablo.id, field, value)
      );
    });

    it("should return 401 when not logged in", async () => {
      mockGetDirector.mockResolvedValue({ ok: false, response: notLoggedIn() });

      const response = await PATCH(
        jsonRequest("PATCH", { bowl_name: "new name" }),
        ctx(diablo.id)
      );

      expect(response.status).toBe(401);
      expectNoWrites();
    });

    it("should return 403 when the user is not a director or admin", async () => {
      mockGetDirector.mockResolvedValue({ ok: false, response: notAuthorized() });

      const response = await PATCH(
        jsonRequest("PATCH", { bowl_name: "new name" }),
        ctx(diablo.id)
      );

      expect(response.status).toBe(403);
      expectNoWrites();
    });

    it.each([
      { desc: "ID is invalid", id: "invalid" },
      { desc: "ID is valid, but not a bowl ID", id: nonBowlId },
    ])("should return 404 when $desc", async ({ id }) => {
      const response = await PATCH(
        jsonRequest("PATCH", { bowl_name: "new name" }),
        ctx(id)
      );

      expect(response.status).toBe(404);
      expectNoWrites();
    });

    it("should return 404 when ID is not found", async () => {
      prismaMock.bowl.findUnique.mockResolvedValue(null);

      const response = await PATCH(
        jsonRequest("PATCH", { bowl_name: "new name" }),
        ctx(notFoundId)
      );

      expect(response.status).toBe(404);
      expectNoWrites();
    });

    it("should return 400 when just passing in id, no patching done", async () => {
      const response = await PATCH(
        jsonRequest("PATCH", { id: diablo.id }),
        ctx(diablo.id)
      );

      expect(response.status).toBe(400);
      expectNoWrites();
    });

    it.each(["bowl_name", "city", "state", "url"])(
      "should return 422 when %s is missing",
      async (field) => {
        const response = await PATCH(
          jsonRequest("PATCH", { [field]: "" }),
          ctx(diablo.id)
        );

        expect(response.status).toBe(422);
        expectNoWrites();
      }
    );

    it.each([
      { field: "bowl_name", max: maxBowlNameLemgth },
      { field: "city", max: maxCityLength },
      { field: "state", max: maxStateLength },
      { field: "url", max: maxUrlLength },
    ])("should return 422 when $field is too long", async ({ field, max }) => {
      const response = await PATCH(
        jsonRequest("PATCH", { [field]: "a".repeat(max + 1) }),
        ctx(diablo.id)
      );

      expect(response.status).toBe(422);
      expectNoWrites();
    });

    it.each([
      { field: "bowl_name", input: "<script>alert(1)</script>", expected: "scriptalert(1)script" },
      { field: "city", input: "   test city  ****", expected: "test city" },
      { field: "state", input: "   TS  ****", expected: "TS" },
      {
        field: "url",
        input: "http://example.com/<script>alert('XSS')</script>",
        expected: "http://example.com/%3Cscript%3Ealert('XSS')%3C/script%3E",
      },
    ])("should patch with sanitized $field", async ({ field, input, expected }) => {
      prismaMock.bowl.update.mockResolvedValue({ ...diablo, [field]: expected } as Bowl);

      const response = await PATCH(
        jsonRequest("PATCH", { [field]: input }),
        ctx(diablo.id)
      );

      expect(response.status).toBe(200);
      // the real check: SANITIZED value was sent to the database
      expect(prismaMock.bowl.update).toHaveBeenCalledWith(
        expectedUpdate(diablo.id, field, expected)
      );
    });

    it("should return 409 when a patch makes a duplicate bowl", async () => {
      prismaMock.bowl.update.mockRejectedValue(duplicateError);

      const response = await PATCH(
        jsonRequest("PATCH", { bowl_name: "new name" }),
        ctx(diablo.id)
      );

      expect(response.status).toBe(409);
      expect(await response.json()).toEqual({ message: duplicateMessage });
    });

    it("should return 500 when the database throws", async () => {
      prismaMock.bowl.update.mockRejectedValue(new Error("connection failed"));

      const response = await PATCH(
        jsonRequest("PATCH", { bowl_name: "new name" }),
        ctx(diablo.id)
      );
      const body = await response.json();

      expect(response.status).toBe(500);
      expect(body).toEqual({ message: "error patching bowl - connection failed" });
    });
  });

  // ---------------------------------------------------------------- DELETE
  describe("DELETE by ID", () => {
    beforeEach(() => {
      // default for DELETE tests: the bowl exists, and no tournament uses it
      prismaMock.bowl.findUnique.mockResolvedValue(diablo);
      prismaMock.tmnt.count.mockResolvedValue(0);
    });

    it("should delete a bowl by ID", async () => {
      prismaMock.bowl.delete.mockResolvedValue(diablo);

      const response = await DELETE(jsonRequest("DELETE"), ctx(diablo.id));
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.count).toBe(1);
      expect(prismaMock.bowl.delete).toHaveBeenCalledWith({
        where: { id: diablo.id },
      });
    });

    it("should return count 0 when ID is not found", async () => {
      prismaMock.bowl.findUnique.mockResolvedValue(null);

      const response = await DELETE(jsonRequest("DELETE"), ctx(notFoundId));
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.count).toBe(0);
      expectNoWrites();
    });

    it.each([
      { tmntCount: 1, text: "1 tournament," },
      { tmntCount: 3, text: "3 tournaments," },
    ])("should return 409 when used by $text", async ({ tmntCount, text }) => {
      prismaMock.tmnt.count.mockResolvedValue(tmntCount);

      const response = await DELETE(jsonRequest("DELETE"), ctx(diablo.id));
      const body = await response.json();

      expect(response.status).toBe(409);
      expect(body.message).toBe(
        `This bowl is used by ${text} so it can't be deleted.`
      );
      expect(prismaMock.tmnt.count).toHaveBeenCalledWith({
        where: { bowl_id: diablo.id },
      });
      expectNoWrites();
    });

    it("should return 401 when not logged in", async () => {
      mockGetDirector.mockResolvedValue({ ok: false, response: notLoggedIn() });

      const response = await DELETE(jsonRequest("DELETE"), ctx(diablo.id));

      expect(response.status).toBe(401);
      expectNoWrites();
    });

    it("should return 403 when the user is not a director or admin", async () => {
      mockGetDirector.mockResolvedValue({ ok: false, response: notAuthorized() });

      const response = await DELETE(jsonRequest("DELETE"), ctx(diablo.id));

      expect(response.status).toBe(403);
      expectNoWrites();
    });

    it.each([
      { desc: "ID is invalid", id: "invalid" },
      { desc: "ID is valid, but not a bowl ID", id: nonBowlId },
    ])("should return 404 when $desc", async ({ id }) => {
      const response = await DELETE(jsonRequest("DELETE"), ctx(id));

      expect(response.status).toBe(404);
      expectNoWrites();
    });

    it("should return 500 when the database throws", async () => {
      prismaMock.bowl.delete.mockRejectedValue(new Error("connection failed"));

      const response = await DELETE(jsonRequest("DELETE"), ctx(diablo.id));
      const body = await response.json();

      expect(response.status).toBe(500);
      expect(body).toEqual({ message: "error deleting bowl - connection failed" });
    });
  });
});
