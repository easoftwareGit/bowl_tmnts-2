"use client";

// src/app/(private)/dataEntry/[tmntId]/scores/[squadId]/page.tsx
//
// The tournament (tmntFullData) is loaded by dataEntry/[tmntId]/layout.tsx.
// This page only fetches the games for the squad in the URL.

import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { useParams, useRouter } from "next/navigation";
import {
  fetchGamesForSquad,
  getGamesForSquadLoadStatus,
  selectGamesForSquad,
} from "@/redux/features/gamesForSquad/gamesForSquadSlice";
import { populateScoreRows, scoreEntryRow } from "../../../scoresForm/scoreRows";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { selectTmntFullData } from "@/redux/features/tmntFullData/tmntFullDataSlice";
import ScoresEntryForm from "../../../scoresForm/scoresForm";
import WaitModal from "@/components/modal/waitModal";
import { getRunTmntUrl } from "../../runTmnt/runTmntUrl";

export default function EditScoresPage() {
  const dispatch = useDispatch<AppDispatch>();
  const params = useParams<{ tmntId: string; squadId: string }>();
  const router = useRouter();

  const tmntId = params.tmntId;
  const squadId = params.squadId;

  const runTmntUrl = getRunTmntUrl(tmntId);

  /****************
   * Redux State  *
   ****************/

  const tmntFullData = useSelector(selectTmntFullData);
  const games = useSelector(selectGamesForSquad);
  const gamesLoadStatus = useSelector(getGamesForSquadLoadStatus);

  // The layout keeps this page mounted only once the tournament in the URL
  // has loaded. This check is a safety guard.
  const gotTmntData = tmntFullData?.tmnt?.id === tmntId;

  // The squad in the URL must belong to this tournament. Without this check
  // a bad squadId would show an empty, editable grid.
  const squadNotFound =
    gotTmntData && !tmntFullData?.squads?.some((squad) => squad.id === squadId);

  /*********
   * State *
   *********/

  const [rows, setRows] = useState<scoreEntryRow[]>([]);

  // true once this page's own fetch of the games has finished. Until then
  // the games in Redux may be from another squad or tournament (left over
  // from an earlier visit), even when the load status says "succeeded".
  const [gamesFetched, setGamesFetched] = useState(false);

  // true once rows are built. Rows are built only once, so later Redux
  // updates cannot overwrite the user's edits.
  const [rowsReady, setRowsReady] = useState(false);

  const [isNavigatingAfterSave, setIsNavigatingAfterSave] = useState(false);
  const [dataWasChanged, setDataWasChanged] = useState(false);

  /***********
   * Effects *
   ***********/

  // fetch the games for this squad
  useEffect(() => {
    if (!squadId || !gotTmntData || squadNotFound) return;

    let cancelled = false;
    setGamesFetched(false);

    // a thunk's promise resolves after it succeeds or fails; it never rejects
    dispatch(fetchGamesForSquad(squadId)).then(() => {
      if (!cancelled) setGamesFetched(true);
    });

    return () => {
      cancelled = true;
    };
  }, [dispatch, squadId, gotTmntData, squadNotFound]);

  // build the rows once, after this page's fetch has succeeded
  useEffect(() => {
    if (rowsReady) return; // run only once
    if (!gotTmntData || squadNotFound) return;
    if (!gamesFetched || gamesLoadStatus !== "succeeded") return;

    setRows(populateScoreRows(tmntFullData, games));
    setRowsReady(true);
  }, [
    rowsReady,
    gotTmntData,
    squadNotFound,
    gamesFetched,
    gamesLoadStatus,
    tmntFullData,
    games,
  ]);

  useUnsavedChangesGuard(dataWasChanged && !isNavigatingAfterSave);

  // after Save and Close, go back once the changes are cleared, so the
  // unsaved changes prompt does not show
  useEffect(() => {
    if (!isNavigatingAfterSave) return;
    if (dataWasChanged) return;

    router.push(runTmntUrl);
  }, [isNavigatingAfterSave, dataWasChanged, router, runTmntUrl]);

  /*********************
   * Form Callbacks    *
   *********************/

  const handleDataChanged = useCallback(() => setDataWasChanged(true), []);
  const handleDataReset = useCallback(() => setDataWasChanged(false), []);
  const handleNavigateAfterSave = useCallback(
    () => setIsNavigatingAfterSave(true),
    [],
  );
  const handleSaveComplete = useCallback((savedRows: scoreEntryRow[]) => {
    setRows(savedRows);
    setDataWasChanged(false);
  }, []);

  /**********
   * Render *
   **********/

  if (!gotTmntData) return null; // the layout shows loading and errors

  if (squadNotFound) {
    return (
      <div className="scores-page-wrapper">
        <div className="scores-content">
          <h2>Scores</h2>
          <div className="alert alert-danger" role="alert">
            Squad not found in tournament {tmntFullData?.tmnt?.tmnt_name}.
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => router.push(runTmntUrl)}
          >
            Back to Run Tournament
          </button>
        </div>
      </div>
    );
  }

  const loadFailed = gamesFetched && gamesLoadStatus === "failed";
  const isLoading = !rowsReady && !loadFailed;

  return (
    <div className="scores-page-wrapper">
      <div className="scores-content">
        <WaitModal show={isLoading} message="Loading Scores..." />

        {loadFailed && (
          <p role="alert">Error loading scores. Please try again.</p>
        )}

        {rowsReady && (
          <>
            <h2>Scores</h2>
            <ScoresEntryForm
              rows={rows}
              setRows={setRows}
              enableEditing={true}
              dataWasChanged={dataWasChanged}
              onDataChanged={handleDataChanged}
              onDataReset={handleDataReset}
              onNavigateAfterSave={handleNavigateAfterSave}
              onSaveComplete={handleSaveComplete}
            />
          </>
        )}
      </div>
    </div>
  );
}