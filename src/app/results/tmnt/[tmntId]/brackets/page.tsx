"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  fetchOneTmntGameResults,
  getOneTmntGameResultsError,
  getOneTmntGameResultsLoadStatus,
  getOneTmntGameResultsRequestedTmntId,
  getOneTmntGameResultsTmntId,
  getOneTmntGameResultsStale,
  selectOneTmntGameResults,
} from "@/redux/features/oneTmntGameResults/oneTmntGameResultsSlice";
import WaitModal from "@/components/modal/waitModal";
import FitWindowScroll from "@/components/scroll/fitWindowScroll";
import TmntHomeHeader, { tmntPageBtnType } from "@/app/results/tmntHeader/tmntHomeHeader";
import { brktGamesTableRow } from "@/lib/types/resultsTypes";
import { getBrktListRecords } from "@/redux/features/tmntFullData/brktListRecordsSelector";
import { populatePlayerBrktRows } from "./populatePlayerBrktRows";
import { getGameNums } from "@/components/tmnts/games";
import { useTmntFullData } from "@/hooks/useTmntFullData";
import BracketHeader, { type brktPageBtnType } from "./bracketHeader";
import "./bracketGames.css";

const PlayerBrktsPage = () => {
  const params = useParams();
  const tmntId = params.tmntId as string;

  const dispatch = useDispatch<AppDispatch>();  

  const requestedResultsTmntId = useSelector(getOneTmntGameResultsRequestedTmntId);
  const resultsLoadStatus = useSelector(getOneTmntGameResultsLoadStatus);
  const resultsError = useSelector(getOneTmntGameResultsError);
  const resultsTmntId = useSelector(getOneTmntGameResultsTmntId);
  const tmntResults = useSelector(selectOneTmntGameResults);
  const resultsStale = useSelector(getOneTmntGameResultsStale);

  const brktListRecords = useSelector(getBrktListRecords);

  const [mounted, setMounted] = useState(false);

  const tmntPageBtn: tmntPageBtnType = "Brackets";
  const selectedBrktPageBtn: brktPageBtnType ="Brackets";

  useEffect(() => {
    setMounted(true);
  }, []);

  const gameNums = getGameNums(tmntResults);

  /*****************/
  /* get tmnt data */
  /*****************/
  const {
    data: tmntFullData,
    hasData: hasTmntData,
    failed: failedForThisTmnt,
    error: tmntError,
    retry: retryTmnt,
  } = useTmntFullData(tmntId);

  // a tournament with no brackets has nothing to show, so its results are not
  // needed
  const tmntHasNoBrackets = hasTmntData && tmntFullData.brkts.length === 0;

  // the tmnt data is loaded, and it is for this route's tmnt. hasTmntData is
  // checked first: the hook can return no data at all while loading.
  const tmntDataReady = hasTmntData && tmntFullData.tmnt.id === tmntId;
  // only read once tmntDataReady; false until then (never used before then)
  const maxScore300 = tmntDataReady && tmntFullData.tmnt.max_score_300;

  // get tmnt results. Waits for this tmnt's data, because the results need
  // its max_score_300 setting. Once results are loaded for tmntId they are
  // not refetched (unless stale), so fetching with a blank tmnt's setting
  // would keep the wrong handicap scores.
  useEffect(() => {
    if (!tmntDataReady || tmntHasNoBrackets) return;

    // stale: scores were saved since the results were loaded
    const needTmntGames = resultsTmntId !== tmntId || resultsStale;

    const failedForThisTmntGames =
      resultsLoadStatus === "failed" && requestedResultsTmntId === tmntId;

    if (
      needTmntGames &&
      resultsLoadStatus !== "loading" &&
      (!failedForThisTmntGames || resultsStale)
    ) {
      void dispatch(fetchOneTmntGameResults({ tmntId, maxScore300 }));
    }
  }, [
    tmntDataReady,
    tmntHasNoBrackets,
    maxScore300,
    tmntId,
    resultsTmntId,
    resultsLoadStatus,
    requestedResultsTmntId,
    resultsStale,
    dispatch
  ]);

  const hasTmntGamesData = resultsTmntId !== "" && resultsTmntId === tmntId;

  // only true once the tournament is loaded, so tmntFullData is never read
  // before then (the hook can return no data while loading)
  const hasBrackets = hasTmntData && tmntFullData.brkts.length > 0;

  // Only calculate the rows once the tournament, its brackets and its results
  // are loaded for this tournament. Before that the store can still hold another
  // tournament's results and bracket lists. (A hook cannot come after an early
  // return, so the guard lives inside the memo.)
  const playerBrktRows = useMemo<brktGamesTableRow[]>(() => {
    if (!hasBrackets || !hasTmntGamesData) return [];
    return populatePlayerBrktRows(tmntResults, brktListRecords);
  }, [hasBrackets, hasTmntGamesData, tmntResults, brktListRecords]);

  /*********************************************/
  /* render loading/error until data is loaded */
  /*********************************************/  
      
  const failedForThisTmntGames =
    resultsLoadStatus === "failed" &&
    requestedResultsTmntId === tmntId;

  // this tournament's results are loaded but out of date: either stale (the
  // refetch is about to start) or the refetch for this tournament is running
  const refreshingResults =
    hasTmntGamesData &&
    (resultsStale ||
      (resultsLoadStatus === "loading" && requestedResultsTmntId === tmntId));

  if (!hasTmntData && failedForThisTmnt) {
    const errmsg = tmntError?.includes("missing required child")
      ? `Tournament with id: ${tmntId} is missing data.`
      : `An error occurred while loading the tournament with id: ${tmntId}.`;
    return (
      <div className="text-center mt-5">
        <h4>Unable to load tournament</h4>

        <p>{errmsg}</p>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            void retryTmnt();
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!hasTmntData) {
    return <WaitModal show={mounted} message="Loading..." />;
  }  

  // a tournament with no brackets has nothing to show, so no results are needed
  if (tmntFullData.brkts.length === 0) {
    return (
      <>
        <TmntHomeHeader tmntFullData={tmntFullData} selectedTmntPageBtn={tmntPageBtn} />
        <p className="text-center mt-3">
          No brackets are available for this tournament.
        </p>
      </>
    );
  }

  if (!hasTmntGamesData && failedForThisTmntGames) {
    const errmsg =
      resultsError ||
      `An error occurred while loading game results for tournament with id: ${tmntId}.`;

    return (
      <div className="text-center mt-5">
        <h4>Unable to load tournament game results</h4>

        <p>{errmsg}</p>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            if (!tmntDataReady) return;
            void dispatch(fetchOneTmntGameResults({ tmntId, maxScore300 }));
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!hasTmntGamesData) {
    return <WaitModal show={mounted} message="Loading..." />;
  }

  // show a message, not the out of date table, until the new results arrive
  if (refreshingResults) {
    return <WaitModal show={mounted} message="Refreshing..." />;
  }

  const cashWidth = 35;    
  const gameWidth = 45;
  const inWidth = 45;
  const laneWidth = 50;  
  const nameWidth = 140;

  return (
    <>
      <TmntHomeHeader tmntFullData={tmntFullData} selectedTmntPageBtn={tmntPageBtn}   />      

      <div className="text-center mb-2">
        
        <BracketHeader tmntFullData={tmntFullData} selectedBrktPageBtn={selectedBrktPageBtn} />
        
        <div className="d-flex justify-content-center">
          {/* scrolls both ways when the table does not fit the window */}
          <FitWindowScroll testId="brackets-scroll">
            <div className="brkt_table">
              <table className="table table-sm table-striped table-hover w-auto">
                <thead style={{ position: "sticky", top: 0, zIndex: 1 }}>
                  <tr>
                    <th
                      className="text-center align-middle"
                      style={{ width: laneWidth }}
                    >
                      Lane
                    </th>
                    <th
                      className="text-start align-middle ps-2"
                      style={{ width: nameWidth }}
                    >
                      Name
                    </th>
                    <th
                      className="text-center align-middle"
                      style={{ width: cashWidth }}
                    >
                      $
                    </th>
                    {gameNums.map((gameNum) => (
                      <th
                        key={gameNum}
                        className="text-end align-middle game-header-align"
                        style={{ width: gameWidth }}                    
                      >
                        {gameNum}
                      </th>
                    ))}
                    <th
                      className="text-end align-middle"
                      style={{ width: inWidth }}
                    >
                      In
                    </th>
                  </tr>
                </thead>
                <tbody className="table-group-divider small">
                  {playerBrktRows.map((playerBrktRow) => (
                    <tr key={playerBrktRow.id}>
                      <td className="text-center align-middle">
                        {playerBrktRow.lane}
                      </td>
                      <td className="text-start align-middle ps-2">
                        <Link
                          href={`/results/tmnt/${tmntId}/brackets/player/${playerBrktRow.id}`}
                          className="p-0"
                        >
                          {playerBrktRow.last_first}
                        </Link>
                      </td>
                      <td className="text-center align-middle text-success">
                        {playerBrktRow.cash}
                      </td>
                      {gameNums.map((gameNum) => (
                        <td key={gameNum} className="text-end align-middle">
                          {playerBrktRow[`Game ${gameNum}`]}
                        </td>
                      ))}
                      <td className="text-end align-middle">
                        {playerBrktRow.in}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </FitWindowScroll>
        </div>
      </div>
    </>
  );
};

export default PlayerBrktsPage;
