// src/app/results/tmnt/[tmntId]/elims/layout.tsx
//
// Sets the browser tab and history title for the elims page:
// "Bowl Tmnts DB | Elims".
// Must stay a server component (no "use client"): metadata only works there.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageTitle } from "@/lib/pageTitle";

export const metadata: Metadata = {
  title: pageTitle("Elims"),
};

export default function ElimsLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
