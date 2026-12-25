import { Fragment, type ReactElement, type ReactNode } from "react";
import { StyleSheet, Text, View } from "@react-pdf/renderer";
import type {
  divPfType,
  elimPfType,
  playerPayoutRow,
  potPfType,
  tmntFullType,
} from "@/lib/types/types";
import type { tmntGameResult } from "@/lib/types/resultsTypes";
import type { brktListRecord } from "@/components/brackets/buildBrktLists";
import {
  getBrktPlayerPayoutRows,
  getDivPlayerPayoutRows,
  getElimPlayerPayoutRows,
  getPotGamePlayerPayoutRows,
  getPotSeriesPlayerPayoutRows,
  noSortOrder,
} from "./getPlayerPayoutRows";
import {
  createEmptyRow,
  createGroupHeaderRow,
  createNoDataDocument,
  createReportDocument,
  createTotalRow,
  getReportFlows,
  hasMoneyData,
  maxRowsPerPage,
  sumAmounts,
  type reportGroupType,
} from "./BalanceSheetTools";
import { ptGame, ptLastGame, ptSeries } from "@/lib/validation/constants";
import {
  getBrktOrElimName,
  getDivName,
  getPlayerName,
  getPotName,
  getPotShortName,
} from "@/lib/getName";
import { formatCents } from "@/lib/currency/formatValue";
import { MoneyCategory } from "@prisma/client";

type Props = {
  tmntFullData: tmntFullType;
  divPfs: divPfType[];
  potPfs: potPfType[];
  elimPfs: elimPfType[];
  tmntResults: tmntGameResult[];
  brktListRecords: brktListRecord;
  /** added by ReportViewer with cloneElement */
  onRender?: () => void;
};

/** the ids and sort orders of a payout row */
type payoutIds = Pick<
  playerPayoutRow,
  | "div_id"
  | "div_sort_order"
  | "pot_id"
  | "pot_sort_order"
  | "brkt_id"
  | "brkt_sort_order"
  | "elim_id"
  | "elim_sort_order"
>;

/** one line of the payout summaries: a division, pot, bracket or eliminator */
type summaryLine = {
  ids: payoutIds;
  /** text for the Description column */
  name: string;
  /** amount from the prize funds */
  fundCents: number;
  /** amount from the players' payout rows, without any rounding row */
  payoutCents: number;
  /** false when the payouts are left out because scores are missing */
  isComplete: boolean;
};

const reportTitle = "Player Payout";

/** player_id of the rounding rows, which are not paid to a player */
const roundingId = "rounding";

/**
 * A difference of this much or more is too big to be rounding, so its row says
 * "Difference" instead of "Rounding"
 */
const maxRoundingCents = 100;

/** most rows that fit on the first page when it has only the two summaries */
const maxSummaryRows = 43;

// column widths and cell styles are the same as in BalanceSheetTools.tsx
const categoryColWidth = 80;
const descripColWidth = 170;
const amountColWidth = 60;

const paddingSize = 2;
const cellFontSize = 10;
const lineColor = "#000000";

const styles = StyleSheet.create({
  tableRow: {
    flexDirection: "row",
  },

  cell: {
    borderTopWidth: 0,
    borderBottomWidth: 0,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderColor: lineColor,
    padding: paddingSize,
    fontSize: cellFontSize,
    justifyContent: "center",
  },

  lastRowCell: {
    borderTopWidth: 0,
    borderBottomWidth: 1,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderColor: lineColor,
    padding: paddingSize,
    fontSize: cellFontSize,
    justifyContent: "center",
  },

  leftText: {
    textAlign: "left",
  },

  rightText: {
    textAlign: "right",
  },
});

/**
 * Gets the text for the first column: what the payout is from. Only one of the
 * row's ids is set.
 *
 * @param {payoutIds} row - the payout row, or its ids
 * @returns {string} - "Division", "Pots", "Brackets" or "Eliminators"
 */
const getPayoutFrom = (row: payoutIds): string => {
  if (row.div_id) return "Division";
  if (row.pot_id) return "Pots";
  if (row.brkt_id) return "Brackets";
  if (row.elim_id) return "Eliminators";
  return "";
};

/**
 * Creates a row with a description and an amount
 *
 * @param {string} key - react key
 * @param {string} payoutFrom - text for the first column indicating the source of the payout
 * @param {string} descrip - text for the Description column
 * @param {string} amount - formatted text for the Amount column
 * @param {boolean} lastRow - true to draw a line under the row
 * @returns {ReactElement} - the row
 */
