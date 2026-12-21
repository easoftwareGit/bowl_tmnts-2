"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { isValidBtDbId } from "@/lib/validation/validation";
import { getRunTmntUrl } from "@/app/(private)/dataEntry/[tmntId]/runTmnt/runTmntUrl";
import "@/app/(private)/dataEntry/prizeFunds/prizeFund.css";

interface PrizeFundIdLayoutProps {
  /** Name of the URL folder that holds the ID. */
  paramName: "divId" | "elimId" | "potId";
  /** ID prefix: "div", "elm" or "pot". */
  idType: Parameters<typeof isValidBtDbId>[1];
  /** Name shown in the error message. */
  label: string;
  children: React.ReactNode;
}

/**
 * Validates the division, eliminator or pot ID in a prize fund URL.
 *
 * When the ID is not valid, the page is not rendered, so none of its
 * selectors or effects run. tmntId has already been validated by
 * dataEntry/[tmntId]/layout.tsx.
 */
export default function PrizeFundIdLayout({
  paramName,
  idType,
  label,
  children,
}: PrizeFundIdLayoutProps) {
  const params = useParams();
  const router = useRouter();
  const tmntId = params.tmntId as string;
  const id = params[paramName] as string;

  if (!isValidBtDbId(id, idType)) {
    return (
      <div className="container">
        <div className="prizeFundForm">
          <h2>Prize Fund</h2>
          <div className="alert alert-danger" role="alert">
            Invalid {label} ID.
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => router.push(getRunTmntUrl(tmntId))}
          >
            Back to Run Tournament
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}