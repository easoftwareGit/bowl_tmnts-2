import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import {
  tmntObjectHasData,
} from "@/lib/reportTools";
import type {
  tmntFullType,
  tmntMoneyType,
  reportGridCol,
} from "@/lib/types/types";
import { dateTo_MMddyyyy } from "@/lib/dateTools";
import { MoneyDescrip, MoneyFlow } from "@prisma/client";
import { getBrktOrElimName, getDivName, getPotName } from "@/lib/getName";
import { localConfig } from "@/lib/currency/const";
import { formatValueSymbSep2Dec } from "@/lib/currency/formatValue";

type reportGroupType = {
  groupId: string,
  mainGroup: string,
  rows: React.ReactNode[],
};

type Props = {
  tmntFullData: tmntFullType;
  onRender?: () => void;
};

/** most report rows on one page, including a "continued" header row */
export const maxRowsPerPage = 38;

const descripColWidth = 80;
const sourceColWidth = 130;
const amountColWidth = 60;
const totalColWidth = 70;

const paddingSize = 2;
const cellFontSize = 10;
const lineColor = "#000000";

const styles = StyleSheet.create({
  page: {
    padding: 36,
  },

  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },

  title: {
    fontSize: 16,
  },

  pageNumber: {
    fontSize: 10,
    textAlign: "right",
  },

  balanceSheet: {
    fontSize: 12,
    marginBottom: 4,
  },

  tableRow: {
    flexDirection: "row",
  },

  groupHeaderCell: {
    borderTopWidth: 0,
    borderBottomWidth: 0,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderColor: lineColor,
    padding: paddingSize,
    fontSize: cellFontSize,
    fontWeight: "bold",
    justifyContent: "center",
  },

  headerCell: {
    borderTopWidth: 0,
    borderBottomWidth: 2,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderColor: lineColor,
    padding: paddingSize,
    fontSize: cellFontSize,
    justifyContent: "center",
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

  lastRowTotalCell: {
    borderTopWidth: 0,
    borderBottomWidth: 2,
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

  centerText: {
    textAlign: "center",
  },

  rightText: {
    textAlign: "right",
  },
});

/***************************
 * create columns for grid *
 ***************************/

const createHeaderCols = (page: number): reportGridCol[] => {
  const pageStr = page.toString();
  const descripCol: reportGridCol = {
    key: "descrip" + pageStr,
    label: "Description",
    width: descripColWidth,
    align: "left",
  };
  const sourceCol: reportGridCol = {
    key: "source" + pageStr,
    label: "",
    width: sourceColWidth,
    align: "left",
  };
  const amountCol: reportGridCol = {
    key: "amount" + pageStr,
    label: "Amount",
    width: amountColWidth,
    align: "right",
  };
  const totalCol: reportGridCol = {
    key: "total" + pageStr,
    label: "",
    width: totalColWidth,
    align: "right",
  };
  return [descripCol, sourceCol, amountCol, totalCol];
};

/********************
 * create grid rows *
 ********************/

const createHeaderRow = (
  headerCols: reportGridCol[],
  rowKey: string,
): React.ReactNode => {
  return (
    <View key={rowKey} style={styles.tableRow}>
      {headerCols.map((col) => {
        const textStyle =
          col.align === "center"
            ? styles.centerText
            : col.align === "right"
              ? styles.rightText
              : styles.leftText;

        return (
          <View key={col.key} style={[styles.headerCell, { width: col.width }]}>
            <Text style={textStyle}>{col.label}</Text>
          </View>
        );
      })}
    </View>
  );
};

const createGroupHeaderRow = (
  key: string,
  text: string,
): React.ReactNode => (
  <View key={key} style={styles.tableRow}>
    <Text style={styles.groupHeaderCell}>{text}</Text>
  </View>
);

const createFlowRow = (
  money: tmntMoneyType,
  tmntFullData: tmntFullType,
  groupType: string,
  lastRow: boolean,
): React.ReactNode => {
  const descrip = getMoneyRowDescrip(money);
  const source = getMoneyRowSource(money, tmntFullData);
  const amount = formatValueSymbSep2Dec(getAmount(money).toString(), localConfig);
  const cellStyle = lastRow ? styles.lastRowCell : styles.cell;
  return (
    <View key={money.id + groupType} style={styles.tableRow}>
      <View
        key={money.id + "descrip"}
        style={[cellStyle, { width: descripColWidth }]}
      >
        <Text style={styles.leftText}>{descrip}</Text>
      </View>
      <View
        key={money.id + "source"}
        style={[cellStyle, { width: sourceColWidth }]}
      >
        <Text style={styles.leftText}>{source}</Text>
      </View>
      <View
        key={money.id + "amount"}
        style={[cellStyle, { width: amountColWidth }]}
      >
        <Text style={styles.rightText}>{amount}</Text>
      </View>
    </View>
  );
};

const createTotalRow = (
  key: string,
  totalAmount: number,
  subGroup: boolean = false,
): React.ReactNode => {
  const amount = formatValueSymbSep2Dec(totalAmount.toString(), localConfig);
  if (subGroup) {
    return (
      <View key={key} style={styles.tableRow}>
        <View
          key={key + "_descrip"}
          style={[styles.cell, { width: descripColWidth }]}
        >
          <Text></Text>
        </View>
        <View
          key={key + "_source"}
          style={[styles.cell, { width: sourceColWidth }]}
        >
          <Text></Text>
        </View>
        <View
          key={key + "_amount"}
          style={[styles.lastRowCell, { width: amountColWidth }]}
        >
          <Text style={styles.rightText}>{amount}</Text>
        </View>
      </View>
    );
  } else {
    return (
      <View key={key} style={styles.tableRow}>
        <View
          key={key + "_descrip"}
          style={[styles.cell, { width: descripColWidth }]}
        >
          <Text></Text>
        </View>
        <View
          key={key + "_source"}
          style={[styles.cell, { width: sourceColWidth }]}
        >
          <Text></Text>
        </View>
        <View
          key={key + "_amount"}
          style={[styles.cell, { width: amountColWidth }]}
        >
          <Text></Text>
        </View>
        <View
          key={key + "_total"}
          style={[styles.lastRowTotalCell, { width: totalColWidth }]}
        >
          <Text style={styles.rightText}>{amount}</Text>
        </View>
      </View>
    );
  }
};

const createEmptyRow = (key: string): React.ReactNode => {
  return (
    <View key={key + "_emptyRow"} style={styles.tableRow}>
      <View key={key + "_emptyDescrip"} style={[styles.cell, { width: descripColWidth }]}>
        <Text> </Text>
      </View>
    </View>
  );
};

/******************
 * get row values *
 *****************/

/** a missing amount counts as 0 */
const getAmount = (money: tmntMoneyType): number => money.amount ?? 0;

const sumAmounts = (moneys: tmntMoneyType[]): number =>
  moneys.reduce((total, money) => total + getAmount(money), 0);

const getMoneyRowDescrip = (money: tmntMoneyType): string => {
  switch (money.descrip) {
    case MoneyDescrip.ADDED:
      return "Added Money";
    case MoneyDescrip.ENTRIES:
      return "Entries";
    case MoneyDescrip.EXPENSES:
      return "Expenses";
    case MoneyDescrip.LINEAGE:
      return "Lineage";
    case MoneyDescrip.OTHER:
      return "Other";
    case MoneyDescrip.PRIZEFUND:
      return "Prize Fund";
    case MoneyDescrip.REFUNDS:
      return "Refunds";
    default:
      return "";
  }
};

/** true when the money is for the division, not a pot, bracket or eliminator */
const isDivMoney = (money: tmntMoneyType): boolean =>
  money.pot_id == null && money.brkt_id == null && money.elim_id == null;

/** "Pot: <name>", or "" if the pot is not found */
const getPotSource = (potId: string, tmntFullData: tmntFullType): string => {
  const pot = tmntFullData.pots.find((pot) => pot.id === potId);
  return pot ? "Pot: " + getPotName(pot, tmntFullData.divs) : "";
};

/** "Bracket: <name>", or "" if the bracket is not found */
const getBrktSource = (brktId: string, tmntFullData: tmntFullType): string => {
  const brkt = tmntFullData.brkts.find((brkt) => brkt.id === brktId);
  return brkt ? "Bracket: " + getBrktOrElimName(brkt, tmntFullData.divs) : "";
};

/** "Eliminator: <name>", or "" if the eliminator is not found */
const getElimSource = (elimId: string, tmntFullData: tmntFullType): string => {
  const elim = tmntFullData.elims.find((elim) => elim.id === elimId);
  return elim ? "Eliminator: " + getBrktOrElimName(elim, tmntFullData.divs) : "";
};

/** source text for a pot, bracket or eliminator money, or "" for neither */
const getFeatureSource = (
  money: tmntMoneyType,
  tmntFullData: tmntFullType,
): string => {
  if (money.pot_id != null) return getPotSource(money.pot_id, tmntFullData);
  if (money.brkt_id != null) return getBrktSource(money.brkt_id, tmntFullData);
  if (money.elim_id != null) return getElimSource(money.elim_id, tmntFullData);
  return "";
};

const getMoneyRowSource = (
  money: tmntMoneyType,
  tmntFullData: tmntFullType,
): string => {
  switch (money.descrip) {
    case MoneyDescrip.ENTRIES:
    case MoneyDescrip.PRIZEFUND:
      return isDivMoney(money)
        ? "Division: " + getDivName(money.div_id, tmntFullData.divs)
        : getFeatureSource(money, tmntFullData);
    case MoneyDescrip.EXPENSES:
      return isDivMoney(money)
        ? "Divisions"
        : getFeatureSource(money, tmntFullData);
    case MoneyDescrip.REFUNDS:
      return money.brkt_id != null
        ? getBrktSource(money.brkt_id, tmntFullData)
        : "";
    case MoneyDescrip.ADDED:
    case MoneyDescrip.LINEAGE:
    case MoneyDescrip.OTHER:
    default:
      return "";
  }
};

/** true when both moneys are for the same division, pot, bracket or eliminator */
const isSameSubGroup = (a: tmntMoneyType, b: tmntMoneyType): boolean =>
  (a.pot_id ?? null) === (b.pot_id ?? null) &&
  (a.brkt_id ?? null) === (b.brkt_id ?? null) &&
  (a.elim_id ?? null) === (b.elim_id ?? null);

/*************
 * get flows *
 *************/

const sortedFlows = (
  moneys: tmntMoneyType[],
  flow: MoneyFlow,
): tmntMoneyType[] => {
  const inFlows = moneys.filter((money) => money.flow === flow);
  return inFlows.sort((a, b) => a.sort_order - b.sort_order);
};

const sortedExpenses = (moneys: tmntMoneyType[]): tmntMoneyType[] => {
  const expenses = moneys.filter(
    (money) => money.descrip === MoneyDescrip.EXPENSES,
  );
  return expenses.sort((a, b) => a.sort_order - b.sort_order);
};

/**********
 * Report *
 **********/

export default function BalanceSheetReport({
  tmntFullData,
  onRender,
}: Props) {

  if (!tmntFullData || !tmntObjectHasData(tmntFullData) || !tmntFullData.moneys || tmntFullData.moneys.length == 0) {
    return (
      <Document title="No Data" onRender={onRender}>
        <Page size="LETTER" style={styles.page}>
          <Text>No tournament data found.</Text>
        </Page>
      </Document>
    );
  }

  const tmntName = tmntFullData.tmnt.tmnt_name ?? "";
  const tmntDateStr = tmntFullData.tmnt.start_date_str
    ? dateTo_MMddyyyy(tmntFullData.tmnt.start_date_str)
    : "";

  const inFlows = sortedFlows(tmntFullData.moneys, MoneyFlow.IN);
  const outFlows = sortedFlows(tmntFullData.moneys, MoneyFlow.OUT);

  // a tournament always has in flows and out flows; if either is missing
  // the money data is broken, so stop rather than print a wrong report
  if (inFlows.length === 0) {
    throw new Error("Balance Sheet: no in flows found for this tournament.");
  }
  if (outFlows.length === 0) {
    throw new Error("Balance Sheet: no out flows found for this tournament.");
  }

  const expenses = sortedExpenses(tmntFullData.moneys);

  const groupRows: React.ReactNode[] = [];
  const reportGroups: reportGroupType[] = [];

  /*****************
   * build groups  *
   *****************/

  // in flows
  groupRows.push(createGroupHeaderRow("inFlowsHeader", "In Flows"));
  inFlows.forEach((inFlow, i) => {
    const lastRow = i === inFlows.length - 1;
    groupRows.push(createFlowRow(inFlow, tmntFullData, "inflows", lastRow));
  });
  groupRows.push(createTotalRow("totalInFlows", sumAmounts(inFlows)));
  reportGroups.push({ groupId: "inFlows", mainGroup: "In Flows", rows: [...groupRows] });

  // out flows, one report group per sub group
  groupRows.length = 0;
  const totalOutFlows = sumAmounts(outFlows);
  groupRows.push(createGroupHeaderRow("outFlowsHeader", "Out Flows"));
  let subGroupTotal = 0;
  outFlows.forEach((outFlow, i) => {
    const isLastOutFlow = i === outFlows.length - 1;
    const lastRow = isLastOutFlow || !isSameSubGroup(outFlow, outFlows[i + 1]);
    subGroupTotal += getAmount(outFlow);
    groupRows.push(createFlowRow(outFlow, tmntFullData, "outFlows", lastRow));
    if (!lastRow) return;

    // the last money's id is unique, so the key is unique even when the
    // same pot, bracket or eliminator has more than one sub group
    const key = "subGroupTotal_" + outFlow.id;
    groupRows.push(createTotalRow(key, subGroupTotal, true));
    if (isLastOutFlow) {
      groupRows.push(createTotalRow("totalOutFlows", totalOutFlows));
    }
    groupRows.push(createEmptyRow(outFlow.id));
    reportGroups.push({ groupId: key, mainGroup: "Out Flows", rows: [...groupRows] });

    // reset for next sub group
    groupRows.length = 0;
    subGroupTotal = 0;
  });

  // expenses excluding lineage and other
  groupRows.length = 0;
  const expensesTitle = "Expenses excluding Lineage and Other";
  groupRows.push(createGroupHeaderRow("expensesHeader", expensesTitle));
  expenses.forEach((expense, i) => {
    const lastRow = i === expenses.length - 1;
    groupRows.push(createFlowRow(expense, tmntFullData, "expenses", lastRow));
  });
  groupRows.push(createTotalRow("totalExpenses", sumAmounts(expenses), true));
  reportGroups.push({ groupId: "expenses", mainGroup: expensesTitle, rows: [...groupRows] });

  /*****************
   * build pages   *
   *****************/

  const pages: React.ReactNode[] = [];
  let currentPageRows: React.ReactNode[] = [];
  let pageNumber = 1;
  // main group of the last row placed on the current page
  let currentMainGroup = "";

  const flushPage = () => {
    if (currentPageRows.length === 0) return;

    pages.push(
      <Page key={`page_${pageNumber}`} size="LETTER" style={styles.page}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>
            {tmntName} {tmntDateStr}
          </Text>
          {/* use react-pdf page number component */}
          <Text
            style={styles.pageNumber}
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} of ${totalPages}`
            }
            fixed
          />
        </View>
        <Text style={styles.balanceSheet}>Balance Sheet</Text>
        {createHeaderRow(createHeaderCols(pageNumber), `header_${pageNumber}`)}
        {currentPageRows}
      </Page>,
    );

    pageNumber++;
    currentPageRows = [];
  };

  /**
   * Finishes the current page and starts a new one. If the new page
   * continues the same main group, it starts with a "continued" header,
   * which counts as one of the page's rows.
   */
  const startNewPage = (mainGroup: string) => {
    const continuing = currentMainGroup === mainGroup;
    flushPage();
    if (continuing) {
      currentPageRows.push(
        createGroupHeaderRow(`continued_${pageNumber}`, `${mainGroup} - continued`),
      );
    }
  };

  for (const reportGroup of reportGroups) {
    const groupSize = reportGroup.rows.length;
    const fitsOnThisPage = currentPageRows.length + groupSize <= maxRowsPerPage;
    const continuedHeaderRows = currentMainGroup === reportGroup.mainGroup ? 1 : 0;
    const fitsOnNewPage = groupSize + continuedHeaderRows <= maxRowsPerPage;

    // keep the group together: move it to a new page if it fits there
    if (!fitsOnThisPage && fitsOnNewPage && currentPageRows.length > 0) {
      startNewPage(reportGroup.mainGroup);
    }

    // add the rows; a group too big for any page is split across pages
    for (const row of reportGroup.rows) {
      if (currentPageRows.length >= maxRowsPerPage) {
        startNewPage(reportGroup.mainGroup);
      }
      currentPageRows.push(row);
      currentMainGroup = reportGroup.mainGroup;
    }
  }

  // flush the last page
  flushPage();

  return (
    <Document title="Balance Sheet" onRender={onRender}>
      {pages}
    </Document>
  );
}