const createPayoutRow = (
  key: string,
  payoutFrom: string,
  descrip: string,
  amount: string,
  lastRow: boolean = false,
): ReactElement => {
  const cellStyle = lastRow ? styles.lastRowCell : styles.cell;
  return (
    <View key={key} style={styles.tableRow}>
      <View style={[cellStyle, { width: categoryColWidth }]}>
        <Text style={styles.leftText}>{payoutFrom}</Text>
      </View>
      <View style={[cellStyle, { width: descripColWidth }]}>
        <Text style={styles.leftText}>{descrip}</Text>
      </View>
      <View style={[cellStyle, { width: amountColWidth }]}>
        <Text style={styles.rightText}>{amount}</Text>
      </View>
    </View>
  );
};

/** adds up the cents first, so the total is exact, then changes it to dollars */
const sumPrizes = (rows: playerPayoutRow[]): number =>
  rows.reduce((total, { prizeCents }) => total + prizeCents, 0) / 100;

const blankIds: payoutIds = {
  div_id: "",
  div_sort_order: noSortOrder,
  pot_id: "",
  pot_sort_order: noSortOrder,
  brkt_id: "",
  brkt_sort_order: noSortOrder,
  elim_id: "",
  elim_sort_order: noSortOrder,
};

/** true for a bracket refund, "<bracket name> - 2 Refunds" */
const isRefund = (row: playerPayoutRow): boolean =>
  row.brkt_id !== "" && / - \d+ Refunds?$/.test(row.description);

/**
 * Gets the lines for the payout summaries: divisions, pots, brackets, then
 * eliminators. In each type, the lines are in division order, then in the
 * type's own sort order.
 *
 * The prize fund amounts are the Prize Fund and Refunds amounts on the Balance
 * Sheet.
 *
 * @param {Props} props - the report's props
 * @param {playerPayoutRow[]} playerPayoutRows - every payout row
 * @param {Set<string>} incompleteIds - ids of the divisions, pots, brackets and
 *   eliminators with missing scores
 * @returns {summaryLine[]} - the lines, without any that have no money
 */
const getSummaryLines = (
  { tmntFullData, potPfs, elimPfs }: Props,
  playerPayoutRows: playerPayoutRow[],
  incompleteIds: Set<string>,
): summaryLine[] => {
  const { divs, pots, brkts, elims } = tmntFullData;
  // get all out flows for the report
  const { outFlows } = getReportFlows({ tmntFullData, potPfs, elimPfs }, reportTitle);
  // get just the prize fund out flows
  const prizeFunds = outFlows.filter(({ category }) => category === MoneyCategory.PRIZEFUND);
  // get just the refund out flows
  const refunds = outFlows.filter(({ category }) => category === MoneyCategory.REFUNDS);
  // create the refund and prize rows from the player payout rows
  const refundRows = playerPayoutRows.filter(isRefund);
  const prizeRows = playerPayoutRows.filter((row) => !isRefund(row));

  // get the total amounts in cents for the out flows and player payout rows
  const toCents = (moneys: typeof outFlows): number => Math.round(sumAmounts(moneys) * 100);
  const sumCents = (rows: playerPayoutRow[]): number =>
    rows.reduce((total, { prizeCents }) => total + prizeCents, 0);

  const divOrder = new Map(divs.map((div) => [div.id, div.sort_order]));
  const inDivOrder = <T extends { div_id: string; sort_order: number }>(items: T[]): T[] =>
    [...items].sort(
      (a, b) =>
        (divOrder.get(a.div_id) ?? 0) - (divOrder.get(b.div_id) ?? 0) ||
        a.sort_order - b.sort_order,
    );
  /** "Games 1-3" */
  const gamesStr = ({ start, games }: { start: number; games: number }): string =>
    `Games ${start}-${start + games - 1}`;

  const lines: summaryLine[] = [];

  // create the summary lines for each division
  [...divs]
    .sort((a, b) => a.sort_order - b.sort_order)
    .forEach((div) => {
      lines.push({
        ids: { ...blankIds, div_id: div.id, div_sort_order: div.sort_order },
        name: div.div_name,
        // pot, bracket and eliminator money has a div_id too
        fundCents: toCents(
          prizeFunds.filter(
            (money) =>
              money.div_id === div.id &&
              money.pot_id == null &&
              money.brkt_id == null &&
              money.elim_id == null,
          ),
        ),
        payoutCents: sumCents(prizeRows.filter((row) => row.div_id === div.id)),
        isComplete: !incompleteIds.has(div.id),
      });
    });

  // create the summary lines for each pot
  inDivOrder(pots).forEach((pot) => {
    lines.push({
      ids: { ...blankIds, pot_id: pot.id, pot_sort_order: pot.sort_order },
      name: getPotName(pot, divs),
      fundCents: toCents(prizeFunds.filter((money) => money.pot_id === pot.id)),
      payoutCents: sumCents(prizeRows.filter((row) => row.pot_id === pot.id)),
      isComplete: !incompleteIds.has(pot.id),
    });
  });

  // create the summary lines for each bracket
  inDivOrder(brkts).forEach((brkt) => {
    const ids = { ...blankIds, brkt_id: brkt.id, brkt_sort_order: brkt.sort_order };
    const divName = getDivName(brkt.div_id, divs);
    lines.push(
      {
        ids,
        name: `${divName}: Refunds ${gamesStr(brkt)}`,
        fundCents: toCents(refunds.filter((money) => money.brkt_id === brkt.id)),
        payoutCents: sumCents(refundRows.filter((row) => row.brkt_id === brkt.id)),
        // refunds do not depend on scores
        isComplete: true,
      },
      {
        ids,
        name: `${divName}: ${gamesStr(brkt)}`,
        fundCents: toCents(prizeFunds.filter((money) => money.brkt_id === brkt.id)),
        payoutCents: sumCents(prizeRows.filter((row) => row.brkt_id === brkt.id)),
        isComplete: !incompleteIds.has(brkt.id),
      },
    );
  });

  // create the summary lines for each eliminator
  inDivOrder(elims).forEach((elim) => {
    lines.push({
      ids: { ...blankIds, elim_id: elim.id, elim_sort_order: elim.sort_order },
      name: `${getDivName(elim.div_id, divs)}: ${gamesStr(elim)}`,
      fundCents: toCents(prizeFunds.filter((money) => money.elim_id === elim.id)),
      payoutCents: sumCents(prizeRows.filter((row) => row.elim_id === elim.id)),
      isComplete: !incompleteIds.has(elim.id),
    });
  });

  return lines.filter(({ fundCents, payoutCents }) => fundCents !== 0 || payoutCents !== 0);
};

