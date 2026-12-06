// src/app/(private)/dataEntry/[tmntId]/prizeFund/pot/layout.tsx
//
// Sets the browser tab and history title for the pot prize fund page:
// "Bowl Tmnts DB | Pot Prize Fund".
// Must stay a server component (no "use client"): metadata only works there.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageTitle } from "@/lib/pageTitle";

export const metadata: Metadata = {
  title: pageTitle("Pot Prize Fund"),
};

export default function PotPrizeFundLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
