// src/app/(private)/reports/[tmntId]/reportTitles.ts
//
// The name of each report, by the reportId in the report page's URL
// (/reports/[tmntId]/[reportId]). The ids are the ones ReportOptions sends.
// Used for the browser tab and history title, e.g.
// "Bowl Tmnts DB | Report: Balance Sheet".

export const reportNames: Readonly<Record<string, string>> = {
  balanceSheet: "Balance Sheet",
  scoreGrid: "Scores Grid",
  recapsPerPair: "Recaps per Pair",
  recapsPerTeam: "Recaps per Team",
};

// shown for a reportId that is not a report (the ReportNotFound page)
export const reportNotFoundName = "Not Found";

/**
 * The page title for a report, without the "Bowl Tmnts DB | " prefix.
 *
 * @param {string} reportId - the reportId from the URL
 * @returns {string} - e.g. "Report: Balance Sheet", or "Report: Not Found"
 *   for an unknown reportId
 */
export const reportTitle = (reportId: string): string => {
  // Object.hasOwn, so ids like "toString" or "constructor" are not found
  const name = Object.hasOwn(reportNames, reportId)
    ? reportNames[reportId]
    : reportNotFoundName;
  return `Report: ${name}`;
};
