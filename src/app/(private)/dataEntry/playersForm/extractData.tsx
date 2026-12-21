import type {
  divEntryType,
  elimEntryType,
  playerType,
  potEntryType,
  brktEntryType,
  gridTmntEntryDataType,
  fullBrktsDataType,
  tmntMoneyType,
  tmntFullType,
} from "@/lib/types/types";
import type { playerEntryRow } from "./populatePlayerRows";
import {
  divEntryHdcpColName,
  brktsColNameEnd,
  feeColNameEnd,
  timeStampColName,
} from "@/app/(private)/dataEntry/playersForm/sfCreatePlayerColumns";
import {
  initDivEntry,
  initElimEntry,
  initPlayer,
  initPotEntry,
  initBrktEntry,
  defaultBrktPlayers,
} from "@/lib/db/initVals";
import { btDbUuid } from "@/lib/uuid";
import { BracketList } from "@/components/brackets/bracketListClass";
import { isValidBtDbId } from "@/lib/validation/validation";
import { MoneyCategory, MoneyFlow } from "@prisma/client";
import { minSortOrder } from "@/lib/validation/constants";
import {
  isZeroDivFeeAllowed,
  parseDivEntryFee,
} from "@/lib/validation/divEntryFee";

type RowDivFee = {
  divId: string;
  fee: number;
  feeColName: string;
};

// Maps source ids to their related money rows for fast lookup while processing rows
type MoneyMaps = {
  divOther: Map<string, tmntMoneyType>; // by div id
  divExpenses: Map<string, tmntMoneyType>; // by div id
  divPrizeFund: Map<string, tmntMoneyType>; // by div id
  potPrizeFund: Map<string, tmntMoneyType>;
  brktPrizeFund: Map<string, tmntMoneyType>;
  brktExpenses: Map<string, tmntMoneyType>;
  brktRefunds: Map<string, tmntMoneyType>;
  elimPrizeFund: Map<string, tmntMoneyType>;
};

// Shared read-only values needed by the extraction helper functions
type ExtractContext = {
  eventId: string;
  squadId: string;
  // division ids in sort order; divIds[0] gets lineage and added money
  divIds: string[];
  lineageNum: number;
  // other and expenses amounts, by division id
  other: Map<string, number>;
  expenses: Map<string, number>;
  addedMoney: number;
  tmntFullData: tmntFullType;
  allBrktsList: Record<string, BracketList>;
  divFeeColNames: string[];
  potFeeColNames: string[];
  brktNumColNames: string[];
  elimFeeColNames: string[];
  feeTextLength: number;
  brktTextLength: number;
  brktFeeMap: Map<string, number>;
  zeroDivFeeAllowed: boolean;
};

// Working result object that is filled in during the single pass through grid rows
type ExtractAccumulator = {
  players: playerType[];
  divEntries: divEntryType[];
  potEntries: potEntryType[];
  brktEntries: brktEntryType[];
  elimEntries: elimEntryType[];
  moneys: tmntMoneyType[];
  feeTotals: Record<string, number>;
  // bracket money in, by bracket id - set once per bracket in calcBracketMoney()
  brktEntryTotals: Map<string, number>;
  // number of refunded bracket entries, by bracket id (same keys as allBrktsList)
  brktRefunds: Record<string, number>;
  expensesOut: tmntMoneyType[];
  // the single lineage row (first division)
  lineageOut: tmntMoneyType;
  potsOut: tmntMoneyType[];
  brktsOut: tmntMoneyType[];
  elimsOut: tmntMoneyType[];
  moneyMaps: MoneyMaps;
};

// Object used to fill in during the single pass through grid rows
const emptyResult = (): gridTmntEntryDataType => ({
  players: [],
  divEntries: [],
  potEntries: [],
  brktEntries: [],
  elimEntries: [],
  moneys: [],
});

/**
 * Checks that the input data is valid BEFORE extraction
 *
 * @param {playerEntryRow[]} rows - array of playerEntryRows - data from dataGrid
 * @param {tmntFullType} tmntFullData - one tournament data
 * @param {Record<string, BracketList>} allBrktsList - record of BracketLists, by bracket id
 * @return {boolean} - true if the input data is valid
 */
const isValidExtractInput = (
  rows: playerEntryRow[],
  tmntFullData: tmntFullType,
  allBrktsList: Record<string, BracketList>,
): boolean => {
  if (!rows || !Array.isArray(rows) || rows.length === 0) return false;
  // must be a record keyed by bracket id, not an array
  if (
    !allBrktsList ||
    typeof allBrktsList !== "object" ||
    Array.isArray(allBrktsList)
  ) {
    return false;
  }

  if (
    !tmntFullData ||
    !tmntFullData.events ||
    tmntFullData.events.length === 0 ||
    !tmntFullData.squads ||
    tmntFullData.squads.length === 0 ||
    !tmntFullData.divs ||
    tmntFullData.divs.length === 0 ||
    !tmntFullData.pots ||
    !tmntFullData.brkts ||
    !tmntFullData.elims
  ) {
    return false;
  }

  return (
    isValidBtDbId(tmntFullData.events[0].id, "evt") &&
    isValidBtDbId(tmntFullData.squads[0].id, "sqd") &&
    isValidBtDbId(tmntFullData.divs[0].id, "div")
  );
};

