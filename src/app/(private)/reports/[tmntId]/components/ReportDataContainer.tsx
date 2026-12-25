"use client";

import { useMemo } from "react";
import { useSelector } from "react-redux";
import { selectTmntFullData } from "@/redux/features/tmntFullData/tmntFullDataSlice";
import { getBrktListRecordsWithResults } from "@/redux/features/tmntFullData/brktListRecordsSelector";
import { useTmntPrizeFunds } from "@/hooks/useTmntPrizeFunds";
import { useTmntGameResults } from "@/hooks/useTmntGameResults";
import WaitModal from "@/components/modal/waitModal";
import ReportViewer from "./ReportViewer";
import { getReportDocument, type ReportId } from "../getReportDocument";

type Props = {
  tmntId: string;
  reportId: string;
};

/** reports that need the saved division, pot and eliminator prize funds */
const prizeFundReportIds: readonly ReportId[] = [
  "balanceSheet",
  "dirExpenses",
  "playerPayout",
];

/** reports that need the game results (and the bracket lists built from them) */
const gameResultsReportIds: readonly ReportId[] = ["playerPayout"];

const reportNeeds = (ids: readonly ReportId[], reportId: string): boolean =>
  (ids as readonly string[]).includes(reportId);

/**
 * Builds the report for reportId and shows it in the ReportViewer.
 *
 * The reports/[tmntId] layout (TmntDataLayout) loads the tournament into
 * redux, and shows the loading and error messages, before this renders. It
 * also keeps this page mounted when the tournament is re-fetched, so this
 * component does not fetch or check the load status of the tournament itself.
 *
 * Some reports also need the saved prize funds, the game results, or the
 * bracket lists with the results applied. They are fetched (or selected)
 * here, because redux is not available inside a react-pdf report. Reports
 * that do not need them do not wait for them.
 *
 * @param props.tmntId - the tournament id from the URL
 * @param props.reportId - the report id from the URL
 * @returns the report viewer, or a message if the data is not loaded
 */
export default function ReportDataContainer({ tmntId, reportId }: Props) {
  const tmntFullData = useSelector(selectTmntFullData);

  const needsPrizeFunds = reportNeeds(prizeFundReportIds, reportId);
  const needsGameResults = reportNeeds(gameResultsReportIds, reportId);

  const {
    divPfs,
    potPfs,
    elimPfs,
    isReady: prizeFundsReady,
    error: prizeFundsError,
  } = useTmntPrizeFunds(tmntId, needsPrizeFunds);

  // the layout has loaded this tournament, so max_score_300 is its setting
  const maxScore300 = tmntFullData?.tmnt?.max_score_300 ?? false;
  const {
    games,
    isReady: gameResultsReady,
    error: gameResultsError,
  } = useTmntGameResults(tmntId, maxScore300, needsGameResults);

  // memoized; rebuilt only when tmntFullData or the game results change
  const brktListRecords = useSelector(getBrktListRecordsWithResults);

  const waitingForPrizeFunds = needsPrizeFunds && !prizeFundsReady;
  const waitingForGameResults = needsGameResults && !gameResultsReady;
  const waiting = waitingForPrizeFunds || waitingForGameResults;

  const error =
    (needsPrizeFunds && prizeFundsError) ||
    (needsGameResults && gameResultsError) ||
    null;

  // build the report only when the report or its data changes, so an
  // unrelated re-render does not make PDFViewer build the PDF again
  const report = useMemo(() => {
    if (!tmntFullData || tmntFullData.tmnt?.id !== tmntId) return null;
    // without the saved data the report would show old or missing amounts
    if (waiting) return null;
    return getReportDocument(
      reportId,
      tmntFullData,
      { divPfs, potPfs, elimPfs },
      { tmntResults: games, brktListRecords },
    );
  }, [
    tmntFullData,
    tmntId,
    reportId,
    waiting,
    divPfs,
    potPfs,
    elimPfs,
    games,
    brktListRecords,
  ]);

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        Error: {error}
      </div>
    );
  }

  if (waiting) {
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
