// test/app/results/tmnts/elims/elimLayout.test.tsx
// tests src/app/results/tmnt/[tmntId]/elims/layout.tsx
//
// The layout only sets the title and renders its children, so no mocks are
// needed.
import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { pageTitle } from "@/lib/pageTitle";
import ElimsLayout, {
  metadata,
} from "@/app/results/tmnt/[tmntId]/elims/layout";

describe("ElimsLayout", () => {
  describe("metadata", () => {
    it("builds the title with pageTitle()", () => {
      expect(metadata.title).toEqual(pageTitle("Elims"));
    });

    it("shows the expected text in the tab and history list", () => {
      expect(metadata.title).toHaveProperty("absolute", "Bowl Tmnts DB | Elims");
    });

    // a plain string title would clear the template, and any pages below the
    // layout would lose the "Bowl Tmnts DB | " prefix
    it("passes the title template on to the pages below it", () => {
      expect(metadata.title).toHaveProperty("template", "Bowl Tmnts DB | %s");
    });
  });

  describe("rendering", () => {
    it("renders its page", () => {
      render(
        <ElimsLayout>
          <div data-testid="page">Elims page</div>
        </ElimsLayout>
      );
      expect(screen.getByTestId("page")).toHaveTextContent("Elims page");
    });

    it("renders all of its children, in order", () => {
      render(
        <ElimsLayout>
          <p>First</p>
          <p>Second</p>
        </ElimsLayout>
      );
      const shown = screen.getAllByText(/First|Second/);
      expect(shown.map((el) => el.textContent)).toEqual(["First", "Second"]);
    });

    it("adds no markup of its own around the page", () => {
      const { container } = render(
        <ElimsLayout>
          <div data-testid="page">Elims page</div>
        </ElimsLayout>
      );
      expect(container.innerHTML).toBe(
        '<div data-testid="page">Elims page</div>'
      );
    });
  });
});