/**
 * Converts a raw grid cell to a fee
 *
 * @param {unknown} raw - raw grid cell value
 * @returns {number} fee - fee amount, or 0 for blank, null, undefined non-numeric or negative
 */
const parseFee = (raw: unknown): number => {
  if (raw == null) return 0;
  const cleaned = String(raw).replace(/[$,]/g, "").trim();
  if (cleaned === "") return 0;
  const fee = Number(cleaned);
  return Number.isFinite(fee) && fee > 0 ? fee : 0;
};

/**
 * Returns a copy of items sorted by sort_order (items is not changed)
 *
 * @param {T[]} items - divs, pots, brkts or elims
 * @returns {T[]} - sorted copy
 */
const bySortOrder = <T extends { sort_order: number }>(items: T[]): T[] =>
  [...items].sort((a, b) => a.sort_order - b.sort_order);

/**
 * Maps each id to its grid column name, for the columns in colNames
 * (the column name is the id followed by a suffix of -textLength characters)
 *
 * @param {string[]} colNames - grid column names
 * @param {number} textLength - negative length of the column name suffix
 * @returns {Map<string, string>} - column name by id
 */
const colNamesById = (
  colNames: string[],
  textLength: number,
): Map<string, string> =>
  new Map(colNames.map((colName) => [colName.slice(0, textLength), colName]));

/**
 * Builds the extract context - data used by all helper functions
 *
 * @param {playerEntryRow[]} rows - array of playerEntryRows - data from dataGrid
 * @param {tmntFullType} tmntFullData - one tournament data
 * @param {Record<string, BracketList>} allBrktsList - record of BracketLists, by bracket id
 * @return {ExtractContext} - extracted data
 */
const buildExtractContext = (
  rows: playerEntryRow[],
  tmntFullData: tmntFullType,
  allBrktsList: Record<string, BracketList>,
): ExtractContext => {
  // get all unique column names from every Syncfusion grid row
  const rowKeys = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));

  const feeTextLength = feeColNameEnd.length * -1;
  const brktTextLength = brktsColNameEnd.length * -1;

  const validDivIds = new Set(tmntFullData.divs.map((div) => div.id));
  const validPotIds = new Set(tmntFullData.pots.map((pot) => pot.id));
  const validBrktIds = new Set(tmntFullData.brkts.map((brkt) => brkt.id));
  const validElimIds = new Set(tmntFullData.elims.map((elim) => elim.id));

  // get brkt fee map - fast lookup for brkt fee during row processing
  const brktFeeMap = new Map<string, number>();
  tmntFullData.brkts.forEach((brkt) => {
    brktFeeMap.set(brkt.id, Number(brkt.fee));
  });

  const event = tmntFullData.events[0];

  // division ids in sort order
  const divIds = bySortOrder(tmntFullData.divs).map((div) => div.id);

  // other and expenses by division
  // every division uses the event's amounts; if divisions get their
  // own other/expenses amounts, set them here
  const other = new Map<string, number>();
  const expenses = new Map<string, number>();
  divIds.forEach((divId) => {
    other.set(divId, Number(event.other));
    expenses.set(divId, Number(event.expenses));
  });

  // build extract context
  // assume only 1 event, 1 squad
  // lineage and added money go to the first division;
  // other, expenses and prize fund are tracked per division
  return {
    eventId: event.id,
    squadId: tmntFullData.squads[0].id,
    divIds,    
    lineageNum: Number(event.lineage),
    other,
    expenses,
    addedMoney: Number(event.added_money),
    tmntFullData,
    allBrktsList,
    // get groups of fee column names
    divFeeColNames: rowKeys.filter((key) => {
      if (!key.startsWith("div") || !key.endsWith(feeColNameEnd)) {
        return false;
      }

      const divId = key.slice(0, feeTextLength);
      return validDivIds.has(divId);
    }),
    potFeeColNames: rowKeys.filter((key) => {
      if (!key.startsWith("pot") || !key.endsWith(feeColNameEnd)) {
        return false;
      }
      const potId = key.slice(0, feeTextLength);
      return validPotIds.has(potId);
    }),
    brktNumColNames: rowKeys.filter((key) => {
      if (!key.startsWith("brk") || !key.endsWith(brktsColNameEnd)) {
        return false;
      }
      const brktId = key.slice(0, brktTextLength);
      return validBrktIds.has(brktId);
    }),
    elimFeeColNames: rowKeys.filter((key) => {
      if (!key.startsWith("elm") || !key.endsWith(feeColNameEnd)) {
        return false;
      }
      const elimId = key.slice(0, feeTextLength);
      return validElimIds.has(elimId);
    }),
    feeTextLength,
    brktTextLength,
    brktFeeMap,
    zeroDivFeeAllowed: isZeroDivFeeAllowed(tmntFullData.events),
  };
};

/**
 * Creates a money row with common fields already populated.
 * note: sort order is not set - that is done later
 *
 * @param {ExtractContext} ctx - extracted data
 * @param {string} divId - div id
 * @param {MoneyCategory} category - money category
 * @param {MoneyFlow} flow - money flow 
 * @param {number} [amount=0] - amount
 * @param {(string | null)} [potId=null] - pot id
 * @param {(string | null)} [brktId=null] - bracket id
 * @param {(string | null)} [elimId=null] - elim id
 * @return {tmntMoneyType} - base tmntMoneyType
 */
