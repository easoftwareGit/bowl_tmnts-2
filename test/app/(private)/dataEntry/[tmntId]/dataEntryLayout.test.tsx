// test/app/(private)/dataEntry/[tmntId]/layout.test.tsx
// tests for src/app/(private)/dataEntry/[tmntId]/layout.tsx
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
import DataEntryTmntLayout from "@/app/(private)/dataEntry/[tmntId]/layout";
import TmntDataLayout from "@/components/layouts/TmntDataLayout";

const mockTmntDataLayout = TmntDataLayout as unknown as jest.Mock;

const page = <div data-testid="page">Page</div>;

/*********
 * Tests *
 *********/

describe("DataEntryTmntLayout", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the page inside TmntDataLayout", () => {
    render(<DataEntryTmntLayout>{page}</DataEntryTmntLayout>);

    const layout = screen.getByTestId("tmnt-data-layout");
    expect(within(layout).getByTestId("page")).toBeInTheDocument();
  });

  it("renders TmntDataLayout once", () => {
    render(<DataEntryTmntLayout>{page}</DataEntryTmntLayout>);

    expect(mockTmntDataLayout).toHaveBeenCalledTimes(1);
    expect(screen.getAllByTestId("tmnt-data-layout")).toHaveLength(1);
  });

  it("passes its children to TmntDataLayout unchanged", () => {
    render(<DataEntryTmntLayout>{page}</DataEntryTmntLayout>);

    expect(mockTmntDataLayout.mock.calls[0][0]).toEqual({ children: page });
  });

  it("renders whatever page it is given", () => {
    render(
      <DataEntryTmntLayout>
        <h1>Run Tournament</h1>
      </DataEntryTmntLayout>,
    );

    const layout = screen.getByTestId("tmnt-data-layout");
    expect(
      within(layout).getByRole("heading", { name: "Run Tournament" }),
    ).toBeInTheDocument();
  });
});