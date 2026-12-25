// test/app/(private)/reports/[tmntId]/components/reportDataContainer.test.tsx
// tests for src/app/(private)/reports/[tmntId]/components/ReportDataContainer.tsx
//
// Loading the tournament, and the loading and error messages, belong to the
// reports/[tmntId] layout and are tested in its tests.
//
// Fetching the prize funds belongs to useTmntPrizeFunds, and fetching the
// game results belongs to useTmntGameResults; they are tested in
// test/hooks/. Building the bracket lists belongs to
// getBrktListRecordsWithResults. Here we check which reports ask for that
// data, wait for it, show its errors, and pass it to getReportDocument.

import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { cloneDeep } from "lodash";
import type { divPfType, tmntFullType } from "@/lib/types/types";
import type { tmntGameResult } from "@/lib/types/resultsTypes";
import type { brktListRecord } from "@/components/brackets/buildBrktLists";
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

// the real selector builds the bracket lists; setBrktListRecords() sets them
jest.mock("@/redux/features/tmntFullData/brktListRecordsSelector", () => ({
  __esModule: true,
  getBrktListRecordsWithResults: (state: MockState) => state.brktListRecords,
}));

// useTmntPrizeFunds has its own tests; setPrizeFunds() sets what it returns
jest.mock("@/hooks/useTmntPrizeFunds", () => ({
  __esModule: true,
  useTmntPrizeFunds: jest.fn(),
}));