const createMoneyRow = (
  ctx: ExtractContext,
  divId: string,
  category: MoneyCategory,
  flow: MoneyFlow,  
  amount = 0,
  potId: string | null = null,
  brktId: string | null = null,
  elimId: string | null = null,
): tmntMoneyType => ({
  id: btDbUuid("mon"),
  event_id: ctx.eventId,
  squad_id: ctx.squadId,
  div_id: divId,
  category,
  flow,  
  amount,
  pot_id: potId,
  brkt_id: brktId,
  elim_id: elimId,
  sort_order: 0,
});

/**
 * initialize accumulator - create empty arrays that will be filled
 * during row processing
 *
 * event level money out rows:
 *  - lineage: one row, in the first division
 *  - other, expenses, prize fund: one row per division
 *  - added money goes to the first division's prize fund, so that row
 *    starts at the added money
 *
 * @param {playerEntryRow[]} rows - array of playerEntryRows - data from dataGrid
 * @param {ExtractContext} ctx - extracted data
 * @return {ExtractAccumulator} - accumulator
 */
const initAccumulator = (
  rows: playerEntryRow[],
  ctx: ExtractContext,
): ExtractAccumulator => {
  const feeTotals: Record<string, number> = {};

  const rowKeys = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));

  rowKeys.forEach((key) => {
    if (key.endsWith(feeColNameEnd)) {
      feeTotals[key] = 0;
    }
  });

  const div1Id = ctx.divIds[0];

  const acc: ExtractAccumulator = {
    players: [],
    divEntries: [],
    potEntries: [],
    brktEntries: [],
    elimEntries: [],
    moneys: [],
    feeTotals,
    brktEntryTotals: new Map(),
    brktRefunds: Object.fromEntries(
      Object.keys(ctx.allBrktsList).map((brktId) => [brktId, 0]),
    ),
    lineageOut: createMoneyRow(
      ctx,
      div1Id,
      MoneyCategory.LINEAGE,
      MoneyFlow.OUT,      
    ),
    expensesOut: [],
    potsOut: [],
    brktsOut: [],
    elimsOut: [],
    moneyMaps: {
      divOther: new Map(),
      divExpenses: new Map(),
      divPrizeFund: new Map(),
      potPrizeFund: new Map(),
      brktPrizeFund: new Map(),
      brktExpenses: new Map(),
      brktRefunds: new Map(),
      elimPrizeFund: new Map(),
    },
  };

  // event level out flows - lineage first, then other, expenses and
  // prize fund for each division, in division sort order
  acc.expensesOut.push(acc.lineageOut);

  ctx.divIds.forEach((divId) => {

    const otherRow = createMoneyRow(
      ctx,
      divId,
      MoneyCategory.OTHER,
      MoneyFlow.OUT,      
    );

    const expensesRow = createMoneyRow(
      ctx,
      divId,
      MoneyCategory.EXPENSES,
      MoneyFlow.OUT,      
    );

    // added money goes to the first division's prize fund, once per event
    const prizeFundRow = createMoneyRow(
      ctx,
      divId,
      MoneyCategory.PRIZEFUND,
      MoneyFlow.OUT,      
      divId === div1Id ? ctx.addedMoney : 0,
    );

    acc.expensesOut.push(otherRow, expensesRow, prizeFundRow);
    acc.moneyMaps.divOther.set(divId, otherRow);
    acc.moneyMaps.divExpenses.set(divId, expensesRow);
    acc.moneyMaps.divPrizeFund.set(divId, prizeFundRow);
  });

  // pot out flows
  ctx.potFeeColNames.forEach((feeColName) => {
    const potId = feeColName.slice(0, ctx.feeTextLength);
    const pot = ctx.tmntFullData.pots.find((p) => p.id === potId);
    const divId = pot?.div_id ?? div1Id;    

    const prizeFundRow = createMoneyRow(
      ctx,
      divId,
      MoneyCategory.PRIZEFUND,
      MoneyFlow.OUT,      
      0,
      potId,
    );

    const expensesRow = createMoneyRow(
      ctx,
      divId,
      MoneyCategory.EXPENSES,
      MoneyFlow.OUT,      
      0,
      potId,
    );

    acc.potsOut.push(prizeFundRow, expensesRow);
    acc.moneyMaps.potPrizeFund.set(potId, prizeFundRow);
  });

  // bracket out flows
  ctx.brktNumColNames.forEach((brktNumColName) => {
    const brktId = brktNumColName.slice(0, ctx.brktTextLength);
    const brkt = ctx.tmntFullData.brkts.find((b) => b.id === brktId);
    const divId = brkt?.div_id ?? div1Id;
        
    // bracket money in starts at 0, set in calcBracketMoney()
    // (stays 0 when the bracket has no bracket list)
    acc.brktEntryTotals.set(brktId, 0);

    const prizeFundRow = createMoneyRow(
      ctx,
      divId,
      MoneyCategory.PRIZEFUND,
      MoneyFlow.OUT,      
      0,
      null,
      brktId,
    );

    const expensesRow = createMoneyRow(
      ctx,
      divId,
      MoneyCategory.EXPENSES,
      MoneyFlow.OUT,      
      0,
      null,
      brktId,
    );

    const refundsRow = createMoneyRow(
      ctx,
      divId,
      MoneyCategory.REFUNDS,
      MoneyFlow.OUT,      
      0,
      null,
      brktId,
    );

    acc.brktsOut.push(prizeFundRow, expensesRow, refundsRow);
    acc.moneyMaps.brktPrizeFund.set(brktId, prizeFundRow);
    acc.moneyMaps.brktExpenses.set(brktId, expensesRow);
    acc.moneyMaps.brktRefunds.set(brktId, refundsRow);
  });

  // elim out flows
  ctx.elimFeeColNames.forEach((feeColName) => {
    const elimId = feeColName.slice(0, ctx.feeTextLength);
    const elim = ctx.tmntFullData.elims.find((e) => e.id === elimId);
    const divId = elim?.div_id ?? div1Id;    

    const prizeFundRow = createMoneyRow(
      ctx,
      divId,
      MoneyCategory.PRIZEFUND,
      MoneyFlow.OUT,      
      0,
      null,
      null,
      elimId,
    );

    const expensesRow = createMoneyRow(
      ctx,
      divId,
      MoneyCategory.EXPENSES,
      MoneyFlow.OUT,      
      0,
      null,
      null,
      elimId,
    );

    acc.elimsOut.push(prizeFundRow, expensesRow);
    acc.moneyMaps.elimPrizeFund.set(elimId, prizeFundRow);
  });

  return acc;
};
/**
 * process a player - convert one row from data grid into a player
 *
 * @param {playerEntryRow} row - playerEntryRow object - one row from data grid
 * @param {ExtractAccumulator} acc - accumulator
 * @param {ExtractContext} ctx - context
 */
