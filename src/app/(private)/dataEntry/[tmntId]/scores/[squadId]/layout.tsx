// src/app/(private)/dataEntry/[tmntId]/scores/[squadId]/layout.tsx
//
// Sets the browser tab and history title for the scores page:
// "Bowl Tmnts DB | Scores".
// Must stay a server component (no "use client"): metadata only works there.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageTitle } from "@/lib/pageTitle";

export const metadata: Metadata = {
  title: pageTitle("Scores"),
};

export default function ScoresLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
