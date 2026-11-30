// test/app/(private)/reports/[tmntId]/components/reportViewer.test.tsx
// tests for src/app/(private)/reports/[tmntId]/components/ReportViewer.tsx

import React from "react";
import type { CSSProperties, ReactNode } from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import "@testing-library/jest-dom";
import ReportViewer from "@/app/(private)/reports/[tmntId]/components/ReportViewer";
import type { ReportDocument } from "@/app/(private)/reports/[tmntId]/getReportDocument";

// ---- mocks ---------------------------------------------------------------

const mockPush = jest.fn();

/** records calls to notFound(); the mock below always throws, like the real one */
const mockNotFound = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  // a plain function (not jest.fn) so clearing mocks never removes the throw
  notFound: (...args: unknown[]) => {
    mockNotFound(...args);
    throw new Error("NEXT_NOT_FOUND");
  },
}));

// PDFViewer renders an iframe in the browser; replace it with a plain div so
// its style and children can be checked in jsdom.
jest.mock("@react-pdf/renderer", () => {
  const mockReact = jest.requireActual<typeof import("react")>("react");
  return {
    PDFViewer: ({
      children,
      style,
    }: {
      children?: ReactNode;
      style?: CSSProperties;
    }) =>
      mockReact.createElement(
        "div",
        { "data-testid": "pdf-viewer", style },
        children
      ),
  };
});

// WaitModal: only render the message while show is true.
jest.mock("@/components/modal/waitModal", () => {
  const mockReact = jest.requireActual<typeof import("react")>("react");
  return {
    __esModule: true,
    default: ({ show, message }: { show: boolean; message: string }) =>
      show
        ? mockReact.createElement(
            "div",
            { "data-testid": "wait-modal" },
            message
          )
        : null,
  };
});

// ---- test helpers --------------------------------------------------------

type MockDocumentProps = {
  label: string;
  onRender?: () => void;
};

// Stands in for a report document. The button lets a test simulate
// react-pdf finishing the render by calling the injected onRender.
function MockDocument({ label, onRender }: MockDocumentProps) {
  return (
    <div data-testid="mock-document">
      <span>{label}</span>
      <span>{onRender ? "has onRender" : "no onRender"}</span>
      <button type="button" onClick={() => onRender?.()}>
        finish render
      </button>
    </div>
  );
}

// must be a valid tournament id: ReportViewer calls getRunTmntUrl(tmntId)
// during render, which calls notFound() for an invalid id
const tmntId = "tmt_fd99387c33d9c78aba290286576ddce5";
// Run Tournament page: src/app/(private)/dataEntry/[tmntId]/runTmnt/page.tsx
const runTmntUrl = `/dataEntry/${tmntId}/runTmnt`;

const makeReport = (overrides: Partial<ReportDocument> = {}): ReportDocument =>
  ({
    title: "Grid Scores",
    document: <MockDocument label="grid scores document" />,
    ...overrides,
  }) as ReportDocument;

const renderViewer = (report: ReportDocument = makeReport()) =>
  render(<ReportViewer tmntId={tmntId} report={report} />);

// ---- tests ---------------------------------------------------------------

