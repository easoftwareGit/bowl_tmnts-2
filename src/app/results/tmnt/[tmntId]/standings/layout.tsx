// src/app/results/tmnt/[tmntId]/standings/layout.tsx
//
// Sets the browser tab and history title for the standings page and the pages under it:
// "Bowl Tmnts DB | Standings".
// Must stay a server component (no "use client"): metadata only works there.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageTitle } from "@/lib/pageTitle";

export const metadata: Metadata = {
  title: pageTitle("Standings"),
};

export default function StandingsLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
