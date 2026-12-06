// src/app/(private)/dataEntry/[tmntId]/runTmnt/layout.tsx
//
// Sets the browser tab and history title for the run tournament page:
// "Bowl Tmnts DB | Run Tournament".
// Must stay a server component (no "use client"): metadata only works there.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageTitle } from "@/lib/pageTitle";

export const metadata: Metadata = {
  title: pageTitle("Run Tournament"),
};

export default function RunTmntLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
