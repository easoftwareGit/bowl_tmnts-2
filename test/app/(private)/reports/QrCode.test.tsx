import React from "react";
import { render, screen } from "@testing-library/react";
import qrcode from "qrcode-generator";
import QrCode from "@/app/(private)/reports/QrCode";

// react-pdf components do not render in jsdom, so use plain svg elements
jest.mock("@react-pdf/renderer", () => ({
  Svg: ({ children, ...props }: React.SVGProps<SVGSVGElement>) => (
    <svg data-testid="qr-svg" {...props}>
      {children}
    </svg>
  ),
  Rect: (props: React.SVGProps<SVGRectElement>) => (
    <rect data-testid="qr-rect" {...props} />
  ),
  Path: (props: React.SVGProps<SVGPathElement>) => (
    <path data-testid="qr-path" {...props} />
  ),
}));

const QUIET_ZONE = 4;

const standingsUrl =
  "https://bowl-tmnts-2.onrender.com/results/tmnt/tmt_0123456789abcdef0123456789abcdef/standings";

/** the "x y" of every square in the path, throws if anything else is in it */
const getSquares = (): string[] => {
  const d = screen.getByTestId("qr-path").getAttribute("d") ?? "";
  const squares = Array.from(
    d.matchAll(/M(\d+) (\d+)h1v1h-1z/g),
    (match) => `${match[1]} ${match[2]}`,
  );
  const rebuilt = squares.map((square) => `M${square}h1v1h-1z`).join("");
  if (rebuilt !== d) throw new Error("path has more than 1x1 squares in it");
  return squares;
};

/** modules per side, including the quiet zone, from the viewBox */
const getTotal = (): number => {
  const viewBox = screen.getByTestId("qr-svg").getAttribute("viewBox") ?? "";
  return Number(viewBox.split(" ")[2]);
};

/** the "x y" of every dark module, straight from the qr code library */
const getExpectedSquares = (value: string): string[] => {
  const qr = qrcode(0, "M");
  qr.addData(value);
  qr.make();

  const squares: string[] = [];
  for (let row = 0; row < qr.getModuleCount(); row++) {
    for (let col = 0; col < qr.getModuleCount(); col++) {
      if (qr.isDark(row, col)) {
        squares.push(`${col + QUIET_ZONE} ${row + QUIET_ZONE}`);
      }
    }
  }
  return squares;
};

describe("QrCode", () => {
  describe("size", () => {
    it("is 72 points (1 inch) by default", () => {
      render(<QrCode value={standingsUrl} />);

      const svg = screen.getByTestId("qr-svg");
      expect(svg).toHaveAttribute("width", "72");
      expect(svg).toHaveAttribute("height", "72");
    });

    it("uses the size prop for the width and height", () => {
      render(<QrCode value={standingsUrl} size={100} />);

      const svg = screen.getByTestId("qr-svg");
      expect(svg).toHaveAttribute("width", "100");
      expect(svg).toHaveAttribute("height", "100");
    });

    it("changes only the printed size, not the code", () => {
      const { rerender } = render(<QrCode value={standingsUrl} size={72} />);
      const totalBefore = getTotal();
      const squaresBefore = getSquares();

      rerender(<QrCode value={standingsUrl} size={144} />);

      expect(getTotal()).toBe(totalBefore);
      expect(getSquares()).toEqual(squaresBefore);
    });
  });

  describe("viewBox", () => {
    it("is the module count plus the quiet zone on both sides", () => {
      render(<QrCode value={standingsUrl} />);

      // 41 modules for a standings url + 4 on each side = 49
      expect(screen.getByTestId("qr-svg")).toHaveAttribute(
        "viewBox",
        "0 0 49 49",
      );
    });

    it("uses the smallest code that fits the value", () => {
      render(<QrCode value="A" />);

      // 21 modules is the smallest QR code there is, 21 + 8 = 29
      expect(screen.getByTestId("qr-svg")).toHaveAttribute(
        "viewBox",
        "0 0 29 29",
      );
    });
  });

  describe("background", () => {
    it("is white and covers the whole code, including the quiet zone", () => {
      render(<QrCode value={standingsUrl} />);

      const rect = screen.getByTestId("qr-rect");
      expect(rect).toHaveAttribute("x", "0");
      expect(rect).toHaveAttribute("y", "0");
      expect(rect).toHaveAttribute("width", "49");
      expect(rect).toHaveAttribute("height", "49");
      expect(rect).toHaveAttribute("fill", "#ffffff");
    });

    it("is drawn before the dark modules, so it does not cover them", () => {
      render(<QrCode value={standingsUrl} />);

      // getAllByTestId returns the elements in document order
      const drawn = screen
        .getAllByTestId(/^qr-(rect|path)$/)
        .map((element) => element.getAttribute("data-testid"));
      expect(drawn).toEqual(["qr-rect", "qr-path"]);
    });
  });

  describe("dark modules", () => {
    it("are black", () => {
      render(<QrCode value={standingsUrl} />);

      expect(screen.getByTestId("qr-path")).toHaveAttribute("fill", "#000000");
    });

    it("match the qr code for the value, with col as x and row as y", () => {
      render(<QrCode value={standingsUrl} />);

      const squares = getSquares();
      expect(squares.length).toBeGreaterThan(0);
      expect(squares).toEqual(getExpectedSquares(standingsUrl));
    });

    it("stay out of the quiet zone on all 4 sides", () => {
      render(<QrCode value={standingsUrl} />);

      const squares = getSquares().map((square) => square.split(" ").map(Number));
      const xs = squares.map(([x]) => x);
      const ys = squares.map(([, y]) => y);
      const lastModule = getTotal() - QUIET_ZONE - 1;

      // the corner patterns always touch all 4 edges of the code
      expect(Math.min(...xs)).toBe(QUIET_ZONE);
      expect(Math.min(...ys)).toBe(QUIET_ZONE);
      expect(Math.max(...xs)).toBe(lastModule);
      expect(Math.max(...ys)).toBe(lastModule);
    });
  });

  describe("value", () => {
    it("gives a different code for a different tournament", () => {
      const otherUrl = standingsUrl.replace("tmt_0", "tmt_1");
      const { rerender } = render(<QrCode value={standingsUrl} />);
      const squaresBefore = getSquares();

      rerender(<QrCode value={otherUrl} />);

      expect(getSquares()).not.toEqual(squaresBefore);
      expect(getSquares()).toEqual(getExpectedSquares(otherUrl));
    });

    it("throws when the value is too long for a qr code", () => {
      // React logs render errors, keep them out of the test output
      const consoleError = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      try {
        // 2331 characters is the most that fits with "M" error correction
        expect(() => render(<QrCode value={"a".repeat(2332)} />)).toThrow();
      } finally {
        consoleError.mockRestore();
      }
    });
  });
});