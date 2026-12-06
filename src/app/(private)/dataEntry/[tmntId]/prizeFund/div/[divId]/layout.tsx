// src/app/(private)/dataEntry/[tmntId]/prizeFund/div/layout.tsx
//
// Sets the browser tab and history title for the division prize fund page:
// "Bowl Tmnts DB | Division Prize Fund".
// Must stay a server component (no "use client"): metadata only works there.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageTitle } from "@/lib/pageTitle";

export const metadata: Metadata = {
  title: pageTitle("Division Prize Fund"),
};

export default function DivPrizeFundLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
