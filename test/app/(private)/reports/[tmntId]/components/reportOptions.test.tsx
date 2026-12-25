// test/app/(private)/reports/[tmntId]/components/reportOptions.test.tsx
// tests for src/app/(private)/reports/[tmntId]/components/ReportOptions.tsx

import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { SquadStage } from "@prisma/client";

/*********
 * Mocks *
 *********/

const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

jest.mock("@/components/popupOptions.css", () => ({}));

// Imports after mocks
import ReportOptions from "@/app/(private)/reports/[tmntId]/components/ReportOptions";

/*************
 * Test data *
 *************/

const tmntId = "tmt_fd99387c33d9c78aba290286576ddce5";

const reports = [
  { id: "recapsPerPair", label: "Recaps - per Pair" },
  { id: "recapsPerTeam", label: "Recaps - per Team" },
  { id: "scoreGrid", label: "Scores Grid" },
  { id: "balanceSheet", label: "Balance Sheet" },
  { id: "dirExpenses", label: "Director Expenses" },
  { id: "playerPayout", label: "Player Payout" },
];

// reports that are enabled at each stage
const entriesReportIds = [
  "recapsPerPair",
  "recapsPerTeam",
  "balanceSheet",
  "dirExpenses",
  "playerPayout",
];
const scoresReportIds = reports.map(({ id }) => id);

// reports that need scores, so are disabled at the ENTRIES stage
const scoresOnlyReports = reports.filter(
  ({ id }) => !entriesReportIds.includes(id),
);

// every stage before entries (e.g. DEFINE); no reports are enabled
const preEntryStages = Object.values(SquadStage).filter(
  (stage) => stage !== SquadStage.ENTRIES && stage !== SquadStage.SCORES,
);

const noReportsTitle = /No reports enabled yet/;
const noReportsFullTitle =
  "No reports enabled yet. Edit players, then Validate & Save.";

/***********
 * Helpers *
 ***********/

type Props = React.ComponentProps<typeof ReportOptions>;

const renderReportOptions = (overrides: Partial<Props> = {}) => {
  const onClose = jest.fn();
  const props: Props = {
    show: true,
    tmntId,
    onClose,
    stage: SquadStage.SCORES,
    ...overrides,
  };
  const utils = render(<ReportOptions {...props} />);
  return { ...utils, onClose: props.onClose as jest.Mock, props };
};

const getSelect = () => screen.getByRole("combobox") as HTMLSelectElement;
const getGenerateButton = () => screen.getByRole("button", { name: "Generate" });
const getCloseButton = () => screen.getByRole("button", { name: "Close" });
const getOption = (label: string) =>
  screen.getByRole("option", { name: label }) as HTMLOptionElement;

const selectReport = (reportId: string) => {
  fireEvent.change(getSelect(), { target: { value: reportId } });
};

/*********
 * Tests *
 *********/

