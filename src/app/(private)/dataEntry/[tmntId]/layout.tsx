"use client";

import React from "react";
import { useParams } from "next/navigation";
import TmntDataLayout from "@/components/layouts/TmntDataLayout";
import { isValidBtDbId } from "@/lib/validation/validation";

/**
 * Layout for every page under dataEntry/[tmntId]: runTmnt, editPlayers,
 * editTmnt, prizeFund and scores.
 *
 * Validates the tournament ID in the URL, then loads the tournament into
 * redux before rendering the page. When the ID is not valid, TmntDataLayout
 * and the page are not rendered, so nothing is fetched.
 * See TmntDataLayout for the details of loading the tournament.
 */
export default function DataEntryTmntLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const tmntId = params.tmntId as string;

  if (!isValidBtDbId(tmntId, "tmt")) {
    return (
      <div className="container">
        <div className="alert alert-danger" role="alert">
          Invalid tournament ID.
        </div>
      </div>
    );
  }

  return <TmntDataLayout>{children}</TmntDataLayout>;
}