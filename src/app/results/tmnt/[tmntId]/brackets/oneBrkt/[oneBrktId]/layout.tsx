// src/app/results/tmnt/[tmntId]/brackets/oneBrkt/[oneBrktId]/layout.tsx
//
// Sets the browser tab and history title for a single bracket's page.
// Must stay a server component (no "use client"): metadata only works there.
// The root layout's template turns the title into "Bowl Tmnts DB | Brackets - One Bracket".
import { pageTitle } from "@/lib/pageTitle";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: pageTitle("Brackets - One Bracket"),
};

export default function OneBrktLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
