// test/app/results/tmnts/standings/player/playerStandingsLayout.test.tsx

import { readFileSync } from "fs";
import { join } from "path";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import StandingsPlayerLayout, {
  metadata,
} from "@/app/results/tmnt/[tmntId]/standings/div/[divId]/player/[playerId]/layout";

// A plain function, not jest.fn(): the layout calls pageTitle once, at import,
// so recorded calls would be lost if the jest config clears or resets mocks.
jest.mock("@/lib/pageTitle", () => ({
  __esModule: true,
  pageTitle: (title: string) => `pageTitle(${title})`,
}));

const layoutPath = join(
  process.cwd(),
  "src/app/results/tmnt/[tmntId]/standings/div/[divId]/player/[playerId]/layout.tsx"
);

describe("StandingsPlayerLayout", () => {
  describe("metadata", () => {
    it("should set the title to the result of pageTitle('Standings - Player')", () => {
      expect(metadata.title).toBe("pageTitle(Standings - Player)");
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
        <StandingsPlayerLayout>
          <div data-testid="child">Player Standings</div>
        </StandingsPlayerLayout>
      );

      expect(screen.getByTestId("child")).toHaveTextContent("Player Standings");
    });

    it("should render multiple children in order", () => {
      const { container } = render(
        <StandingsPlayerLayout>
          <h1>First</h1>
          <p>Second</p>
        </StandingsPlayerLayout>
      );

      expect(container.innerHTML).toBe("<h1>First</h1><p>Second</p>");
    });

    it("should not add any wrapper markup around its children", () => {
      const { container } = render(
        <StandingsPlayerLayout>
          <span>Only child</span>
        </StandingsPlayerLayout>
      );

      expect(container.innerHTML).toBe("<span>Only child</span>");
    });

    it("should render nothing when children is null", () => {
      const { container } = render(<StandingsPlayerLayout>{null}</StandingsPlayerLayout>);

      expect(container).toBeEmptyDOMElement();
    });
  });
});