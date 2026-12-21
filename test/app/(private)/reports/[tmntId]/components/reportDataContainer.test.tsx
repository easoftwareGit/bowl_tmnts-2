// test/app/(private)/reports/[tmntId]/components/reportDataContainer.test.tsx
// tests for src/app/(private)/reports/[tmntId]/components/ReportDataContainer.tsx
//
// Loading the tournament, and the loading and error messages, belong to the
// reports/[tmntId] layout and are tested in its tests.
//
// Fetching the pot and eliminator prize funds belongs to useTmntPrizeFunds and
// is tested in test/hooks/useTmntPrizeFunds.test.tsx. Here we check that only
// the balance sheet asks for them, waits for them and shows their error.

import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { cloneDeep } from "lodash";
import type { tmntFullType } from "@/lib/types/types";
import {
  mockElimPfs,
  mockPotPfs,
  mockTmntFullData,
  tmntId,
} from "../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

/*********
 * Mocks *
 *********/

jest.mock("react-redux", () => ({
  __esModule: true,
  useDispatch: jest.fn(),
  useSelector: jest.fn(),
}));

// selectors read from the mock state built in each test
jest.mock("@/redux/features/tmntFullData/tmntFullDataSlice", () => ({
  __esModule: true,
  fetchTmntFullData: jest.fn(),
  selectTmntFullData: (state: MockState) => state.tmntFullData.tmntFullData,
  getTmntFullDataLoadStatus: (state: MockState) =>
    state.tmntFullData.loadStatus,
  getTmntFullDataError: (state: MockState) => state.tmntFullData.error,
}));

// useTmntPrizeFunds has its own tests; setPrizeFunds() sets what it returns
jest.mock("@/hooks/useTmntPrizeFunds", () => ({
  __esModule: true,
  useTmntPrizeFunds: jest.fn(),
}));

jest.mock("@/components/modal/waitModal", () => ({
  __esModule: true,
  default: ({ show, message }: { show: boolean; message: string }) =>
    show ? <div role="status">{message}</div> : null,
}));

// called once each time a ReportViewer mounts, with the report title
const mockOnViewerMount = jest.fn();

// ReportViewer has its own tests; show what it was given and count mounts
jest.mock("@/app/(private)/reports/[tmntId]/components/ReportViewer", () => {
  const mockReact = jest.requireActual<typeof import("react")>("react");
  return {
    __esModule: true,
    default: jest.fn(
      ({ tmntId, report }: { tmntId: string; report: { title: string } }) => {
        mockReact.useEffect(() => {
          mockOnViewerMount(report.title);
          // run on mount only
          // eslint-disable-next-line react-hooks/exhaustive-deps
        }, []);
        return mockReact.createElement(
          "div",
          { "data-testid": "report-viewer", "data-tmnt-id": tmntId },
          report.title,
        );
      },
    ),
  };
});

// getReportDocument has its own tests; return a simple report
jest.mock("@/app/(private)/reports/[tmntId]/getReportDocument", () => {
  const mockReact = jest.requireActual<typeof import("react")>("react");
  return {
    __esModule: true,
    getReportDocument: jest.fn((reportId: string) => ({
      title: `Title for ${reportId}`,
      document: mockReact.createElement("div", null, "document"),
    })),
  };
});

// Imports after mocks
import ReportDataContainer from "@/app/(private)/reports/[tmntId]/components/ReportDataContainer";
import ReportViewer from "@/app/(private)/reports/[tmntId]/components/ReportViewer";
import { getReportDocument } from "@/app/(private)/reports/[tmntId]/getReportDocument";
import { useTmntPrizeFunds } from "@/hooks/useTmntPrizeFunds";
import { useDispatch, useSelector } from "react-redux";
import { fetchTmntFullData } from "@/redux/features/tmntFullData/tmntFullDataSlice";

const mockUseDispatch = useDispatch as unknown as jest.Mock;
const mockUseSelector = useSelector as unknown as jest.Mock;
const mockFetchTmntFullData = fetchTmntFullData as unknown as jest.Mock;
const mockGetReportDocument = getReportDocument as jest.Mock;
const mockReportViewer = ReportViewer as unknown as jest.Mock;
const mockUseTmntPrizeFunds = jest.mocked(useTmntPrizeFunds);

/*************
 * Test data *
 *************/

type MockState = {
  tmntFullData: {
    tmntFullData: tmntFullType | null;
    loadStatus: string;
    error: string | null;
  };
};

