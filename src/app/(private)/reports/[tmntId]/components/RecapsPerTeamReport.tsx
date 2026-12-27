import React from "react";
import { Document, Link, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import {
  removeByePlayers,
  sortedDivsByOrder,
  sortedPlayersByLanePos,
  tmntObjectHasData,
} from "@/lib/reportTools";
import type {
  tmntFullType,
  divEntryType,
  divType,
  playerType,
  reportGridCol,
} from "@/lib/types/types";
import { fullName } from "@/lib/getName";
import { calcHandicap } from "@/lib/db/helpers";
import { dateTo_MMddyyyy } from "@/lib/dateTools";
import QrCode from "../../QrCode";
import { getStandingsUrl } from "../../getStandingsUrl";
import { getRecapDiv } from "./getRecapDiv";

type Props = {
  tmntFullData: tmntFullType;
  onRender?: () => void;
};

/** recaps on one page: 2 across the top and 2 across the bottom */
export const recapsPerPage = 4;

/*************************************************
 * sizes, in points (72 = 1 inch), LETTER portrait *
 *************************************************/

/** 1/2 inch, no printing closer than this to the edge of the paper */
const pageMargin = 36;
/** each recap gets a quarter of the paper: 4.25 x 5.5 inches */
const recapWidth = 306;
const recapHeight = 396;
/**
 * 1/2 inch on all 4 sides of a recap, leaves 234 x 324 (3.25 x 4.5 inches).
 * The same next to the edge of the paper and next to the cut lines, so a
 * recap is centered after it is cut out.
 */
const recapPadding = 36;
const recapContentHeight = recapHeight - recapPadding * 2;

/** height of one line above the grid: title, name, average, lane */
const infoLineHeight = 16;
const scratchInfoLines = 3;
const hdcpInfoLines = 4;

const scratchHeaderHeight = 18;
/** taller, "Score + Hdcp" takes 2 lines */
const hdcpHeaderHeight = 28;

const maxRowHeight = 22;

/** thick line around the grid, under the header and above the totals row */
const thickLine = 2;
const thinLine = 1;
const lineColor = "#000000";
/** 25% black, light gray */
const cutLineColor = "#BFBFBF";

/** space between the grid and the QR code */
const qrCodeGap = 10;
const largeQrCodeSize = 72;
const smallQrCodeSize = 49;
/** most games with the large QR code, more games use the small one */
const scratchMaxGamesLargeQr = 9;
const hdcpMaxGamesLargeQr = 8;

type recapSizes = {
  headerHeight: number;
  rowHeight: number;
  qrCodeSize: number;
};

/**
 * Row height and QR code size that fit the recap's height. More games make
 * the rows shorter, the small QR code leaves more height for the rows.
 */
const getRecapSizes = (games: number, gotHdcp: boolean): recapSizes => {
  const infoLines = gotHdcp ? hdcpInfoLines : scratchInfoLines;
  const headerHeight = gotHdcp ? hdcpHeaderHeight : scratchHeaderHeight;
  const maxGamesLargeQr = gotHdcp ? hdcpMaxGamesLargeQr : scratchMaxGamesLargeQr;
  const qrCodeSize = games > maxGamesLargeQr ? smallQrCodeSize : largeQrCodeSize;
  const rowCount = games + 1; // one row per game and the totals row

  const rowsHeight =
    recapContentHeight -
    infoLines * infoLineHeight -
    headerHeight -
    thickLine * 2 -
    qrCodeGap -
    qrCodeSize;

  const rowHeight = Math.min(maxRowHeight, Math.floor(rowsHeight / rowCount));
  return { headerHeight, rowHeight, qrCodeSize };
};

/****************
 * grid columns *
 ****************/

// the widths add up to 230: 234 less the thick line on both sides of the grid.
// align is for the cells, header labels are always centered

const scratchCols: reportGridCol[] = [
  { key: "game", label: "", width: 62, align: "left" },
  { key: "score", label: "Score", width: 62, align: "center" },
  { key: "plusMinus", label: "+/-", width: 48, align: "center" },
  { key: "totalPlusMinus", label: "Total +/-", width: 58, align: "center" },
];

const hdcpCols: reportGridCol[] = [
  { key: "game", label: "", width: 52, align: "left" },
  { key: "score", label: "Score", width: 42, align: "center" },
  { key: "hdcp", label: "Hdcp", width: 42, align: "right" },
  { key: "scorePlusHdcp", label: "Score + Hdcp", width: 42, align: "center" },
  { key: "total", label: "Total", width: 52, align: "center" },
];

const styles = StyleSheet.create({
  // only for pages with a message, the recaps have their own padding
  messagePage: {
    padding: pageMargin,
  },

  // 2 recaps fit across, so every 3rd recap starts the bottom row
  recaps: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  recap: {
    width: recapWidth,
    height: recapHeight,
    padding: recapPadding,
  },

  infoLine: {
    flexDirection: "row",
    height: infoLineHeight,
    fontSize: 11,
  },

  // long names end in "..." so the recap never gets taller.
  // the tournament name leaves room for the date
  tmntName: {
    maxWidth: 170,
    maxLines: 1,
    textOverflow: "ellipsis",
  },

  tmntDate: {
    marginLeft: 3,
  },

  playerName: {
    maxWidth: 226,
    maxLines: 1,
    textOverflow: "ellipsis",
  },

  grid: {
    borderWidth: thickLine,
    borderColor: lineColor,
  },

  gridRow: {
    flexDirection: "row",
  },

  cell: {
    borderColor: lineColor,
    paddingHorizontal: 2,
    fontSize: 10,
    justifyContent: "center",
  },

  leftText: {
    textAlign: "left",
  },

  centerText: {
    textAlign: "center",
  },

  rightText: {
    textAlign: "right",
  },

  qrCode: {
    marginTop: qrCodeGap,
    flexDirection: "row",
    alignItems: "center",
  },

  qrCodeText: {
    marginLeft: 8,
    fontSize: 10,
  },

  // guides for cutting the page into 4 recaps
  verticalCutLine: {
    position: "absolute",
    top: pageMargin,
    bottom: pageMargin,
    left: recapWidth,
    borderLeftWidth: thinLine,
    borderColor: cutLineColor,
  },

  horizontalCutLine: {
    position: "absolute",
    top: recapHeight,
    left: pageMargin,
    right: pageMargin,
    borderTopWidth: thinLine,
    borderColor: cutLineColor,
  },
});

/** the type of one entry in styles */
type pdfStyle = (typeof styles)[keyof typeof styles];

const getTextStyle = (align: reportGridCol["align"]): pdfStyle =>
  align === "center"
    ? styles.centerText
    : align === "right"
      ? styles.rightText
      : styles.leftText;

/********
 * grid *
 ********/

/**
 * One row of the grid.
 *
 * @param cols - scratchCols or hdcpCols, with the label to show in each cell
 * @param rowKey - unique key for the row
 * @param height - row height
 * @param topLine - thickness of the line above the row
 */
const createRow = (
  cols: reportGridCol[],
  rowKey: string,
  height: number,
  topLine: number,
): React.ReactNode => (
  <View key={rowKey} style={styles.gridRow}>
    {cols.map((col, index) => (
      <View
        key={col.key}
        style={[
          styles.cell,
          {
            width: col.width,
            height,
            borderTopWidth: topLine,
            // the grid draws the line to the left of the first column
            borderLeftWidth: index === 0 ? 0 : thinLine,
          },
        ]}
      >
        <Text style={getTextStyle(col.align)}>{col.label}</Text>
      </View>
    ))}
  </View>
);

/** the columns with new labels, columns not in labels are blank */
const withLabels = (
  cols: reportGridCol[],
  labels: Record<string, string>,
): reportGridCol[] =>
  cols.map((col) => ({ ...col, label: labels[col.key] ?? "" }));

/**
 * The whole grid: header, one row per game and the totals row. The handicap
 * is filled in, everything else is blank to write in.
 */
const createGrid = (
  player: playerType,
  div: divType,
  games: number,
  sizes: recapSizes,
): React.ReactNode => {
  const gotHdcp = div.hdcp_per > 0;
  const cols = gotHdcp ? hdcpCols : scratchCols;
  const hdcp = gotHdcp
    ? calcHandicap(player.average, div.hdcp_from, div.hdcp_per, div.int_hdcp)
    : 0;
  const decimals = div.int_hdcp ? 0 : 1;

  // scratchCols has no hdcp column, so the hdcp labels are not used there
  const headerCols = cols.map(
    (col): reportGridCol => ({ ...col, align: "center" }),
  );
  const totalsCols = withLabels(cols, { hdcp: (hdcp * games).toFixed(decimals) });

  return (
    <View style={styles.grid}>
      {createRow(headerCols, "header", sizes.headerHeight, 0)}
      {Array.from({ length: games }, (_, i) =>
        createRow(
          withLabels(cols, {
            game: `Game ${i + 1}`,
            hdcp: hdcp.toFixed(decimals),
          }),
          `game${i + 1}`,
          sizes.rowHeight,
          i === 0 ? thickLine : thinLine,
        ),
      )}
      {createRow(totalsCols, "totals", sizes.rowHeight, thickLine)}
    </View>
  );
};

/**********
 * Report *
 **********/

export default function RecapsPerTeamReport({
  tmntFullData,
  onRender,
}: Props) {
  if (!tmntFullData || !tmntObjectHasData(tmntFullData)) {
    return (
      <Document title="No Data" onRender={onRender}>
        <Page size="LETTER" style={styles.messagePage}>
          <Text>No tournament data found.</Text>
        </Page>
      </Document>
    );
  }

  // missing events or divisions mean the tournament data is broken
  if (!tmntFullData.events || tmntFullData.events.length === 0) {
    throw new Error("Recaps per Team: no events found for this tournament.");
  }
  if (!tmntFullData.divs || tmntFullData.divs.length === 0) {
    throw new Error("Recaps per Team: no divisions found for this tournament.");
  }

  // bye player id's start with "bye", they do not get a recap
  const entered = removeByePlayers(tmntFullData.players ?? []);

  // no players yet is normal before entries are taken
  if (entered.length === 0) {
    return (
      <Document title="Recaps per Team" onRender={onRender}>
        <Page size="LETTER" style={styles.messagePage}>
          <Text>No entries yet</Text>
        </Page>
      </Document>
    );
  }

  // players without division entries, or without a starting lane, mean the
  // tournament data is broken
  if (!tmntFullData.divEntries || tmntFullData.divEntries.length === 0) {
    throw new Error("Recaps per Team: no division entries found for this tournament.");
  }
  for (const player of entered) {
    if (player.lane == null || player.position == null || player.position === "") {
      throw new Error(
        `Recaps per Team: no starting lane for ${fullName(player.first_name, player.last_name)}.`,
      );
    }
  }

  const tmntName = tmntFullData.tmnt.tmnt_name ?? "";
  const tmntDateStr = tmntFullData.tmnt.start_date_str
    ? dateTo_MMddyyyy(tmntFullData.tmnt.start_date_str)
    : "";
  const games = tmntFullData.events[0].games;
  const standingsUrl = getStandingsUrl(tmntFullData.tmnt.id);

  const sortedPlayers = sortedPlayersByLanePos(entered);
  const sortedDivs = sortedDivsByOrder(tmntFullData.divs);

  const divEntriesByPlayer = new Map<string, divEntryType[]>();
  for (const divEntry of tmntFullData.divEntries) {
    const existing = divEntriesByPlayer.get(divEntry.player_id) ?? [];
    existing.push(divEntry);
    divEntriesByPlayer.set(divEntry.player_id, existing);
  }

  // the same for every recap
  const scratchSizes = getRecapSizes(games, false);
  const hdcpSizes = getRecapSizes(games, true);

  const recaps: React.ReactNode[] = [];

  for (const player of sortedPlayers) {
    const div = getRecapDiv(sortedDivs, divEntriesByPlayer.get(player.id) ?? []);
    if (!div) continue;

    const playerName = fullName(player.first_name, player.last_name);
    const gotHdcp = div.hdcp_per > 0;
    const sizes = gotHdcp ? hdcpSizes : scratchSizes;

    recaps.push(
      <View key={player.id} style={styles.recap} wrap={false}>
        <View style={styles.infoLine}>
          <Text style={styles.tmntName}>{tmntName}</Text>
          <Text style={styles.tmntDate}>{tmntDateStr}</Text>
        </View>
        <View style={styles.infoLine}>
          <Text style={styles.playerName}>Name: {playerName}</Text>
        </View>
        {gotHdcp && (
          <View style={styles.infoLine}>
            <Text>Average: {player.average}</Text>
          </View>
        )}
        <View style={styles.infoLine}>
          <Text>
            Starting Lane: {player.lane}-{player.position}
          </Text>
        </View>

        {createGrid(player, div, games, sizes)}

        <View style={styles.qrCode}>
          <Link src={standingsUrl}>
            <QrCode value={standingsUrl} size={sizes.qrCodeSize} />
          </Link>
          <Text style={styles.qrCodeText}>Scan for standings</Text>
        </View>
      </View>,
    );
  }

  const pages: React.ReactNode[] = [];
  for (let i = 0; i < recaps.length; i += recapsPerPage) {
    pages.push(
      <Page key={`page-${i}`} size="LETTER">
        <View style={styles.recaps}>{recaps.slice(i, i + recapsPerPage)}</View>
        <View style={styles.verticalCutLine} />
        <View style={styles.horizontalCutLine} />
      </Page>,
    );
  }

  return <Document title="Recaps per Team" onRender={onRender}>{pages}</Document>;
}
