// src/app/results/tmnt/[tmntId]/pots/layout.tsx
//
// Sets the browser tab and history title for the pots page:
// "Bowl Tmnts DB | Select tournament for results".
// Must stay a server component (no "use client"): metadata only works there.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageTitle } from "@/lib/pageTitle";

export const metadata: Metadata = {
  title: pageTitle("Select tournament for results"),
};

export default function SelectTmntLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