type PrizeFunds = ReturnType<typeof useTmntPrizeFunds>;

/** a report that does not use the prize funds */
const reportId = "scoreGrid";
const balanceSheetId = "balanceSheet";
const otherTmntId = "tmt_00000000000000000000000000000000";

let mockState: MockState;

/** what the hook returns before anything has been fetched */
const notLoaded: PrizeFunds = {
  potPfs: [],
  elimPfs: [],
  isReady: false,
  error: null,
};

/** what the hook returns when both have loaded for this tournament */
const loaded: PrizeFunds = {
  potPfs: mockPotPfs,
  elimPfs: mockElimPfs,
  isReady: true,
  error: null,
};

const PRIZE_FUNDS_ERROR = "pot prize funds failed";

/** the tournament data with a different tournament id */
const otherTmnt = (): tmntFullType => {
  const data = cloneDeep(mockTmntFullData);
  data.tmnt.id = otherTmntId;
  return data;
};

/***********
 * Helpers *
 ***********/

const setStore = (
  tmntFullData: tmntFullType | null,
  loadStatus = "succeeded",
  error: string | null = null,
) => {
  mockState.tmntFullData = { tmntFullData, loadStatus, error };
};

const setPrizeFunds = (prizeFunds: PrizeFunds) => {
  mockUseTmntPrizeFunds.mockReturnValue(prizeFunds);
};

const renderContainer = (props = { tmntId, reportId }) =>
  render(<ReportDataContainer {...props} />);

/** the props of the nth ReportViewer render (0 based) */
const viewerProps = (n: number) =>
  mockReportViewer.mock.calls[n][0] as {
    tmntId: string;
    report: { title: string };
  };

/*********
 * Tests *
 *********/

