// src/app/(private)/dataEntry/[tmntId]/editTmnt/layout.tsx
//
// Sets the browser tab and history title for the edit tournament page:
// "Bowl Tmnts DB | Edit Tournament".
// Must stay a server component (no "use client"): metadata only works there.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageTitle } from "@/lib/pageTitle";

export const metadata: Metadata = {
  title: pageTitle("Edit Tournament"),
};

export default function EditTmntLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
