// src/app/results/tmnt/[tmntId]/home/layout.tsx
//
// Sets the browser tab and history title for the tournament's results home page:
// "Bowl Tmnts DB | Results - Home".
// Must stay a server component (no "use client"): metadata only works there.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageTitle } from "@/lib/pageTitle";

export const metadata: Metadata = {
  title: pageTitle("Results - Home"),
};

export default function TmntResultsHomeLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
