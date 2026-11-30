// test/app/(private)/reports/[tmntId]/layout.test.tsx
// tests for src/app/(private)/reports/[tmntId]/layout.tsx
//
// The loading logic is tested in test/app/components/layout/tmntLayout.test.tsx.
// Here we only check that this layout hands its page to TmntDataLayout.

import React from "react";
import { render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom";

/*********
 * Mocks *
 *********/

jest.mock("@/components/layouts/TmntDataLayout", () => ({
  __esModule: true,
  default: jest.fn(({ children }: { children: React.ReactNode }) => (
    <div data-testid="tmnt-data-layout">{children}</div>
  )),
}));

// Imports after mocks
import ReportsTmntLayout from "@/app/(private)/reports/[tmntId]/layout";
import TmntDataLayout from "@/components/layouts/TmntDataLayout";

const mockTmntDataLayout = TmntDataLayout as unknown as jest.Mock;

const page = <div data-testid="page">Page</div>;

/*********
 * Tests *
 *********/

describe("ReportsTmntLayout", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the page inside TmntDataLayout", () => {
    render(<ReportsTmntLayout>{page}</ReportsTmntLayout>);

    const layout = screen.getByTestId("tmnt-data-layout");
    expect(within(layout).getByTestId("page")).toBeInTheDocument();
  });

  it("renders TmntDataLayout once", () => {
    render(<ReportsTmntLayout>{page}</ReportsTmntLayout>);

    expect(mockTmntDataLayout).toHaveBeenCalledTimes(1);
    expect(screen.getAllByTestId("tmnt-data-layout")).toHaveLength(1);
  });

  it("passes its children to TmntDataLayout unchanged", () => {
    render(<ReportsTmntLayout>{page}</ReportsTmntLayout>);

    expect(mockTmntDataLayout.mock.calls[0][0]).toEqual({ children: page });
  });

  it("renders whatever report page it is given", () => {
    render(
      <ReportsTmntLayout>
        <h1>Grid Scores</h1>
      </ReportsTmntLayout>,
    );

    const layout = screen.getByTestId("tmnt-data-layout");
    expect(
      within(layout).getByRole("heading", { name: "Grid Scores" }),
    ).toBeInTheDocument();
  });
});