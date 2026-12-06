// src/app/upcoming/layout.tsx
//
// Sets the browser tab and history title for the upcoming tournaments page:
// "Bowl Tmnts DB | Upcoming".
// Must stay a server component (no "use client"): metadata only works there.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageTitle } from "@/lib/pageTitle";

export const metadata: Metadata = {
  title: pageTitle("Upcoming"),
};

export default function UpcomingLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
