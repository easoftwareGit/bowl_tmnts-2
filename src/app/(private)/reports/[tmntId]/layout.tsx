import React from "react";
import TmntDataLayout from "@/components/layouts/TmntDataLayout";

/**
 * Layout for every page under reports/[tmntId].
 *
 * Loads the tournament in the URL into redux before rendering the report.
 * See TmntDataLayout for the details.
 */
export default function ReportsTmntLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <TmntDataLayout>{children}</TmntDataLayout>;
}