// src/app/(private)/dataEntry/[tmntId]/prizeFund/elim/layout.tsx
//
// Sets the browser tab and history title for the eliminator prize fund page:
// "Bowl Tmnts DB | Eliminator Prize Fund".
// Must stay a server component (no "use client"): metadata only works there.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageTitle } from "@/lib/pageTitle";

export const metadata: Metadata = {
  title: pageTitle("Eliminator Prize Fund"),
};

export default function ElimPrizeFundLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
