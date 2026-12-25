/**
 * @jest-environment node
 */
// Tests for src/app/api/bowls/bowl/route.ts using mocked prisma and auth.
// No database or server needed.
import { NextRequest, NextResponse } from "next/server";
import { GET, POST } from "@/app/api/bowls/route";
import { prismaMock } from "../../../prismaMock";
import { mockBowls } from "../../../mocks/bowls/mockBowls";
import { requireDirector } from "@/lib/auth/guards";

// Replace the auth check with a mock function each test can control
jest.mock("@/lib/auth/guards", () => ({
  requireDirector: jest.fn(),
}));
const mockRequireDirector = requireDirector as jest.MockedFunction<
  typeof requireDirector
>;

// The URL only needs to be valid; no server is running
const url = "http://localhost:3000/api/bowls";

// NextResponse.json() converts Date objects to ISO strings, so compare the
// response body to a JSON round-tripped copy of the mock data
const toJson = <T,>(data: T) => JSON.parse(JSON.stringify(data));

describe("Bowls - API: /api/bowls", () => {
  describe("GET", () => {
    it("should get all bowls", async () => {
      // what prisma.bowl.findMany() returns for this test
      prismaMock.bowl.findMany.mockResolvedValue(mockBowls);

      const response = await GET(new NextRequest(url));
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.bowls).toHaveLength(4);
      expect(body.bowls).toEqual(toJson(mockBowls));
    });

    it("should ask the database to sort by bowl_name", async () => {
      prismaMock.bowl.findMany.mockResolvedValue(mockBowls);

      await GET(new NextRequest(url));

      expect(prismaMock.bowl.findMany).toHaveBeenCalledTimes(1);
      expect(prismaMock.bowl.findMany).toHaveBeenCalledWith({
        orderBy: { bowl_name: "asc" },
      });
    });

    it("should return an empty array when there are no bowls", async () => {
      prismaMock.bowl.findMany.mockResolvedValue([]);

      const response = await GET(new NextRequest(url));
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.bowls).toEqual([]);
    });

    it("should return 500 when the database throws", async () => {
      prismaMock.bowl.findMany.mockRejectedValue(new Error("connection failed"));

      const response = await GET(new NextRequest(url));
      const body = await response.json();

      expect(response.status).toBe(500);
      expect(body).toEqual({ message: "error getting bowls - connection failed" });
    });

    it("should return 404 for a Prisma 'record not found' error", async () => {
      // standardCatchReturn only checks err.code, so a plain object works
      prismaMock.bowl.findMany.mockRejectedValue({ code: "P2025" });

      const response = await GET(new NextRequest(url));

      expect(response.status).toBe(404);
    });
  });

  describe("POST", () => {
    const newBowl = {
      id: "bwl_012342f8b85942929f2584318b3d49a2",
      bowl_name: "Test Bowl",
      city: "Somewhere",
      state: "CA",
      url: "https://www.google.com",
    };

    // fixed dates for the rows prisma "returns"
    const dates = {
      createdAt: new Date("2025-01-01T00:00:00.000Z"),
      updatedAt: new Date("2025-01-01T00:00:00.000Z"),
    };

    // builds a POST request with a JSON body
    const postRequest = (body: unknown) =>
      new NextRequest(url, {
        method: "POST",
        body: JSON.stringify(body),
        headers: { "Content-Type": "application/json" },
      });

    beforeEach(() => {
      // default for every POST test: user is a logged-in director
      mockRequireDirector.mockResolvedValue(null);
    });

    it("should create a new bowl", async () => {
      prismaMock.bowl.create.mockResolvedValue({ ...newBowl, ...dates });

      const response = await POST(postRequest(newBowl));
      const body = await response.json();

      expect(response.status).toBe(201);
      expect(body.bowl).toEqual(toJson({ ...newBowl, ...dates }));
      expect(prismaMock.bowl.create).toHaveBeenCalledWith({ data: newBowl });
    });

    // runs the same test once for each field
    it.each(["id", "bowl_name", "city", "state", "url"])(
      "should not create a new bowl with missing %s",
      async (field) => {
        const response = await POST(postRequest({ ...newBowl, [field]: "" }));

        expect(response.status).toBe(422);
        expect(prismaMock.bowl.create).not.toHaveBeenCalled();
      }
    );

    it("should create a new bowl with sanitized data", async () => {
      const toSanitize = {
        ...newBowl,
        bowl_name: "  <script>" + newBowl.bowl_name + "</script>  ",
        city: "%3Cdiv%3E" + newBowl.city + "%3C/div%3E%20%3Cp%3E!%3C/p%3E",
        state: "***" + newBowl.state + " **** ",
      };
      const sanitized = {
        ...newBowl,
        bowl_name: "script" + newBowl.bowl_name + "script",
        city: "CdivE" + newBowl.city + "CdivECpECpE",
        state: newBowl.state,
      };
      prismaMock.bowl.create.mockResolvedValue({ ...sanitized, ...dates });

      const response = await POST(postRequest(toSanitize));

      expect(response.status).toBe(201);
      // the real check: the route sent SANITIZED data to the database
      expect(prismaMock.bowl.create).toHaveBeenCalledWith({ data: sanitized });
    });

    it("should return 401 when not logged in", async () => {
      mockRequireDirector.mockResolvedValue(
        NextResponse.json({ message: "not logged in" }, { status: 401 })
      );

      const response = await POST(postRequest(newBowl));

      expect(response.status).toBe(401);
      expect(prismaMock.bowl.create).not.toHaveBeenCalled();
    });

    it("should return 403 when the user is not a director or admin", async () => {
      mockRequireDirector.mockResolvedValue(
        NextResponse.json({ message: "not authorized" }, { status: 403 })
      );

      const response = await POST(postRequest(newBowl));

      expect(response.status).toBe(403);
      expect(prismaMock.bowl.create).not.toHaveBeenCalled();
    });

    it("should return 409 when the bowl id already exists", async () => {
      prismaMock.bowl.create.mockRejectedValue({ code: "P2002" });

      const response = await POST(postRequest(newBowl));

      expect(response.status).toBe(409);
    });

    it("should return 500 when the database throws", async () => {
      prismaMock.bowl.create.mockRejectedValue(new Error("connection failed"));

      const response = await POST(postRequest(newBowl));
      const body = await response.json();

      expect(response.status).toBe(500);
      expect(body).toEqual({ message: "error creating bowl - connection failed" });
    });
  });

});
