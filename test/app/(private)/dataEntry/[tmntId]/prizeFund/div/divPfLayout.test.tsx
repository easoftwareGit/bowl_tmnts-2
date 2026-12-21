// test/app/(private)/dataEntry/[tmntId]/prizeFund/div/divPfLayout.test.tsx
// tests for src/app/(private)/dataEntry/[tmntId]/prizeFund/div/[divId]/layout.tsx
//
// The ID checks, back button and ID changes are tested in
// test/app/(private)/dataEntry/[tmntId]/prizeFund/prizeFundIdLayout.test.tsx.
// Here we only check the page title, and that this layout gives
// PrizeFundIdLayout the correct values for a division.
//
// PrizeFundIdLayout is not mocked, so a wrong paramName, idType or label
// makes these tests fail.

import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

/*********
 * Mocks *
 *********/

const mockUseParams = jest.fn();

jest.mock("next/navigation", () => ({
  useParams: () => mockUseParams(),
  useRouter: () => ({ push: jest.fn() }),
}));

// Imports after mocks
import DivPrizeFundLayout, {
  metadata,
} from "@/app/(private)/dataEntry/[tmntId]/prizeFund/div/[divId]/layout";

const validTmntId = "tmt_d237a388a8fc4641a2e37233f1d6bebd";
const validDivId = "div_99a3cae28786485bb7a036935f0f6a0a";
const validElimId = "elm_99a3cae28786485bb7a036935f0f6a0a";
const validPotId = "pot_99a3cae28786485bb7a036935f0f6a0a";

const MockPage = jest.fn(() => <div data-testid="page">Page</div>);

const renderLayout = (divId: string) => {
  mockUseParams.mockReturnValue({ tmntId: validTmntId, divId });

  return render(
    <DivPrizeFundLayout>
      <MockPage />
    </DivPrizeFundLayout>,
  );
};

/*********
 * Tests *
 *********/

describe("DivPrizeFundLayout", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("sets the page title", () => {
    expect(metadata.title).toMatchObject({
      absolute: "Bowl Tmnts DB | Division Prize Fund",
    });
  });

  it("renders the page when divId is valid", () => {
    renderLayout(validDivId);

    expect(screen.getByTestId("page")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it.each([
    ["random text", "abc"],
    ["an eliminator ID", validElimId],
    ["a pot ID", validPotId],
  ])(
    "shows the division error and does not render the page when divId is %s",
    (_description, divId) => {
      renderLayout(divId);

      expect(screen.getByRole("alert")).toHaveTextContent(
        "Invalid division ID.",
      );
      expect(MockPage).not.toHaveBeenCalled();
    },
  );
});