"use client";
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useSelector } from "react-redux";
import { useParams } from "next/navigation";
import PlayersEntryForm from "@/app/(private)/dataEntry/playersForm/playersForm";
import type { brktType } from "@/lib/types/types";
import {
  entryFeeColName,
  entryNumBrktsColName,
  feeColNameEnd,
} from "@/app/(private)/dataEntry/playersForm/sfCreatePlayerColumns";
import { getBrktOrElimName, getPotName } from "@/lib/getName";
import { OverlayTrigger, Tooltip, Tab, Tabs, type TooltipProps } from "react-bootstrap";
import { BracketList } from "@/components/brackets/bracketListClass";
import WaitModal from "@/components/modal/waitModal";
import { defaultBrktGames, defaultPlayersPerMatch } from "@/lib/db/initVals";
import { selectTmntFullData } from "@/redux/features/tmntFullData/tmntFullDataSlice";
import { playerEntryRow, populatePlayerRows } from "@/app/(private)/dataEntry/playersForm/populatePlayerRows";
import { SquadStage } from "@prisma/client";
import { createByePlayer } from "@/components/brackets/byePlayer";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { getSquadStage } from "@/app/(private)/dataEntry/tmntForm/tmntTools";
import { dummySquadId } from "@/lib/validation/constants";
import { isDivEntered, isZeroDivFeeAllowed } from "@/lib/validation/divEntryFee";

// edit players:
// http://localhost:3000/dataEntry/tmt_d237a388a8fc4641a2e37233f1d6bebd/editPlayers

const initByePlayer = createByePlayer(dummySquadId); // ok to use dummy data, not saved

/**
 * builds brkts list map
 *
 * @param {brktType[]} brkts - array of brkts
 * @param {playerEntryRow[]} rows - array of playerEntryData, current data entry rows
 * @returns {Record<string, BracketList>} - brkts list map
 */
const buildBrktList = (
  brkts: brktType[],
  rows: playerEntryRow[] = [],
): Record<string, BracketList> => {
  const bList: Record<string, BracketList> = {};
  brkts.forEach((brkt) => {
    const gameNumbers: number[] = [brkt.start, brkt.start + 1, brkt.start + 2];
    const brktList = new BracketList(
      brkt.id,
      defaultPlayersPerMatch,
      defaultBrktGames,
      gameNumbers,
      initByePlayer,
      null, // no saved brackets
      // prev?.brackets
    );
    brktList.calcTotalBrkts(rows);
    bList[brkt.id] = brktList;
  });
  return bList;
};

/**
 * tooltip for brackets that have refunds
 */
const renderRefundsToolTip = (props: TooltipProps) => (
  <Tooltip id="button-tooltip" {...props}>
    Some player(s) have refunds. Adding players to brackets may not fill all
    brackets but increase number of brackets needed.
  </Tooltip>
);

