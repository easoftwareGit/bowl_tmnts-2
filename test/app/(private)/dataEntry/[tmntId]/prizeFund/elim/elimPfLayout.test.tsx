// test/app/(private)/dataEntry/[tmntId]/prizeFund/elim/elimPfLayout.test.tsx
// tests for src/app/(private)/dataEntry/[tmntId]/prizeFund/elim/[elimId]/layout.tsx
//
// The ID checks, back button and ID changes are tested in
// test/app/(private)/dataEntry/[tmntId]/prizeFund/prizeFundIdLayout.test.tsx.
// Here we only check the page title, and that this layout gives
// PrizeFundIdLayout the correct values for an eliminator.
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
import ElimPrizeFundLayout, {
  metadata,
} from "@/app/(private)/dataEntry/[tmntId]/prizeFund/elim/[elimId]/layout";

const validTmntId = "tmt_d237a388a8fc4641a2e37233f1d6bebd";
const validDivId = "div_99a3cae28786485bb7a036935f0f6a0a";
const validElimId = "elm_99a3cae28786485bb7a036935f0f6a0a";
const validPotId = "pot_99a3cae28786485bb7a036935f0f6a0a";

const MockPage = jest.fn(() => <div data-testid="page">Page</div>);

const renderLayout = (elimId: string) => {
  mockUseParams.mockReturnValue({ tmntId: validTmntId, elimId });

  return render(
    <ElimPrizeFundLayout>
      <MockPage />
    </ElimPrizeFundLayout>,
  );
};

/*********
 * Tests *
 *********/

describe("ElimPrizeFundLayout", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("sets the page title", () => {
    expect(metadata.title).toMatchObject({
      absolute: "Bowl Tmnts DB | Eliminator Prize Fund",
    });
  });

  it("renders the page when elimId is valid", () => {
    renderLayout(validElimId);

    expect(screen.getByTestId("page")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it.each([
    ["random text", "abc"],
    ["a division ID", validDivId],
    ["a pot ID", validPotId],
  ])(
    "shows the eliminator error and does not render the page when elimId is %s",
    (_description, elimId) => {
      renderLayout(elimId);

      expect(screen.getByRole("alert")).toHaveTextContent(
        "Invalid eliminator ID.",
      );
      expect(MockPage).not.toHaveBeenCalled();
    },
  );
});