// useTmntGameResults has its own tests; setGameResults() sets what it returns
jest.mock("@/hooks/useTmntGameResults", () => ({
  __esModule: true,
  useTmntGameResults: jest.fn(),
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
import { useTmntGameResults } from "@/hooks/useTmntGameResults";
import { useDispatch, useSelector } from "react-redux";
import { fetchTmntFullData } from "@/redux/features/tmntFullData/tmntFullDataSlice";

const mockUseDispatch = useDispatch as unknown as jest.Mock;
const mockUseSelector = useSelector as unknown as jest.Mock;
const mockFetchTmntFullData = fetchTmntFullData as unknown as jest.Mock;
const mockGetReportDocument = getReportDocument as jest.Mock;
const mockReportViewer = ReportViewer as unknown as jest.Mock;
const mockUseTmntPrizeFunds = jest.mocked(useTmntPrizeFunds);
const mockUseTmntGameResults = jest.mocked(useTmntGameResults);

/*************
 * Test data *
 *************/

type MockState = {
  tmntFullData: {
    tmntFullData: tmntFullType | null;
    loadStatus: string;
    error: string | null;
  };
  brktListRecords: brktListRecord;
};

type PrizeFunds = ReturnType<typeof useTmntPrizeFunds>;
type GameResults = ReturnType<typeof useTmntGameResults>;

/** a report that does not use the prize funds or the results */
const reportId = "scoreGrid";
const balanceSheetId = "balanceSheet";
const playerPayoutId = "playerPayout";
const otherTmntId = "tmt_00000000000000000000000000000000";

/** reports that use only the prize funds */
const prizeFundOnlyIds = ["balanceSheet", "dirExpenses"];
/** reports that use neither the prize funds nor the results */
const plainIds = ["recapsPerPair", "recapsPerTeam", "scoreGrid", "noSuchReport"];

const maxScore300 = mockTmntFullData.tmnt.max_score_300;

// ReportDataContainer only passes these along, so their contents do not matter
const mockDivPfs: divPfType[] = [
  { id: "dpf_00000000000000000000000000000001", div_id: "div_1", position: 1, amount: 100 },
  { id: "dpf_00000000000000000000000000000002", div_id: "div_1", position: 2, amount: 50 },
];

const mockGames = [
  { id: "gam_00000000000000000000000000000001" },
  { id: "gam_00000000000000000000000000000002" },
] as unknown as tmntGameResult[];

const emptyBrktListRecords = {} as brktListRecord;

const mockBrktListRecords = {
  brk_00000000000000000000000000000001: {},
} as unknown as brktListRecord;

let mockState: MockState;

/** what useTmntPrizeFunds returns before anything has been fetched */
const pfsNotLoaded: PrizeFunds = {
  divPfs: [],
  potPfs: [],
  elimPfs: [],
  isReady: false,
  error: null,
};

/** what useTmntPrizeFunds returns when all three have loaded */
const pfsLoaded: PrizeFunds = {
  divPfs: mockDivPfs,
  potPfs: mockPotPfs,
  elimPfs: mockElimPfs,
  isReady: true,
  error: null,
};

/** what useTmntGameResults returns before anything has been fetched */
const resultsNotLoaded: GameResults = {
  games: [],
  isReady: false,
  error: null,
};

/** what useTmntGameResults returns when the results have loaded */
const resultsLoaded: GameResults = {
  games: mockGames,
  isReady: true,
  error: null,
};

/** the prize funds argument when nothing is loaded */
const noPrizeFundsArg = { divPfs: [], potPfs: [], elimPfs: [] };
/** the prize funds argument when all three are loaded */
const prizeFundsArg = {
  divPfs: mockDivPfs,
  potPfs: mockPotPfs,
  elimPfs: mockElimPfs,
};
/** the results argument when nothing is loaded */
const noResultsArg = { tmntResults: [], brktListRecords: emptyBrktListRecords };
/** the results argument when the results and bracket lists are loaded */
const resultsArg = {
  tmntResults: mockGames,
  brktListRecords: mockBrktListRecords,
};

const PRIZE_FUNDS_ERROR = "pot prize funds failed";
const RESULTS_ERROR = "game results failed";

/** the tournament data with a different tournament id */
const otherTmnt = (): tmntFullType => {
  const data = cloneDeep(mockTmntFullData);
  data.tmnt.id = otherTmntId;
  return data;
};

/** the tournament data with max_score_300 set */
const tmntWithMaxScore300 = (value: boolean): tmntFullType => {
  const data = cloneDeep(mockTmntFullData);
  data.tmnt.max_score_300 = value;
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

const setBrktListRecords = (records: brktListRecord) => {
  mockState.brktListRecords = records;
};

const setPrizeFunds = (prizeFunds: PrizeFunds) => {
  mockUseTmntPrizeFunds.mockReturnValue(prizeFunds);
};

const setGameResults = (gameResults: GameResults) => {
  mockUseTmntGameResults.mockReturnValue(gameResults);
};

const renderContainer = (props = { tmntId, reportId }) =>
  render(<ReportDataContainer {...props} />);

/** a new element each time, so rerender() re-renders the container */
const container = (id: string, forTmntId: string = tmntId) => (
  <ReportDataContainer tmntId={forTmntId} reportId={id} />
);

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
      brktListRecords: emptyBrktListRecords,
    };
    mockUseSelector.mockImplementation(
      (selector: (state: MockState) => unknown) => selector(mockState),
    );
    // most reports never load the prize funds or the results
    setPrizeFunds(pfsNotLoaded);
    setGameResults(resultsNotLoaded);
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
        noPrizeFundsArg,
        noResultsArg,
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
        noPrizeFundsArg,
        noResultsArg,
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
      rerender(container(reportId));
      setStore(mockTmntFullData, "succeeded");
      rerender(container(reportId));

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

    it("does not crash, and asks for results with maxScore300 false, when the store is empty", () => {
      setStore(null);
      renderContainer({ tmntId, reportId: playerPayoutId });
      expect(mockUseTmntGameResults).toHaveBeenCalledWith(tmntId, false, true);
    });
  });

  describe("a new viewer for each report", () => {
    it("mounts a new ReportViewer when the report id changes", () => {
      setStore(mockTmntFullData);
      setPrizeFunds(pfsLoaded);
      const { rerender } = renderContainer();
      expect(mockOnViewerMount).toHaveBeenCalledTimes(1);

      rerender(container(balanceSheetId));
      expect(mockOnViewerMount).toHaveBeenCalledTimes(2);
      expect(mockOnViewerMount).toHaveBeenLastCalledWith("Title for balanceSheet");
    });

    it("mounts a new ReportViewer when the tournament id changes", () => {
      setStore(mockTmntFullData);
      const { rerender } = renderContainer();

      setStore(otherTmnt());
      rerender(container(reportId, otherTmntId));
      expect(mockOnViewerMount).toHaveBeenCalledTimes(2);
      expect(screen.getByTestId("report-viewer")).toHaveAttribute(
        "data-tmnt-id",
        otherTmntId,
      );
    });

    it("keeps the same ReportViewer when nothing changes", () => {
      setStore(mockTmntFullData);
      const { rerender } = renderContainer();
      rerender(container(reportId));
      rerender(container(reportId));
      expect(mockOnViewerMount).toHaveBeenCalledTimes(1);
    });
  });

  describe("building the report only when needed", () => {
    it("does not rebuild the report on an unrelated re-render", () => {
      setStore(mockTmntFullData);
      const { rerender } = renderContainer();
      rerender(container(reportId));

      expect(mockGetReportDocument).toHaveBeenCalledTimes(1);
      // ReportViewer got the same report object both times
      expect(viewerProps(1).report).toBe(viewerProps(0).report);
    });

    it("rebuilds the report when the report id changes", () => {
      setStore(mockTmntFullData);
      setPrizeFunds(pfsLoaded);
      const { rerender } = renderContainer();
      rerender(container(balanceSheetId));

      expect(mockGetReportDocument).toHaveBeenCalledTimes(2);
      expect(mockGetReportDocument).toHaveBeenLastCalledWith(
        balanceSheetId,
        mockTmntFullData,
        prizeFundsArg,
        noResultsArg,
      );
    });

    it("rebuilds the report when the tournament data changes", () => {
      setStore(mockTmntFullData);
      const { rerender } = renderContainer();

      const updated = cloneDeep(mockTmntFullData);
      setStore(updated);
      rerender(container(reportId));

      expect(mockGetReportDocument).toHaveBeenCalledTimes(2);
      expect(mockGetReportDocument).toHaveBeenLastCalledWith(
        reportId,
        updated,
        noPrizeFundsArg,
        noResultsArg,
      );
    });
  });

  /******************************************
   * reports that use only the prize funds  *
   ******************************************/

  describe.each(prizeFundOnlyIds)("%s uses the prize funds", (pfReportId) => {
    beforeEach(() => {
      setStore(mockTmntFullData);
      setPrizeFunds(pfsLoaded);
    });

    it("asks for this tournament's prize funds", () => {
      render(container(pfReportId));
      expect(mockUseTmntPrizeFunds).toHaveBeenCalledWith(tmntId, true);
    });

    it("does not ask for the game results", () => {
      render(container(pfReportId));
      expect(mockUseTmntGameResults).toHaveBeenCalledWith(
        tmntId,
        maxScore300,
        false,
      );
    });

    it("builds the report with the saved prize funds", () => {
      render(container(pfReportId));
      expect(mockGetReportDocument).toHaveBeenCalledTimes(1);
      expect(mockGetReportDocument).toHaveBeenCalledWith(
        pfReportId,
        mockTmntFullData,
        prizeFundsArg,
        noResultsArg,
      );
      expect(screen.getByTestId("report-viewer")).toHaveTextContent(
        `Title for ${pfReportId}`,
      );
    });

    // a report built too early would show old pot and eliminator amounts
    it("shows Loading... and does not build the report until the prize funds load", () => {
      setPrizeFunds(pfsNotLoaded);
      const { rerender } = render(container(pfReportId));

      expect(screen.getByRole("status")).toHaveTextContent("Loading...");
      expect(screen.queryByTestId("report-viewer")).not.toBeInTheDocument();
      expect(mockGetReportDocument).not.toHaveBeenCalled();

      setPrizeFunds(pfsLoaded);
      rerender(container(pfReportId));

      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      expect(screen.getByTestId("report-viewer")).toBeInTheDocument();
      expect(mockGetReportDocument).toHaveBeenCalledTimes(1);
    });

    it("does not wait for the game results", () => {
      setGameResults(resultsNotLoaded);
      render(container(pfReportId));

      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      expect(screen.getByTestId("report-viewer")).toBeInTheDocument();
    });

    it("shows the error instead of the report when the prize funds fail to load", () => {
      setPrizeFunds({ ...pfsNotLoaded, error: PRIZE_FUNDS_ERROR });
      render(container(pfReportId));

      expect(screen.getByRole("alert")).toHaveTextContent(
        `Error: ${PRIZE_FUNDS_ERROR}`,
      );
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      expect(screen.queryByTestId("report-viewer")).not.toBeInTheDocument();
      expect(mockGetReportDocument).not.toHaveBeenCalled();
    });

    it("ignores an error left over from the game results", () => {
      setGameResults({ ...resultsNotLoaded, error: RESULTS_ERROR });
      render(container(pfReportId));

      expect(screen.getByTestId("report-viewer")).toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("does not rebuild the report on an unrelated re-render", () => {
      const { rerender } = render(container(pfReportId));

      // a new object with the same arrays, as the real hook returns
      setPrizeFunds({ ...pfsLoaded });
      rerender(container(pfReportId));

      expect(mockGetReportDocument).toHaveBeenCalledTimes(1);
      expect(viewerProps(1).report).toBe(viewerProps(0).report);
    });

    it.each([
      ["division", { divPfs: mockDivPfs.slice(1) }],
      ["pot", { potPfs: mockPotPfs.slice(1) }],
      ["eliminator", { elimPfs: mockElimPfs.slice(1) }],
    ])("rebuilds the report when the %s prize funds change", (_, changes) => {
      const { rerender } = render(container(pfReportId));

      setPrizeFunds({ ...pfsLoaded, ...changes });
      rerender(container(pfReportId));

      expect(mockGetReportDocument).toHaveBeenCalledTimes(2);
      expect(mockGetReportDocument).toHaveBeenLastCalledWith(
        pfReportId,
        mockTmntFullData,
        { ...prizeFundsArg, ...changes },
        noResultsArg,
      );
    });

    it("shows 'No tournament data found.' when the store does not hold this tournament", () => {
      setStore(otherTmnt());
      render(container(pfReportId));

      expect(screen.getByText("No tournament data found.")).toBeInTheDocument();
      expect(mockGetReportDocument).not.toHaveBeenCalled();
    });
  });

  /*****************
   * player payout *
   *****************/

  describe("player payout", () => {
    beforeEach(() => {
      setStore(mockTmntFullData);
      setPrizeFunds(pfsLoaded);
      setGameResults(resultsLoaded);
      setBrktListRecords(mockBrktListRecords);
    });

    it("asks for this tournament's prize funds", () => {
      render(container(playerPayoutId));
      expect(mockUseTmntPrizeFunds).toHaveBeenCalledWith(tmntId, true);
    });

    it("asks for this tournament's game results", () => {
      render(container(playerPayoutId));
      expect(mockUseTmntGameResults).toHaveBeenCalledWith(
        tmntId,
        maxScore300,
        true,
      );
    });

    // the handicap scores in the results depend on max_score_300
    it.each([true, false])(
      "asks for the results with the tournament's max_score_300 (%p)",
      (value) => {
        setStore(tmntWithMaxScore300(value));
        render(container(playerPayoutId));
        expect(mockUseTmntGameResults).toHaveBeenCalledWith(tmntId, value, true);
      },
    );

    it("builds the report with the prize funds, game results and bracket lists", () => {
      render(container(playerPayoutId));
      expect(mockGetReportDocument).toHaveBeenCalledTimes(1);
      expect(mockGetReportDocument).toHaveBeenCalledWith(
        playerPayoutId,
        mockTmntFullData,
        prizeFundsArg,
        resultsArg,
      );
      expect(screen.getByTestId("report-viewer")).toHaveTextContent(
        "Title for playerPayout",
      );
    });

    it("passes the same arrays and bracket lists it was given, not copies", () => {
      render(container(playerPayoutId));
      const [, , pfs, results] = mockGetReportDocument.mock.calls[0];
      expect(pfs.divPfs).toBe(mockDivPfs);
      expect(pfs.potPfs).toBe(mockPotPfs);
      expect(pfs.elimPfs).toBe(mockElimPfs);
      expect(results.tmntResults).toBe(mockGames);
      expect(results.brktListRecords).toBe(mockBrktListRecords);
    });

    // a report built too early would pay out on old scores or prize funds
    it.each([
      ["the prize funds", () => setPrizeFunds(pfsNotLoaded)],
      ["the game results", () => setGameResults(resultsNotLoaded)],
      [
        "both",
        () => {
          setPrizeFunds(pfsNotLoaded);
          setGameResults(resultsNotLoaded);
        },
      ],
    ])(
      "shows Loading... and does not build the report until %s load",
      (_, setNotLoaded) => {
        setNotLoaded();
        const { rerender } = render(container(playerPayoutId));

        expect(screen.getByRole("status")).toHaveTextContent("Loading...");
        expect(screen.queryByTestId("report-viewer")).not.toBeInTheDocument();
        expect(mockGetReportDocument).not.toHaveBeenCalled();

        setPrizeFunds(pfsLoaded);
        setGameResults(resultsLoaded);
        rerender(container(playerPayoutId));

        expect(screen.queryByRole("status")).not.toBeInTheDocument();
        expect(screen.getByTestId("report-viewer")).toBeInTheDocument();
        expect(mockGetReportDocument).toHaveBeenCalledTimes(1);
      },
    );

    it("shows the prize funds error instead of the report", () => {
      setPrizeFunds({ ...pfsNotLoaded, error: PRIZE_FUNDS_ERROR });
      render(container(playerPayoutId));

      expect(screen.getByRole("alert")).toHaveTextContent(
        `Error: ${PRIZE_FUNDS_ERROR}`,
      );
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      expect(screen.queryByTestId("report-viewer")).not.toBeInTheDocument();
      expect(mockGetReportDocument).not.toHaveBeenCalled();
    });

    it("shows the game results error instead of the report", () => {
      setGameResults({ ...resultsNotLoaded, error: RESULTS_ERROR });
      render(container(playerPayoutId));

      expect(screen.getByRole("alert")).toHaveTextContent(
        `Error: ${RESULTS_ERROR}`,
      );
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      expect(screen.queryByTestId("report-viewer")).not.toBeInTheDocument();
      expect(mockGetReportDocument).not.toHaveBeenCalled();
    });

    it("shows the prize funds error when both fail", () => {
      setPrizeFunds({ ...pfsNotLoaded, error: PRIZE_FUNDS_ERROR });
      setGameResults({ ...resultsNotLoaded, error: RESULTS_ERROR });
      render(container(playerPayoutId));

      expect(screen.getByRole("alert")).toHaveTextContent(
        `Error: ${PRIZE_FUNDS_ERROR}`,
      );
    });

    it("shows an error even while the other data is still loading", () => {
      setPrizeFunds(pfsNotLoaded);
      setGameResults({ ...resultsNotLoaded, error: RESULTS_ERROR });
      render(container(playerPayoutId));

      expect(screen.getByRole("alert")).toHaveTextContent(
        `Error: ${RESULTS_ERROR}`,
      );
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("does not rebuild the report on an unrelated re-render", () => {
      const { rerender } = render(container(playerPayoutId));

      // new objects with the same arrays, as the real hooks return
      setPrizeFunds({ ...pfsLoaded });
      setGameResults({ ...resultsLoaded });
      rerender(container(playerPayoutId));

      expect(mockGetReportDocument).toHaveBeenCalledTimes(1);
      expect(viewerProps(1).report).toBe(viewerProps(0).report);
    });

    it.each([
      ["division prize funds", () => setPrizeFunds({ ...pfsLoaded, divPfs: mockDivPfs.slice(1) })],
      ["pot prize funds", () => setPrizeFunds({ ...pfsLoaded, potPfs: mockPotPfs.slice(1) })],
      ["eliminator prize funds", () => setPrizeFunds({ ...pfsLoaded, elimPfs: mockElimPfs.slice(1) })],
      ["game results", () => setGameResults({ ...resultsLoaded, games: mockGames.slice(1) })],
      ["bracket lists", () => setBrktListRecords({ ...mockBrktListRecords })],
    ])("rebuilds the report when the %s change", (_, change) => {
      const { rerender } = render(container(playerPayoutId));

      change();
      rerender(container(playerPayoutId));

      expect(mockGetReportDocument).toHaveBeenCalledTimes(2);
    });

    it("shows 'No tournament data found.' when the store does not hold this tournament", () => {
      setStore(otherTmnt());
      render(container(playerPayoutId));

      expect(screen.getByText("No tournament data found.")).toBeInTheDocument();
      expect(mockGetReportDocument).not.toHaveBeenCalled();
    });
  });

  /****************************************************
   * reports that use neither prize funds nor results *
   ****************************************************/

  describe.each(plainIds)(
    "%s does not use the prize funds or the results",
    (otherReportId) => {
      beforeEach(() => {
        setStore(mockTmntFullData);
      });

      it("does not fetch or wait for them", () => {
        renderContainer({ tmntId, reportId: otherReportId });

        expect(mockUseTmntPrizeFunds).toHaveBeenCalledWith(tmntId, false);
        expect(mockUseTmntGameResults).toHaveBeenCalledWith(
          tmntId,
          maxScore300,
          false,
        );
        expect(screen.getByTestId("report-viewer")).toBeInTheDocument();
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
      });

      it("ignores errors left over from another report", () => {
        setPrizeFunds({ ...pfsNotLoaded, error: PRIZE_FUNDS_ERROR });
        setGameResults({ ...resultsNotLoaded, error: RESULTS_ERROR });
        renderContainer({ tmntId, reportId: otherReportId });

        expect(screen.getByTestId("report-viewer")).toBeInTheDocument();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      });
    },
  );
});
