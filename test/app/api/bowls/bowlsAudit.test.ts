/**
 * @jest-environment node
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDirector } from "@/lib/auth/guards";
import { POST } from "@/app/api/bowls/route";
import { DELETE, PATCH, PUT } from "@/app/api/bowls/bowl/[id]/route";

// The database is mocked: these tests check what is sent to the audit log.
jest.mock("server-only", () => ({}), { virtual: true });
jest.mock("@/lib/auth/guards", () => ({ getDirector: jest.fn() }));
jest.mock("@/lib/prisma", () => {
  const tx = {
    $queryRaw: jest.fn(),
    bowl: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    auditLog: { create: jest.fn() },
  };
  // return {
  //   prisma: { ...tx, $transaction: jest.fn((fn: any) => fn(tx)) },
  // };
  return {
    prisma: { ...tx, $transaction: jest.fn() },
  };  
});

const db = prisma as any;
const bowlId = "bwl_" + "a".repeat(32);
const userId = "usr_" + "c".repeat(32);
const oldBowl = {
  id: bowlId,
  bowl_name: "Old Lanes",
  city: "Reno",
  state: "NV",
  url: "https://old.com",
};
const newBowl = { ...oldBowl, bowl_name: "New Lanes" };

const ctx = { params: Promise.resolve({ id: bowlId }) };
const request = (method: string, body?: object) =>
  new NextRequest("http://localhost/api/bowls", {
    method,
    body: body && JSON.stringify(body),
  });
const auditData = () => db.auditLog.create.mock.calls[0][0].data;

beforeEach(() => {
  jest.clearAllMocks();
  // set here, not in jest.mock: resetMocks in the Jest config clears it before each test
  db.$transaction.mockImplementation((fn: any) => fn(db));  
  (getDirector as jest.Mock).mockResolvedValue({
    ok: true,
    userId,
    userName: "Jane Doe",
    role: "DIRECTOR",
  });
  db.bowl.findUnique.mockResolvedValue(oldBowl);
  db.bowl.create.mockImplementation(async ({ data }: any) => data);
  db.bowl.update.mockImplementation(async ({ data }: any) => ({
    ...oldBowl,
    ...data,
  }));
  db.bowl.delete.mockResolvedValue(oldBowl);
});

describe("bowl routes audit log", () => {
  it("POST logs CREATE with the session user, not one from the body", async () => {
    const res = await POST(
      request("POST", { ...newBowl, user_id: "usr_" + "f".repeat(32) })
    );
    expect(res.status).toBe(201);
    expect(auditData()).toMatchObject({
      action: "CREATE",
      table_name: "Bowl",
      row_id: bowlId,
      user_id: userId,
      user_name: "Jane Doe",
      new_data: newBowl,
    });
    expect(auditData().old_data).toBeUndefined();
  });

  it("PUT logs UPDATE when the bowl exists", async () => {
    const res = await PUT(request("PUT", newBowl), ctx);
    expect(res.status).toBe(200);
    expect(auditData()).toMatchObject({
      action: "UPDATE",
      old_data: oldBowl,
      new_data: newBowl,
    });
  });

  it("PUT logs CREATE when the bowl does not exist", async () => {
    db.bowl.findUnique.mockResolvedValue(null);
    const res = await PUT(request("PUT", newBowl), ctx);
    expect(res.status).toBe(200);
    expect(auditData()).toMatchObject({ action: "CREATE", new_data: newBowl });
  });

  it("PUT and PATCH do not save or log when nothing changed", async () => {
    const putRes = await PUT(request("PUT", oldBowl), ctx);
    const patchRes = await PATCH(request("PATCH", { city: "Reno" }), ctx);
    expect(putRes.status).toBe(200);
    expect(patchRes.status).toBe(200);
    expect(db.bowl.update).not.toHaveBeenCalled();
    expect(db.auditLog.create).not.toHaveBeenCalled();
  });

  it("PATCH updates only the fields sent, and logs UPDATE", async () => {
    const res = await PATCH(request("PATCH", { city: "Elko" }), ctx);
    expect(res.status).toBe(200);
    expect(db.bowl.update).toHaveBeenCalledWith({
      where: { id: bowlId },
      data: { city: "Elko" },
    });
    expect(auditData()).toMatchObject({
      action: "UPDATE",
      old_data: oldBowl,
      new_data: { ...oldBowl, city: "Elko" },
    });
  });

  it("PATCH returns 404 when the bowl does not exist", async () => {
    db.bowl.findUnique.mockResolvedValue(null);
    const res = await PATCH(request("PATCH", { city: "Elko" }), ctx);
    expect(res.status).toBe(404);
    expect(db.auditLog.create).not.toHaveBeenCalled();
  });

  it("DELETE logs DELETE with the old data", async () => {
    const res = await DELETE(request("DELETE"), ctx);
    expect(await res.json()).toEqual({ count: 1 });
    expect(auditData()).toMatchObject({ action: "DELETE", old_data: oldBowl });
    expect(auditData().new_data).toBeUndefined();
  });

  it("DELETE returns count 0 and does not log when the bowl does not exist", async () => {
    db.bowl.findUnique.mockResolvedValue(null);
    const res = await DELETE(request("DELETE"), ctx);
    expect(await res.json()).toEqual({ count: 0 });
    expect(db.auditLog.create).not.toHaveBeenCalled();
  });

  it("DELETE returns 409 and does not log when a tournament uses the bowl", async () => {
    db.bowl.delete.mockRejectedValue({ code: "P2003", message: "in use" });
    const res = await DELETE(request("DELETE"), ctx);
    expect(res.status).toBe(409);
    expect(db.auditLog.create).not.toHaveBeenCalled();
  });

  it("does nothing when the user is not a director", async () => {
    (getDirector as jest.Mock).mockResolvedValue({
      ok: false,
      response: NextResponse.json({}, { status: 403 }),
    });
    const responses = [
      await POST(request("POST", newBowl)),
      await PUT(request("PUT", newBowl), ctx),
      await PATCH(request("PATCH", newBowl), ctx),
      await DELETE(request("DELETE"), ctx),
    ];
    responses.forEach((res) => expect(res.status).toBe(403));
    expect(db.$transaction).not.toHaveBeenCalled();
  });
});