describe("ReportViewer", () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockNotFound.mockClear();
  });

  describe("wait modal", () => {
    it("shows the wait modal with 'Loading report...' on first render", () => {
      renderViewer();
      expect(screen.getByTestId("wait-modal")).toHaveTextContent(
        "Loading report..."
      );
    });

    it("hides the wait modal after the document calls onRender", () => {
      renderViewer();
      fireEvent.click(screen.getByRole("button", { name: "finish render" }));
      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
    });

    it("keeps the wait modal hidden if onRender is called again", () => {
      renderViewer();
      const finish = screen.getByRole("button", { name: "finish render" });
      fireEvent.click(finish);
      fireEvent.click(finish);
      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
    });

    it("still shows the report content while loading", () => {
      renderViewer();
      expect(screen.getByTestId("wait-modal")).toBeInTheDocument();
      expect(
        screen.getByRole("heading", { level: 2, name: "Grid Scores" })
      ).toBeInTheDocument();
      expect(screen.getByTestId("mock-document")).toBeInTheDocument();
    });
  });

  describe("load timeout", () => {
    const timeoutMs = 30_000;

    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it("keeps the wait modal open and shows no warning before the timeout", () => {
      renderViewer();
      act(() => {
        jest.advanceTimersByTime(timeoutMs - 1);
      });
      expect(screen.getByTestId("wait-modal")).toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("closes the wait modal and shows a warning when the timeout is reached", () => {
      renderViewer();
      act(() => {
        jest.advanceTimersByTime(timeoutMs);
      });
      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
      expect(screen.getByRole("alert")).toHaveTextContent(
        "The report is taking longer than expected to load."
      );
      expect(screen.getByRole("alert")).toHaveClass("alert", "alert-warning");
    });

    it("leaves the back button usable after the timeout", () => {
      renderViewer();
      act(() => {
        jest.advanceTimersByTime(timeoutMs);
      });
      fireEvent.click(
        screen.getByRole("button", { name: "Back to Run Tournament" })
      );
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("does not show the warning if the document renders before the timeout", () => {
      renderViewer();
      fireEvent.click(screen.getByRole("button", { name: "finish render" }));
      act(() => {
        jest.advanceTimersByTime(timeoutMs * 2);
      });
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
    });

    it("clears the warning if the document renders after the timeout", () => {
      renderViewer();
      act(() => {
        jest.advanceTimersByTime(timeoutMs);
      });
      expect(screen.getByRole("alert")).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: "finish render" }));
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("uses loadTimeoutMs when it is passed", () => {
      render(
        <ReportViewer tmntId={tmntId} report={makeReport()} loadTimeoutMs={500} />
      );
      act(() => {
        jest.advanceTimersByTime(499);
      });
      expect(screen.getByTestId("wait-modal")).toBeInTheDocument();

      act(() => {
        jest.advanceTimersByTime(1);
      });
      expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
      expect(screen.getByRole("alert")).toBeInTheDocument();
    });

    it("clears the timer when the document renders", () => {
      renderViewer();
      expect(jest.getTimerCount()).toBe(1);
      fireEvent.click(screen.getByRole("button", { name: "finish render" }));
      expect(jest.getTimerCount()).toBe(0);
    });

    it("clears the timer when unmounted", () => {
      const { unmount } = renderViewer();
      expect(jest.getTimerCount()).toBe(1);
      unmount();
      expect(jest.getTimerCount()).toBe(0);
    });
  });

  describe("title", () => {
    it("renders the report title as a level 2 heading", () => {
      renderViewer(makeReport({ title: "Balance Sheet" }));
      expect(
        screen.getByRole("heading", { level: 2, name: "Balance Sheet" })
      ).toBeInTheDocument();
    });
  });

  describe("back button", () => {
    it("renders the 'Back to Run Tournament' button", () => {
      renderViewer();
      const button = screen.getByRole("button", {
        name: "Back to Run Tournament",
      });
      expect(button).toHaveAttribute("type", "button");
      expect(button).toHaveClass("btn", "btn-primary");
    });

    it("navigates to the run tournament page for the tmntId when clicked", () => {
      renderViewer();
      fireEvent.click(
        screen.getByRole("button", { name: "Back to Run Tournament" })
      );
      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("builds the url from the tmntId prop", () => {
      const otherId = "tmt_00000000000000000000000000000099";
      render(<ReportViewer tmntId={otherId} report={makeReport()} />);
      fireEvent.click(
        screen.getByRole("button", { name: "Back to Run Tournament" })
      );
      expect(mockPush).toHaveBeenCalledWith(`/dataEntry/${otherId}/runTmnt`);
    });

    it("does not navigate until the button is clicked", () => {
      renderViewer();
      expect(mockPush).not.toHaveBeenCalled();
    });
  });

  describe("PDF viewer", () => {
    it("renders the PDF viewer full width and 800px tall", () => {
      renderViewer();
      expect(screen.getByTestId("pdf-viewer")).toHaveStyle({
        width: "100%",
        height: "800px",
      });
    });

    it("renders the report document inside the PDF viewer", () => {
      renderViewer();
      expect(screen.getByTestId("pdf-viewer")).toContainElement(
        screen.getByTestId("mock-document")
      );
    });

    it("keeps the document's original props when adding onRender", () => {
      renderViewer();
      expect(screen.getByText("grid scores document")).toBeInTheDocument();
    });

    it("passes an onRender callback to the document", () => {
      renderViewer();
      expect(screen.getByText("has onRender")).toBeInTheDocument();
    });

    it("renders a different document when given a different report", () => {
      renderViewer(
        makeReport({
          title: "Recaps Per Team",
          document: <MockDocument label="recaps per team document" />,
        })
      );
      expect(screen.getByText("recaps per team document")).toBeInTheDocument();
      expect(
        screen.queryByText("grid scores document")
      ).not.toBeInTheDocument();
    });
  });

  describe("not found", () => {
    it("does not call notFound for a valid tournament id", () => {
      renderViewer();
      expect(mockNotFound).not.toHaveBeenCalled();
    });

    describe("invalid tournament id", () => {
      let consoleSpy: jest.SpyInstance;

      beforeEach(() => {
        jest.useFakeTimers();
        // React logs the error thrown during render; keep the output clean
        consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      });

      afterEach(() => {
        consoleSpy.mockRestore();
        jest.useRealTimers();
      });

      it.each<[string, string]>([
        ["is empty", ""],
        ["is not a tournament id", "bad"],
        ["has the wrong prefix", "usr_fd99387c33d9c78aba290286576ddce5"],
      ])("shows the not-found page when the tournament id %s", (_label, badId) => {
        expect(() =>
          render(<ReportViewer tmntId={badId} report={makeReport()} />)
        ).toThrow("NEXT_NOT_FOUND");

        // React retries a render that throws, so notFound() can be called
        // more than once; only that it was called matters
        expect(mockNotFound).toHaveBeenCalled();
      });

      it("does not render the report or navigate", () => {
        expect(() =>
          render(<ReportViewer tmntId="bad" report={makeReport()} />)
        ).toThrow("NEXT_NOT_FOUND");

        expect(
          screen.queryByRole("button", { name: "Back to Run Tournament" })
        ).not.toBeInTheDocument();
        expect(screen.queryByTestId("pdf-viewer")).not.toBeInTheDocument();
        expect(screen.queryByTestId("wait-modal")).not.toBeInTheDocument();
        expect(mockPush).not.toHaveBeenCalled();
      });

      it("does not start the load timeout", () => {
        expect(() =>
          render(<ReportViewer tmntId="bad" report={makeReport()} />)
        ).toThrow("NEXT_NOT_FOUND");

        // the timeout effect never runs because no render finished
        expect(jest.getTimerCount()).toBe(0);
      });
    });
  });
});
