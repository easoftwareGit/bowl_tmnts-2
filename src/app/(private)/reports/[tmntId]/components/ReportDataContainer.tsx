"use client";

import { useMemo } from "react";
import { useSelector } from "react-redux";
import { selectTmntFullData } from "@/redux/features/tmntFullData/tmntFullDataSlice";
import ReportViewer from "./ReportViewer";
import { getReportDocument } from "../getReportDocument";

type Props = {
  tmntId: string;
  reportId: string;
};

/**
 * Builds the report for reportId and shows it in the ReportViewer.
 *
 * The reports/[tmntId] layout (TmntDataLayout) loads the tournament into
 * redux, and shows the loading and error messages, before this renders. It
 * also keeps this page mounted when the tournament is re-fetched, so this
 * component does not fetch or check the load status itself.
 *
 * @param props.tmntId - the tournament id from the URL
 * @param props.reportId - the report id from the URL
 * @returns the report viewer, or a message if the tournament is not loaded
 */
export default function ReportDataContainer({ tmntId, reportId }: Props) {
  const tmntFullData = useSelector(selectTmntFullData);

  // build the report only when the report or the tournament changes, so an
  // unrelated re-render does not make PDFViewer build the PDF again
  const report = useMemo(() => {
    if (!tmntFullData || tmntFullData.tmnt?.id !== tmntId) return null;
    return getReportDocument(reportId, tmntFullData);
  }, [tmntFullData, tmntId, reportId]);

  // only reachable if the layout is bypassed
  if (!report) {
    return <div>No tournament data found.</div>;
  }

  // the key starts a new viewer (wait modal and timeout) for each report
  return (
    <ReportViewer
      key={`${tmntId}-${reportId}`}
      tmntId={tmntId}
      report={report}
    />
  );
}
