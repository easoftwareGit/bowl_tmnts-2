import React from "react";
import TmntDataLayout from "@/components/layouts/TmntDataLayout";

/**
 * Layout for every page under dataEntry/[tmntId]: runTmnt, editPlayers,
 * editTmnt, prizeFund and scores.
 *
 * Loads the tournament in the URL into redux before rendering the page.
 * See TmntDataLayout for the details.
 */
export default function DataEntryTmntLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <TmntDataLayout>{children}</TmntDataLayout>;
}