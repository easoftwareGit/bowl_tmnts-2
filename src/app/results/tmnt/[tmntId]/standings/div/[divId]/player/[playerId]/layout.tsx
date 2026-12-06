// src/app/results/tmnt/[tmntId]/brackets/player/[playerId]/layout.tsx
//
// Sets the browser tab and history title for a player's bracket progress page.
// Must stay a server component (no "use client"): metadata only works there.
// The root layout's template turns the title into "Bowl Tmnts DB | Brackets - Player".
import { pageTitle } from "@/lib/pageTitle";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
title: pageTitle("Standings - Player"),
};

export default function StandingsPlayerLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
