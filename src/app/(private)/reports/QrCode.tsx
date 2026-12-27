import React from "react";
import { Svg, Rect, Path } from "@react-pdf/renderer";
import qrcode from "qrcode-generator";

const QUIET_ZONE = 4; // blank border scanners need, in modules

interface QrCodeProps {
  value: string; // text to encode in the QR code
  size?: number; // in points, 72 = 1 inch
}

/**
 * Renders a QR code for use inside a react-pdf document.
 *
 * @param value - text to encode, usually a full URL
 * @param size - printed width and height in points (72 = 1 inch)
 * @returns react-pdf Svg element containing the QR code
 */
const QrCode = ({ value, size = 72 }: QrCodeProps) => {
  // 0 = pick the smallest size that fits
  // "M" = medium error correction (readable with about 15% damage)
  const qr = qrcode(0, "M");
  qr.addData(value);
  qr.make();

  const count = qr.getModuleCount(); // modules (squares) per side
  const total = count + QUIET_ZONE * 2; // modules per side, including the quiet zone

  // Build one path containing a 1x1 square for each dark module.
  // Example for row 0, col 0: M4 4h1v1h-1z
  //   M4 4 - move to x=4, y=4 without drawing
  //   h1   - line 1 unit right
  //   v1   - line 1 unit down
  //   h-1  - line 1 unit left
  //   z    - close the path (back to the start)
  // col is x (across) and row is y (down), so col comes first.
  // Adding QUIET_ZONE shifts everything past the border.
  let d = "";
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.isDark(row, col)) {
        d += `M${col + QUIET_ZONE} ${row + QUIET_ZONE}h1v1h-1z`;
      }
    }
  }

  // Browser <svg> tags do not work inside a PDF, so use react-pdf's <Svg>.
  // width and height set the printed size, in points.
  // viewBox sets the internal coordinates: 1 unit = 1 module.
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${total} ${total}`}>
      {/* white background; must come before Path so the modules draw on top */}
      <Rect x={0} y={0} width={total} height={total} fill="#ffffff" />
      {/* dark modules */}
      <Path d={d} fill="#000000" />
    </Svg>
  );
};

export default QrCode;