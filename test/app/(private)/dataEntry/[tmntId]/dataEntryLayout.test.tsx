// test/app/(private)/dataEntry/[tmntId]/dataEntryLayout.test.tsx
// tests for src/app/(private)/dataEntry/[tmntId]/layout.tsx
//
// The loading logic is tested in test/app/components/layout/tmntLayout.test.tsx.
// Here we only check that this layout:
// - hands its page to TmntDataLayout when the tournament ID is valid
// - shows an error, and renders neither TmntDataLayout nor the page, when the
//   tournament ID is not valid
//
// isValidBtDbId is not mocked, so these tests also confirm that the layout
// checks for a tournament ID ("tmt") and not some other type of ID.

import React from "react";
import { render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom";

/*********
 * Mocks *
 *********/

const mockUseParams = jest.fn();

jest.mock("next/navigation", () => ({
  useParams: () => mockUseParams(),
}));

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

const validTmntId = "tmt_d237a388a8fc4641a2e37233f1d6bebd";
const validDivId = "div_99a3cae28786485bb7a036935f0f6a0a";

const invalidMessage = "Invalid tournament ID.";

const MockPage = jest.fn(() => <div data-testid="page">Page</div>);
const page = <MockPage />;

/*********
 * Tests *
 *********/

describe("DataEntryTmntLayout", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseParams.mockReturnValue({ tmntId: validTmntId });
  });

  describe("valid tournament ID", () => {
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

    it("does not show the invalid ID error", () => {
      render(<DataEntryTmntLayout>{page}</DataEntryTmntLayout>);

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("checks only tmntId when the URL has other params", () => {
      // the ID of the division is checked by its own layout
      mockUseParams.mockReturnValue({ tmntId: validTmntId, divId: "abc" });

      render(<DataEntryTmntLayout>{page}</DataEntryTmntLayout>);

      expect(screen.getByTestId("page")).toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  describe("invalid tournament ID", () => {
    it.each([
      ["random text", "abc"],
      ["an empty string", ""],
      ["the prefix only", "tmt_"],
      ["an ID that is too short", validTmntId.slice(0, -1)],
      ["an ID that is too long", `${validTmntId}0`],
      ["a valid ID of another type", validDivId],
    ])(
      "shows the error and renders nothing else for %s",
      (_description, tmntId) => {
        mockUseParams.mockReturnValue({ tmntId });

        render(<DataEntryTmntLayout>{page}</DataEntryTmntLayout>);

        expect(screen.getByRole("alert")).toHaveTextContent(invalidMessage);

        // TmntDataLayout loads the tournament, so nothing is fetched
        expect(mockTmntDataLayout).not.toHaveBeenCalled();
        expect(MockPage).not.toHaveBeenCalled();
      },
    );
  });

  describe("tournament ID changes", () => {
    it("replaces the error with the page when the ID becomes valid", () => {
      mockUseParams.mockReturnValue({ tmntId: "abc" });
      const { rerender } = render(
        <DataEntryTmntLayout>{page}</DataEntryTmntLayout>,
      );
      expect(screen.getByRole("alert")).toHaveTextContent(invalidMessage);

      mockUseParams.mockReturnValue({ tmntId: validTmntId });
      rerender(<DataEntryTmntLayout>{page}</DataEntryTmntLayout>);

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(screen.getByTestId("page")).toBeInTheDocument();
    });

    it("replaces the page with the error when the ID becomes invalid", () => {
      const { rerender } = render(
        <DataEntryTmntLayout>{page}</DataEntryTmntLayout>,
      );
      expect(screen.getByTestId("page")).toBeInTheDocument();

      mockUseParams.mockReturnValue({ tmntId: "abc" });
      rerender(<DataEntryTmntLayout>{page}</DataEntryTmntLayout>);

      expect(screen.getByRole("alert")).toHaveTextContent(invalidMessage);
      expect(screen.queryByTestId("tmnt-data-layout")).not.toBeInTheDocument();
      expect(screen.queryByTestId("page")).not.toBeInTheDocument();
    });
  });
});
