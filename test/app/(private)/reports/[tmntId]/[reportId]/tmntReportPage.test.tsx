// test/app/(private)/reports/[tmntId]/[reportId]/tmntReportPage.test.tsx

import { readFileSync } from "fs";
import { join } from "path";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import ReportPage from "@/app/(private)/reports/[tmntId]/[reportId]/page";

// Shows the props it was given as JSON, so the tests can check exactly what the
// page passes down without loading the real container, its data or the PDF viewer.
jest.mock(
  "@/app/(private)/reports/[tmntId]/components/ReportDataContainer",
  () => ({
    __esModule: true,
    default: (props: Record<string, unknown>) => (
      <div data-testid="report-data-container">{JSON.stringify(props)}</div>
    ),
  })
);

const pagePath = join(
  process.cwd(),
  "src/app/(private)/reports/[tmntId]/[reportId]/page.tsx"
);

// ReportPage is an async server component, which render() can't render directly,
// so await it first and render the element it returns.
const renderPage = async (tmntId: string, reportId: string) =>
  render(await ReportPage({ params: Promise.resolve({ tmntId, reportId }) }));

const getContainerProps = () =>
  JSON.parse(screen.getByTestId("report-data-container").textContent ?? "");

describe("ReportPage", () => {
  describe("render", () => {
    it("should pass only the tmntId and reportId to ReportDataContainer", async () => {
      await renderPage("tmnt1", "report1");

      expect(getContainerProps()).toEqual({
        tmntId: "tmnt1",
        reportId: "report1",
      });
    });

    it("should pass on the ids from the params it is given", async () => {
      await renderPage("tmnt2", "report2");

      expect(getContainerProps()).toEqual({
        tmntId: "tmnt2",
        reportId: "report2",
      });
    });

    it("should still render ReportDataContainer for an unknown reportId", async () => {
      await renderPage("tmnt1", "not-a-report");

      expect(getContainerProps()).toEqual({
        tmntId: "tmnt1",
        reportId: "not-a-report",
      });
    });

    it("should render nothing except ReportDataContainer", async () => {
      const { container } = await renderPage("tmnt1", "report1");

      expect(container.innerHTML).toBe(
        screen.getByTestId("report-data-container").outerHTML
      );
    });
  });

  describe("params", () => {
    it("should reject when params rejects", async () => {
      const params = Promise.reject(new Error("params failed"));

      await expect(ReportPage({ params })).rejects.toThrow("params failed");
    });
  });

  describe("server component", () => {
    it("should not have a 'use client' directive", () => {
      const source = readFileSync(pagePath, "utf8");

      // matches the directive at the start of a line, not the words in a comment
      expect(source).not.toMatch(/^\s*["']use client["']/m);
    });
  });
});