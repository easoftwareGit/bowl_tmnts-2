// src/app/(private)/user/tmnts/layout.tsx
//
// Sets the browser tab and history title for the user's tournaments page:
// "Bowl Tmnts DB | User Tournaments".
// Must stay a server component (no "use client"): metadata only works there.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageTitle } from "@/lib/pageTitle";

export const metadata: Metadata = {
  title: pageTitle("User Tournaments"),
};

export default function UserTmntsLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