/**
 * Gets the row that makes a summary line's payouts equal its prize fund
 *
 * @param {summaryLine} line - the summary line
 * @returns {playerPayoutRow | null} - the row, or null when the amounts are the
 *   same or the payouts are not complete
 */
const getRoundingRow = (line: summaryLine): playerPayoutRow | null => {
  const prizeCents = line.fundCents - line.payoutCents;
  if (!line.isComplete || prizeCents === 0) return null;

  const comment = Math.abs(prizeCents) < maxRoundingCents ? "Rounding" : "Difference";
  return {
    ...line.ids,
    player_id: roundingId,
    description: `${line.name} - ${comment}`,
    prizeStr: formatCents(prizeCents),
    prizeCents,
  };
};

/**
 * Creates the report groups for the two payout summaries. They are kept
 * together on the first page if they fit.
 *
 * @param {summaryLine[]} lines - the summary lines
 * @returns {reportGroupType[]} - the groups, or none when there are no lines
 */
const createSummaryGroups = (lines: summaryLine[]): reportGroupType[] => {
  if (lines.length === 0) return [];

  /** creates the heading, rows and total for one summary */
  const createSummary = (
    key: string,
    title: string,
    items: { payoutFrom: string; name: string; cents: number }[],
  ): ReactNode[] => [
    createGroupHeaderRow(`${key}_header`, title),
    ...items.map(({ payoutFrom, name, cents }, i) =>
      createPayoutRow(
        `${key}_${i}`,
        payoutFrom,
        name,
        formatCents(cents),
        i === items.length - 1,
      ),
    ),
    createTotalRow(
      `${key}_total`,
      items.reduce((total, { cents }) => total + cents, 0) / 100,
    ),
  ];

  // summary for payouts from prize funds 
  const fundTitle = "Payout Summary - from Prize Funds";
  const fundRows = createSummary(
    "fund_summary",
    fundTitle,
    lines.map((line) => ({
      payoutFrom: getPayoutFrom(line.ids),
      name: line.name,
      cents: line.fundCents,
    })),
  );

  // summary for payouts from player payouts
  const payoutTitle = "Payout Summary - from Payouts";
  const payoutRows = createSummary(
    "payout_summary",
    payoutTitle,
    lines.flatMap((line) => {
      const payoutFrom = getPayoutFrom(line.ids); 
      const rounding = getRoundingRow(line); // will be null if no rounding
      return [
        {
          payoutFrom,
          name: line.isComplete ? line.name : `${line.name} - Not complete`,
          cents: line.payoutCents,
        },
        ...(rounding
          ? [{ payoutFrom, name: rounding.description, cents: rounding.prizeCents }]
          : []),
      ];
    }),
  );

  const summaryRows = [...fundRows, createEmptyRow("fund_summary"), ...payoutRows];

  if (summaryRows.length > maxSummaryRows) {
    // too many rows for one page
    return [
      {
        groupId: "fund_summary",
        mainGroup: fundTitle,
        rows: [...fundRows, createEmptyRow("fund_summary")],
      },
      {
        groupId: "payout_summary",
        mainGroup: payoutTitle,
        rows: [...payoutRows, createEmptyRow("payout_summary")],
      },
    ];
  }

  // createReportDocument starts a new page after maxRowsPerPage rows, but a few
  // more do fit. Put the extra rows in one Fragment, which counts as one row, so
  // the summaries fill the first page and the players start on the next page.
  const extraRows = summaryRows.length - maxRowsPerPage;
  const rows =
    extraRows >= 0
      ? [
          <Fragment key="summary_top">{summaryRows.slice(0, extraRows + 1)}</Fragment>,
          ...summaryRows.slice(extraRows + 1),
        ]
      : [...summaryRows, createEmptyRow("payout_summary")];
  return [{ groupId: "summary", mainGroup: "Payout Summary", rows }];
};

