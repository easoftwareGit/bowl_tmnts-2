// test/app/(private)/reports/[tmntId]/getReportDocument.test.tsx
// tests for src/app/(private)/reports/[tmntId]/getReportDocument.tsx

import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import {
  mockElimPfs,
  mockPotPfs,
  mockTmntFullData,
} from "../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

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

jest.mock("@/app/(private)/reports/[tmntId]/components/DirectorExpensesReport", () => {
  const mockReact = jest.requireActual<typeof import("react")>("react");
  return {
    __esModule: true,
    default: jest.fn(() =>
      mockReact.createElement("div", { "data-testid": "director-expenses" }),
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
  type ReportPrizeFunds,
} from "@/app/(private)/reports/[tmntId]/getReportDocument";
import RecapsPerPairReport from "@/app/(private)/reports/[tmntId]/components/RecapsPerPairReport";
import RecapsPerTeamReport from "@/app/(private)/reports/[tmntId]/components/RecapsPerTeamReport";
import GridScoresReport from "@/app/(private)/reports/[tmntId]/components/GridScoresReport";
import BalanceSheetReport from "@/app/(private)/reports/[tmntId]/components/BalanceSheetReport";
import DirectorExpensesReport from "@/app/(private)/reports/[tmntId]/components/DirectorExpensesReport";
import ReportNotFound from "@/app/(private)/reports/[tmntId]/components/ReportNotFound";

/*************
 * Test data *
 *************/

const prizeFunds: ReportPrizeFunds = {
  potPfs: mockPotPfs,
  elimPfs: mockElimPfs,
};

// every report gets tmntFullData; only the balance sheet and director
// expenses reports also get the prize funds
const tmntProps = { tmntFullData: mockTmntFullData };
const tmntAndPrizeFundProps = {
  ...tmntProps,
  potPfs: mockPotPfs,
  elimPfs: mockElimPfs,
};

const reports = [
  {
    reportId: "recapsPerPair",
    title: "Recaps per Pair",
    component: RecapsPerPairReport,
    testId: "recaps-per-pair",
    expectedProps: tmntProps,
  },
  {
    reportId: "recapsPerTeam",
    title: "Recaps per Team",
    component: RecapsPerTeamReport,
    testId: "recaps-per-team",
    expectedProps: tmntProps,
  },
  {
    reportId: "scoreGrid",
    title: "Scores Grid",
    component: GridScoresReport,
    testId: "grid-scores",
    expectedProps: tmntProps,
  },
  {
    reportId: "balanceSheet",
    title: "Balance Sheet",
    component: BalanceSheetReport,
    testId: "balance-sheet",
    expectedProps: tmntAndPrizeFundProps,
  },
  {
    reportId: "dirExpenses",
    title: "Director Expenses",
    component: DirectorExpensesReport,
    testId: "director-expenses",
    expectedProps: tmntAndPrizeFundProps,
  },
];

const unknownIds = [
  ["an unknown id", "noSuchReport"],
  ["an empty id", ""],
  ["an id with the wrong case", "RecapsPerPair"],
  ["an id with the wrong case (dirExpenses)", "DirExpenses"],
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
    ({ reportId, title, component, testId, expectedProps }) => {
      it(`returns the title '${title}'`, () => {
        const result = getReportDocument(reportId, mockTmntFullData, prizeFunds);
        expect(result.title).toBe(title);
      });

      it("returns the matching report component", () => {
        const result = getReportDocument(reportId, mockTmntFullData, prizeFunds);
        expect(result.document.type).toBe(component);
      });

      it("passes the report only the data it uses", () => {
        const result = getReportDocument(reportId, mockTmntFullData, prizeFunds);
        expect(result.document.props).toEqual(expectedProps);
      });

      it("gets onRender when cloned the way ReportViewer does", () => {
        const onRender = jest.fn();
        const result = getReportDocument(reportId, mockTmntFullData, prizeFunds);
        render(React.cloneElement(result.document, { onRender }));
        // first argument of the first call is the props
        expect((component as jest.Mock).mock.calls[0][0]).toEqual({
          ...expectedProps,
          onRender,
        });
      });

      it("renders that report and no other", () => {
        const result = getReportDocument(reportId, mockTmntFullData, prizeFunds);
        render(result.document);
        expect(screen.getByTestId(testId)).toBeInTheDocument();
        expect(component).toHaveBeenCalledTimes(1);
        reports
          .filter((other) => other.component !== component)
          .forEach((other) => {
            expect(other.component).not.toHaveBeenCalled();
          });
        expect(ReportNotFound).not.toHaveBeenCalled();
      });
    },
  );

  describe("reportId 'dirExpenses'", () => {
    it("passes the prize funds it was given, not copies", () => {
      const result = getReportDocument("dirExpenses", mockTmntFullData, prizeFunds);
      const props = result.document.props as typeof tmntAndPrizeFundProps;
      expect(props.potPfs).toBe(prizeFunds.potPfs);
      expect(props.elimPfs).toBe(prizeFunds.elimPfs);
    });

    it("passes empty prize funds through when there are none", () => {
      const result = getReportDocument("dirExpenses", mockTmntFullData, {
        potPfs: [],
        elimPfs: [],
      });
      expect(result.document.props).toEqual({
        tmntFullData: mockTmntFullData,
        potPfs: [],
        elimPfs: [],
      });
    });
  });

  describe("unknown report id", () => {
    it.each(unknownIds)("returns 'Report Not Found' for %s", (_, reportId) => {
      const result = getReportDocument(reportId, mockTmntFullData, prizeFunds);
      expect(result.title).toBe("Report Not Found");
      expect(result.title).toBe(reportNotFoundTitle);
      expect(result.document.type).toBe(ReportNotFound);
    });

    it.each(unknownIds)(
      "passes only the report id to ReportNotFound for %s",
      (_, reportId) => {
        const result = getReportDocument(reportId, mockTmntFullData, prizeFunds);
        expect(result.document.props).toEqual({ reportId });
      },
    );

    it("gets onRender when cloned the way ReportViewer does", () => {
      const onRender = jest.fn();
      const result = getReportDocument("noSuchReport", mockTmntFullData, prizeFunds);
      render(React.cloneElement(result.document, { onRender }));
      expect((ReportNotFound as jest.Mock).mock.calls[0][0]).toEqual({
        reportId: "noSuchReport",
        onRender,
      });
    });

    it("renders ReportNotFound and none of the reports", () => {
      const result = getReportDocument("noSuchReport", mockTmntFullData, prizeFunds);
      render(result.document);
      expect(screen.getByTestId("report-not-found")).toBeInTheDocument();
      reports.forEach(({ component }) => {
        expect(component).not.toHaveBeenCalled();
      });
    });
  });

  describe("reportIds", () => {
    it("lists every report id, in order", () => {
      expect(reportIds).toEqual([
        "recapsPerPair",
        "recapsPerTeam",
        "scoreGrid",
        "balanceSheet",
        "dirExpenses",
      ]);
    });

    it("has a test case for every report id", () => {
      expect(reports.map(({ reportId }) => reportId)).toEqual([...reportIds]);
    });

    it("has a title for every report id", () => {
      expect(Object.keys(reportTitles).sort()).toEqual([...reportIds].sort());
      reports.forEach(({ reportId, title }) => {
        expect(reportTitles[reportId as keyof typeof reportTitles]).toBe(title);
      });
    });

    it("gives every report id a report, not 'Report Not Found'", () => {
      reportIds.forEach((reportId) => {
        const result = getReportDocument(reportId, mockTmntFullData, prizeFunds);
        expect(result.title).not.toBe(reportNotFoundTitle);
        expect(result.document.type).not.toBe(ReportNotFound);
      });
    });

    it("gives every report id a different report component", () => {
      const types = reportIds.map(
        (reportId) =>
          getReportDocument(reportId, mockTmntFullData, prizeFunds).document.type,
      );
      expect(new Set(types).size).toBe(reportIds.length);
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
      getReportDocument(reportId, mockTmntFullData, prizeFunds);
    });
    getReportDocument("noSuchReport", mockTmntFullData, prizeFunds);
    reports.forEach(({ component }) => {
      expect(component).not.toHaveBeenCalled();
    });
    expect(ReportNotFound).not.toHaveBeenCalled();
  });
});

// // test/app/(private)/reports/[tmntId]/getReportDocument.test.tsx
// // tests for src/app/(private)/reports/[tmntId]/getReportDocument.tsx

// import React from "react";
// import { render, screen } from "@testing-library/react";
// import "@testing-library/jest-dom";
// import {
//   mockElimPfs,
//   mockPotPfs,
//   mockTmntFullData,
// } from "../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

// /*********
//  * Mocks *
//  *********/
// // The reports have their own tests. Here each one is replaced with a simple
// // component so the tests only check which report is picked and what it is
// // given.

// jest.mock("@/app/(private)/reports/[tmntId]/components/RecapsPerPairReport", () => {
//   const mockReact = jest.requireActual<typeof import("react")>("react");
//   return {
//     __esModule: true,
//     default: jest.fn(() =>
//       mockReact.createElement("div", { "data-testid": "recaps-per-pair" }),
//     ),
//   };
// });

// jest.mock("@/app/(private)/reports/[tmntId]/components/RecapsPerTeamReport", () => {
//   const mockReact = jest.requireActual<typeof import("react")>("react");
//   return {
//     __esModule: true,
//     default: jest.fn(() =>
//       mockReact.createElement("div", { "data-testid": "recaps-per-team" }),
//     ),
//   };
// });

// jest.mock("@/app/(private)/reports/[tmntId]/components/GridScoresReport", () => {
//   const mockReact = jest.requireActual<typeof import("react")>("react");
//   return {
//     __esModule: true,
//     default: jest.fn(() =>
//       mockReact.createElement("div", { "data-testid": "grid-scores" }),
//     ),
//   };
// });

// jest.mock("@/app/(private)/reports/[tmntId]/components/BalanceSheetReport", () => {
//   const mockReact = jest.requireActual<typeof import("react")>("react");
//   return {
//     __esModule: true,
//     default: jest.fn(() =>
//       mockReact.createElement("div", { "data-testid": "balance-sheet" }),
//     ),
//   };
// });

// jest.mock("@/app/(private)/reports/[tmntId]/components/ReportNotFound", () => {
//   const mockReact = jest.requireActual<typeof import("react")>("react");
//   return {
//     __esModule: true,
//     default: jest.fn(() =>
//       mockReact.createElement("div", { "data-testid": "report-not-found" }),
//     ),
//   };
// });

// // Imports after mocks
// import {
//   getReportDocument,
//   isReportId,
//   reportIds,
//   reportNotFoundTitle,
//   reportTitles,
//   type ReportPrizeFunds,
// } from "@/app/(private)/reports/[tmntId]/getReportDocument";
// import RecapsPerPairReport from "@/app/(private)/reports/[tmntId]/components/RecapsPerPairReport";
// import RecapsPerTeamReport from "@/app/(private)/reports/[tmntId]/components/RecapsPerTeamReport";
// import GridScoresReport from "@/app/(private)/reports/[tmntId]/components/GridScoresReport";
// import BalanceSheetReport from "@/app/(private)/reports/[tmntId]/components/BalanceSheetReport";
// import ReportNotFound from "@/app/(private)/reports/[tmntId]/components/ReportNotFound";

// /*************
//  * Test data *
//  *************/

// const prizeFunds: ReportPrizeFunds = {
//   potPfs: mockPotPfs,
//   elimPfs: mockElimPfs,
// };

// // every report gets tmntFullData; only the balance sheet gets the prize funds
// const tmntProps = { tmntFullData: mockTmntFullData };

// const reports = [
//   {
//     reportId: "recapsPerPair",
//     title: "Recaps per Pair",
//     component: RecapsPerPairReport,
//     testId: "recaps-per-pair",
//     expectedProps: tmntProps,
//   },
//   {
//     reportId: "recapsPerTeam",
//     title: "Recaps per Team",
//     component: RecapsPerTeamReport,
//     testId: "recaps-per-team",
//     expectedProps: tmntProps,
//   },
//   {
//     reportId: "scoreGrid",
//     title: "Scores Grid",
//     component: GridScoresReport,
//     testId: "grid-scores",
//     expectedProps: tmntProps,
//   },
//   {
//     reportId: "balanceSheet",
//     title: "Balance Sheet",
//     component: BalanceSheetReport,
//     testId: "balance-sheet",
//     expectedProps: {
//       ...tmntProps,
//       potPfs: mockPotPfs,
//       elimPfs: mockElimPfs,
//     },
//   },
// ];

// const unknownIds = [
//   ["an unknown id", "noSuchReport"],
//   ["an empty id", ""],
//   ["an id with the wrong case", "RecapsPerPair"],
//   ["an id with extra spaces", " scoreGrid "],
// ];

// /*********
//  * Tests *
//  *********/

// describe("getReportDocument", () => {
//   beforeEach(() => {
//     jest.clearAllMocks();
//   });

//   describe.each(reports)(
//     "reportId '$reportId'",
//     ({ reportId, title, component, testId, expectedProps }) => {
//       it(`returns the title '${title}'`, () => {
//         const result = getReportDocument(reportId, mockTmntFullData, prizeFunds);
//         expect(result.title).toBe(title);
//       });

//       it("returns the matching report component", () => {
//         const result = getReportDocument(reportId, mockTmntFullData, prizeFunds);
//         expect(result.document.type).toBe(component);
//       });

//       it("passes the report only the data it uses", () => {
//         const result = getReportDocument(reportId, mockTmntFullData, prizeFunds);
//         expect(result.document.props).toEqual(expectedProps);
//       });

//       it("gets onRender when cloned the way ReportViewer does", () => {
//         const onRender = jest.fn();
//         const result = getReportDocument(reportId, mockTmntFullData, prizeFunds);
//         render(React.cloneElement(result.document, { onRender }));
//         // first argument of the first call is the props
//         expect((component as jest.Mock).mock.calls[0][0]).toEqual({
//           ...expectedProps,
//           onRender,
//         });
//       });

//       it("renders that report and no other", () => {
//         const result = getReportDocument(reportId, mockTmntFullData, prizeFunds);
//         render(result.document);
//         expect(screen.getByTestId(testId)).toBeInTheDocument();
//         expect(component).toHaveBeenCalledTimes(1);
//         expect(ReportNotFound).not.toHaveBeenCalled();
//       });
//     },
//   );

//   describe("unknown report id", () => {
//     it.each(unknownIds)("returns 'Report Not Found' for %s", (_, reportId) => {
//       const result = getReportDocument(reportId, mockTmntFullData, prizeFunds);
//       expect(result.title).toBe("Report Not Found");
//       expect(result.title).toBe(reportNotFoundTitle);
//       expect(result.document.type).toBe(ReportNotFound);
//     });

//     it.each(unknownIds)(
//       "passes only the report id to ReportNotFound for %s",
//       (_, reportId) => {
//         const result = getReportDocument(reportId, mockTmntFullData, prizeFunds);
//         expect(result.document.props).toEqual({ reportId });
//       },
//     );

//     it("gets onRender when cloned the way ReportViewer does", () => {
//       const onRender = jest.fn();
//       const result = getReportDocument("noSuchReport", mockTmntFullData, prizeFunds);
//       render(React.cloneElement(result.document, { onRender }));
//       expect((ReportNotFound as jest.Mock).mock.calls[0][0]).toEqual({
//         reportId: "noSuchReport",
//         onRender,
//       });
//     });

//     it("renders ReportNotFound and none of the reports", () => {
//       const result = getReportDocument("noSuchReport", mockTmntFullData, prizeFunds);
//       render(result.document);
//       expect(screen.getByTestId("report-not-found")).toBeInTheDocument();
//       expect(RecapsPerPairReport).not.toHaveBeenCalled();
//       expect(RecapsPerTeamReport).not.toHaveBeenCalled();
//       expect(GridScoresReport).not.toHaveBeenCalled();
//       expect(BalanceSheetReport).not.toHaveBeenCalled();
//     });
//   });

//   describe("reportIds", () => {
//     it("lists every report id, in order", () => {
//       expect(reportIds).toEqual([
//         "recapsPerPair",
//         "recapsPerTeam",
//         "scoreGrid",
//         "balanceSheet",
//       ]);
//     });

//     it("has a title for every report id", () => {
//       expect(Object.keys(reportTitles).sort()).toEqual([...reportIds].sort());
//       reports.forEach(({ reportId, title }) => {
//         expect(reportTitles[reportId as keyof typeof reportTitles]).toBe(title);
//       });
//     });

//     it("gives every report id a report, not 'Report Not Found'", () => {
//       reportIds.forEach((reportId) => {
//         const result = getReportDocument(reportId, mockTmntFullData, prizeFunds);
//         expect(result.title).not.toBe(reportNotFoundTitle);
//         expect(result.document.type).not.toBe(ReportNotFound);
//       });
//     });
//   });

//   describe("isReportId", () => {
//     it.each(reports.map(({ reportId }) => reportId))(
//       "is true for '%s'",
//       (reportId) => {
//         expect(isReportId(reportId)).toBe(true);
//       },
//     );

//     it.each(unknownIds)("is false for %s", (_, reportId) => {
//       expect(isReportId(reportId)).toBe(false);
//     });
//   });

//   it("does not render anything until the document is rendered", () => {
//     reports.forEach(({ reportId }) => {
//       getReportDocument(reportId, mockTmntFullData, prizeFunds);
//     });
//     getReportDocument("noSuchReport", mockTmntFullData, prizeFunds);
//     reports.forEach(({ component }) => {
//       expect(component).not.toHaveBeenCalled();
//     });
//     expect(ReportNotFound).not.toHaveBeenCalled();
//   });
// });
