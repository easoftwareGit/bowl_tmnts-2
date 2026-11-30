// test/app/(private)/reports/[tmntId]/getReportDocument.test.tsx
// tests for src/app/(private)/reports/[tmntId]/getReportDocument.tsx

import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { mockTmntFullData } from "../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

/*********
 * Mocks *
 *********/
// The reports have their own tests. Here each one is replaced with a simple
// component so the tests only check which report is picked and what it is
// given.

jest.mock("@/app/(private)/reports/[tmntId]/components/RecapsPerPairReport", () => {
  const mockReact = jest.requireActual<typeof import("react")>("react");
  return {
    __esModule: true,
    default: jest.fn(() =>
      mockReact.createElement("div", { "data-testid": "recaps-per-pair" }),
    ),
  };
});

jest.mock("@/app/(private)/reports/[tmntId]/components/RecapsPerTeamReport", () => {
  const mockReact = jest.requireActual<typeof import("react")>("react");
  return {
    __esModule: true,
    default: jest.fn(() =>
      mockReact.createElement("div", { "data-testid": "recaps-per-team" }),
    ),
  };
});

jest.mock("@/app/(private)/reports/[tmntId]/components/GridScoresReport", () => {
  const mockReact = jest.requireActual<typeof import("react")>("react");
  return {
    __esModule: true,
    default: jest.fn(() =>
      mockReact.createElement("div", { "data-testid": "grid-scores" }),
    ),
  };
});

jest.mock("@/app/(private)/reports/[tmntId]/components/BalanceSheetReport", () => {
  const mockReact = jest.requireActual<typeof import("react")>("react");
  return {
    __esModule: true,
    default: jest.fn(() =>
      mockReact.createElement("div", { "data-testid": "balance-sheet" }),
    ),
  };
});

jest.mock("@/app/(private)/reports/[tmntId]/components/ReportNotFound", () => {
  const mockReact = jest.requireActual<typeof import("react")>("react");
  return {
    __esModule: true,
    default: jest.fn(() =>
      mockReact.createElement("div", { "data-testid": "report-not-found" }),
    ),
  };
});

// Imports after mocks
import {
  getReportDocument,
  isReportId,
  reportIds,
  reportNotFoundTitle,
  reportTitles,
} from "@/app/(private)/reports/[tmntId]/getReportDocument";
import RecapsPerPairReport from "@/app/(private)/reports/[tmntId]/components/RecapsPerPairReport";
import RecapsPerTeamReport from "@/app/(private)/reports/[tmntId]/components/RecapsPerTeamReport";
import GridScoresReport from "@/app/(private)/reports/[tmntId]/components/GridScoresReport";
import BalanceSheetReport from "@/app/(private)/reports/[tmntId]/components/BalanceSheetReport";
import ReportNotFound from "@/app/(private)/reports/[tmntId]/components/ReportNotFound";

/*************
 * Test data *
 *************/

const reports = [
  {
    reportId: "recapsPerPair",
    title: "Recaps per Pair",
    component: RecapsPerPairReport,
    testId: "recaps-per-pair",
  },
  {
    reportId: "recapsPerTeam",
    title: "Recaps per Team",
    component: RecapsPerTeamReport,
    testId: "recaps-per-team",
  },
  {
    reportId: "scoreGrid",
    title: "Scores Grid",
    component: GridScoresReport,
    testId: "grid-scores",
  },
  {
    reportId: "balanceSheet",
    title: "Balance Sheet",
    component: BalanceSheetReport,
    testId: "balance-sheet",
  },
];

const unknownIds = [
  ["an unknown id", "noSuchReport"],
  ["an empty id", ""],
  ["an id with the wrong case", "RecapsPerPair"],
  ["an id with extra spaces", " scoreGrid "],
];

/*********
 * Tests *
 *********/