/**
 * Creates one report group for each player: the player's name, their payouts
 * and their total. Any rounding rows are the last group. The total of all
 * payouts follows the last group.
 *
 * @param {playerPayoutRow[]} playerPayoutRows - the sorted payout rows, so each
 *   player's rows are together
 * @param {(playerId: string) => string} lastFirstOf - gets "last, first" name
 * @returns {reportGroupType[]} - the groups, in the order of the rows
 */
const createPlayerGroups = (
  playerPayoutRows: playerPayoutRow[],
  lastFirstOf: (playerId: string) => string,
): reportGroupType[] => {
  const rowsByPlayer = new Map<string, playerPayoutRow[]>();
  playerPayoutRows.forEach((row) => {
    const playerRows = rowsByPlayer.get(row.player_id);
    if (playerRows) playerRows.push(row);
    else rowsByPlayer.set(row.player_id, [row]);
  });

  return [...rowsByPlayer].map(([playerId, playerRows], index) => {
    const name = lastFirstOf(playerId);
    const isLastPlayer = index === rowsByPlayer.size - 1;
    return {
      groupId: playerId,
      mainGroup: name,
      rows: [
        createGroupHeaderRow(`${playerId}_header`, name),
        ...playerRows.map((row, i) =>
          createPayoutRow(
            `${playerId}_${i}`,
            getPayoutFrom(row),
            row.description,
            row.prizeStr,
            i === playerRows.length - 1,
          ),
        ),
        createTotalRow(`${playerId}_total`, sumPrizes(playerRows), true),
        ...(isLastPlayer
          ? [createTotalRow("report_total", sumPrizes(playerPayoutRows))]
          : []),
        createEmptyRow(`${playerId}_empty`),
      ],
    };
  });
};

/**
 * Player Payout report: two payout summaries, then every payout for each
 * player, with a total for each player and for the report. Laid out like the
 * Balance Sheet.
 */
