// test/app/results/tmnts/contact/tmntContactLayout.test.tsx

import { readFileSync } from "fs";
import { join } from "path";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import ContactDirectorLayout, {
  metadata,
} from "@/app/results/tmnt/[tmntId]/contact/layout";

// A plain function, not jest.fn(): the layout calls pageTitle once, at import,
// so recorded calls would be lost if the jest config clears or resets mocks.
jest.mock("@/lib/pageTitle", () => ({
  __esModule: true,
  pageTitle: (title: string) => `pageTitle(${title})`,
}));

const layoutPath = join(
  process.cwd(),
  "src/app/results/tmnt/[tmntId]/contact/layout.tsx"
);

describe("ContactDirectorLayout", () => {
  describe("metadata", () => {
    it("should set the title to the result of pageTitle('Contact Director')", () => {
      expect(metadata.title).toBe("pageTitle(Contact Director)");
    });

    it("should only set the title", () => {
      expect(Object.keys(metadata)).toEqual(["title"]);
    });
  });

  describe("server component", () => {
    it("should not have a 'use client' directive", () => {
      const source = readFileSync(layoutPath, "utf8");

      // matches the directive at the start of a line, not the words in a comment
      expect(source).not.toMatch(/^\s*["']use client["']/m);
    });
  });

  describe("render", () => {
    it("should render its child", () => {
      render(
        <ContactDirectorLayout>
          <div data-testid="child">Contact Director</div>
        </ContactDirectorLayout>
      );

      expect(screen.getByTestId("child")).toHaveTextContent("Contact Director");
    });

    it("should render multiple children in order", () => {
      const { container } = render(
        <ContactDirectorLayout>
          <h1>First</h1>
          <p>Second</p>
        </ContactDirectorLayout>
      );

      expect(container.innerHTML).toBe("<h1>First</h1><p>Second</p>");
    });

    it("should not add any wrapper markup around its children", () => {
      const { container } = render(
        <ContactDirectorLayout>
          <span>Only child</span>
        </ContactDirectorLayout>
      );

      expect(container.innerHTML).toBe("<span>Only child</span>");
    });

    it("should render nothing when children is null", () => {
      const { container } = render(<ContactDirectorLayout>{null}</ContactDirectorLayout>);

      expect(container).toBeEmptyDOMElement();
    });
  });
});