"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { useParams } from "next/navigation";
import Link from "next/link";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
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
import TmntHomeHeader, {
  tmntPageBtnType,
} from "@/app/results/tmntHeader/tmntHomeHeader";
import { useTmntFullData } from "@/hooks/useTmntFullData";
import { getBrktOrElimName } from "@/lib/getName";
import { divType, elimPfType, elimType } from "@/lib/types/types";
import {
  fetchElimPfs,
  getElimPfsError,
  getElimPfsLoadStatus,
  getElimPfsRequestedTmntId,
  getElimPfsTmntId,
  getElimPfsStale,
  selectElimPfs,
} from "@/redux/features/elimPfs/elimPfsSlice";
import {
  buildElimResultsRows,
  elimResults,  
  erAliveKey,  
  getElimAdvancingScores,
} from "@/lib/results/elims/elimResults";
import ElimGame from "./elimGame";
import { formatValueSymbSep2Dec } from "@/lib/currency/formatValue";
import { IntlConfig } from "@/lib/currency/components/CurrencyInputProps";
import { getLocaleConfig } from "@/lib/currency/components/utils";
import { missingDataError } from "../brackets/player/[playerId]/playerBrktData";
import "./elims.css";

type ElimsHeaderProps = {
  elims: elimType[];
  divs: divType[];
  selectedElimId: string;
  onSelect: (elimId: string) => void;
};

const ic: IntlConfig = {
  // locale: window.navigator.language,
  locale: "en-US",
};
const localConfig = getLocaleConfig(ic);
localConfig.prefix = "$";

const ElimsHeader = ({
  elims,
  divs,
  selectedElimId,
  onSelect,
}: ElimsHeaderProps) => {
  return (
    <div
      className="btn-group btn-group-sm"
      role="group"
      aria-label="Select elim"
    >
      {elims.map((elim) => (
        <button
          key={elim.id}
          type="button"
          className={`btn btn-outline-primary ${selectedElimId === elim.id ? "active" : ""}`}
          onClick={() => {onSelect(elim.id)}}
        >
          {getBrktOrElimName(elim, divs)}
        </button>
      ))}
    </div>
  );
};

type ElimsPrizeProps = {
  resultsFinal: boolean,
  row: elimResults,
  index: number
  justElimPfs: elimPfType[]
};

const ElimsPrize = ({
  resultsFinal,
  row,
  index,
  justElimPfs
}: ElimsPrizeProps) => {
  const pf = justElimPfs[index];
  return (
    <>
      {resultsFinal ? (
        <>
          {row.prize != null
            ? formatValueSymbSep2Dec(
                row.prize.toString(),
                localConfig,
              )
            : ""}
        </>
      ) : (
        <>
          {pf?.amount != null
            ? formatValueSymbSep2Dec(pf.amount.toString(), localConfig)
            : ""} 
        </>
      )}
    </>
  )
}

type ElimGameHeaderProps = {
  gameNum: number;
  advScore: number | undefined;
};

const ElimGameHeader = ({ gameNum, advScore }: ElimGameHeaderProps) => {
  if (advScore == null) return <>{gameNum}</>;

  return (
    <>
      {gameNum}
      <OverlayTrigger
        placement="top"
        delay={{ show: 250, hide: 400 }}
        overlay={
          <Tooltip id={`elim-game-${gameNum}-tooltip`}>
            Advancing score &gt;= {advScore}
          </Tooltip>
        }
      >      
        <span          
          className="text-primary"
          style={{ cursor: "help" }}
          tabIndex={0}
          aria-label={`Advancing score ${advScore} or more`}
        >
          &nbsp;*
        </span>
      </OverlayTrigger>
    </>
  );
};