const PlayerPayoutReport = (props: Props) => {
  const {
    tmntFullData,
    divPfs,
    potPfs,
    elimPfs,
    tmntResults,
    brktListRecords,
    onRender,
  } = props;

  // the prize fund summary needs the money data, same as the Balance Sheet
  if (!hasMoneyData(tmntFullData)) return createNoDataDocument(onRender);

  // get division payouts
  const divPayouts = getDivPlayerPayoutRows(
    tmntFullData.divs,
    tmntResults,
    divPfs,
    tmntFullData.events[0].games 
  );
  const playerPayoutRows: playerPayoutRow[] = divPayouts.rows;
  /** names for a "Not complete, not included" line on the report */
  const incomplete: string[] = divPayouts.incompleteDivs.map((div) => div.div_name);
  /** ids of everything in incomplete */
  const incompleteIds = new Set<string>(divPayouts.incompleteDivs.map((div) => div.id));
  
  // get pot payouts
  tmntFullData.pots.forEach((pot) => {
    if (pot.pot_type === ptGame || pot.pot_type === ptLastGame) { 
      const potGamePayouts = getPotGamePlayerPayoutRows(
        pot.id,
        tmntFullData,
        tmntResults,
        potPfs,
        tmntFullData.events[0].games
      );
      if (potGamePayouts.incompleteGameNums.length > 0) {
        incomplete.push(`Pot: ${getPotShortName(pot, tmntFullData.divs)}`);
        incompleteIds.add(pot.id);
      } else {
        // pot is complete
        playerPayoutRows.push(...potGamePayouts.rows);
      }      
    } else if (pot.pot_type === ptSeries) {
      const potSeriesPayouts = getPotSeriesPlayerPayoutRows(
        pot.id,
        tmntFullData,
        tmntResults,
        potPfs,
        tmntFullData.events[0].games
      );
      if (potSeriesPayouts.isIncomplete) {
        incomplete.push(`Pot: ${getPotShortName(pot, tmntFullData.divs)}`);
        incompleteIds.add(pot.id);
      } else {
        playerPayoutRows.push(...potSeriesPayouts.rows);
      }
    }    
  });

  // get bracket payouts
  tmntFullData.brkts.forEach((brkt) => {
    const brktPayouts = getBrktPlayerPayoutRows(
      brkt,
      tmntFullData,
      brktListRecords[brkt.id],
    );
    playerPayoutRows.push(...brktPayouts.rows);
    if (!brktPayouts.complete) {
      // refunds do not depend on scores, so only the earnings are left out
      incomplete.push(`Bracket: ${getBrktOrElimName(brkt, tmntFullData.divs)} - Earnings`);
      incompleteIds.add(brkt.id);
    }
  });

  // get eliminator payouts
  tmntFullData.elims.forEach((elim) => {
    const elimPayouts = getElimPlayerPayoutRows(
      elim,
      tmntFullData,
      tmntResults,
      elimPfs,
    );
    playerPayoutRows.push(...elimPayouts.rows);
    if (elimPayouts.isIncomplete) {
      incomplete.push(`Eliminator: ${getBrktOrElimName(elim, tmntFullData.divs)}`);
      incompleteIds.add(elim.id);
    }
  });

  // when payouts do not equal their prize fund, add a row for the difference
  const summaryLines = getSummaryLines(props, playerPayoutRows, incompleteIds);
  summaryLines.forEach((line) => {
    const roundingRow = getRoundingRow(line);
    if (roundingRow) playerPayoutRows.push(roundingRow);
  });

  /** "last, first" name for each player, by player id */
  const lastFirstNames = new Map<string, string>(
    tmntFullData.players.map((player) => [
      player.id,
      getPlayerName(tmntFullData.players, player.id, false),
    ]),
  );
  lastFirstNames.set(roundingId, "Rounding");
  const lastFirstOf = (playerId: string): string =>
    lastFirstNames.get(playerId) ?? "";

  // sort by player name, then divisions, pots, brackets and eliminators
  playerPayoutRows.sort((a, b) => {
    // rounding rows go after all of the players
    const aIsRounding = a.player_id === roundingId;
    const bIsRounding = b.player_id === roundingId;
    if (aIsRounding !== bIsRounding) return aIsRounding ? 1 : -1;
    const byName = lastFirstOf(a.player_id).localeCompare(lastFirstOf(b.player_id));
    if (byName !== 0) return byName;
    // two players with the same name: keep each player's rows together
    if (a.player_id !== b.player_id) return a.player_id < b.player_id ? -1 : 1;
    return (
      a.div_sort_order - b.div_sort_order ||
      a.pot_sort_order - b.pot_sort_order ||
      a.brkt_sort_order - b.brkt_sort_order ||
      a.elim_sort_order - b.elim_sort_order
    );
  });

  const reportGroups = [
    ...createSummaryGroups(summaryLines),
    ...createPlayerGroups(playerPayoutRows, lastFirstOf),
  ];

  if (playerPayoutRows.length === 0) {
    const noPayouts = "No player payouts";
    reportGroups.push({
      groupId: "no_payouts",
      mainGroup: noPayouts,
      rows: [
        createGroupHeaderRow("no_payouts_header", noPayouts),
        createEmptyRow("no_payouts_empty"),
      ],
    });
  }

  if (incomplete.length > 0) {
    const notComplete = "Not complete, not included";
    reportGroups.push({
      groupId: "incomplete",
      mainGroup: notComplete,
      rows: [
        createGroupHeaderRow("incomplete_header", notComplete),
        ...incomplete.map((name, i) => createPayoutRow(`incomplete_${i}`, "", name, "")),
      ],
    });
  }

  return createReportDocument(reportGroups, tmntFullData, reportTitle, onRender);
};

export default PlayerPayoutReport;
