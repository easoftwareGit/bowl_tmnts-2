import React from "react";
import { Document, Link, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import {
  clipText,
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
import { isOdd } from "@/lib/validation/validation";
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

/** one player's rows, div sets the format: scratch or handicap */
type rowSetType = {
  player: playerType;
  div: divType;
};

const nameClipLength = 20;

const nameColWidth = 110;
const titleColWidth = 37;
const gameColWidth = 40;
const totalColWidth = 40;

/** most games with "Gm 1" column headers, more games use the shorter "G1" */
const maxGamesLongHeader = 8;

const paddingSize = 2;
const cellFontSize = 10;
const cellHeight = 16;
const lineColor = "#000000";

/** printed width and height of the QR code, in points (72 = 1 inch) */
const largeQrCodeSize = 72;
const smallQrCodeSize = 49;
/** least space between the grid and the QR code */
const qrCodeGap = 10;
/** rows in the grid for one player: Score and +/-, or Score, Hdcp and Total */
const scratchRows = 2;
const hdcpRows = 3;
/** most player rows on a page with the large QR code: 11 handicap players */
const maxRowsLargeQr = 33;

const styles = StyleSheet.create({
  page: {
    padding: 36,
  },

  title: {
    fontSize: 16,
    marginBottom: 4,
  },

  pairOfLanes: {
    fontSize: 12,
    marginBottom: 4
  },

  tableRow: {
    flexDirection: "row",
  },

  headerCell: {
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderLeftWidth: 1,
    borderRightWidth: 0,
    borderColor: lineColor,
    padding: paddingSize,
    fontSize: cellFontSize,
    justifyContent: "center",
  },

  headerNameCell: {
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 0,
    borderColor: lineColor,
    padding: paddingSize,
    fontSize: cellFontSize,
    justifyContent: "center",
  },

  headerTotalCell: {
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderLeftWidth: 1,
    borderRightWidth: 2,
    borderColor: lineColor,
    padding: paddingSize,
    fontSize: cellFontSize,
    justifyContent: "center",
  },

  cell: {
    borderTopWidth: 1,
    borderBottomWidth: 0,
    borderLeftWidth: 1,
    borderRightWidth: 0,
    borderColor: lineColor,
    padding: paddingSize,
    fontSize: cellFontSize,
    justifyContent: "center",
  },

  nameCell: {
    borderTopWidth: 1,
    borderBottomWidth: 0,
    borderLeftWidth: 2,
    borderRightWidth: 0,
    borderColor: lineColor,
    padding: paddingSize,
    fontSize: cellFontSize,
    justifyContent: "center",
    overflow: "hidden",
    height: cellHeight,
  },

  averageCell: {
    borderTopWidth: 0,
    borderBottomWidth: 0,
    borderLeftWidth: 2,
    borderRightWidth: 0,
    borderColor: lineColor,
    padding: paddingSize,
    fontSize: cellFontSize,
    justifyContent: "center",
  },

  nameCellPmRow: {
    borderTopWidth: 0,
    borderBottomWidth: 0,
    borderLeftWidth: 2,
    borderRightWidth: 0,
    borderColor: lineColor,
    padding: paddingSize,
    fontSize: cellFontSize,
    justifyContent: "center",
  },

  totalCell: {
    borderTopWidth: 1,
    borderBottomWidth: 0,
    borderLeftWidth: 1,
    borderRightWidth: 2,
    borderColor: lineColor,
    padding: paddingSize,
    fontSize: cellFontSize,
    justifyContent: "center",
  },

  // added to every cell in a player's first row, for a thick line between
  // players. 1 taller, so the thicker line does not take space from the text
  playerSeparator: {
    borderTopWidth: 2,
    height: cellHeight + 1,
  },

  lastRowNameCell: {
    borderTopWidth: 0,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 0,
    borderColor: lineColor,
    padding: paddingSize,
    fontSize: cellFontSize,
    justifyContent: "center",
  },

  lastRowCell: {
    borderTopWidth: 1,
    borderBottomWidth: 2,
    borderLeftWidth: 1,
    borderRightWidth: 0,
    borderColor: lineColor,
    padding: paddingSize,
    fontSize: cellFontSize,
    justifyContent: "center",
  },

  lastRowTotalCell: {
    borderTopWidth: 1,
    borderBottomWidth: 2,
    borderLeftWidth: 1,
    borderRightWidth: 2,
    borderColor: lineColor,
    padding: paddingSize,
    fontSize: cellFontSize,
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

  // marginTop "auto" moves it down to the bottom of the page
  qrCode: {
    marginTop: "auto",
    paddingTop: qrCodeGap,
    flexDirection: "row",
    alignItems: "center",
  },

  qrCodeText: {
    marginLeft: 8,
    fontSize: 10,
  },
});

/** the type of one entry in styles */
type pdfStyle = (typeof styles)[keyof typeof styles];

/** cell styles for the first, middle and last columns of a row */
type rowCellStyles = {
  first: pdfStyle;
  middle: pdfStyle;
  last: pdfStyle;
};

const headerRowStyles: rowCellStyles = {
  first: styles.headerNameCell,
  middle: styles.headerCell,
  last: styles.headerTotalCell,
};

const playerRowStyles: rowCellStyles = {
  first: styles.nameCell,
  middle: styles.cell,
  last: styles.totalCell,
};

const hdcpRowStyles: rowCellStyles = {
  first: styles.averageCell,
  middle: styles.cell,
  last: styles.totalCell,
};

/** the bottom row of a player's grid: +/- for scratch, Total for handicap */
const bottomRowStyles: rowCellStyles = {
  first: styles.nameCellPmRow,
  middle: styles.cell,
  last: styles.totalCell,
};

/** the bottom row of the last player in the pair closes the grid */
const lastBottomRowStyles: rowCellStyles = {
  first: styles.lastRowNameCell,
  middle: styles.lastRowCell,
  last: styles.lastRowTotalCell,
};

const getTextStyle = (align: reportGridCol["align"]): pdfStyle =>
  align === "center"
    ? styles.centerText
    : align === "right"
      ? styles.rightText
      : styles.leftText;

/***************************
 * create columns for grid *
 ***************************/

type colText = Pick<reportGridCol, "label" | "align">;

/**
 * Columns for one row: a name column, a title column, one column per game
 * and a total column.
 *
 * @param keyPrefix - makes the column keys unique within the row
 */
const createRowCols = (
  keyPrefix: string,
  games: number,
  name: colText,
  title: colText,
  game: colText,
  total: colText,
): reportGridCol[] => {
  const nameCol: reportGridCol = {
    key: `${keyPrefix}_name`,
    width: nameColWidth,
    ...name,
  };
  const titleCol: reportGridCol = {
    key: `${keyPrefix}_title`,
    width: titleColWidth,
    ...title,
  };
  const gameCols: reportGridCol[] = Array.from(
    { length: games },
    (_, i): reportGridCol => ({
      key: `${keyPrefix}_game${i + 1}`,
      width: gameColWidth,
      ...game,
    }),
  );
  const totalCol: reportGridCol = {
    key: `${keyPrefix}_total`,
    width: totalColWidth,
    ...total,
  };
  return [nameCol, titleCol, ...gameCols, totalCol];
};

const createHeaderCols = (games: number): reportGridCol[] => {
  const cols = createRowCols(
    "header",
    games,
    { label: "Name", align: "left" },
    { label: "", align: "left" },
    { label: "", align: "center" },
    { label: "Total", align: "center" },
  );
  // game columns are labeled Gm 1, Gm 2, ... or G1, G2, ... when there are more
  // than 8 games and the columns are narrower (columns 2 to games + 1)
  const gamePrefix = games > maxGamesLongHeader ? "G" : "Gm ";
  return cols.map((col, i) =>
    i >= 2 && i <= games + 1 ? { ...col, label: `${gamePrefix}${i - 1}` } : col,
  );
};

const createPlayerCols = (player: playerType, games: number): reportGridCol[] => {
  const playerName = clipText(
    fullName(player.first_name, player.last_name),
    nameClipLength,
  ).replaceAll(" ", " ");
  return createRowCols(
    "player",
    games,
    { label: playerName, align: "left" },
    { label: "Score", align: "right" },
    { label: "", align: "left" },
    { label: "", align: "left" },
  );
};

const createHdcpCols = (
  player: playerType,
  games: number,
  div: divType,
): reportGridCol[] => {
  const hdcp = calcHandicap(
    player.average, div.hdcp_from, div.hdcp_per, div.int_hdcp
  );
  const decimals = div.int_hdcp ? 0 : 1;
  const totalHdcp = hdcp * games;
  return createRowCols(
    "hdcp",
    games,
    { label: "Average: " + player.average, align: "left" },
    { label: "Hdcp", align: "right" },
    { label: hdcp.toFixed(decimals), align: "right" },
    { label: totalHdcp.toFixed(decimals), align: "right" },
  );
};

const createPlusMinusCols = (games: number): reportGridCol[] =>
  createRowCols(
    "pm",
    games,
    { label: "", align: "left" },
    { label: "+/-", align: "right" },
    { label: "", align: "center" },
    { label: "", align: "center" },
  );

const createTotalsCols = (games: number): reportGridCol[] =>
  createRowCols(
    "totals",
    games,
    { label: "", align: "left" },
    { label: "Total", align: "right" },
    { label: "", align: "center" },
    { label: "", align: "center" },
  );

/*******************
 * create grid row *
 *******************/

/**
 * One row of the grid.
 *
 * @param cols - the columns, with the label to show in each cell
 * @param rowKey - unique key for the row
 * @param cellStyles - styles for the first, middle and last columns
 * @param extraStyle - added to every cell in the row
 */
const createRow = (
  cols: reportGridCol[],
  rowKey: string,
  cellStyles: rowCellStyles,
  extraStyle?: pdfStyle,
): React.ReactNode => (
  <View key={rowKey} style={styles.tableRow}>
    {cols.map((col, index) => {
      const cellStyle =
        index === 0
          ? cellStyles.first
          : index === cols.length - 1
            ? cellStyles.last
            : cellStyles.middle;

      return (
        <View key={col.key} style={[cellStyle, { ...extraStyle, width: col.width }]}>
          <Text style={getTextStyle(col.align)}>{col.label}</Text>
        </View>
      );
    })}
  </View>
);

/*****************
 * pair of lanes *
 *****************/

/** the odd lane of the pair a lane belongs to: 29 and 30 are pair 29 */
const getLeftLane = (lane: number): number => (isOdd(lane) ? lane : lane - 1);

/** the small QR code is used when the grid leaves no room for the large one */
const getQrCodeSize = (rowSets: rowSetType[]): number => {
  const rowCount = rowSets.reduce(
    (count, { div }) => count + (div.hdcp_per > 0 ? hdcpRows : scratchRows),
    0,
  );
  return rowCount > maxRowsLargeQr ? smallQrCodeSize : largeQrCodeSize;
};

/**********
 * Report *
 **********/

export default function RecapsPerPairReport({
  tmntFullData,
  onRender,
}: Props) {
  if (!tmntFullData || !tmntObjectHasData(tmntFullData)) {
    return (
      <Document title="No Data" onRender={onRender}>
        <Page size="LETTER" style={styles.page}>
          <Text>No tournament data found.</Text>
        </Page>
      </Document>
    );
  }

  // missing events or divisions mean the tournament data is broken
  if (!tmntFullData.events || tmntFullData.events.length === 0) {
    throw new Error("Recaps per Pair: no events found for this tournament.");
  }
  if (!tmntFullData.divs || tmntFullData.divs.length === 0) {
    throw new Error("Recaps per Pair: no divisions found for this tournament.");
  }

  // bye player id's start with "bye", real player id's start with "ply"
  const entered = removeByePlayers(tmntFullData.players ?? []);

  // no players yet is normal before entries are taken
  if (entered.length === 0) {
    return (
      <Document title="Recaps per Pair" onRender={onRender}>
        <Page size="LETTER" style={styles.page}>
          <Text>No entries yet</Text>
        </Page>
      </Document>
    );
  }

  // players without division entries, or without a starting lane, mean the
  // tournament data is broken
  if (!tmntFullData.divEntries || tmntFullData.divEntries.length === 0) {
    throw new Error("Recaps per Pair: no division entries found for this tournament.");
  }
  for (const player of entered) {
    if (player.lane == null || player.position == null || player.position === "") {
      throw new Error(
        `Recaps per Pair: no starting lane for ${fullName(player.first_name, player.last_name)}.`,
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

  // one row set per player, grouped by pair of lanes (odd lane, even lane).
  // Map keeps the lane order of sortedPlayers.
  const rowSetsByPair = new Map<number, rowSetType[]>();
  for (const player of sortedPlayers) {
    const div = getRecapDiv(sortedDivs, divEntriesByPlayer.get(player.id) ?? []);
    if (!div) continue;

    const leftLane = getLeftLane(player.lane);
    const pairRowSets = rowSetsByPair.get(leftLane) ?? [];
    pairRowSets.push({ player, div });
    rowSetsByPair.set(leftLane, pairRowSets);
  }

  // the same for every player
  const headerCols = createHeaderCols(games);
  const plusMinusCols = createPlusMinusCols(games);
  const totalsCols = createTotalsCols(games);

  const pages: React.ReactNode[] = [];

  for (const [leftLane, rowSets] of rowSetsByPair) {
    const rows = rowSets.map(({ player, div }, i) => {
      const rowKey = player.id;
      // the last row set of the pair closes the grid with a thick line
      const bottomStyles =
        i === rowSets.length - 1 ? lastBottomRowStyles : bottomRowStyles;
      // the first player is already under the thick line of the header
      const separator = i > 0 ? styles.playerSeparator : undefined;

      return (
        <React.Fragment key={rowKey}>
          {createRow(
            createPlayerCols(player, games),
            rowKey,
            playerRowStyles,
            separator,
          )}
          {div.hdcp_per > 0 ? (
            <View key={`${rowKey}-hdcp-block`}>
              {createRow(
                createHdcpCols(player, games, div),
                `${rowKey}-hdcp`,
                hdcpRowStyles,
              )}
              {createRow(totalsCols, `${rowKey}-totals`, bottomStyles)}
            </View>
          ) : (
            <View key={`${rowKey}-scratch-block`}>
              {createRow(plusMinusCols, `${rowKey}-pm`, bottomStyles)}
            </View>
          )}
        </React.Fragment>
      );
    });

    pages.push(
      <Page key={`page_${leftLane}`} size="LETTER" style={styles.page}>
        <Text style={styles.title}>{tmntName} {tmntDateStr}</Text>
        <Text style={styles.pairOfLanes}>Lanes {leftLane} & {leftLane + 1}</Text>
        {createRow(headerCols, `header_${leftLane}`, headerRowStyles)}
        {rows}

        <View style={styles.qrCode} wrap={false}>
          <Link src={standingsUrl}>
            <QrCode value={standingsUrl} size={getQrCodeSize(rowSets)} />
          </Link>
          <Text style={styles.qrCodeText}>Scan for standings</Text>
        </View>
      </Page>,
    );
  }

  return (
    <Document title="Recaps per Pair" onRender={onRender}>
      {pages}
    </Document>
  );
}
