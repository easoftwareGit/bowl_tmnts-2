// test/app/reports/reportsRouteTitles.test.tsx
// tests the report page title:
//   src/app/(private)/reports/[tmntId]/reportTitles.ts
//   src/app/(private)/reports/[tmntId]/[reportId]/layout.tsx
//
// Every report is shown by the same page, so the title comes from the
// reportId in the URL: generateMetadata in the [reportId] layout turns it into
// "Bowl Tmnts DB | Report: <report name>".
//
// Other title tests:
//   test/app/mainRouteTitles.test.tsx                (top level pages)
//   test/app/results/tmnts/routeTitles.test.tsx      (results pages)
//   test/app/dataEntry/dataEntryRouteTitles.test.tsx (data entry pages)
//   test/app/user/userRouteTitles.test.tsx           (user pages)
import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import type { Metadata } from "next";
import { pageTitle } from "@/lib/pageTitle";
import {
  reportNames,
  reportNotFoundName,
  reportTitle,
} from "@/app/(private)/reports/[tmntId]/reportTitles";
import ReportLayout, {
  generateMetadata,
} from "@/app/(private)/reports/[tmntId]/[reportId]/layout";

const tmntId = "tmt_00000000000000000000000000000001";

// [reportId, text in the tab and history list]
const reports: [string, string][] = [
  ["balanceSheet", "Bowl Tmnts DB | Report: Balance Sheet"],
  ["scoreGrid", "Bowl Tmnts DB | Report: Scores Grid"],
  ["recapsPerPair", "Bowl Tmnts DB | Report: Recaps per Pair"],
  ["recapsPerTeam", "Bowl Tmnts DB | Report: Recaps per Team"],
];

const notFoundTitle = "Bowl Tmnts DB | Report: Not Found";

// what Next.js passes to generateMetadata for /reports/[tmntId]/[reportId]
const metadataFor = (reportId: string): Promise<Metadata> =>
  generateMetadata({ params: Promise.resolve({ tmntId, reportId }) });

// the text a title shows in the tab and history list
const shownTitle = (metadata: Metadata): string => {
  const title = metadata.title;
  if (title == null || typeof title === "string" || !("absolute" in title)) {
    throw new Error("the title is not built with pageTitle()");
  }
  return title.absolute;
};

describe("reportTitle", () => {
  it.each(reports)("names the %s report", (reportId, shown) => {
    expect(`Bowl Tmnts DB | ${reportTitle(reportId)}`).toBe(shown);
  });

  it("has a name for every report and no others", () => {
    expect(Object.keys(reportNames).sort()).toEqual(
      reports.map(([reportId]) => reportId).sort()
    );
  });

  it.each(["standings", "", "BALANCESHEET", "balanceSheet ", "toString", "constructor"])(
    "uses Not Found for the unknown reportId %p",
    (reportId) => {
      expect(reportTitle(reportId)).toBe(`Report: ${reportNotFoundName}`);
    }
  );
});

describe("report page title (generateMetadata)", () => {
  it.each(reports)(
    "%s shows the expected text in the tab and history list",
    async (reportId, shown) => {
      expect(shownTitle(await metadataFor(reportId))).toBe(shown);
    }
  );

  it.each(reports)("%s builds its title with pageTitle()", async (reportId) => {
    const metadata = await metadataFor(reportId);
    expect(metadata.title).toEqual(pageTitle(reportTitle(reportId)));
  });

  it("shows Report: Not Found for an unknown reportId", async () => {
    expect(shownTitle(await metadataFor("standings"))).toBe(notFoundTitle);
  });

  it("gives every report a different title", async () => {
    const titles = await Promise.all(
      reports.map(async ([reportId]) => shownTitle(await metadataFor(reportId)))
    );
    expect(new Set([...titles, notFoundTitle]).size).toBe(reports.length + 1);
  });

  // a plain string title would clear the template, and any page added below
  // would lose the "Bowl Tmnts DB | " prefix
  it("passes the title template on to any pages below it", async () => {
    const title = (await metadataFor("balanceSheet")).title;
    expect(title).toEqual(expect.objectContaining({ template: "Bowl Tmnts DB | %s" }));
  });
});

describe("ReportLayout", () => {
  it("renders the report page unchanged", () => {
    render(<>{ReportLayout({ children: <div data-testid="page">Page</div> })}</>);
    expect(screen.getByTestId("page")).toHaveTextContent("Page");
  });
});
