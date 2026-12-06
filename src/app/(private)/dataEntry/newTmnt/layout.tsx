// src/app/(private)/dataEntry/newTmnt/layout.tsx
//
// Sets the browser tab and history title for the new tournament page:
// "Bowl Tmnts DB | New Tournament".
// Must stay a server component (no "use client"): metadata only works there.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageTitle } from "@/lib/pageTitle";

export const metadata: Metadata = {
  title: pageTitle("New Tournament"),
};

export default function NewTmntLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
