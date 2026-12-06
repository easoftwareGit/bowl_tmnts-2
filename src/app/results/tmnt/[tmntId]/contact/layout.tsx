// src/app/results/tmnt/[tmntId]/pots/layout.tsx
//
// Sets the browser tab and history title for the pots page:
// "Bowl Tmnts DB | Contact Director".
// Must stay a server component (no "use client"): metadata only works there.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageTitle } from "@/lib/pageTitle";

export const metadata: Metadata = {
  title: pageTitle("Contact Director"),
};

export default function ContactDirectorLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