describe("ReportOptions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("show", () => {
    it("renders the panel when show is true", () => {
      renderReportOptions();
      expect(screen.getByRole("heading", { name: "Reports" })).toBeInTheDocument();
      expect(screen.getByText("Select Report")).toBeInTheDocument();
      expect(getSelect()).toBeInTheDocument();
      expect(getGenerateButton()).toBeInTheDocument();
      expect(getCloseButton()).toBeInTheDocument();
    });

    it("renders none of the panel when show is false", () => {
      renderReportOptions({ show: false });
      expect(screen.queryByRole("heading", { name: "Reports" })).not.toBeInTheDocument();
      expect(screen.queryByText("Select Report")).not.toBeInTheDocument();
      expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
      expect(screen.queryAllByRole("option")).toHaveLength(0);
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });
  });

  describe("report list", () => {
    it("lists every report, in order", () => {
      renderReportOptions();
      const options = screen.getAllByRole("option") as HTMLOptionElement[];
      expect(options.map((o) => o.value)).toEqual(reports.map(({ id }) => id));
      expect(options.map((o) => o.textContent)).toEqual(
        reports.map(({ label }) => label),
      );
    });

    it("lists the Player Payout report last", () => {
      renderReportOptions();
      const options = screen.getAllByRole("option") as HTMLOptionElement[];
      expect(options[options.length - 1]).toHaveValue("playerPayout");
      expect(options[options.length - 1]).toHaveTextContent("Player Payout");
    });

    it("selects the first report by default", () => {
      renderReportOptions();
      expect(getSelect()).toHaveValue("recapsPerPair");
    });

    it("changes the selected report", () => {
      renderReportOptions();
      selectReport("dirExpenses");
      expect(getSelect()).toHaveValue("dirExpenses");
    });
  });

  describe("enabled reports by stage", () => {
    it.each(reports)(
      "enables '$label' at the SCORES stage",
      ({ label }) => {
        renderReportOptions({ stage: SquadStage.SCORES });
        expect(getOption(label)).toBeEnabled();
      },
    );

    it.each(reports)("'$label' at the ENTRIES stage", ({ id, label }) => {
      renderReportOptions({ stage: SquadStage.ENTRIES });
      if (entriesReportIds.includes(id)) {
        expect(getOption(label)).toBeEnabled();
      } else {
        expect(getOption(label)).toBeDisabled();
      }
    });

    // the Scores Grid needs the scores
    it("disables only the Scores Grid at the ENTRIES stage", () => {
      renderReportOptions({ stage: SquadStage.ENTRIES });
      expect(scoresOnlyReports.map(({ id }) => id)).toEqual(["scoreGrid"]);
      expect(getOption("Scores Grid")).toBeDisabled();
      expect(getOption("Player Payout")).toBeEnabled();
      expect(getOption("Director Expenses")).toBeEnabled();
      expect(getOption("Balance Sheet")).toBeEnabled();
    });

    it("disables every report before the ENTRIES stage", () => {
      preEntryStages.forEach((stage) => {
        const { unmount } = renderReportOptions({ stage });
        reports.forEach(({ label }) => {
          expect(getOption(label)).toBeDisabled();
        });
        unmount();
      });
    });
  });

  describe("Generate button", () => {
    it("is enabled at the SCORES stage, with no tooltip", () => {
      renderReportOptions({ stage: SquadStage.SCORES });
      expect(getGenerateButton()).toBeEnabled();
      expect(screen.queryByTitle(noReportsTitle)).not.toBeInTheDocument();
    });

    it("is enabled at the ENTRIES stage, with no tooltip", () => {
      renderReportOptions({ stage: SquadStage.ENTRIES });
      expect(getGenerateButton()).toBeEnabled();
      expect(screen.queryByTitle(noReportsTitle)).not.toBeInTheDocument();
    });

    it("is disabled before the ENTRIES stage, with a tooltip", () => {
      preEntryStages.forEach((stage) => {
        const { unmount } = renderReportOptions({ stage });
        expect(getGenerateButton()).toBeDisabled();
        // the tooltip is on the element that wraps the Generate button
        expect(screen.getByTitle(noReportsTitle)).toContainElement(
          getGenerateButton(),
        );
        unmount();
      });
    });

    it("spells the tooltip correctly", () => {
      preEntryStages.forEach((stage) => {
        const { unmount } = renderReportOptions({ stage });
        expect(screen.getByTitle(noReportsFullTitle)).toBeInTheDocument();
        unmount();
      });
    });

    it("does not navigate when disabled and clicked", () => {
      preEntryStages.forEach((stage) => {
        const { unmount } = renderReportOptions({ stage });
        fireEvent.click(getGenerateButton());
        unmount();
      });
      expect(mockPush).not.toHaveBeenCalled();
    });
  });

  describe("generating a report", () => {
    it("goes to the default report", () => {
      renderReportOptions();
      fireEvent.click(getGenerateButton());
      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith(`/reports/${tmntId}/recapsPerPair`);
    });

    it.each(scoresReportIds)(
      "goes to '%s' at the SCORES stage",
      (reportId) => {
        renderReportOptions({ stage: SquadStage.SCORES });
        selectReport(reportId);
        fireEvent.click(getGenerateButton());
        expect(mockPush).toHaveBeenCalledTimes(1);
        expect(mockPush).toHaveBeenCalledWith(`/reports/${tmntId}/${reportId}`);
      },
    );

    it.each(entriesReportIds)(
      "goes to '%s' at the ENTRIES stage",
      (reportId) => {
        renderReportOptions({ stage: SquadStage.ENTRIES });
        selectReport(reportId);
        fireEvent.click(getGenerateButton());
        expect(mockPush).toHaveBeenCalledWith(`/reports/${tmntId}/${reportId}`);
      },
    );

    it("goes to the Director Expenses report", () => {
      renderReportOptions();
      selectReport("dirExpenses");
      fireEvent.click(getGenerateButton());
      expect(mockPush).toHaveBeenCalledWith(`/reports/${tmntId}/dirExpenses`);
    });

    it("goes to the Player Payout report", () => {
      renderReportOptions();
      selectReport("playerPayout");
      fireEvent.click(getGenerateButton());
      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith(`/reports/${tmntId}/playerPayout`);
    });

    // a disabled option can't be picked in the browser, but the value can
    // still be set; handlePrint must refuse it
    it.each(scoresOnlyReports)(
      "does not go to '$label' at the ENTRIES stage, even if it is selected",
      ({ id }) => {
        renderReportOptions({ stage: SquadStage.ENTRIES });
        selectReport(id);
        fireEvent.click(getGenerateButton());
        expect(mockPush).not.toHaveBeenCalled();
      },
    );

    it("uses the tmntId it was given", () => {
      renderReportOptions({ tmntId: "tmt_other" });
      selectReport("balanceSheet");
      fireEvent.click(getGenerateButton());
      expect(mockPush).toHaveBeenCalledWith("/reports/tmt_other/balanceSheet");
    });

    it("does not close the panel", () => {
      const { onClose } = renderReportOptions();
      fireEvent.click(getGenerateButton());
      expect(onClose).not.toHaveBeenCalled();
    });
  });

  describe("closing", () => {
    it("calls onClose when the close button is clicked", () => {
      const { onClose } = renderReportOptions();
      fireEvent.click(getCloseButton());
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("calls onClose on a mousedown outside the panel", () => {
      const { onClose } = renderReportOptions();
      fireEvent.mouseDown(document.body);
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("calls onClose on a mousedown on an element outside the panel", () => {
      const onClose = jest.fn();
      render(
        <div>
          <button type="button">outside</button>
          <ReportOptions
            show
            tmntId={tmntId}
            onClose={onClose}
            stage={SquadStage.SCORES}
          />
        </div>,
      );
      fireEvent.mouseDown(screen.getByRole("button", { name: "outside" }));
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("does not call onClose on a mousedown inside the panel", () => {
      const { onClose } = renderReportOptions();
      fireEvent.mouseDown(screen.getByRole("heading", { name: "Reports" }));
      fireEvent.mouseDown(getSelect());
      fireEvent.mouseDown(getGenerateButton());
      fireEvent.mouseDown(getCloseButton());
      expect(onClose).not.toHaveBeenCalled();
    });

    it("does not listen for outside clicks when show is false", () => {
      const { onClose } = renderReportOptions({ show: false });
      fireEvent.mouseDown(document.body);
      expect(onClose).not.toHaveBeenCalled();
    });

    it("stops listening when show changes to false", () => {
      const { onClose, props, rerender } = renderReportOptions();
      rerender(<ReportOptions {...props} show={false} />);
      fireEvent.mouseDown(document.body);
      expect(onClose).not.toHaveBeenCalled();
    });

    it("starts listening when show changes to true", () => {
      const { onClose, props, rerender } = renderReportOptions({ show: false });
      rerender(<ReportOptions {...props} show />);
      fireEvent.mouseDown(document.body);
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("stops listening when unmounted", () => {
      const { onClose, unmount } = renderReportOptions();
      unmount();
      fireEvent.mouseDown(document.body);
      expect(onClose).not.toHaveBeenCalled();
    });

    it("adds and removes the same mousedown listener", () => {
      const addSpy = jest.spyOn(document, "addEventListener");
      const removeSpy = jest.spyOn(document, "removeEventListener");
      const { unmount } = renderReportOptions();

      const added = addSpy.mock.calls.find(([type]) => type === "mousedown");
      expect(added).toBeDefined();
      unmount();
      expect(removeSpy).toHaveBeenCalledWith("mousedown", added![1]);

      addSpy.mockRestore();
      removeSpy.mockRestore();
    });

    it("calls the newest onClose after it changes", () => {
      const { onClose, props, rerender } = renderReportOptions();
      const newOnClose = jest.fn();
      rerender(<ReportOptions {...props} onClose={newOnClose} />);
      fireEvent.mouseDown(document.body);
      expect(newOnClose).toHaveBeenCalledTimes(1);
      expect(onClose).not.toHaveBeenCalled();
    });
  });

  describe("keeping the selection", () => {
    it("keeps the selected report when the stage changes", () => {
      const { props, rerender } = renderReportOptions({ stage: SquadStage.ENTRIES });
      selectReport("dirExpenses");
      rerender(<ReportOptions {...props} stage={SquadStage.SCORES} />);
      expect(getSelect()).toHaveValue("dirExpenses");
    });

    it("keeps Player Payout selected when the stage changes", () => {
      const { props, rerender } = renderReportOptions({ stage: SquadStage.SCORES });
      selectReport("playerPayout");
      rerender(<ReportOptions {...props} stage={SquadStage.ENTRIES} />);
      expect(getSelect()).toHaveValue("playerPayout");
      // enabled at both stages, so Generate still works
      fireEvent.click(getGenerateButton());
      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith(`/reports/${tmntId}/playerPayout`);
    });

    it("keeps the Scores Grid selected, but does not go to it, when the stage changes to ENTRIES", () => {
      const { props, rerender } = renderReportOptions({ stage: SquadStage.SCORES });
      selectReport("scoreGrid");
      rerender(<ReportOptions {...props} stage={SquadStage.ENTRIES} />);
      expect(getSelect()).toHaveValue("scoreGrid");
      // still selected, but now disabled, so Generate does nothing
      fireEvent.click(getGenerateButton());
      expect(mockPush).not.toHaveBeenCalled();
    });
  });
});
