import React from "react";
import {
  createEmptyRow,
  createFlowRow,
  createGroupHeaderRow,
  createNoDataDocument,
  createReportDocument,
  createTotalRow,
  getAmount,
  getReportFlows,
  hasMoneyData,
  isSameSubGroup,
  sumAmounts,
  type moneyReportProps,
  type reportGroupType,
} from "./BalanceSheetTools";

export { maxRowsPerPage } from "./BalanceSheetTools";

const reportTitle = "Balance Sheet";

export default function BalanceSheetReport(props: moneyReportProps) {
  const { tmntFullData, onRender } = props;

  if (!hasMoneyData(tmntFullData)) return createNoDataDocument(onRender);

  const { inFlows, outFlows } = getReportFlows(props, reportTitle);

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

  return createReportDocument(reportGroups, tmntFullData, reportTitle, onRender);
}
