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

type Props = {
  tmntFullData: tmntFullType;
  onRender?: () => void;
};

/** most report lines on one page */
export const maxLineCount = 32;
/** lines in a scratch recap: title, name, lane, header, score, +/-, blank, cut */
export const scratchRecapLines = 8;
/** lines in a handicap recap: title, name, ave, lane, header, score, hdcp, total, blank, cut */
export const hdcpRecapLines = 10;

const titleColWidth = 45;
const maxGameColWidth = 50;
const totalColWidth = 55;

const paddingSize = 2;
const cellFontSize = 10;
const cellHeight = 22;
const lineColor = "#000000";

/** printed width and height of the QR code, in points (72 = 1 inch) */
const qrCodeSize = 72;
/** space between the grid and the QR code */
const qrCodeGap = 8;
/** LETTER portrait width (612) less the left and right page padding (36 each) */
const pageContentWidth = 540;

/**
 * Width of one game column. 50 for up to 7 games, narrower for 8 or more so
 * the QR code always fits to the right of the grid.
 */
const getGameColWidth = (games: number): number => {
  const availableWidth =
    pageContentWidth - titleColWidth - totalColWidth - qrCodeGap - qrCodeSize;
  return Math.min(maxGameColWidth, Math.floor(availableWidth / games));
};