const processPlayer = (
  row: playerEntryRow,
  acc: ExtractAccumulator,
  ctx: ExtractContext,
): void => {
  acc.players.push({
    ...initPlayer,
    id: row.id,
    squad_id: ctx.squadId,
    first_name: row.first_name,
    last_name: row.last_name,
    average: row.average,
    lane: row.lane,
    position: row.position,
  });
};

/**
 * process division entries for one player, one row from data grid
 *
 * @param {playerEntryRow} row - playerEntryRow object - one row from data grid
 * @param {ExtractAccumulator} acc - accumulator
 * @param {ExtractContext} ctx - context
 * @return {RowDivFee[]} - array of RowDivFee
 */
const processDivEntries = (
  row: playerEntryRow,
  acc: ExtractAccumulator,
  ctx: ExtractContext,
): RowDivFee[] => {
  const rowDivFees: RowDivFee[] = [];

  // for each division fee column
  ctx.divFeeColNames.forEach((feeColName) => {
    // not entered: blank, invalid, or $0 when $0 isn't allowed
    const fee = parseDivEntryFee(row[feeColName], ctx.zeroDivFeeAllowed);
    if (fee === null) return;
    const divId = feeColName.slice(0, ctx.feeTextLength);

    // add division entry
    acc.divEntries.push({
      ...initDivEntry,
      id: btDbUuid("den"),
      div_id: divId,
      squad_id: ctx.squadId,
      player_id: row.id,
      fee: String(fee),
      hdcp: row[divEntryHdcpColName(divId)],
    });

    // save the fee for later calculations
    rowDivFees.push({
      divId,
      fee,
      feeColName,
    });
  });

  return rowDivFees;
};

/**
 * Updates the division money out flows for one player.
 *
 * Lineage is charged ONCE PER PLAYER, from the player's highest division
 * entry fee (the first one if fees tie). That is why a second division's
 * entry fee is lower: entry fee - lineage.
 *
 * Other (year end prize fund, bonus pots) and expenses (paper, tournament
 * director's time) are charged on EVERY division entry, to that division.
 *
 * What is left of each division fee goes to that division's prize fund.
 * The first division's prize fund row starts at the event's added money
 * (set in initAccumulator).
 *
 * A $0 division entry (for example a league night running only brackets,
 * pots and eliminators) pays nothing, so it is charged nothing.
 *
 * @param {RowDivFee[]} rowDivFees - division fees paid by the player
 * @param {ExtractAccumulator} acc - accumulator
 * @param {ExtractContext} ctx - context
 */
const updateDivisionMoneyOut = (
  rowDivFees: RowDivFee[],
  acc: ExtractAccumulator,
  ctx: ExtractContext,
): void => {
  if (rowDivFees.length === 0) return;

  // the division entry that pays lineage: highest fee, first one on a tie
  const lineageEntry = rowDivFees.reduce((highest, current) =>
    current.fee > highest.fee ? current : highest,
  );

  rowDivFees.forEach((rowDivFee) => {
    const { divId, fee } = rowDivFee;

    // a $0 entry pays nothing, so it is charged nothing
    if (fee <= 0) return;

    const paysLineage = rowDivFee === lineageEntry;
    const lineage = paysLineage ? ctx.lineageNum : 0;
    const other = ctx.other.get(divId) ?? 0;
    const expenses = ctx.expenses.get(divId) ?? 0;

    // lineage - once per player, single lineage row
    if (paysLineage) {
      acc.lineageOut.amount! += lineage;
    }
    // other and expenses - every division entry, to that division
    const otherRow = acc.moneyMaps.divOther.get(divId);
    if (otherRow) otherRow.amount! += other;

    const expensesRow = acc.moneyMaps.divExpenses.get(divId);
    if (expensesRow) expensesRow.amount! += expenses;

    // the rest of the fee goes to that division's prize fund
    const prizeFundRow = acc.moneyMaps.divPrizeFund.get(divId);
    if (prizeFundRow) prizeFundRow.amount! += fee - lineage - other - expenses;
  });
};

