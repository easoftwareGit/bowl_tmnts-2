import React from "react";
import PrizeFundIdLayout from "../../prizeFundIdLayout";
import type { Metadata } from "next";
import { pageTitle } from "@/lib/pageTitle";

// Sets the browser tab and history title for the eliminator prize fund page:
// "Bowl Tmnts DB | Eliminator Prize Fund".
// Must stay a server component (no "use client"): metadata only works there.
export const metadata: Metadata = {
  title: pageTitle("Eliminator Prize Fund"),
};

/** Validates elimId before rendering the eliminator prize fund page. */
export default function ElimPrizeFundLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PrizeFundIdLayout paramName="elimId" idType="elm" label="eliminator">
      {children}
    </PrizeFundIdLayout>
  );
}
