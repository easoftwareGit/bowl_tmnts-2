import React from "react";
import PrizeFundIdLayout from "../../prizeFundIdLayout";
import { pageTitle } from "@/lib/pageTitle";
import type { Metadata } from "next";

// Sets the browser tab and history title for the division prize fund page:
// "Bowl Tmnts DB | Division Prize Fund".
// Must stay a server component (no "use client"): metadata only works there.
export const metadata: Metadata = {
  title: pageTitle("Division Prize Fund"),
};

/** Validates divId before rendering the division prize fund page. */
export default function DivPrizeFundLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PrizeFundIdLayout paramName="divId" idType="div" label="division">
      {children}
    </PrizeFundIdLayout>
  );
}
