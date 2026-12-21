import React from "react";
import { MoneyCategory } from "@prisma/client";
import {
  createFlowRow,
  createGroupHeaderRow,
  createNoDataDocument,
  createReportDocument,
  createTotalRow,
  getReportFlows,
  hasMoneyData,
  sumAmounts,
  type moneyReportProps,
  type reportGroupType,
} from "./BalanceSheetTools";

export { maxRowsPerPage } from "./BalanceSheetTools";

const reportTitle = "Director Expenses";

export default function DirectorExpensesReport(props: moneyReportProps) {
  const { tmntFullData, onRender } = props;

  if (!hasMoneyData(tmntFullData)) return createNoDataDocument(onRender);

  const { outFlows } = getReportFlows(props, reportTitle);

  // use the out flows, not tmntFullData.moneys: the out flows have the pot and
  // eliminator expenses worked out from the saved prize funds
  const expenses = outFlows.filter(
    (money) => money.category === MoneyCategory.EXPENSES,
  );

  const groupRows: React.ReactNode[] = [];
  const reportGroups: reportGroupType[] = [];

  /*****************
   * build groups  *
   *****************/

  // expenses excluding lineage and other
  const expensesTitle = "Expenses excluding Lineage and Other";
  groupRows.push(createGroupHeaderRow("expensesHeader", expensesTitle));
  expenses.forEach((expense, i) => {
    const lastRow = i === expenses.length - 1;
    groupRows.push(createFlowRow(expense, tmntFullData, "expenses", lastRow));
  });
  groupRows.push(createTotalRow("totalExpenses", sumAmounts(expenses), true));
  reportGroups.push({ groupId: "expenses", mainGroup: expensesTitle, rows: [...groupRows] });

  return createReportDocument(reportGroups, tmntFullData, reportTitle, onRender);
}
