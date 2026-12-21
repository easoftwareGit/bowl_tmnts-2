// test/app/results/tmnts/players/tmntPlayersLayout.test.tsx

import { readFileSync } from "fs";
import { join } from "path";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import PlayersLayout, {
  metadata,
} from "@/app/results/tmnt/[tmntId]/players/layout";

// A plain function, not jest.fn(): the layout calls pageTitle once, at import,
// so recorded calls would be lost if the jest config clears or resets mocks.
jest.mock("@/lib/pageTitle", () => ({
  __esModule: true,
  pageTitle: (title: string) => `pageTitle(${title})`,
}));

const layoutPath = join(
  process.cwd(),
  "src/app/results/tmnt/[tmntId]/players/layout.tsx"
);

describe("PlayersLayout", () => {
  describe("metadata", () => {
    it("should set the title to the result of pageTitle('Players')", () => {
      expect(metadata.title).toBe("pageTitle(Players)");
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
        <PlayersLayout>
          <div data-testid="child">Players</div>
        </PlayersLayout>
      );

      expect(screen.getByTestId("child")).toHaveTextContent("Players");
    });

    it("should render multiple children in order", () => {
      const { container } = render(
        <PlayersLayout>
          <h1>First</h1>
          <p>Second</p>
        </PlayersLayout>
      );

      expect(container.innerHTML).toBe("<h1>First</h1><p>Second</p>");
    });

    it("should not add any wrapper markup around its children", () => {
      const { container } = render(
        <PlayersLayout>
          <span>Only child</span>
        </PlayersLayout>
      );

      expect(container.innerHTML).toBe("<span>Only child</span>");
    });

    it("should render nothing when children is null", () => {
      const { container } = render(<PlayersLayout>{null}</PlayersLayout>);

      expect(container).toBeEmptyDOMElement();
    });
  });
});