export default function EditPlayersPage() {
  const params = useParams();
  const tmntId = params.tmntId as string;

  const [rows, setRows] = useState<playerEntryRow[]>([]);
  const [entriesCount, setEntriesCount] = useState<Record<string, number>>({});
  const [allBrktsList, setAllBrktsList] = useState<Record<string, BracketList>>({});
  const [gotRefunds, setGotRefunds] = useState<Record<string, boolean>>({});

  const [stage, setStage] = useState<SquadStage | null>(null);
  const [gotStage, setGotStage] = useState(false);
  const [stageError, setStageError] = useState("");

  const [isNavigatingAfterSave, setIsNavigatingAfterSave] = useState(false);

  const defaultTabKey = "divs";
  const [tabKey, setTabKey] = useState(defaultTabKey);

  // rows as last loaded or saved, for change detection.
  // state (not a ref) so dataWasChanged recalculates after a save
  const [savedRows, setSavedRows] = useState<playerEntryRow[]>([]);

  // the id of the tournament the form state was initialized from.
  // initialize only once per tournament: later redux updates, rerenders or
  // re-fetches must not overwrite the user's edits, but opening a different
  // tournament must load that tournament's rows
  const initializedForRef = useRef<string | null>(null);

  // redux selectors
  // dataEntry/[tmntId]/layout.tsx renders this page only after the tournament
  // in the URL is loaded, so stateTmntFullData is this tournament
  const stateTmntFullData = useSelector(selectTmntFullData);

  // the layout guarantees this on first render; still checked so the page
  // never builds rows from a different tournament's data
  const isLoaded = stateTmntFullData?.tmnt?.id === tmntId;

  const firstSquadId = stateTmntFullData?.squads?.[0]?.id ?? "";
  // bowlers are entered into a squad; without one there's nothing to edit
  const hasSquad = firstSquadId !== "";

  // init values for form when retrieving data from state
  // computes ALL initial derived values from tournament data.
  // calculations only need to be done once, no recalc after every render
  const initValues = useMemo(() => {
    const entriesCountInit: Record<string, number> = {};
    if (!stateTmntFullData) {
      return {
        entriesCountInit,
        currRows: [] as playerEntryRow[],
        allBrktsListInit: {} as Record<string, BracketList>,
        gotRefundsInit: {} as Record<string, boolean>,
      };
    }

    // init counts
    stateTmntFullData.divs.forEach((div) => {
      entriesCountInit[entryFeeColName(div.id)] = 0;
    });
    stateTmntFullData.pots.forEach((pot) => {
      entriesCountInit[entryFeeColName(pot.id)] = 0;
    });
    stateTmntFullData.brkts.forEach((brkt) => {
      entriesCountInit[entryNumBrktsColName(brkt.id)] = 0;
    });
    stateTmntFullData.elims.forEach((elim) => {
      entriesCountInit[entryFeeColName(elim.id)] = 0;
    });

    // build rows - most of the work
    const currentRows = populatePlayerRows(stateTmntFullData);
    // build brkt lists
    const allBrktsListInit = buildBrktList(stateTmntFullData.brkts, currentRows);
    // got refunds for initial state
    const gotRefundsInit: Record<string, boolean> = {};
    Object.keys(allBrktsListInit).forEach((id) => {
      gotRefundsInit[id] = allBrktsListInit[id].playersWithRefunds;
    });

    return {
      entriesCountInit,
      currRows: currentRows,
      allBrktsListInit,
      gotRefundsInit,
    };
  }, [stateTmntFullData]);

  // write init values into state once per tournament, when its data loads
  useEffect(() => {
    if (!isLoaded) return;
    if (initializedForRef.current === tmntId) return; // already initialized

    const { entriesCountInit, currRows, allBrktsListInit, gotRefundsInit } =
      initValues;
    setEntriesCount(entriesCountInit);
    setRows(currRows);
    setSavedRows(currRows);
    setAllBrktsList(allBrktsListInit);
    setGotRefunds(gotRefundsInit);

    initializedForRef.current = tmntId;
  }, [isLoaded, tmntId, initValues]);

  // NOTE: Squad stage is intentionally *not* stored in Redux.
  // always read it directly from the DB via getSquadStage to avoid stale stage
  // values when other processes update the stage.
  useEffect(() => {
    if (!isLoaded) {
      setStage(null);
      setGotStage(false);
      setStageError("");
      return;
    }

    if (!hasSquad) {
      setStage(SquadStage.ERROR);
      setStageError("This tournament has no squad, so bowlers cannot be edited.");
      setGotStage(true);
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const s = await getSquadStage(firstSquadId);

        if (!cancelled) {
          setStage(s);
          setStageError("");
          setGotStage(true);
        }
      } catch {
        if (!cancelled) {
          setStage(SquadStage.ERROR);
          setStageError(
            "Could not read the tournament stage. Player editing is disabled. Please reload the page.",
          );
          setGotStage(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, hasSquad, firstSquadId]);

  // when grid data is changed
  useEffect(() => {
    if (Object.keys(entriesCount).length === 0) return;

    // Copy counts for updates
    const updatedCount = { ...entriesCount };

    // Compute updated bracket lists based on current rows
    const updatedAllBrktsList = buildBrktList(
      stateTmntFullData.brkts,
      rows,      
    );

    // get gotRefunds from new lists
    const updatedGotRefunds: Record<string, boolean> = {};
    Object.keys(updatedAllBrktsList).forEach((id) => {
      updatedGotRefunds[id] = updatedAllBrktsList[id].playersWithRefunds;
    });

    const zeroDivFeeAllowed = isZeroDivFeeAllowed(stateTmntFullData.events);
    // recalculate counts
    Object.keys(entriesCount).forEach((key) => {
      if (key.endsWith(feeColNameEnd)) {
        const isDivCol = stateTmntFullData.divs.some(
          (div) => entryFeeColName(div.id) === key,
        );
        updatedCount[key] = rows.filter((row) => {
          const value = row[key];
          // division: $0 counts only when allowed
          if (isDivCol) return isDivEntered(value, zeroDivFeeAllowed);
          // pots and elims need a fee
          if (value == null || value === "") return false;
          const num = Number(value);
          return Number.isFinite(num) && num > 0;
        }).length;
      } else {
        // num brackets count is total of all rows
        const colTotal = rows.reduce(
          (total, row) =>
            total + (isNaN(Number(row[key])) ? 0 : Number(row[key])),
          0
        );
        updatedCount[key] = colTotal;
      }
    });

    setAllBrktsList(updatedAllBrktsList);
    setEntriesCount(updatedCount);
    setGotRefunds(updatedGotRefunds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows]); // DO NOT INCLUDE entriesCount in array

  const dataWasChanged = useMemo(() => {
    if (rows === savedRows) return false; // same array, nothing changed
    if (rows.length !== savedRows.length) return true;

    for (let i = 0; i < rows.length; i++) {
      if (JSON.stringify(rows[i]) !== JSON.stringify(savedRows[i])) {
        return true;
      }
    }

    return false;
  }, [rows, savedRows]);

  useUnsavedChangesGuard(dataWasChanged && !isNavigatingAfterSave);

  // the tournament is loaded by the layout; only the squad stage is left
  const isLoading = isLoaded && !gotStage;

  const enableEditing =
    isNavigatingAfterSave ||
    stage === SquadStage.DEFINE ||
    stage === SquadStage.ENTRIES;

  const renderDivCounts = (): React.ReactNode => (
    <div
      className="container"
      id="divCounts"
      style={{ float: "left", width: 400 }}
    >
      <div className="row gx-2 gy-0">
        <div className="col-10">
          <label htmlFor="inputDivNameCount" className="form-label">
            Name
          </label>
        </div>
        <div className="col-2 text-center">
          <label htmlFor="inputDivEntryCount" className="form-label">
            Entries
          </label>
        </div>
      </div>
      {stateTmntFullData?.divs.map((div) => (
        <div className="row gx-2 gy-1" key={div.id}>
          <div className="col-10">
            <input
              type="text"
              className="form-control form-control-sm"
              id={`inputDivNameCount${div.id}`}
              value={div.div_name}
              disabled
            />
          </div>
          <div className="col-2">
            <input
              type="text"
              className="form-control form-control-sm text-center"
              id={`inputDivEntryCount${div.id}`}
              data-testid={`inputDivEntryCount${div.id}`}
              value={entriesCount[entryFeeColName(div.id)]}
              disabled
              style={{ textAlign: "center" }}
            />
          </div>
        </div>
      ))}
    </div>
  );

  const renderPotCounts = (): React.ReactNode => (
    <div
      className="container"
      id="potCounts"
      style={{ float: "left", width: 400 }}
    >
      <div className="row gx-2 gy-1">
        <div className="col-10">
          <label htmlFor="inputPotNameCount" className="form-label">
            Name
          </label>
        </div>
        <div className="col-2 text-center">
          <label htmlFor="inputPotEntryCount" className="form-label">
            Entries
          </label>
        </div>
      </div>
      {stateTmntFullData?.pots.map((pot) => (
        <div className="row gx-2 gy-1" key={pot.id}>
          <div className="col-10">
            <input
              type="text"
              className="form-control form-control-sm"
              id={`inputPotNameCount${pot.id}`}
              value={getPotName(pot, stateTmntFullData?.divs)}
              disabled
            />
          </div>
          <div className="col-2">
            <input
              type="text"
              className="form-control form-control-sm text-center"
              id={`inputPotEntryCount${pot.id}`}
              data-testid={`inputPotEntryCount${pot.id}`}
              value={entriesCount[entryFeeColName(pot.id)]}
              disabled
              style={{ textAlign: "center" }}
            />
          </div>
        </div>
      ))}
    </div>
  );

  const renderBrktCounts = (): React.ReactNode => (
    <div
      className="container"
      id="brktCounts"
      style={{ float: "left", width: 900 }}
    >
      <div className="row gx-2 gy-0">
        <div className="col-4">
          <label className="form-label">Name</label>
        </div>
        <div className="col-1 text-center">
          <label className="form-label">Players</label>
        </div>
        <div className="col-1 text-center">
          <label className="form-label">Full</label>
        </div>
        <div className="col-1 text-center">
          <label className="form-label">1 Bye</label>
        </div>
        <div className="col-1 text-center">
          <label className="form-label">Total</label>
        </div>
      </div>
      {stateTmntFullData?.brkts.map((brkt) => (
        <div key={brkt.id}>
          <div className="row gx-2 gy-1">
            <div className="col-4">
              <div className="d-flex align-items-center">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  id={`inputBrktNameCount${brkt.id}`}
                  value={getBrktOrElimName(brkt, stateTmntFullData?.divs)}
                  disabled
                />
                {gotRefunds[brkt.id] && (
                  <span className="ms-1 d-inline-flex align-items-center">
                    <OverlayTrigger
                      placement="right"
                      delay={{ show: 250, hide: 1000 }}
                      overlay={renderRefundsToolTip}
                    >
                      <span className="popup-help">&nbsp;*&nbsp;</span>
                    </OverlayTrigger>
                  </span>
                )}
              </div>
            </div>
            <div className="col-1">
              <input
                type="text"
                className="form-control form-control-sm text-center"
                id={`inputPlayersCount${brkt.id}`}
                data-testid={`inputPlayersCount${brkt.id}`}
                value={allBrktsList[brkt.id]?.brktEntries.length ?? 0}
                disabled
                style={{ textAlign: "center" }}
              />
            </div>
            <div className="col-1">
              <input
                type="text"
                className="form-control form-control-sm text-center"
                id={`inputFullCount${brkt.id}`}
                data-testid={`inputFullCount${brkt.id}`}
                value={allBrktsList[brkt.id]?.fullCount ?? 0}
                disabled
                style={{ textAlign: "center" }}
              />
            </div>
            <div className="col-1">
              <input
                type="text"
                className="form-control form-control-sm text-center"
                id={`inputOneByeCount${brkt.id}`}
                data-testid={`inputOneByeCount${brkt.id}`}
                value={allBrktsList[brkt.id]?.oneByeCount ?? 0}
                disabled
                style={{ textAlign: "center" }}
              />
            </div>
            <div className="col-1">
              <input
                type="text"
                className="form-control form-control-sm text-center"
                id={`inputTotalCount${brkt.id}`}
                data-testid={`inputTotalCount${brkt.id}`}
                value={
                  (allBrktsList[brkt.id]?.fullCount ?? 0) +
                  (allBrktsList[brkt.id]?.oneByeCount ?? 0)
                }
                disabled
                style={{ textAlign: "center" }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderElimCounts = (): React.ReactNode => (
    <div
      className="container"
      id="elimCounts"
      style={{ float: "left", width: 400 }}
    >
      <div className="row gx-2 gy-0">
        <div className="col-10">
          <label htmlFor="inputElimNameCount" className="form-label">
            Name
          </label>
        </div>
        <div className="col-2 text-center">
          <label htmlFor="inputElimEntryCount" className="form-label">
            Entries
          </label>
        </div>
      </div>
      {stateTmntFullData?.elims.map((elim) => (
        <div className="row gx-2 gy-1" key={elim.id}>
          <div className="col-10">
            <input
              type="text"
              className="form-control form-control-sm"
              id={`inputElimNameCount${elim.id}`}
              value={getBrktOrElimName(elim, stateTmntFullData?.divs)}
              disabled
            />
          </div>
          <div className="col-2">
            <input
              type="text"
              className="form-control form-control-sm text-center"
              id={`inputElimEntryCount${elim.id}`}
              data-testid={`inputElimEntryCount${elim.id}`}
              value={entriesCount[entryFeeColName(elim.id)]}
              disabled
              style={{ textAlign: "center" }}
            />
          </div>
        </div>
      ))}
    </div>
  );

  const handleTabSelect = (key: string | null) => {
    if (key) {
      setTabKey(key);
    }
  };

  return (
    <>
      <div>
        <WaitModal
          show={isLoading}
          message="Loading Tournament configuration..."
        />

        {isLoaded && gotStage && stageError && (
          <div className="alert alert-danger" role="alert">
            {stageError}
          </div>
        )}

        {isLoaded && gotStage && hasSquad && (
          <>
            <h2>Bowlers</h2>

            <PlayersEntryForm
              rows={rows}
              setRows={setRows}
              allBrktsList={allBrktsList}
              enableEditing={enableEditing}
              onNavigateAfterSave={() => setIsNavigatingAfterSave(true)}
              onSaved={setSavedRows}
            />

            <Tabs
              defaultActiveKey={defaultTabKey}
              id="entries-tabs"
              variant="pills"
              activeKey={tabKey}
              onSelect={handleTabSelect}
            >
              <Tab key="divs" eventKey="divs" title="Divisions">
                {renderDivCounts()}
              </Tab>

              <Tab key="pots" eventKey="pots" title="Pots">
                {renderPotCounts()}
              </Tab>

              <Tab key="brkts" eventKey="brkts" title="Brackets">
                {renderBrktCounts()}
              </Tab>

              <Tab key="elims" eventKey="elims" title="Elims">
                {renderElimCounts()}
              </Tab>
            </Tabs>
          </>
        )}
      </div>
    </>
  );
}
