"use client";

import type { ReactNode } from "react";
import type { Session } from "next-auth";
import {
  SessionProvider as NextAuthSessionProvider,
  type SessionProviderProps,
} from "next-auth/react";

// Re-type for React 19 JSX compatibility (editor squiggle workaround)
const SessionProvider = NextAuthSessionProvider as unknown as (
  props: SessionProviderProps
) => ReactNode;

/**
 * App-wide client providers.
 *
 * @param {ReactNode} children - the app
 * @param {Session | null} session - the session read on the server by the
 *   root layout. Passing it in means useSession() knows the user on the first
 *   render, so the navbar shows the user's name (or Log In) right away
 *   instead of a loading placeholder. null when no one is logged in.
 */
export function Providers({
  children,
  session,
}: {
  children: ReactNode;
  session: Session | null;
}) {
  return <SessionProvider session={session}>{children}</SessionProvider>;
}