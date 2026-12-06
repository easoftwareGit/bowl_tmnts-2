// src/app/results/tmnt/[tmntId]/players/layout.tsx
//
// Sets the browser tab and history title for the players page:
// "Bowl Tmnts DB | Players".
// Must stay a server component (no "use client"): metadata only works there.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageTitle } from "@/lib/pageTitle";

export const metadata: Metadata = {
  title: pageTitle("Players"),
};

export default function PlayersLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
