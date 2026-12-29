import { NextResponse } from "next/server";

/** Name of the unique index in the unique_bowl migration. */
const uniqueBowlIndex = "Bowl_name_city_state_key";

/** The parts of a prisma error that can contain the index name. */
type PrismaUniqueError = {
  code?: unknown;
  message?: unknown;
  meta?: { driverAdapterError?: { cause?: { originalMessage?: unknown } } };
};

/**
 * checks if an error is from saving a bowl with the same name, city and state
 * as another bowl. A duplicate id is also a P2002 error, so check the index name.
 *
 * Newer prisma versions put the index name in message. Older versions put the
 * column names there, and only PostgreSQL's original message has the index name.
 *
 * @param {unknown} err - error thrown by prisma
 * @returns {boolean} - true if the bowl is a duplicate
 */
export const isDuplicateBowlError = (err: unknown): boolean => {
  if (!err || typeof err !== "object") return false;
  const { code, message, meta } = err as PrismaUniqueError;
  if (code !== "P2002") return false;

  const originalMessage = meta?.driverAdapterError?.cause?.originalMessage;
  return [message, originalMessage].some(
    (text) => typeof text === "string" && text.includes(uniqueBowlIndex)
  );
};

/**
 * response for a duplicate bowl. The message is shown to the user.
 *
 * @returns {NextResponse} - error message and 409 status
 */
export const duplicateBowlReturn = (): NextResponse =>
  NextResponse.json(
    { message: "Bowl not saved. A bowl with this name, city and state already exists." },
    { status: 409 }
  );