/**
 * process pot entries for one player, one row from data grid
 *
 * @param {playerEntryRow} row - playerEntryRow object - one row from data grid
 * @param {ExtractAccumulator} acc - accumulator
 * @param {ExtractContext} ctx - context
 */
const processPotEntries = (
  row: playerEntryRow,
  acc: ExtractAccumulator,
  ctx: ExtractContext,
): void => {
  // for each pot fee column
  ctx.potFeeColNames.forEach((feeColName) => {
    const fee = parseFee(row[feeColName]);
    if (fee === 0) return; // 0, "0", blank and text all mean "not entered"

    const potId = feeColName.slice(0, ctx.feeTextLength); // get pot id

    // add pot entry
    acc.potEntries.push({
      ...initPotEntry,
      id: btDbUuid("pen"),
      pot_id: potId,
      player_id: row.id,
      fee: String(fee),
    });

    // update the pot prize fund total
    const potPrizeFundRow = acc.moneyMaps.potPrizeFund.get(potId);
    if (potPrizeFundRow) {
      potPrizeFundRow.amount! += fee;
    }
  });
};

/**
 * process bracket entries for one player, one row from data grid
 *
 * Creates the bracket entries and counts the refunds for each bracket.
 * Bracket money is calculated once per bracket, after all rows are
 * processed, in calcBracketMoney().
 *
 * @param {playerEntryRow} row - playerEntryRow - one row from data grid
 * @param {ExtractAccumulator} acc - accumulator
 * @param {ExtractContext} ctx - context
 * @return {void}
 */
const processBracketEntries = (
  row: playerEntryRow,
  acc: ExtractAccumulator,
  ctx: ExtractContext,
): void => {
  // for each bracket count column
  ctx.brktNumColNames.forEach((brktNumColName) => {
    const numBrkts = parseFee(row[brktNumColName]);
    if (numBrkts === 0) return; // 0, "0" and blank mean not entered

    const brktId = brktNumColName.slice(0, ctx.brktTextLength); // get bracket id
    const brktList: BracketList | undefined = ctx.allBrktsList[brktId]; // get bracket list
    const fee = ctx.brktFeeMap.get(brktId) ?? 0; // get bracket fee

    // brackets this player entered beyond the total number of brackets are refunded
    let numRefunds = 0;
    if (brktList) {
      const totalBrkts = brktList.fullCount + brktList.oneByeCount;
      if (totalBrkts < numBrkts) {
        numRefunds = numBrkts - totalBrkts;
        acc.brktRefunds[brktId] += numRefunds;
      }
    }

    // add bracket entry
    acc.brktEntries.push({
      ...initBrktEntry,
      id: btDbUuid("ben"),
      brkt_id: brktId,
      player_id: row.id,
      num_brackets: numBrkts,
      num_refunds: numRefunds,
      // entry fee = brackets entered x fee per bracket (the same value the grid shows)
      fee: String(numBrkts * fee),
      time_stamp: row[timeStampColName(brktId)],
    });
  });
};

/**
 * calculates bracket money in and out flows, once per bracket, after all
 * rows from the data grid have been processed.
 *
 * Uses the bracket list totals, and the refunds counted from the grid rows
 * in processBracketEntries():
 *   money in   = (totalEntries + totalNumRefunds) x fee
 *   prize fund = fullCount x fee x (players - 1)
 *              + oneByeCount x fee x (players - 2)
 *   expenses   = (fullCount + oneByeCount) x fee
 *   refunds    = brktRefunds x fee
 *
 * A bracket with no bracket list has no bracket money (all rows stay 0).
 *
 * @param {ExtractAccumulator} acc - accumulator
 * @param {ExtractContext} ctx - context
 * @return {void}
 */
const calcBracketMoney = (
  acc: ExtractAccumulator,
  ctx: ExtractContext,
): void => {
  ctx.brktNumColNames.forEach((brktNumColName) => {
    const brktId = brktNumColName.slice(0, ctx.brktTextLength); // get bracket id
    const brktList: BracketList | undefined = ctx.allBrktsList[brktId];
    if (!brktList) return;

    const fee = ctx.brktFeeMap.get(brktId) ?? 0; // get bracket fee

    // money in
    acc.brktEntryTotals.set(
      brktId,
      (brktList.totalEntries + brktList.totalNumRefunds) * fee,
    );

    // money out
    const prizeFundRow = acc.moneyMaps.brktPrizeFund.get(brktId);
    if (prizeFundRow) {
      const brkt = ctx.tmntFullData.brkts.find((b) => b.id === brktId);
      const players = Number(brkt?.players ?? defaultBrktPlayers);
      const fullPrizeFund =
        brktList.fullCount * fee * (players - 1);
      const oneByePrizeFund =
        brktList.oneByeCount * fee * (players - 2);
      prizeFundRow.amount = fullPrizeFund + oneByePrizeFund;
    }

    const expensesRow = acc.moneyMaps.brktExpenses.get(brktId);
    if (expensesRow) {
      expensesRow.amount = (brktList.fullCount + brktList.oneByeCount) * fee;
    }

    const refundsRow = acc.moneyMaps.brktRefunds.get(brktId);
    if (refundsRow) {
      refundsRow.amount = (acc.brktRefunds[brktId] ?? 0) * fee;
    }
  });
};

