import type { ReactElement } from "react";
import type {
  elimPfType,
  potPfType,
  tmntFullType,
} from "@/lib/types/types";
import RecapsPerPairReport from "./components/RecapsPerPairReport";
import RecapsPerTeamReport from "./components/RecapsPerTeamReport";
import ReportNotFound from "./components/ReportNotFound";
import GridScoresReport from "./components/GridScoresReport";
import BalanceSheetReport from "./components/BalanceSheetReport";
import DirectorExpensesReport from "./components/DirectorExpensesReport";

/** every report id; use these when building report links */
export const reportIds = [
  "recapsPerPair",
  "recapsPerTeam",
  "scoreGrid",
  "balanceSheet",
  "dirExpenses",
] as const;

export type ReportId = (typeof reportIds)[number];

/** the title shown above each report, and on the PDF */
export const reportTitles: Record<ReportId, string> = {
  recapsPerPair: "Recaps per Pair",
  recapsPerTeam: "Recaps per Team",
  scoreGrid: "Scores Grid",
  balanceSheet: "Balance Sheet",
  dirExpenses: "Director Expenses",

};

export const reportNotFoundTitle = "Report Not Found";

/**
 * returns true if one of the report id's 
 * 
 * @param {string} - reportId - report id to check
 * @returns {Boolean}
 */
export const isReportId = (reportId: string): reportId is ReportId =>
  (reportIds as readonly string[]).includes(reportId);

/**
 * A report component. ReportViewer adds onRender with cloneElement, so
 * every report must accept onRender and pass it to its react-pdf Document.
 */
export type ReportDocument = {
  title: string;
  document: ReactElement<{ onRender?: () => void }>;
};

/**
 * Saved pot and eliminator prize funds for the tournament. Only the balance
 * sheet uses them; for other reports they may not be loaded.
 */
export type ReportPrizeFunds = {
  potPfs: potPfType[];
  elimPfs: elimPfType[];
};

/**
 * Picks the report for a report id.
 *
 * @param reportId - the report id from the URL; an unknown id gets the
 *   "Report Not Found" report
 * @param tmntFullData - the tournament to report on
 * @param prizeFunds - the saved prize funds, for the balance sheet
 * @returns the report's title and its (not yet rendered) document
 */
export function getReportDocument(
  reportId: string,
  tmntFullData: tmntFullType,
  prizeFunds: ReportPrizeFunds,
): ReportDocument {
  if (!isReportId(reportId)) {
    return {
      title: reportNotFoundTitle,
      document: <ReportNotFound reportId={reportId} />,
    };
  }

  const title = reportTitles[reportId];

  switch (reportId) {
    case "recapsPerPair":
      return {
        title,
        document: <RecapsPerPairReport tmntFullData={tmntFullData} />,
      };

    case "recapsPerTeam":
      return {
        title,
        document: <RecapsPerTeamReport tmntFullData={tmntFullData} />,
      };

    case "scoreGrid":
      return {
        title,
        document: <GridScoresReport tmntFullData={tmntFullData} />,
      };

    case "balanceSheet":
      return {
        title,
        document: (
          <BalanceSheetReport
            tmntFullData={tmntFullData}
            potPfs={prizeFunds.potPfs}
            elimPfs={prizeFunds.elimPfs}
          />
        ),
      };
  
    case "dirExpenses":
      return {
        title,
        document: (
          <DirectorExpensesReport
            tmntFullData={tmntFullData}
            potPfs={prizeFunds.potPfs}
            elimPfs={prizeFunds.elimPfs}
          />
        ),
      };
  }
}