describe("ReportDataContainer", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockState = {
      tmntFullData: { tmntFullData: null, loadStatus: "idle", error: null },
    };
    mockUseSelector.mockImplementation(
      (selector: (state: MockState) => unknown) => selector(mockState),
    );
    // most reports never load the prize funds
    setPrizeFunds(notLoaded);
  });

  describe("when this tournament is loaded", () => {
    beforeEach(() => {
      setStore(mockTmntFullData);
    });

    it("builds the report from the report id and the tournament", () => {
      renderContainer();
      expect(mockGetReportDocument).toHaveBeenCalledTimes(1);
      expect(mockGetReportDocument).toHaveBeenCalledWith(
        reportId,
        mockTmntFullData,
        { potPfs: [], elimPfs: [] },
      );
    });

    it("shows the report in the ReportViewer", () => {
      renderContainer();
      const viewer = screen.getByTestId("report-viewer");
      expect(viewer).toHaveTextContent("Title for scoreGrid");
      expect(viewer).toHaveAttribute("data-tmnt-id", tmntId);
    });

    it("passes tmntId and the built report to ReportViewer", () => {
      renderContainer();
      const props = viewerProps(0);
      expect(props.tmntId).toBe(tmntId);
      expect(props.report).toBe(mockGetReportDocument.mock.results[0].value);
    });

    it("passes an unknown report id through to getReportDocument", () => {
      renderContainer({ tmntId, reportId: "noSuchReport" });
      expect(mockGetReportDocument).toHaveBeenCalledWith(
        "noSuchReport",
        mockTmntFullData,
        { potPfs: [], elimPfs: [] },
      );
      expect(screen.getByTestId("report-viewer")).toHaveTextContent(
        "Title for noSuchReport",
      );
    });

    it("does not show the 'No tournament data found.' message", () => {
      renderContainer();
      expect(
        screen.queryByText("No tournament data found."),
      ).not.toBeInTheDocument();
    });
  });

  describe("loading is left to the layout", () => {
    it("never fetches the tournament", () => {
      renderContainer();
      setStore(otherTmnt());
      renderContainer();
      expect(mockFetchTmntFullData).not.toHaveBeenCalled();
      expect(mockUseDispatch).not.toHaveBeenCalled();
    });

    it("keeps showing the report while the tournament is re-fetched", () => {
      setStore(mockTmntFullData, "loading");
      renderContainer();
      expect(screen.getByTestId("report-viewer")).toBeInTheDocument();
      expect(screen.queryByText(/Loading/)).not.toBeInTheDocument();
    });

    it("keeps the same ReportViewer mounted when a re-fetch finishes", () => {
      setStore(mockTmntFullData);
      const { rerender } = renderContainer();

      setStore(mockTmntFullData, "loading");
      rerender(<ReportDataContainer tmntId={tmntId} reportId={reportId} />);
      setStore(mockTmntFullData, "succeeded");
      rerender(<ReportDataContainer tmntId={tmntId} reportId={reportId} />);

      expect(mockOnViewerMount).toHaveBeenCalledTimes(1);
      expect(screen.getByTestId("report-viewer")).toBeInTheDocument();
    });

    it("ignores a leftover error when this tournament is loaded", () => {
      setStore(mockTmntFullData, "succeeded", "Network error");
      renderContainer();
      expect(screen.getByTestId("report-viewer")).toBeInTheDocument();
      expect(screen.queryByText(/Network error/)).not.toBeInTheDocument();
    });
  });

  describe("when the store does not hold this tournament", () => {
    it.each([
      ["the store is empty", () => null],
      ["the store holds a different tournament", otherTmnt],
    ])("shows 'No tournament data found.' when %s", (_, stored) => {
      setStore(stored());
      renderContainer();
      expect(screen.getByText("No tournament data found.")).toBeInTheDocument();
      expect(screen.queryByTestId("report-viewer")).not.toBeInTheDocument();
      expect(mockGetReportDocument).not.toHaveBeenCalled();
    });
  });

  describe("a new viewer for each report", () => {
    it("mounts a new ReportViewer when the report id changes", () => {
      setStore(mockTmntFullData);
      setPrizeFunds(loaded);
      const { rerender } = renderContainer();
      expect(mockOnViewerMount).toHaveBeenCalledTimes(1);

      rerender(<ReportDataContainer tmntId={tmntId} reportId={balanceSheetId} />);
      expect(mockOnViewerMount).toHaveBeenCalledTimes(2);
      expect(mockOnViewerMount).toHaveBeenLastCalledWith("Title for balanceSheet");
    });

    it("mounts a new ReportViewer when the tournament id changes", () => {
      setStore(mockTmntFullData);
      const { rerender } = renderContainer();

      setStore(otherTmnt());
      rerender(<ReportDataContainer tmntId={otherTmntId} reportId={reportId} />);
      expect(mockOnViewerMount).toHaveBeenCalledTimes(2);
      expect(screen.getByTestId("report-viewer")).toHaveAttribute(
        "data-tmnt-id",
        otherTmntId,
      );
    });

    it("keeps the same ReportViewer when nothing changes", () => {
      setStore(mockTmntFullData);
      const { rerender } = renderContainer();
      rerender(<ReportDataContainer tmntId={tmntId} reportId={reportId} />);
      rerender(<ReportDataContainer tmntId={tmntId} reportId={reportId} />);
      expect(mockOnViewerMount).toHaveBeenCalledTimes(1);
    });
  });

  describe("building the report only when needed", () => {
    it("does not rebuild the report on an unrelated re-render", () => {
      setStore(mockTmntFullData);
      const { rerender } = renderContainer();
      rerender(<ReportDataContainer tmntId={tmntId} reportId={reportId} />);

      expect(mockGetReportDocument).toHaveBeenCalledTimes(1);
      // ReportViewer got the same report object both times
      expect(viewerProps(1).report).toBe(viewerProps(0).report);
    });

    it("rebuilds the report when the report id changes", () => {
      setStore(mockTmntFullData);
      setPrizeFunds(loaded);
      const { rerender } = renderContainer();
      rerender(<ReportDataContainer tmntId={tmntId} reportId={balanceSheetId} />);

      expect(mockGetReportDocument).toHaveBeenCalledTimes(2);
      expect(mockGetReportDocument).toHaveBeenLastCalledWith(
        balanceSheetId,
        mockTmntFullData,
        { potPfs: mockPotPfs, elimPfs: mockElimPfs },
      );
    });

    it("rebuilds the report when the tournament data changes", () => {
      setStore(mockTmntFullData);
      const { rerender } = renderContainer();

      const updated = cloneDeep(mockTmntFullData);
      setStore(updated);
      rerender(<ReportDataContainer tmntId={tmntId} reportId={reportId} />);

      expect(mockGetReportDocument).toHaveBeenCalledTimes(2);
      expect(mockGetReportDocument).toHaveBeenLastCalledWith(reportId, updated, {
        potPfs: [],
        elimPfs: [],
      });
    });
  });

  describe("balance sheet", () => {
    const balanceSheet = (
      <ReportDataContainer tmntId={tmntId} reportId={balanceSheetId} />
    );

    beforeEach(() => {
      setStore(mockTmntFullData);
      setPrizeFunds(loaded);
    });

    it("asks for this tournament's prize funds", () => {
      render(balanceSheet);
      expect(mockUseTmntPrizeFunds).toHaveBeenCalledWith(tmntId, true);
    });

    it("builds the report with the saved prize funds", () => {
      render(balanceSheet);
      expect(mockGetReportDocument).toHaveBeenCalledTimes(1);
      expect(mockGetReportDocument).toHaveBeenCalledWith(
        balanceSheetId,
        mockTmntFullData,
        { potPfs: mockPotPfs, elimPfs: mockElimPfs },
      );
      expect(screen.getByTestId("report-viewer")).toHaveTextContent(
        "Title for balanceSheet",
      );
    });

    // a report built too early would show old pot and eliminator amounts
    it("shows Loading... and does not build the report until the prize funds load", () => {
      setPrizeFunds(notLoaded);
      const { rerender } = render(balanceSheet);

      expect(screen.getByRole("status")).toHaveTextContent("Loading...");
      expect(screen.queryByTestId("report-viewer")).not.toBeInTheDocument();
      expect(mockGetReportDocument).not.toHaveBeenCalled();

      setPrizeFunds(loaded);
      rerender(React.cloneElement(balanceSheet));

      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      expect(screen.getByTestId("report-viewer")).toBeInTheDocument();
      expect(mockGetReportDocument).toHaveBeenCalledTimes(1);
    });

    it("shows the error instead of the report when the prize funds fail to load", () => {
      setPrizeFunds({ ...notLoaded, error: PRIZE_FUNDS_ERROR });
      render(balanceSheet);

      expect(screen.getByRole("alert")).toHaveTextContent(
        `Error: ${PRIZE_FUNDS_ERROR}`,
      );
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      expect(screen.queryByTestId("report-viewer")).not.toBeInTheDocument();
      expect(mockGetReportDocument).not.toHaveBeenCalled();
    });

    it("does not rebuild the report on an unrelated re-render", () => {
      const { rerender } = render(balanceSheet);

      // a new object with the same arrays, as the real hook returns
      setPrizeFunds({ ...loaded });
      rerender(React.cloneElement(balanceSheet));

      expect(mockGetReportDocument).toHaveBeenCalledTimes(1);
      expect(viewerProps(1).report).toBe(viewerProps(0).report);
    });

    it.each([
      ["pot", { potPfs: mockPotPfs.slice(1) }],
      ["eliminator", { elimPfs: mockElimPfs.slice(1) }],
    ])("rebuilds the report when the %s prize funds change", (_, changes) => {
      const { rerender } = render(balanceSheet);

      setPrizeFunds({ ...loaded, ...changes });
      rerender(React.cloneElement(balanceSheet));

      expect(mockGetReportDocument).toHaveBeenCalledTimes(2);
      expect(mockGetReportDocument).toHaveBeenLastCalledWith(
        balanceSheetId,
        mockTmntFullData,
        { potPfs: mockPotPfs, elimPfs: mockElimPfs, ...changes },
      );
    });

    it("shows 'No tournament data found.' when the store does not hold this tournament", () => {
      setStore(otherTmnt());
      render(balanceSheet);

      expect(screen.getByText("No tournament data found.")).toBeInTheDocument();
      expect(mockGetReportDocument).not.toHaveBeenCalled();
    });
  });

  describe.each(["recapsPerPair", "recapsPerTeam", "scoreGrid", "noSuchReport"])(
    "%s does not use the prize funds",
    (otherReportId) => {
      beforeEach(() => {
        setStore(mockTmntFullData);
      });

      it("does not fetch or wait for them", () => {
        renderContainer({ tmntId, reportId: otherReportId });

        expect(mockUseTmntPrizeFunds).toHaveBeenCalledWith(tmntId, false);
        expect(screen.getByTestId("report-viewer")).toBeInTheDocument();
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
      });

      it("ignores an error left over from the balance sheet", () => {
        setPrizeFunds({ ...notLoaded, error: PRIZE_FUNDS_ERROR });
        renderContainer({ tmntId, reportId: otherReportId });

        expect(screen.getByTestId("report-viewer")).toBeInTheDocument();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      });
    },
  );
});