/**
 * process eliminator entries for one player, one row from data grid
 *
 * @param {playerEntryRow} row - playerEntryRow - one row from data grid
 * @param {ExtractAccumulator} acc - accumulator
 * @param {ExtractContext} ctx - context
 */
const processElimEntries = (
  row: playerEntryRow,
  acc: ExtractAccumulator,
  ctx: ExtractContext,
): void => {
  // for each eliminator fee column
  ctx.elimFeeColNames.forEach((feeColName) => {
    const fee = parseFee(row[feeColName]);
    if (fee === 0) return; // 0, "0", blank and text all mean "not entered"

    const elimId = feeColName.slice(0, ctx.feeTextLength); // get eliminator id

    // add elim entry
    acc.elimEntries.push({
      ...initElimEntry,
      id: btDbUuid("een"),
      elim_id: elimId,
      player_id: row.id,
      fee: String(fee),
    });

    // update the eliminator prize fund
    const elimPrizeFundRow = acc.moneyMaps.elimPrizeFund.get(elimId);
    if (elimPrizeFundRow) {
      elimPrizeFundRow.amount! += fee;
    }
  });
};

/**
 * keep running totals for every fee column in the data grid
 *
 * Each column is parsed the same way its entries are created, so money in
 * always matches the entries and money out:
 *  - division fee columns use parseDivEntryFee (same as processDivEntries)
 *  - bracket, pot and eliminator fee columns use parseFee
 *
 * @param {playerEntryRow} row - playerEntryRow - one row from data grid
 * @param {ExtractAccumulator} acc - accumulator
 * @param {ExtractContext} ctx - context
 */
const updateFeeTotals = (
  row: playerEntryRow,
  acc: ExtractAccumulator,
  ctx: ExtractContext,
): void => {
  Object.keys(acc.feeTotals).forEach((key) => {
    if (!key.endsWith(feeColNameEnd)) return;

    if (key.startsWith("div")) {
      // null = not entered (blank, invalid, or $0 when $0 isn't allowed)
      acc.feeTotals[key] +=
        parseDivEntryFee(row[key], ctx.zeroDivFeeAllowed) ?? 0;
    } else if (
      key.startsWith("brk") ||
      key.startsWith("pot") ||
      key.startsWith("elm")
    ) {
      acc.feeTotals[key] += parseFee(row[key]);
    }
  });
};

/**
 * creates money in flows after all rows from the data grid have been processed
 *
 * Rows are created in the same order the tournament shows them: added money,
 * then divisions, pots, brackets and eliminators, each in sort_order.
 * Only divisions, pots, brackets and eliminators that have a column in the
 * grid get a row.
 *
 * @param {Record<string, number>} feeTotals - fee column totals (divs, pots, elims)
 * @param {Map<string, number>} brktEntryTotals - bracket money in, by bracket id
 * @param {ExtractContext} ctx - context
 * @return {tmntMoneyType[]} - money in flows
 */
const getMoneyInFlows = (
  feeTotals: Record<string, number>,
  brktEntryTotals: Map<string, number>,
  ctx: ExtractContext,
): tmntMoneyType[] => {
  const moneys: tmntMoneyType[] = [];

  let sortOrder = minSortOrder; // start with lowest sort order

  const pushIn = (
    divId: string,
    category: MoneyCategory,
    amount: number,
    potId: string | null = null,
    brktId: string | null = null,
    elimId: string | null = null,
  ) => {
    moneys.push({
      ...createMoneyRow(
        ctx,
        divId,
        category,
        MoneyFlow.IN,
        amount,
        potId,
        brktId,
        elimId,
      ),
      sort_order: sortOrder,
    });
    sortOrder++;
  };

  // grid column name for each division, pot, bracket and eliminator id
  const divFeeCols = colNamesById(ctx.divFeeColNames, ctx.feeTextLength);
  const potFeeCols = colNamesById(ctx.potFeeColNames, ctx.feeTextLength);
  const brktNumCols = colNamesById(ctx.brktNumColNames, ctx.brktTextLength);
  const elimFeeCols = colNamesById(ctx.elimFeeColNames, ctx.feeTextLength);

  // added money always goes to the first division, created exactly once;
  // the same amount starts the event prize fund (see initAccumulator)
  pushIn(ctx.divIds[0], MoneyCategory.ADDED, ctx.addedMoney);

  // divisions, in division sort order
  bySortOrder(ctx.tmntFullData.divs).forEach((div) => {
    const feeColName = divFeeCols.get(div.id);
    if (!feeColName) return; // no column in the grid
    pushIn(div.id, MoneyCategory.ENTRIES, feeTotals[feeColName] ?? 0);
  });

  // pots, in pot sort order
  bySortOrder(ctx.tmntFullData.pots).forEach((pot) => {
    const feeColName = potFeeCols.get(pot.id);
    if (!feeColName) return; // no column in the grid
    if (!pot.div_id) {
      pushIn("", MoneyCategory.ERROR, 0, pot.id);
      return;
    }
    pushIn(pot.div_id, MoneyCategory.ENTRIES, feeTotals[feeColName] ?? 0, pot.id);
  });

  // brackets, in bracket sort order - brackets entered x bracket fee,
  // the same values used for money out
  bySortOrder(ctx.tmntFullData.brkts).forEach((brkt) => {
    if (!brktNumCols.has(brkt.id)) return; // no column in the grid
    if (!brkt.div_id) {
      pushIn("", MoneyCategory.ERROR, 0, null, brkt.id);
      return;
    }
    pushIn(
      brkt.div_id,
      MoneyCategory.ENTRIES,
      brktEntryTotals.get(brkt.id) ?? 0,
      null,
      brkt.id,
    );
  });

  // eliminators, in eliminator sort order
  bySortOrder(ctx.tmntFullData.elims).forEach((elim) => {
    const feeColName = elimFeeCols.get(elim.id);
    if (!feeColName) return; // no column in the grid
    if (!elim.div_id) {
      pushIn("", MoneyCategory.ERROR, 0, null, null, elim.id);
      return;
    }
    pushIn(
      elim.div_id,
      MoneyCategory.ENTRIES,
      feeTotals[feeColName] ?? 0,
      null,
      null,
      elim.id,
    );
  });

  return moneys;
};

