// test/app/(private)/dataEntry/[tmntId]/prizeFund/prizeFundIdLayout.test.tsx
// tests for src/app/(private)/dataEntry/[tmntId]/prizeFund/prizeFundIdLayout.tsx
//
// PrizeFundIdLayout is shared by the div, elim and pot prize fund layouts, so
// the same tests are run for each type of ID.
//
// isValidBtDbId and getRunTmntUrl are not mocked, so these tests also confirm
// that the correct ID is checked and that the button goes to the correct URL.
//
// tmntId is checked by dataEntry/[tmntId]/layout.tsx and is tested in
// test/app/(private)/dataEntry/[tmntId]/dataEntryLayout.test.tsx.

import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

/*********
 * Mocks *
 *********/

const mockUseParams = jest.fn();
const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
  useParams: () => mockUseParams(),
  useRouter: () => ({ push: mockPush }),
}));

// Imports after mocks
import PrizeFundIdLayout from "@/app/(private)/dataEntry/[tmntId]/prizeFund/prizeFundIdLayout";
import { getRunTmntUrl } from "@/app/(private)/dataEntry/[tmntId]/runTmnt/runTmntUrl";

type LayoutProps = Omit<
  React.ComponentProps<typeof PrizeFundIdLayout>,
  "children"
>;

interface LayoutCase {
  props: LayoutProps;
  validId: string;
  /** Valid ID, but not the type of ID this layout accepts. */
  otherTypeId: string;
  errorMessage: string;
}

const validTmntId = "tmt_d237a388a8fc4641a2e37233f1d6bebd";
const validDivId = "div_99a3cae28786485bb7a036935f0f6a0a";
const validElimId = "elm_99a3cae28786485bb7a036935f0f6a0a";
const validPotId = "pot_99a3cae28786485bb7a036935f0f6a0a";

const layoutCases: LayoutCase[] = [
  {
    props: { paramName: "divId", idType: "div", label: "division" },
    validId: validDivId,
    otherTypeId: validPotId,
    errorMessage: "Invalid division ID.",
  },
  {
    props: { paramName: "elimId", idType: "elm", label: "eliminator" },
    validId: validElimId,
    otherTypeId: validDivId,
    errorMessage: "Invalid eliminator ID.",
  },
  {
    props: { paramName: "potId", idType: "pot", label: "pot" },
    validId: validPotId,
    otherTypeId: validElimId,
    errorMessage: "Invalid pot ID.",
  },
];

const MockPage = jest.fn(() => <div data-testid="page">Page</div>);

const backButton = { name: "Back to Run Tournament" };

/*********
 * Tests *
 *********/

describe("PrizeFundIdLayout", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe.each(layoutCases)(
    "$props.paramName",
    ({ props, validId, otherTypeId, errorMessage }) => {
      const setId = (id: string): void => {
        mockUseParams.mockReturnValue({
          tmntId: validTmntId,
          [props.paramName]: id,
        });
      };

      const layout = (
        <PrizeFundIdLayout {...props}>
          <MockPage />
        </PrizeFundIdLayout>
      );

      describe("valid ID", () => {
        beforeEach(() => {
          setId(validId);
        });

        it("renders the page", () => {
          render(layout);

          expect(screen.getByTestId("page")).toBeInTheDocument();
        });

        it("adds nothing around the page", () => {
          const { asFragment } = render(layout);
          const { asFragment: pageOnly } = render(<MockPage />);

          expect(asFragment()).toEqual(pageOnly());
        });

        it("does not show the error or the back button", () => {
          render(layout);

          expect(screen.queryByRole("alert")).not.toBeInTheDocument();
          expect(
            screen.queryByRole("button", backButton),
          ).not.toBeInTheDocument();
        });
      });

      describe("invalid ID", () => {
        it.each([
          ["random text", "abc"],
          ["an empty string", ""],
          ["the prefix only", validId.slice(0, 4)],
          ["an ID that is too short", validId.slice(0, -1)],
          ["an ID that is too long", `${validId}0`],
          ["a valid ID of another type", otherTypeId],
        ])(
          "shows the error and does not render the page for %s",
          (_description, id) => {
            setId(id);

            render(layout);

            expect(screen.getByRole("alert")).toHaveTextContent(errorMessage);
            // the page never runs, so nothing is fetched
            expect(MockPage).not.toHaveBeenCalled();
          },
        );

        it("shows the Prize Fund heading", () => {
          setId("abc");

          render(layout);

          expect(
            screen.getByRole("heading", { name: "Prize Fund" }),
          ).toBeInTheDocument();
        });

        it("goes to Run Tournament only when the back button is clicked", () => {
          setId("abc");

          render(layout);
          expect(mockPush).not.toHaveBeenCalled();

          fireEvent.click(screen.getByRole("button", backButton));

          expect(mockPush).toHaveBeenCalledTimes(1);
          expect(mockPush).toHaveBeenCalledWith(getRunTmntUrl(validTmntId));
        });
      });

      describe("ID changes", () => {
        it("replaces the error with the page when the ID becomes valid", () => {
          setId("abc");
          const { rerender } = render(layout);
          expect(screen.getByRole("alert")).toHaveTextContent(errorMessage);

          setId(validId);
          // new element, so React renders the layout again
          rerender(React.cloneElement(layout));

          expect(screen.queryByRole("alert")).not.toBeInTheDocument();
          expect(screen.getByTestId("page")).toBeInTheDocument();
        });

        it("replaces the page with the error when the ID becomes invalid", () => {
          setId(validId);
          const { rerender } = render(layout);
          expect(screen.getByTestId("page")).toBeInTheDocument();

          setId("abc");
          rerender(React.cloneElement(layout));

          expect(screen.getByRole("alert")).toHaveTextContent(errorMessage);
          expect(screen.queryByTestId("page")).not.toBeInTheDocument();
        });
      });
    },
  );
});