const ElimsPage = () => {
  const params = useParams();
  const tmntId = params.tmntId as string;

  const dispatch = useDispatch<AppDispatch>();

  const requestedResultsTmntId = useSelector(
    getOneTmntGameResultsRequestedTmntId,
  );
  const resultsLoadStatus = useSelector(getOneTmntGameResultsLoadStatus);
  const resultsError = useSelector(getOneTmntGameResultsError);
  const resultsTmntId = useSelector(getOneTmntGameResultsTmntId);
  const tmntResults = useSelector(selectOneTmntGameResults);
  const resultsStale = useSelector(getOneTmntGameResultsStale);

  const requestedPrizesTmntId = useSelector(getElimPfsRequestedTmntId);
  const prizesTmntId = useSelector(getElimPfsTmntId);
  const prizesLoadStatus = useSelector(getElimPfsLoadStatus);
  const prizesError = useSelector(getElimPfsError);
  const elimPfs = useSelector(selectElimPfs);
  const prizesStale = useSelector(getElimPfsStale);

  const [mounted, setMounted] = useState(false);

  const [selectedElimId, setSelectedElimId] = useState("");

  const tmntPageBtn: tmntPageBtnType = "Elims";

  useEffect(() => {
    setMounted(true);
  }, []);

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

  const hasElims = hasTmntData && tmntFullData.elims.length > 0;

  // the tmnt data is loaded, and it is for this route's tmnt
  const tmntDataReady = hasTmntData && tmntFullData.tmnt.id === tmntId;
  // only read when tmntDataReady; before that tmntFullData is a blank tmnt
  const maxScore300 = tmntFullData.tmnt.max_score_300;

  // get tmnt results. Needs this tmnt's data for its max_score_300 setting.
  // Once results are loaded for tmntId they are not refetched (unless
  // stale), so fetching with another tmnt's setting would keep the wrong
  // handicap scores.
  useEffect(() => {
    if (!hasElims || !tmntDataReady) return;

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
    hasElims,
    tmntDataReady,
    maxScore300,
    tmntId,
    resultsTmntId,
    resultsLoadStatus,
    requestedResultsTmntId,
    resultsStale,
    dispatch,
  ]);

  // get elim prizes
  useEffect(() => {
    if (!hasElims) return;

    // stale: elim prize funds were saved since they were loaded
    const needsElimPrizes = prizesTmntId !== tmntId || prizesStale;

    const failedForThisTmntPrizes =
      prizesLoadStatus === "failed" && requestedPrizesTmntId === tmntId;

    if (
      needsElimPrizes &&
      prizesLoadStatus !== "loading" &&
      (!failedForThisTmntPrizes || prizesStale)
    ) {
      void dispatch(fetchElimPfs(tmntId));
    }
  }, [
    hasElims,
    prizesTmntId,
    tmntId,
    requestedPrizesTmntId,
    prizesLoadStatus,
    prizesStale,
    dispatch,
  ]);

  const hasTmntGamesData = resultsTmntId !== "" && resultsTmntId === tmntId;
  const hasPrizesData = prizesTmntId !== "" && prizesTmntId === tmntId;

  /***********************************************/
  /* active elim: user's choice, else first elim */
  /***********************************************/

  // recalculated when selectedElimId changes, re-renders
  const elims = tmntFullData.elims;
  const activeElimId = elims.some((elim) => elim.id === selectedElimId)
    ? selectedElimId
    : (elims[0]?.id ?? "");
  const activeElim = elims.find((elim) => elim.id === activeElimId);
  const elimDiv = tmntFullData.divs.find(
    (div) => div.id === activeElim?.div_id,
  );
  const gotHdcp = (elimDiv?.hdcp_per ?? 0) > 0;

  /*****************************************/
  /* build all rows once, when data loads  */
  /*****************************************/
  const justElimPfs = useMemo(
    () => elimPfs.filter((pf) => pf.elim_id === activeElimId),
    [elimPfs, activeElimId],
  );

  const elimResultsRows = useMemo(() => {
    if (!hasTmntData || !hasTmntGamesData || !hasPrizesData) return [];
    return buildElimResultsRows(
      activeElimId,
      tmntFullData,
      tmntResults,
      justElimPfs,
    );
  }, [
    hasTmntData,
    hasTmntGamesData,
    hasPrizesData,
    activeElimId,
    tmntFullData,
    tmntResults,
    justElimPfs,
  ]);

  const advancingScores = useMemo(
    () =>
      activeElim
        ? getElimAdvancingScores(elimResultsRows, activeElim)
        : new Map<number, number>(),
    [elimResultsRows, activeElim],
  );

  // players are only marked alive in the last game once it is completed.
  // position can't be used: it is also set while the elim is in progress
  const lastGame = activeElim ? activeElim.start + activeElim.games - 1 : 0;
  const resultsFinal = elimResultsRows.some(
    (row) => row[erAliveKey(lastGame)] === true,
  );
    // final: the last player paid, so a tie for the last place is above the line
  const lastCashIndex = resultsFinal
    ? elimResultsRows.filter((row) => row.prize != null).length - 1
    : justElimPfs.length - 1;

  /*********************************************/
  /* render loading/error until data is loaded */
  /*********************************************/

  const failedForThisTmntGames =
    resultsLoadStatus === "failed" && requestedResultsTmntId === tmntId;

  const failedForThisTmntPrizes =
    prizesLoadStatus === "failed" && requestedPrizesTmntId === tmntId;

  // this tournament's data is loaded but out of date: either stale (the
  // refetch is about to start) or the refetch for this tournament is running
  const refreshingResults =
    hasTmntGamesData &&
    (resultsStale ||
      (resultsLoadStatus === "loading" && requestedResultsTmntId === tmntId));

  const refreshingPrizes =
    hasPrizesData &&
    (prizesStale ||
      (prizesLoadStatus === "loading" && requestedPrizesTmntId === tmntId));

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

  // a tournament with no elims has nothing to show, so no results are needed
  if (tmntFullData.elims.length === 0) {
    return (
      <>
        <TmntHomeHeader
          tmntFullData={tmntFullData}
          selectedTmntPageBtn={tmntPageBtn}
        />
        {missingDataError("No Elims for this squad")}
      </>
    );
  }

  if (!hasTmntGamesData && failedForThisTmntGames) {
    const errmsg =
      resultsError ||
      `An error occurred while loading games for tournament with id: ${tmntId}.`;

    return (
      <div className="text-center mt-5">
        <h4>Unable to load tournament results</h4>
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

  // show a message, not the out of date elims, until the new data arrives
  if (refreshingResults || refreshingPrizes) {
    return <WaitModal show={mounted} message="Refreshing..." />;
  }

  if (!hasPrizesData && failedForThisTmntPrizes) {
    const errmsg =
      prizesError ||
      `An error occurred while loading prizes for tournament with id: ${tmntId}.`;

    return (
      <div className="text-center mt-5">
        <h4>Unable to load tournament prizes</h4>
        <p>{errmsg}</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => void dispatch(fetchElimPfs(tmntId))}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!hasPrizesData) {
    return <WaitModal show={mounted} message="Loading..." />;
  }

  const gameNums = activeElim
    ? Array.from({ length: activeElim.games }, (_, i) => activeElim.start + i)
    : [];
  const gameWidth = gotHdcp ? 135 : 60;
  const playerNameWidth = 140;
  const positionWidth = elimResultsRows.length > 100 ? 55 : 40;
  const prizeWidth = 85;

  if (!elimDiv) {
    const errMsg = "Division data for active eliminator not found";
    return (
      <>
        <TmntHomeHeader
          tmntFullData={tmntFullData}
          selectedTmntPageBtn={tmntPageBtn}
        />
        {missingDataError(errMsg)}
      </>
    );
  }

  return (
    <>
      <TmntHomeHeader
        tmntFullData={tmntFullData}
        selectedTmntPageBtn={tmntPageBtn}
      />

      <div className="text-center mb-2">
        {activeElim && (
          <>
            <ElimsHeader
              elims={tmntFullData.elims}
              divs={tmntFullData.divs}
              selectedElimId={activeElimId}
              onSelect={setSelectedElimId}
            />

            <div className="d-flex justify-content-center">
              {/* scrolls both ways when the table does not fit the window */}
              <FitWindowScroll testId="elims-scroll">
                <div className="tmnt_table">
                  <table className="table table-sm table-striped table-hover w-auto fs-6">
                    <thead style={{ position: "sticky", top: 0, zIndex: 1 }}>
                      <tr>
                        <th
                          className="text-start align-middle"
                          style={{ width: positionWidth }}
                        >
                          &nbsp;
                        </th>
                        <th
                          className="text-start align-middle"
                          style={{ width: playerNameWidth }}
                        >
                          Name
                        </th>
                        {gameNums.map((gameNum) => (
                          <th
                            key={gameNum}
                            className="text-center align-middle"
                            style={{ width: gameWidth }}
                          >
                            <ElimGameHeader
                              gameNum={gameNum}
                              advScore={advancingScores.get(gameNum)}
                            />
                          </th>
                        ))}
                        <th
                          className="text-end align-middle"
                          style={{ width: prizeWidth }}
                        >
                          Prize
                        </th>
                      </tr>
                    </thead>
                    <tbody className="table-group-divider small">
                      {elimResultsRows.map((row, index) => (
                        <tr
                          key={row.player_id}
                          className={index === lastCashIndex ? "cut-row" : ""}
                        >
                          <td className="text-center align-middle">
                            {(row.prize != null ? row.position : "")}
                          </td>
                          <td className="text-start align-middle">
                            <Link
                              href={`/results/tmnt/${tmntId}/standings/div/${elimDiv.id}/player/${row.player_id}`}
                              className="p-0"
                            >
                              {row.full_name}
                            </Link>
                          </td>
                          {gameNums.map((gameNum) => (
                            <td key={gameNum} className="align-middle">
                              <ElimGame
                                row={row}
                                elimDiv={elimDiv}
                                gameNum={gameNum}
                              />
                            </td>
                          ))}
                          <td className="text-end align-middle">
                            <ElimsPrize
                              resultsFinal={resultsFinal}
                              row={row}
                              justElimPfs={justElimPfs}
                              index={index}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </FitWindowScroll>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default ElimsPage;