/**
 * builds a lookup key for a saved pot or eliminator money out row
 *
 * @param {MoneyCategory} category - money category (PRIZEFUND or EXPENSES)
 * @param {string} sourceId - pot id or eliminator id
 * @return {string} - lookup key
 */
const savedMoneyKey = (category: MoneyCategory, sourceId: string): string =>
  `${category}|${sourceId}`;

/**
 * puts the pot and eliminator money out rows in pot and eliminator
 * sort_order, and keeps the saved pot and eliminator expenses, when there
 * are saved rows (tmntFullData.moneys)
 *
 * - order: rows are sorted by their pot's or eliminator's sort_order; a
 *   pot's (or eliminator's) prize fund row stays before its expenses row
 *
 * - tmntFullData.moneys empty: nothing changes, the calculated values are used
 *   (prize fund = money in, expenses = 0)
 * - tmntFullData.moneys has data: for each pot and eliminator
 *     expenses   = saved expenses (0 if there is no saved expenses row)
 *     prize fund = money in - expenses
 *   the saved prize fund amount is NOT used: entries can change after a
 *   save, so it is always recalculated and money in = money out.
 *   Rows that were already saved (same category, OUT, same pot or eliminator
 *   id) keep their saved id and div_id. sort_order is set later by
 *   appendMoneyOutRows.
 * - if expenses are more than the money in, the prize fund is negative
 * - if there is more than one matching saved row, the first one is used
 *
 * tmntFullData.moneys is not changed - the rows are copied
 *
 * @param {ExtractAccumulator} acc - accumulator
 * @param {ExtractContext} ctx - context
 * @returns {void}
 */
const applySavedPotElimMoneyOut = (
  acc: ExtractAccumulator,
  ctx: ExtractContext,
): void => {
  const savedMoneys = ctx.tmntFullData.moneys;

  // position of each pot and eliminator in sort order
  const potRank = new Map(
    bySortOrder(ctx.tmntFullData.pots).map((pot, i) => [pot.id, i]),
  );
  const elimRank = new Map(
    bySortOrder(ctx.tmntFullData.elims).map((elim, i) => [elim.id, i]),
  );

  // sort is stable, so each prize fund row stays before its expenses row
  acc.potsOut.sort(
    (a, b) => (potRank.get(a.pot_id ?? "") ?? 0) - (potRank.get(b.pot_id ?? "") ?? 0),
  );
  acc.elimsOut.sort(
    (a, b) =>
      (elimRank.get(a.elim_id ?? "") ?? 0) - (elimRank.get(b.elim_id ?? "") ?? 0),
  );

  if (!Array.isArray(savedMoneys) || savedMoneys.length === 0) return;

  const savedPots = new Map<string, tmntMoneyType>();
  const savedElims = new Map<string, tmntMoneyType>();

  savedMoneys.forEach((money) => {
    if (!money || money.flow !== MoneyFlow.OUT) return;
    if (
      money.category !== MoneyCategory.PRIZEFUND &&
      money.category !== MoneyCategory.EXPENSES
    ) {
      return;
    }
    if (money.pot_id) {
      const key = savedMoneyKey(money.category, money.pot_id);
      if (!savedPots.has(key)) savedPots.set(key, money);
    } else if (money.elim_id) {
      const key = savedMoneyKey(money.category, money.elim_id);
      if (!savedElims.has(key)) savedElims.set(key, money);
    }
  });

  // row: calculated money out row, with prize fund = money in, expenses = 0
  const applySaved = (
    row: tmntMoneyType,
    savedRows: Map<string, tmntMoneyType>,
    sourceId: string,
  ): tmntMoneyType => {
    const saved = savedRows.get(savedMoneyKey(row.category, sourceId));
    const savedExpenses = Number(
      savedRows.get(savedMoneyKey(MoneyCategory.EXPENSES, sourceId))?.amount ?? 0,
    );

    return {
      ...(saved ?? row),
      amount:
        row.category === MoneyCategory.PRIZEFUND
          ? (row.amount ?? 0) - savedExpenses
          : savedExpenses,
    };
  };

  acc.potsOut = acc.potsOut.map((row) =>
    applySaved(row, savedPots, row.pot_id ?? ""),
  );
  acc.elimsOut = acc.elimsOut.map((row) =>
    applySaved(row, savedElims, row.elim_id ?? ""),
  );
};

