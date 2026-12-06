// src/app/results/tmnt/[tmntId]/brackets/payouts/layout.tsx
//
// Sets the browser tab and history title for the bracket payouts page.
// Must stay a server component (no "use client"): metadata only works there.
// The root layout's template turns the title into "Bowl Tmnts DB | Brackets - Payouts".
import { pageTitle } from "@/lib/pageTitle";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: pageTitle("Brackets - Payouts"),
};

export default function BrktPayoutsLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
