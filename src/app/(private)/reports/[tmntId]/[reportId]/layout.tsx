// src/app/(private)/reports/[tmntId]/[reportId]/layout.tsx
//
// Sets the browser tab and history title for the report page from the
// reportId in the URL, e.g. "Bowl Tmnts DB | Report: Balance Sheet", or
// "Bowl Tmnts DB | Report: Not Found" for an unknown reportId.
// Must stay a server component (no "use client"): metadata only works there.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageTitle } from "@/lib/pageTitle";
import { reportTitle } from "../reportTitles";

type ReportLayoutParams = { params: Promise<{ tmntId: string; reportId: string }> };

export async function generateMetadata({
  params,
}: ReportLayoutParams): Promise<Metadata> {
  const { reportId } = await params;
  return {
    title: pageTitle(reportTitle(reportId)),
  };
}

export default function ReportLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