/**
 * finalizes the money rows
 *
 * money IN already stored in acc.moneys. This helper appends all
 * money OUT rows, sets sort order, and adds row to acc.moneys
 *
 * @param {ExtractAccumulator} acc - accumulator
 * @returns {void}
 */
const appendMoneyOutRows = (acc: ExtractAccumulator): void => {
  // continue from the last money-in row, or start at minSortOrder if there are none
  let sortOrder =
    acc.moneys.length > 0
      ? acc.moneys[acc.moneys.length - 1].sort_order + 1
      : minSortOrder;

  // get all the money out rows
  const moneyOutRows = [
    ...acc.expensesOut,
    ...acc.potsOut,
    ...acc.brktsOut,
    ...acc.elimsOut,
  ];

  // for each money out row, set sort order and add to acc.moneys
  moneyOutRows.forEach((moneyRow) => {
    moneyRow.sort_order = sortOrder;
    sortOrder++;
    acc.moneys.push(moneyRow);
  });
};

/**
 * extracts data from rows in grid
 *
 * @param {playerEntryRow[]} rows - array of rows in data grid
 * @param {tmntFullType} tmntFullData - one tournament data
 * @param {Record<string, BracketList>} allBrktsList - record of BracketLists, by bracket id
 * @returns {gridTmntEntryDataType} - extracted entry data
 */
export const extractDataFromRows = (
  rows: playerEntryRow[],
  tmntFullData: tmntFullType,
  allBrktsList: Record<string, BracketList>,
): gridTmntEntryDataType => {
  // validate inputs
  if (!isValidExtractInput(rows, tmntFullData, allBrktsList)) {
    return emptyResult();
  }

  // build the setup objects
  const ctx = buildExtractContext(rows, tmntFullData, allBrktsList);
  const acc = initAccumulator(rows, ctx);

  // single pass through the grid rows
  rows.forEach((row) => {
    processPlayer(row, acc, ctx);

    // get div fees for player
    const rowDivFees = processDivEntries(row, acc, ctx);
    updateDivisionMoneyOut(rowDivFees, acc, ctx);

    // get pot, brkt, and elim entries for player
    processPotEntries(row, acc, ctx);
    processBracketEntries(row, acc, ctx);
    processElimEntries(row, acc, ctx);

    // update running totals
    updateFeeTotals(row, acc, ctx);
  });

  // bracket money comes from the bracket lists, once per bracket
  calcBracketMoney(acc, ctx);

  // brackets - from the bracket list totals (see calcBracketMoney)
  acc.moneys.push(...getMoneyInFlows(acc.feeTotals, acc.brktEntryTotals, ctx));

  // pot and eliminator money out in sort order; saved pot and eliminator
  // expenses are kept, and prize fund = money in - expenses
  applySavedPotElimMoneyOut(acc, ctx);

  appendMoneyOutRows(acc); // add out flows

  return {
    players: acc.players,
    divEntries: acc.divEntries,
    potEntries: acc.potEntries,
    brktEntries: acc.brktEntries,
    elimEntries: acc.elimEntries,
    moneys: acc.moneys,
  };
};

/**
 * Extracts full brkts data
 *
 * @param {Record<string, BracketList>} allBrktsList - record of BracketLists with randomized brackets, by bracket id 
 * @returns {fullBrktsDataType} - full brkts data
 */
export const extractFullBrktsData = (
  allBrktsList: Record<string, BracketList>,  
): fullBrktsDataType => {
  if (
    !allBrktsList ||
    typeof allBrktsList !== "object" ||
    Array.isArray(allBrktsList) ||
    Object.keys(allBrktsList).length === 0
  )
    return {
      oneBrkts: [],
      brktSeeds: [],
    };

  const fbData: fullBrktsDataType = {
    oneBrkts: [],
    brktSeeds: [],
  };

  try {
    Object.values(allBrktsList).forEach((brktList) => {
      for (let bindex = 0; bindex < brktList.brackets.length; bindex++) {
        // create parent row in array of one brkts
        const one_brkt_id = btDbUuid("obk");
        fbData.oneBrkts.push({
          id: one_brkt_id,
          brkt_id: brktList.brktId,
          bindex: bindex,
        });

        // create child rows in array of brkt seeds
        const brkt = brktList.brackets[bindex];
        for (let seed = 0; seed < brkt.players.length; seed++) {
          const player = brkt.players[seed];
          fbData.brktSeeds.push({
            one_brkt_id: one_brkt_id,
            seed: seed,
            player_id: player,
          });
        }
      }
    });
    return fbData;
  } catch {
    return {
      oneBrkts: [],
      brktSeeds: [],
    };
  }
};
