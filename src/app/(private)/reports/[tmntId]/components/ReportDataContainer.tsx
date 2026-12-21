"use client";

import { useMemo } from "react";
import { useSelector } from "react-redux";
import { selectTmntFullData } from "@/redux/features/tmntFullData/tmntFullDataSlice";
import { useTmntPrizeFunds } from "@/hooks/useTmntPrizeFunds";
import WaitModal from "@/components/modal/waitModal";
import ReportViewer from "./ReportViewer";
import { getReportDocument } from "../getReportDocument";

type Props = {
  tmntId: string;
  reportId: string;
};

/** must match the balance sheet's report id in getReportDocument */
const balanceSheetReportId = "balanceSheet";

/**
 * Builds the report for reportId and shows it in the ReportViewer.
 *
 * The reports/[tmntId] layout (TmntDataLayout) loads the tournament into
 * redux, and shows the loading and error messages, before this renders. It
 * also keeps this page mounted when the tournament is re-fetched, so this
 * component does not fetch or check the load status of the tournament itself.
 *
 * The balance sheet also needs the saved pot and eliminator prize funds. They
 * are fetched here, because redux is not available inside a react-pdf report.
 * Other reports do not fetch or wait for them.
 *
 * @param props.tmntId - the tournament id from the URL
 * @param props.reportId - the report id from the URL
 * @returns the report viewer, or a message if the data is not loaded
 */
export default function ReportDataContainer({ tmntId, reportId }: Props) {
  const tmntFullData = useSelector(selectTmntFullData);

  const needsPrizeFunds = reportId === balanceSheetReportId;
  const { potPfs, elimPfs, isReady, error } = useTmntPrizeFunds(
    tmntId,
    needsPrizeFunds,
  );
  const waitingForPrizeFunds = needsPrizeFunds && !isReady;

  // build the report only when the report or its data changes, so an
  // unrelated re-render does not make PDFViewer build the PDF again
  const report = useMemo(() => {
    if (!tmntFullData || tmntFullData.tmnt?.id !== tmntId) return null;
    // without the saved prize funds the balance sheet would show old amounts
    if (waitingForPrizeFunds) return null;
    return getReportDocument(reportId, tmntFullData, { potPfs, elimPfs });
  }, [tmntFullData, tmntId, reportId, waitingForPrizeFunds, potPfs, elimPfs]);

  if (needsPrizeFunds && error) {
    return (
      <div className="alert alert-danger" role="alert">
        Error: {error}
      </div>
    );
  }

  if (waitingForPrizeFunds) {
    return <WaitModal show={true} message="Loading..." />;
  }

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