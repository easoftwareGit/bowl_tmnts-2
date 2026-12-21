import React from "react";
import PrizeFundIdLayout from "../../prizeFundIdLayout";
import { pageTitle } from "@/lib/pageTitle";
import type { Metadata } from "next";

// Sets the browser tab and history title for the pot prize fund page:
// "Bowl Tmnts DB | Pot Prize Fund".
// Must stay a server component (no "use client"): metadata only works there.
export const metadata: Metadata = {
  title: pageTitle("Pot Prize Fund"),
};

/** Validates potId before rendering the pot prize fund page. */
export default function PotPrizeFundLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PrizeFundIdLayout paramName="potId" idType="pot" label="pot">
      {children}
    </PrizeFundIdLayout>
  );
}