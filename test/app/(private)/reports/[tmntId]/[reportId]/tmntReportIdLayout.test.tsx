// test/app/(private)/reports/[tmntId]/[reportId]/tmntReportIdLayout.test.tsx

import { readFileSync } from "fs";
import { join } from "path";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import * as layoutModule from "@/app/(private)/reports/[tmntId]/[reportId]/layout";

// Plain functions, not jest.fn(), so a clearMocks or resetMocks setting in the
// jest config can't change them. Each one wraps its argument, so the title shows
// what was passed to it and in what order the two were called.
jest.mock("@/lib/pageTitle", () => ({
  __esModule: true,
  pageTitle: (title: string) => `pageTitle(${title})`,
}));
jest.mock("@/app/(private)/reports/[tmntId]/reportTitles", () => ({
  __esModule: true,
  reportTitle: (reportId: string) => `reportTitle(${reportId})`,
}));

const { default: ReportLayout, generateMetadata } = layoutModule;

const layoutPath = join(
  process.cwd(),
  "src/app/(private)/reports/[tmntId]/[reportId]/layout.tsx"
);

const getMetadata = (reportId: string, tmntId = "tmnt1") =>
  generateMetadata({ params: Promise.resolve({ tmntId, reportId }) });

describe("ReportLayout", () => {
  describe("generateMetadata", () => {
    it("should set the title to pageTitle(reportTitle(reportId))", async () => {
      const metadata = await getMetadata("report1");

      expect(metadata.title).toBe("pageTitle(reportTitle(report1))");
    });

    it("should use the reportId from the params it is given", async () => {
      const first = await getMetadata("report1");
      const second = await getMetadata("report2");

      expect(first.title).toBe("pageTitle(reportTitle(report1))");
      expect(second.title).toBe("pageTitle(reportTitle(report2))");
    });

    it("should return the same title for different tournaments", async () => {
      const first = await getMetadata("report1", "tmnt1");
      const second = await getMetadata("report1", "tmnt2");

      expect(second.title).toBe(first.title);
    });

    it("should only set the title", async () => {
      const metadata = await getMetadata("report1");

      expect(Object.keys(metadata)).toEqual(["title"]);
    });

    it("should reject when params rejects", async () => {
      const params = Promise.reject(new Error("params failed"));

      await expect(generateMetadata({ params })).rejects.toThrow(
        "params failed"
      );
    });
  });

  describe("server component", () => {
    it("should not have a 'use client' directive", () => {
      const source = readFileSync(layoutPath, "utf8");

      // matches the directive at the start of a line, not the words in a comment
      expect(source).not.toMatch(/^\s*["']use client["']/m);
    });

    it("should not also export a static metadata object", () => {
      // Next does not allow metadata and generateMetadata in the same file
      expect(layoutModule).not.toHaveProperty("metadata");
    });
  });

  describe("render", () => {
    it("should render its child", () => {
      render(
        <ReportLayout>
          <div data-testid="child">Report</div>
        </ReportLayout>
      );

      expect(screen.getByTestId("child")).toHaveTextContent("Report");
    });

    it("should render multiple children in order", () => {
      const { container } = render(
        <ReportLayout>
          <h1>First</h1>
          <p>Second</p>
        </ReportLayout>
      );

      expect(container.innerHTML).toBe("<h1>First</h1><p>Second</p>");
    });

    it("should not add any wrapper markup around its children", () => {
      const { container } = render(
        <ReportLayout>
          <span>Only child</span>
        </ReportLayout>
      );

      expect(container.innerHTML).toBe("<span>Only child</span>");
    });

    it("should render nothing when children is null", () => {
      const { container } = render(<ReportLayout>{null}</ReportLayout>);

      expect(container).toBeEmptyDOMElement();
    });
  });
});