describe("getReportDocument", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe.each(reports)(
    "reportId '$reportId'",
    ({ reportId, title, component, testId }) => {
      it(`returns the title '${title}'`, () => {
        const result = getReportDocument(reportId, mockTmntFullData);
        expect(result.title).toBe(title);
      });

      it("returns the matching report component", () => {
        const result = getReportDocument(reportId, mockTmntFullData);
        expect(result.document.type).toBe(component);
      });

      it("passes only tmntFullData to the report", () => {
        const result = getReportDocument(reportId, mockTmntFullData);
        expect(result.document.props).toEqual({
          tmntFullData: mockTmntFullData,
        });
      });

      it("gets onRender when cloned the way ReportViewer does", () => {
        const onRender = jest.fn();
        const result = getReportDocument(reportId, mockTmntFullData);
        render(React.cloneElement(result.document, { onRender }));
        // first argument of the first call is the props
        expect((component as jest.Mock).mock.calls[0][0]).toEqual({
          tmntFullData: mockTmntFullData,
          onRender,
        });
      });

      it("renders that report and no other", () => {
        const result = getReportDocument(reportId, mockTmntFullData);
        render(result.document);
        expect(screen.getByTestId(testId)).toBeInTheDocument();
        expect(component).toHaveBeenCalledTimes(1);
        expect(ReportNotFound).not.toHaveBeenCalled();
      });
    },
  );

  describe("unknown report id", () => {
    it.each(unknownIds)("returns 'Report Not Found' for %s", (_, reportId) => {
      const result = getReportDocument(reportId, mockTmntFullData);
      expect(result.title).toBe("Report Not Found");
      expect(result.title).toBe(reportNotFoundTitle);
      expect(result.document.type).toBe(ReportNotFound);
    });

    it.each(unknownIds)(
      "passes only the report id to ReportNotFound for %s",
      (_, reportId) => {
        const result = getReportDocument(reportId, mockTmntFullData);
        expect(result.document.props).toEqual({ reportId });
      },
    );

    it("gets onRender when cloned the way ReportViewer does", () => {
      const onRender = jest.fn();
      const result = getReportDocument("noSuchReport", mockTmntFullData);
      render(React.cloneElement(result.document, { onRender }));
      expect((ReportNotFound as jest.Mock).mock.calls[0][0]).toEqual({
        reportId: "noSuchReport",
        onRender,
      });
    });

    it("renders ReportNotFound and none of the reports", () => {
      const result = getReportDocument("noSuchReport", mockTmntFullData);
      render(result.document);
      expect(screen.getByTestId("report-not-found")).toBeInTheDocument();
      expect(RecapsPerPairReport).not.toHaveBeenCalled();
      expect(RecapsPerTeamReport).not.toHaveBeenCalled();
      expect(GridScoresReport).not.toHaveBeenCalled();
      expect(BalanceSheetReport).not.toHaveBeenCalled();
    });
  });

  describe("reportIds", () => {
    it("lists every report id, in order", () => {
      expect(reportIds).toEqual([
        "recapsPerPair",
        "recapsPerTeam",
        "scoreGrid",
        "balanceSheet",
      ]);
    });

    it("has a title for every report id", () => {
      expect(Object.keys(reportTitles).sort()).toEqual([...reportIds].sort());
      reports.forEach(({ reportId, title }) => {
        expect(reportTitles[reportId as keyof typeof reportTitles]).toBe(title);
      });
    });

    it("gives every report id a report, not 'Report Not Found'", () => {
      reportIds.forEach((reportId) => {
        const result = getReportDocument(reportId, mockTmntFullData);
        expect(result.title).not.toBe(reportNotFoundTitle);
        expect(result.document.type).not.toBe(ReportNotFound);
      });
    });
  });

  describe("isReportId", () => {
    it.each(reports.map(({ reportId }) => reportId))(
      "is true for '%s'",
      (reportId) => {
        expect(isReportId(reportId)).toBe(true);
      },
    );

    it.each(unknownIds)("is false for %s", (_, reportId) => {
      expect(isReportId(reportId)).toBe(false);
    });
  });

  it("does not render anything until the document is rendered", () => {
    reports.forEach(({ reportId }) => {
      getReportDocument(reportId, mockTmntFullData);
    });
    getReportDocument("noSuchReport", mockTmntFullData);
    reports.forEach(({ component }) => {
      expect(component).not.toHaveBeenCalled();
    });
    expect(ReportNotFound).not.toHaveBeenCalled();
  });
});
