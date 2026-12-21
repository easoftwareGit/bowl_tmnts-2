// test/app/(private)/reports/[tmntId]/reportPage.test.tsx
// tests for src/app/(private)/reports/[tmntId]/[reportId]/page.tsx
//
// The page only reads the ids from the URL and hands them to
// ReportDataContainer. Building and showing the report is tested in
// components/reportDataContainer.test.tsx.

import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { tmntId } from "../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

/*********
 * Mocks *
 *********/

jest.mock("@/app/(private)/reports/[tmntId]/components/ReportDataContainer", () => ({
  __esModule: true,
  default: jest.fn(() => <div data-testid="report-data-container" />),
}));

// Imports after mocks
import ReportPage from "@/app/(private)/reports/[tmntId]/[reportId]/page";
import ReportDataContainer from "@/app/(private)/reports/[tmntId]/components/ReportDataContainer";

const mockReportDataContainer = ReportDataContainer as unknown as jest.Mock;

/***********
 * Helpers *
 ***********/

/**
 * Renders the page for a URL. The page is an async server component, which
 * render() cannot render directly, so call it and render what it returns.
 */
const renderPage = async (reportId: string) => {
  const page = await ReportPage({
    params: Promise.resolve({ tmntId, reportId }),
  });
  return render(page);
};

/*********
 * Tests *
 *********/

describe("ReportPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders one ReportDataContainer", async () => {
    await renderPage("scoreGrid");

    expect(screen.getByTestId("report-data-container")).toBeInTheDocument();
    expect(mockReportDataContainer).toHaveBeenCalledTimes(1);
  });

  it.each([
    "recapsPerPair",
    "recapsPerTeam",
    "scoreGrid",
    "balanceSheet",
    "noSuchReport", // the container shows the "Report Not Found" PDF
  ])("passes the tournament id and report id '%s' from the URL", async (reportId) => {
    await renderPage(reportId);

    // the first argument is the props
    expect(mockReportDataContainer.mock.calls[0][0]).toEqual({
      tmntId,
      reportId,
    });
  });
});