const styles = StyleSheet.create({
  page: {
    padding: 36,
  },

  title: {
    fontSize: 16,
    marginBottom: 4,
  },

  nonTitleHeader: {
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

  headerTitleCell: {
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

  titleCell: {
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

  cell: {
    borderTopWidth: 1,
    borderBottomWidth: 0,
    borderLeftWidth: 1,
    borderRightWidth: 0,
    borderColor: lineColor,
    padding: paddingSize,
    fontSize: cellFontSize,
    justifyContent: "center",
    height: cellHeight,
  },

  titleHdcpCell: {
    borderTopWidth: 0,
    borderBottomWidth: 0,
    borderLeftWidth: 2,
    borderRightWidth: 0,
    borderColor: lineColor,
    padding: paddingSize,
    fontSize: cellFontSize,
    justifyContent: "center",
    height: cellHeight,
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
    height: cellHeight,
  },

  lastRowTitleCell: {
    borderTopWidth: 0,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 0,
    borderColor: lineColor,
    padding: paddingSize,
    fontSize: cellFontSize,
    justifyContent: "center",
    height: cellHeight,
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
    height: cellHeight,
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
    height: cellHeight,
  },

  blankLineCells: {
    borderTopWidth: 0,
    borderBottomWidth: 0,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderColor: lineColor,
    padding: paddingSize,
    fontSize: cellFontSize,
    justifyContent: "center",
    height: cellHeight,
  },

  // guide for cutting the recaps apart. No width, so it goes all the way
  // across the page, under both the grid and the QR code
  cutLine: {
    borderTopWidth: 1,
    borderColor: lineColor,
    height: cellHeight,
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

  // absolute, so the QR code does not change the height or layout of a recap.
  // bottom skips the blank and cut rows, lining it up with the bottom of the grid
  qrCode: {
    position: "absolute",
    right: 0,
    bottom: cellHeight * 2,
    width: qrCodeSize,
    alignItems: "center",
  },

  qrCodeText: {
    fontSize: 8,
    textAlign: "center",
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

/** the same style for every column */
const allCells = (style: pdfStyle): rowCellStyles => ({
  first: style,
  middle: style,
  last: style,
});

const headerRowStyles: rowCellStyles = {
  first: styles.headerTitleCell,
  middle: styles.headerCell,
  last: styles.headerTotalCell,
};

const scoreRowStyles: rowCellStyles = {
  first: styles.titleCell,
  middle: styles.cell,
  last: styles.totalCell,
};

const hdcpRowStyles: rowCellStyles = {
  first: styles.titleHdcpCell,
  middle: styles.cell,
  last: styles.totalCell,
};

/** the bottom row of the grid: +/- for scratch, Total for handicap */
const lastRowStyles: rowCellStyles = {
  first: styles.lastRowTitleCell,
  middle: styles.lastRowCell,
  last: styles.lastRowTotalCell,
};

const blankRowStyles = allCells(styles.blankLineCells);

const getTextStyle = (align: reportGridCol["align"]): pdfStyle =>
  align === "center"
    ? styles.centerText
    : align === "right"
      ? styles.rightText
      : styles.leftText;

/***************************
 * create columns for grid *
 ***************************/

/**
 * Columns for one row: a title column, one column per game and a total
 * column.
 *
 * @param keyPrefix - makes the column keys unique within the row
 * @param title - title column label and alignment
 * @param game - label and alignment for each game column
 * @param total - total column label and alignment
 */
const createRowCols = (
  keyPrefix: string,
  games: number,
  title: Pick<reportGridCol, "label" | "align">,
  game: Pick<reportGridCol, "label" | "align">,
  total: Pick<reportGridCol, "label" | "align">,
): reportGridCol[] => {
  const titleCol: reportGridCol = {
    key: `${keyPrefix}_title`,
    width: titleColWidth,
    ...title,
  };
  const gameColWidth = getGameColWidth(games);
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
  return [titleCol, ...gameCols, totalCol];
};

const createHeaderCols = (games: number): reportGridCol[] => {
  const cols = createRowCols(
    "header",
    games,
    { label: "", align: "left" },
    { label: "", align: "center" },
    { label: "Total", align: "center" },
  );
  // game columns are labeled Gm 1, Gm 2, ...
  return cols.map((col, i) =>
    i > 0 && i <= games ? { ...col, label: `Gm ${i}` } : col,
  );
};

const createScoreCols = (games: number): reportGridCol[] =>
  createRowCols(
    "score",
    games,
    { label: "Score", align: "right" },
    { label: "", align: "left" },
    { label: "", align: "left" },
  );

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
    { label: "Hdcp", align: "right" },
    { label: hdcp.toFixed(decimals), align: "right" },
    { label: totalHdcp.toFixed(decimals), align: "right" },
  );
};

const createTotalsCols = (games: number): reportGridCol[] =>
  createRowCols(
    "totals",
    games,
    { label: "Total", align: "right" },
    { label: "", align: "center" },
    { label: "", align: "center" },
  );

const createPlusMinusCols = (games: number): reportGridCol[] =>
  createRowCols(
    "pm",
    games,
    { label: "+/-", align: "right" },
    { label: "", align: "center" },
    { label: "", align: "center" },
  );

const createBlankCols = (games: number): reportGridCol[] =>
  createRowCols(
    "blank",
    games,
    { label: "", align: "center" },
    { label: "", align: "center" },
    { label: "", align: "right" },
  );

/*******************
 * create grid row *
 *******************/

const createRow = (
  cols: reportGridCol[],
  rowKey: string,
  cellStyles: rowCellStyles,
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
        <View key={col.key} style={[cellStyle, { width: col.width }]}>
          <Text style={getTextStyle(col.align)}>{col.label}</Text>
        </View>
      );
    })}
  </View>
);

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
        <Page size="LETTER" style={styles.page}>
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
        <Page size="LETTER" style={styles.page}>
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
  const headerCols = createHeaderCols(games);
  const scoreCols = createScoreCols(games);
  const plusMinusCols = createPlusMinusCols(games);
  const totalsCols = createTotalsCols(games);
  const blankCols = createBlankCols(games);  

  const pages: React.ReactNode[] = [];
  let currentPageRows: React.ReactNode[] = [];
  let pageNum = 1;
  let lineCount = 0;

  const flushPage = () => {
    if (currentPageRows.length === 0) return;

    pages.push(
      <Page key={`page-${pageNum}`} size="LETTER" style={styles.page}>
        {currentPageRows}
      </Page>,
    );

    currentPageRows = [];
  };

  for (const player of sortedPlayers) {
    const playerDivEntries = divEntriesByPlayer.get(player.id) ?? [];

    for (const div of sortedDivs) {
      const divEntry = playerDivEntries.find((pde) => pde.div_id === div.id);
      if (!divEntry) continue;

      const gotHdcp = div.hdcp_per > 0;
      const linesNeeded = gotHdcp ? hdcpRecapLines : scratchRecapLines;

      // Start a new page BEFORE adding this player/div recap.
      if (lineCount + linesNeeded > maxLineCount) {
        flushPage();
        pageNum++;
        lineCount = 0;
      }

      const recapKey = `${player.id}-${div.id}`;
      const playerName = fullName(player.first_name, player.last_name);

      // wrap={false} keeps the whole recap on one page, even if the line
      // estimate is off, so a recap is never split when cut into strips
      currentPageRows.push(
        <View key={`recap-${recapKey}`} wrap={false}>
          <View key={`header-${recapKey}`}>
            <Text style={styles.title}>
              {tmntName} {tmntDateStr}
            </Text>
            <Text style={styles.nonTitleHeader}>Name: {playerName}</Text>
            {gotHdcp && (
              <Text style={styles.nonTitleHeader}>Ave: {player.average}</Text>
            )}
            <Text style={styles.nonTitleHeader}>
              Starting Lane: {player.lane} - {player.position}
            </Text>
            {createRow(headerCols, `${recapKey}-header`, headerRowStyles)}
            {createRow(scoreCols, `${recapKey}-score`, scoreRowStyles)}
          </View>

          {gotHdcp ? (
            <View key={`${recapKey}-hdcp-block`}>
              {createRow(
                createHdcpCols(player, games, div),
                `${recapKey}-hdcp`,
                hdcpRowStyles,
              )}
              {createRow(totalsCols, `${recapKey}-totals`, lastRowStyles)}
            </View>
          ) : (
            <View key={`${recapKey}-scratch-block`}>
              {createRow(plusMinusCols, `${recapKey}-pm`, lastRowStyles)}
            </View>
          )}

          <View key={`${recapKey}-blank-cut`}>
            {createRow(blankCols, `${recapKey}-blank`, blankRowStyles)}
            <View style={styles.cutLine} />
          </View>          

          <View style={styles.qrCode}>
            <Link src={standingsUrl}>
              <QrCode value={standingsUrl} size={qrCodeSize} />
            </Link>
            <Text style={styles.qrCodeText}>Scan for standings</Text>
          </View>
        </View>,
      );

      lineCount += linesNeeded;
    }
  }

  flushPage();

  return <Document title="Recaps per Team" onRender={onRender}>{pages}</Document>;
}
