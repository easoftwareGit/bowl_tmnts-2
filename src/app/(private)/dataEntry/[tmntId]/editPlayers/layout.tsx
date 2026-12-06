// src/app/(private)/dataEntry/[tmntId]/editPlayers/layout.tsx
//
// Sets the browser tab and history title for the edit players page:
// "Bowl Tmnts DB | Edit Players".
// Must stay a server component (no "use client"): metadata only works there.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageTitle } from "@/lib/pageTitle";

export const metadata: Metadata = {
  title: pageTitle("Edit Players"),
};

export default function EditPlayersLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
