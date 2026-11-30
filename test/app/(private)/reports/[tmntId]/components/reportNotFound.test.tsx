// test/app/(private)/reports/[tmntId]/components/reportNotFound.test.tsx
// tests for src/app/(private)/reports/[tmntId]/components/ReportNotFound.tsx

import React from "react";
import type { CSSProperties, ReactNode } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import ReportNotFound from "@/app/(private)/reports/[tmntId]/components/ReportNotFound";

// @react-pdf/renderer can't render in jsdom, so swap its primitives for plain
// DOM elements. Props we care about (title, size, style) are passed through so
// they can be asserted with Testing Library matchers (no direct node access).
jest.mock("@react-pdf/renderer", () => {
  const mockReact = jest.requireActual<typeof import("react")>("react");

  type MockProps = {
    children?: ReactNode;
    title?: string;
    size?: string;
    style?: CSSProperties;
    onRender?: () => void;
  };

  return {
    // The extra button lets a test simulate react-pdf finishing the render,
    // which is when the real Document calls onRender.
    Document: ({ children, title, onRender }: MockProps) =>
      mockReact.createElement(
        "div",
        { "data-testid": "pdf-document", "data-title": title },
        children,
        mockReact.createElement(
          "button",
          { type: "button", onClick: () => onRender?.() },
          "mock document rendered"
        )
      ),
    Page: ({ children, size, style }: MockProps) =>
      mockReact.createElement(
        "div",
        { "data-testid": "pdf-page", "data-size": size, style },
        children
      ),
    View: ({ children }: MockProps) =>
      mockReact.createElement("div", { "data-testid": "pdf-view" }, children),
    Text: ({ children, style }: MockProps) =>
      mockReact.createElement("span", { style }, children),
    StyleSheet: {
      create: <T,>(styles: T): T => styles,
    },
  };
});

describe("ReportNotFound", () => {
  describe("document structure", () => {
    it("renders a Document titled 'Report Not Found'", () => {
      render(<ReportNotFound reportId="abc" />);
      expect(screen.getByTestId("pdf-document")).toHaveAttribute(
        "data-title",
        "Report Not Found"
      );
    });

    it("renders a single LETTER size page with 40 padding", () => {
      render(<ReportNotFound reportId="abc" />);
      const pages = screen.getAllByTestId("pdf-page");
      expect(pages).toHaveLength(1);
      expect(pages[0]).toHaveAttribute("data-size", "LETTER");
      expect(pages[0]).toHaveStyle({ padding: "40px" });
    });

    it("places the title and error message inside the page view", () => {
      render(<ReportNotFound reportId="abc" />);
      const page = screen.getByTestId("pdf-page");
      const view = screen.getByTestId("pdf-view");
      expect(page).toContainElement(view);
      expect(view).toContainElement(screen.getByText("Report Not Found"));
      expect(view).toContainElement(screen.getByText("Unknown report id: abc"));
    });
  });

  describe("onRender", () => {
    it("passes onRender to the Document so it is called when rendering finishes", () => {
      const onRender = jest.fn();
      render(<ReportNotFound reportId="abc" onRender={onRender} />);
      expect(onRender).not.toHaveBeenCalled();

      fireEvent.click(
        screen.getByRole("button", { name: "mock document rendered" })
      );
      expect(onRender).toHaveBeenCalledTimes(1);
    });

    it("renders without error when onRender is not passed", () => {
      render(<ReportNotFound reportId="abc" />);
      expect(() =>
        fireEvent.click(
          screen.getByRole("button", { name: "mock document rendered" })
        )
      ).not.toThrow();
      expect(screen.getByText("Unknown report id: abc")).toBeInTheDocument();
    });
  });

  describe("title", () => {
    it("renders the 'Report Not Found' heading", () => {
      render(<ReportNotFound reportId="abc" />);
      expect(screen.getByText("Report Not Found")).toBeInTheDocument();
    });

    it("styles the heading with fontSize 24 and marginBottom 20", () => {
      render(<ReportNotFound reportId="abc" />);
      expect(screen.getByText("Report Not Found")).toHaveStyle({
        fontSize: "24px",
        marginBottom: "20px",
      });
    });
  });

  describe("error message", () => {
    it("shows the unknown report id", () => {
      render(<ReportNotFound reportId="grid-scores-typo" />);
      expect(
        screen.getByText("Unknown report id: grid-scores-typo")
      ).toBeInTheDocument();
    });

    it("styles the error with fontSize 14 and red text", () => {
      render(<ReportNotFound reportId="abc" />);
      expect(screen.getByText("Unknown report id: abc")).toHaveStyle({
        fontSize: "14px",
        color: "red",
      });
    });

    it('shows "" when reportId is an empty string', () => {
      render(<ReportNotFound reportId="" />);
      expect(screen.getByText('Unknown report id: ""')).toBeInTheDocument();
    });

    it("shows null when reportId is null", () => {
      render(<ReportNotFound reportId={null} />);
      expect(screen.getByText("Unknown report id: null")).toBeInTheDocument();
    });

    it("shows undefined when reportId is undefined", () => {
      render(<ReportNotFound reportId={undefined} />);
      expect(
        screen.getByText("Unknown report id: undefined")
      ).toBeInTheDocument();
    });

    it("shows undefined when reportId is not passed", () => {
      render(<ReportNotFound />);
      expect(
        screen.getByText("Unknown report id: undefined")
      ).toBeInTheDocument();
    });

    it("does not quote a non-empty reportId", () => {
      render(<ReportNotFound reportId="abc" />);
      expect(screen.getByText("Unknown report id: abc")).toBeInTheDocument();
      expect(
        screen.queryByText('Unknown report id: "abc"')
      ).not.toBeInTheDocument();
    });

    it("renders special characters in reportId as literal text", () => {
      const reportId = "<b>bad</b> & 'id'/123";
      render(<ReportNotFound reportId={reportId} />);
      expect(
        screen.getByText(`Unknown report id: ${reportId}`)
      ).toBeInTheDocument();
    });

    it("updates the message when reportId changes", () => {
      const { rerender } = render(<ReportNotFound reportId="first" />);
      expect(screen.getByText("Unknown report id: first")).toBeInTheDocument();

      rerender(<ReportNotFound reportId="second" />);
      expect(screen.getByText("Unknown report id: second")).toBeInTheDocument();
      expect(
        screen.queryByText("Unknown report id: first")
      ).not.toBeInTheDocument();
    });
  });
});
