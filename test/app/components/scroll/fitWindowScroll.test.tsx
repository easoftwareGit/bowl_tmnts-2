import React from "react";
import { act, render, screen } from "@testing-library/react";
import FitWindowScroll from "@/components/scroll/fitWindowScroll";

const testId = "scroll-box";

// must match the values in fitWindowScroll.tsx
const bottomGap = 16;
const minBoxHeight = 200;

const originalInnerHeight = window.innerHeight;
const originalScrollY = window.scrollY;

// jsdom does no layout, so the tests set the sizes the component reads
const setWindowHeight = (height: number) => {
  Object.defineProperty(window, "innerHeight", {
    value: height,
    configurable: true,
    writable: true,
  });
};

const setScrollY = (scrollY: number) => {
  Object.defineProperty(window, "scrollY", {
    value: scrollY,
    configurable: true,
    writable: true,
  });
};

// top: distance from the top of the window to the top of the box
const setBoxTop = (top: number) => {
  jest
    .spyOn(HTMLElement.prototype, "getBoundingClientRect")
    .mockReturnValue({ top } as DOMRect);
};

const resizeWindow = () => {
  act(() => {
    window.dispatchEvent(new Event("resize"));
  });
};

const renderBox = () =>
  render(
    <FitWindowScroll testId={testId}>
      <p>Box content</p>
    </FitWindowScroll>,
  );

const getMaxHeight = () => screen.getByTestId(testId).style.maxHeight;

describe("FitWindowScroll", () => {
  beforeEach(() => {
    setWindowHeight(800);
    setScrollY(0);
    setBoxTop(100);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(() => {
    setWindowHeight(originalInnerHeight);
    setScrollY(originalScrollY);
  });

  describe("render", () => {
    it("renders the children inside the scroll box", () => {
      renderBox();

      const box = screen.getByTestId(testId);
      expect(box).toContainElement(screen.getByText("Box content"));
    });

    it("scrolls in both directions", () => {
      renderBox();

      const box = screen.getByTestId(testId);
      expect(box).toHaveClass("overflow-auto");
    });

    it("has no test id when testId is not passed", () => {
      render(
        <FitWindowScroll>
          <p>Box content</p>
        </FitWindowScroll>,
      );

      expect(screen.getByText("Box content")).toBeInTheDocument();
      // /.*/ matches any test id, so this fails if the box has one
      expect(screen.queryByTestId(/.*/)).not.toBeInTheDocument();
    });
  });

  describe("max height on first render", () => {
    it("fills the window below the top of the box, less the bottom gap", () => {
      renderBox();

      expect(getMaxHeight()).toBe(`${800 - 100 - bottomGap}px`);
    });

    it("measures from the top of the page when the page is scrolled", () => {
      // box is 100px down the page; scrolling 60px moves it to 40px
      setScrollY(60);
      setBoxTop(40);

      renderBox();

      expect(getMaxHeight()).toBe(`${800 - 100 - bottomGap}px`);
    });

    it("uses the minimum height when there is little room below the box", () => {
      setWindowHeight(250);

      renderBox();

      expect(getMaxHeight()).toBe(`${minBoxHeight}px`);
    });

    it("uses the minimum height when the box starts below the window", () => {
      setBoxTop(1000);

      renderBox();

      expect(getMaxHeight()).toBe(`${minBoxHeight}px`);
    });

    it.each([
      { room: minBoxHeight - 1, expected: minBoxHeight },
      { room: minBoxHeight, expected: minBoxHeight },
      { room: minBoxHeight + 1, expected: minBoxHeight + 1 },
    ])("is $expected px when there is $room px of room", ({ room, expected }) => {
      setWindowHeight(100 + bottomGap + room);

      renderBox();

      expect(getMaxHeight()).toBe(`${expected}px`);
    });
  });

  describe("window resize", () => {
    it("updates the max height when the window height changes", () => {
      renderBox();

      setWindowHeight(600);
      resizeWindow();
      expect(getMaxHeight()).toBe(`${600 - 100 - bottomGap}px`);

      setWindowHeight(1000);
      resizeWindow();
      expect(getMaxHeight()).toBe(`${1000 - 100 - bottomGap}px`);
    });

    it("updates the max height when the box moves down", () => {
      renderBox();

      // a narrower window can wrap the headers above the box
      setBoxTop(180);
      resizeWindow();

      expect(getMaxHeight()).toBe(`${800 - 180 - bottomGap}px`);
    });

    it("goes to the minimum height and back", () => {
      renderBox();

      setWindowHeight(150);
      resizeWindow();
      expect(getMaxHeight()).toBe(`${minBoxHeight}px`);

      setWindowHeight(800);
      resizeWindow();
      expect(getMaxHeight()).toBe(`${800 - 100 - bottomGap}px`);
    });
  });

  describe("resize listener", () => {
    it("adds one listener, and does not add another on re-render", () => {
      const addSpy = jest.spyOn(window, "addEventListener");
      const resizeCalls = () =>
        addSpy.mock.calls.filter(([type]) => type === "resize");

      const { rerender } = renderBox();
      expect(resizeCalls()).toHaveLength(1);

      rerender(
        <FitWindowScroll testId={testId}>
          <p>New content</p>
        </FitWindowScroll>,
      );

      expect(screen.getByText("New content")).toBeInTheDocument();
      expect(resizeCalls()).toHaveLength(1);
    });

    it("removes the same listener on unmount", () => {
      const addSpy = jest.spyOn(window, "addEventListener");
      const removeSpy = jest.spyOn(window, "removeEventListener");

      const { unmount } = renderBox();
      const added = addSpy.mock.calls.find(([type]) => type === "resize");
      expect(added).toBeDefined();

      unmount();

      const removed = removeSpy.mock.calls.filter(([type]) => type === "resize");
      expect(removed).toHaveLength(1);
      expect(removed[0][1]).toBe(added?.[1]);
    });
  });
});