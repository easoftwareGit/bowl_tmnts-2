import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import {
  tmntObjectHasData,
} from "@/lib/reportTools";
import type {
  elimPfType,
  potPfType,
  tmntFullType,
  tmntMoneyType,
  reportGridCol,
} from "@/lib/types/types";
import { dateTo_MMddyyyy } from "@/lib/dateTools";
import { MoneyCategory, MoneyFlow } from "@prisma/client";
import { getBrktOrElimName, getDivName, getPotName } from "@/lib/getName";
import { localConfig } from "@/lib/currency/const";
import { formatValueSymbSep2Dec } from "@/lib/currency/formatValue";
import { ptGame } from "@/lib/validation/constants";

export type reportGroupType = {
  groupId: string,
  mainGroup: string,
  rows: React.ReactNode[],
};

/** props for the Balance Sheet and Director Expenses reports */
export type moneyReportProps = {
  tmntFullData: tmntFullType;
  /** saved pot prize funds for the whole tournament */
  potPfs: potPfType[];
  /** saved eliminator prize funds for the whole tournament */
  elimPfs: elimPfType[];
  onRender?: () => void;
};

/** most report rows on one page, including a "continued" header row */
export const maxRowsPerPage = 38;

const categoryColWidth = 80;
const descripColWidth = 170;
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
  const categoryCol: reportGridCol = {
    key: "source" + pageStr,
    label: "",
    width: categoryColWidth,
    align: "left",
  };
  const descripCol: reportGridCol = {
    key: "descrip" + pageStr,
    label: "Description",
    width: descripColWidth,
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
  return [categoryCol, descripCol, amountCol, totalCol];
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

export const createGroupHeaderRow = (
  key: string,
  text: string,
): React.ReactNode => (
  <View key={key} style={styles.tableRow}>
    <Text style={styles.groupHeaderCell}>{text}</Text>
  </View>
);

export const createFlowRow = (
  money: tmntMoneyType,
  tmntFullData: tmntFullType,  
  groupType: string,
  lastRow: boolean,
): React.ReactNode => {  
  const category = getMoneyRowCategory(money);
  const descrip = getMoneyRowDescrip(money, tmntFullData, money.div_id);
  const amount = formatValueSymbSep2Dec(getAmount(money).toString(), localConfig);
  const cellStyle = lastRow ? styles.lastRowCell : styles.cell;
  return (
    <View key={money.id + groupType} style={styles.tableRow}>
      <View
        key={money.id + "category"}
        style={[cellStyle, { width: categoryColWidth }]}
      >
        <Text style={styles.leftText}>{category}</Text>
      </View>
      <View
        key={money.id + "descrip"}
        style={[cellStyle, { width: descripColWidth }]}
      >
        <Text style={styles.leftText}>{descrip}</Text>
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

export const createTotalRow = (
  key: string,
  totalAmount: number,
  subGroup: boolean = false,  
): React.ReactNode => {
  const amount = formatValueSymbSep2Dec(totalAmount.toString(), localConfig);
  if (subGroup) {
    return (
      <View key={key} style={styles.tableRow}>
        <View
          key={key + "_category"}
          style={[styles.cell, { width: categoryColWidth }]}
        >
          <Text></Text>
        </View>
        <View
          key={key + "_descrip"}
          style={[styles.cell, { width: descripColWidth }]}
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
          key={key + "_subTotal"}
          style={[styles.lastRowCell, { width: totalColWidth }]}
        >
          <Text style={styles.rightText}>{amount}</Text>
        </View>
      </View>
    );
  } else {
    return (
      <View key={key} style={styles.tableRow}>
        <View
          key={key + "_category"}
          style={[styles.cell, { width: categoryColWidth }]}
        >
          <Text></Text>
        </View>
        <View
          key={key + "_descrip"}
          style={[styles.cell, { width: descripColWidth }]}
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

export const createEmptyRow = (key: string): React.ReactNode => {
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
export const getAmount = (money: tmntMoneyType): number => money.amount ?? 0;

export const sumAmounts = (moneys: tmntMoneyType[]): number =>
  moneys.reduce((total, money) => total + getAmount(money), 0);

const getMoneyRowCategory = (money: tmntMoneyType): string => {
  switch (money.category) {
    case MoneyCategory.ADDED:
      return "Added";
    case MoneyCategory.ENTRIES:
      return "Entries"
    case MoneyCategory.EXPENSES:
      return 'Expenses';
    case MoneyCategory.LINEAGE:
      return 'Lineage';
    case MoneyCategory.OTHER:
      return 'Other';
    case MoneyCategory.PRIZEFUND:
      return 'Prize Fund';
    case MoneyCategory.REFUNDS:
      return 'Refunds';
    default:
      return "";
  }
};

const divEntriesCount = (divId: string, tmntFullData: tmntFullType) =>
  tmntFullData.divEntries.filter((entry) => entry.div_id === divId).length;

const getMoneyRowDescrip = (
  money: tmntMoneyType,  
  tmntFullData: tmntFullType,
  divId: string,
): string => {
  const divName = getDivName(divId, tmntFullData.divs);
  switch (money.category) {
    case MoneyCategory.ADDED:
      return "Added Money";
    case MoneyCategory.ENTRIES:
      if (money.pot_id != null) return getPotSource(money.pot_id, tmntFullData);
      if (money.brkt_id != null) return getBrktSource(money.brkt_id, tmntFullData);
      if (money.elim_id != null) return getElimSource(money.elim_id, tmntFullData);
      return "Division: " + divName;
    case MoneyCategory.EXPENSES:
      if (money.pot_id != null) return getPotSource(money.pot_id, tmntFullData);
      if (money.brkt_id != null) return getBrktSource(money.brkt_id, tmntFullData);
      if (money.elim_id != null) return getElimSource(money.elim_id, tmntFullData);
      const expPerEntry = tmntFullData.events[0].expenses ?? '0';
      const formattedExpPerEntry = formatValueSymbSep2Dec(expPerEntry, localConfig);
      return `${divName}: ${divEntriesCount(divId, tmntFullData)} * ${formattedExpPerEntry}`;
    case MoneyCategory.LINEAGE:
      const numPlayers = tmntFullData?.players?.length ?? 0;
      const lineageRate = tmntFullData?.events[0].lineage ?? '0';
      const formattedLineageRate = formatValueSymbSep2Dec(lineageRate, localConfig);
      return `Lineage: ${numPlayers} * ${formattedLineageRate}`;
    case MoneyCategory.OTHER:
      const otherPerEntry = tmntFullData.events[0].other ?? '0';
      const formattedOtherPerEntry = formatValueSymbSep2Dec(otherPerEntry, localConfig);
      return `${divName}: ${divEntriesCount(divId, tmntFullData)} * ${formattedOtherPerEntry}`;      
    case MoneyCategory.PRIZEFUND:
      if (money.pot_id != null) return getPotSource(money.pot_id, tmntFullData);
      if (money.brkt_id != null) return getBrktSource(money.brkt_id, tmntFullData);
      if (money.elim_id != null) return getElimSource(money.elim_id, tmntFullData); 
      const divSort = tmntFullData.divs.find((div) => div.id === divId)?.sort_order ?? 0;
      const pfPerEntry = tmntFullData.events[0].prize_fund ?? '0';
      const formattedPfPerEntry = formatValueSymbSep2Dec(pfPerEntry, localConfig);      
      if (divSort === 1) {
        const added = tmntFullData.events[0].added_money ?? '0';
        const formattedAdded = formatValueSymbSep2Dec(added, localConfig);
        return `${divName}: (${divEntriesCount(divId, tmntFullData)} * ${formattedPfPerEntry}) + ${formattedAdded}`;
      } else { 
        return `${divName}: ${divEntriesCount(divId, tmntFullData)} * ${formattedPfPerEntry}`;
      }      
    case MoneyCategory.REFUNDS:
      return money.brkt_id != null ? getBrktSource(money.brkt_id, tmntFullData) : "";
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

/** true when both moneys are for the same division, pot, bracket or eliminator */
export const isSameSubGroup = (a: tmntMoneyType, b: tmntMoneyType): boolean =>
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

/**
 * Sums saved prize fund amounts. Returns null when nothing has been saved,
 * which is different from a saved total of 0.
 */
const sumSavedPrizes = (prizeFunds: { amount: number | null }[]): number | null =>
  prizeFunds.length === 0
    ? null
    : prizeFunds.reduce((total, pf) => total + (pf.amount ?? 0), 0);

/** rounds to whole cents, to remove floating-point noise */
const roundToCents = (amount: number): number => Math.round(amount * 100) / 100;

/**
 * Replaces the Prize Fund and Expenses amounts of one pot or eliminator with
 * amounts worked out from its saved prize funds:
 *
 *   prize fund = saved prizes
 *   expenses   = entry fees - saved prizes
 *
 * Any other out flows for the pot or eliminator are not changed.
 *
 * @param moneys - all moneys for this pot or eliminator, in and out
 * @param savedPrizes - total of the saved prizes
 */
const applySavedPrizes = (
  moneys: tmntMoneyType[],
  savedPrizes: number,
): tmntMoneyType[] => {
  const entries = moneys.filter(
    (money) =>
      money.flow === MoneyFlow.IN && money.category === MoneyCategory.ENTRIES,
  );
  const newAmounts = [
    {
      category: MoneyCategory.PRIZEFUND,
      amount: roundToCents(savedPrizes),
    },
    {
      category: MoneyCategory.EXPENSES,
      amount: roundToCents(sumAmounts(entries) - savedPrizes),
    },
  ];

  const outFlows = sortedFlows(moneys, MoneyFlow.OUT);
  newAmounts.forEach(({ category, amount }) => {
    const index = outFlows.findIndex((money) => money.category === category);
    if (index >= 0) {
      outFlows[index] = { ...outFlows[index], amount };
    } else if (amount !== 0 && moneys.length > 0) {
      // no money record for this category: add a row, so that the out flows
      // still add up to the entry fees
      outFlows.push({
        ...moneys[0],
        id: `${moneys[0].id}_${category}`,
        category,
        flow: MoneyFlow.OUT,
        amount,
      });
    }
  });
  return outFlows;
};

/**
 * Gets the out flows for all pots, or for all eliminators, in their own sort
 * order. Uses the saved prize funds when there are any, and the tournament's
 * money records when there are none.
 *
 * @param features - tmntFullData.pots or tmntFullData.elims
 * @param idKey - money field that holds the pot or eliminator id
 * @param getSavedPrizes - saved prizes for an id, or null if none are saved
 */
const getFeatureOutFlows = (
  moneys: tmntMoneyType[],
  features: { id: string; sort_order: number }[],
  idKey: "pot_id" | "elim_id",
  getSavedPrizes: (id: string) => number | null,
): tmntMoneyType[] => {
  const sortedFeatures = [...features].sort((a, b) => a.sort_order - b.sort_order);

  const featureOutFlows = sortedFeatures.flatMap((feature) => {
    const featureMoneys = moneys.filter((money) => money[idKey] === feature.id);
    const savedPrizes = getSavedPrizes(feature.id);
    return savedPrizes === null
      ? sortedFlows(featureMoneys, MoneyFlow.OUT)
      : applySavedPrizes(featureMoneys, savedPrizes);
  });

  // keep money for a pot or eliminator that is not in the tournament, so it
  // is not silently left out of the total
  const featureIds = new Set(features.map((feature) => feature.id));
  const otherOutFlows = sortedFlows(moneys, MoneyFlow.OUT).filter((money) => {
    const id = money[idKey];
    return id != null && !featureIds.has(id);
  });

  return [...featureOutFlows, ...otherOutFlows];
};

/**
 * Gets the report's out flows in sub group order: divisions, pots, brackets,
 * eliminators.
 */
const getOutFlows = (
  tmntFullData: tmntFullType,
  potPfs: potPfType[],
  elimPfs: elimPfType[],
): tmntMoneyType[] => {
  const { moneys, pots, elims, events } = tmntFullData;
  const outFlows = sortedFlows(moneys, MoneyFlow.OUT);

  const getSavedPotPrizes = (potId: string): number | null => {
    const saved = sumSavedPrizes(potPfs.filter((pf) => pf.pot_id === potId));
    if (saved === null) return null;

    // a Game pot pays out after every game, and its saved prize funds are for
    // one game; same calculation as the pot prize fund page
    const pot = pots.find((pot) => pot.id === potId);
    return pot?.pot_type === ptGame ? saved * (events[0]?.games ?? 0) : saved;
  };

  const getSavedElimPrizes = (elimId: string): number | null =>
    sumSavedPrizes(elimPfs.filter((pf) => pf.elim_id === elimId));

  return [
    ...outFlows.filter(isDivMoney),
    ...getFeatureOutFlows(moneys, pots, "pot_id", getSavedPotPrizes),
    ...outFlows.filter((money) => money.brkt_id != null),
    ...getFeatureOutFlows(moneys, elims, "elim_id", getSavedElimPrizes),
  ];
};

/**
 * Gets the in flows and out flows for a report. A tournament always has both;
 * if either is missing the money data is broken, so throw rather than print a
 * wrong report.
 *
 * @param reportTitle - report name, used in the error message
 */
export const getReportFlows = (
  { tmntFullData, potPfs, elimPfs }: moneyReportProps,
  reportTitle: string,
): { inFlows: tmntMoneyType[]; outFlows: tmntMoneyType[] } => {
  const inFlows = sortedFlows(tmntFullData.moneys, MoneyFlow.IN);
  const outFlows = getOutFlows(tmntFullData, potPfs, elimPfs);

  if (inFlows.length === 0) {
    throw new Error(`${reportTitle}: no in flows found for this tournament.`);
  }
  if (outFlows.length === 0) {
    throw new Error(`${reportTitle}: no out flows found for this tournament.`);
  }
  return { inFlows, outFlows };
};

/********************
 * create documents *
 ********************/

/** true when the tournament has data and at least one money record */
export const hasMoneyData = (tmntFullData: tmntFullType): boolean =>
  !!tmntFullData &&
  tmntObjectHasData(tmntFullData) &&
  !!tmntFullData.moneys &&
  tmntFullData.moneys.length > 0;

/** document to show when there is no tournament data */
export const createNoDataDocument = (onRender?: () => void) => (
  <Document title="No Data" onRender={onRender}>
    <Page size="LETTER" style={styles.page}>
      <Text>No tournament data found.</Text>
    </Page>
  </Document>
);

/** splits the report groups into pages, keeping each group together if it fits */
const createPages = (
  reportGroups: reportGroupType[],
  tmntFullData: tmntFullType,
  reportTitle: string,
): React.ReactNode[] => {
  const tmntName = tmntFullData.tmnt.tmnt_name ?? "";
  const tmntDateStr = tmntFullData.tmnt.start_date_str
    ? dateTo_MMddyyyy(tmntFullData.tmnt.start_date_str)
    : "";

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
        <Text style={styles.balanceSheet}>{reportTitle}</Text>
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

  return pages;
};

/**
 * Creates the report document from its groups of rows.
 *
 * @param reportTitle - document title, also shown at the top of each page
 */
export const createReportDocument = (
  reportGroups: reportGroupType[],
  tmntFullData: tmntFullType,
  reportTitle: string,
  onRender?: () => void,
) => (
  <Document title={reportTitle} onRender={onRender}>
    {createPages(reportGroups, tmntFullData, reportTitle)}
  </Document>
);