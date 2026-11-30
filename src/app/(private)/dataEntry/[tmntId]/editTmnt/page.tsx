"use client";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import type { tmntFormDataType } from "@/lib/types/types";
import { tmntFormParent } from "@/lib/enums/enums";
import TmntDataForm from "@/app/(private)/dataEntry/tmntForm/tmntForm";
import { useParams } from "next/navigation";
import { useSelector } from "react-redux";
import { selectTmntFullData } from "@/redux/features/tmntFullData/tmntFullDataSlice";
import WaitModal from "@/components/modal/waitModal";
import { getSquadStage } from "@/app/(private)/dataEntry/tmntForm/tmntTools";
import { SquadStage } from "@prisma/client";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";

// http://localhost:3000/dataEntry/tmt_d237a388a8fc4641a2e37233f1d6bebd/editTmnt

export default function EditTmntPage() {
  const params = useParams();
  const tmntId = params.tmntId as string;

  // dataEntry/[tmntId]/layout.tsx renders this page only after the tournament
  // in the URL is loaded, so stateTmntFullData is this tournament
  const stateTmntFullData = useSelector(selectTmntFullData);

  // the layout guarantees this on first render; still checked so the page
  // never shows a different tournament's data
  const isLoaded = stateTmntFullData?.tmnt?.id === tmntId;

  const [stage, setStage] = useState<SquadStage | null>(null);
  const [stageError, setStageError] = useState<string | null>(null);

  /*************************
   * Unsaved Changes Guard *
   *************************/

  const [hasPendingChanges, setHasPendingChanges] = useState(false);

  const markPendingChanges = useCallback((pending: boolean): void => {
    setHasPendingChanges(pending);
  }, []);

  useUnsavedChangesGuard(hasPendingChanges);

  /***************
   * Squad Stage *
   ***************/
  // NOTE: Squad stage is intentionally *not* stored in Redux.
  // always read it directly from the DB via getSquadStage to avoid stale stage
  // values when other processes update the stage.

  // squads[0]: currently only one squad per tournament.
  // The effect depends on this id, not on the whole tournament, so a save
  // that puts a new tournament object into Redux does not read the stage
  // again. A string compares by value, so the same id is no change.
  const firstSquadId = stateTmntFullData?.squads?.[0]?.id;

  useEffect(() => {
    if (!isLoaded) {
      setStage(null);
      setStageError(null);
      return;
    }

    if (!firstSquadId) {
      setStageError("Tournament has no squad");
      setStage(SquadStage.ERROR);
      return;
    }

    // cleanup required when async may outlive the component
    let cancelled = false;

    (async () => {
      try {
        const s = await getSquadStage(firstSquadId);
        if (!cancelled) {
          setStage(s);
          setStageError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setStage(SquadStage.ERROR);
          setStageError(
            err instanceof Error ? err.message : "Failed to load squad stage"
          );
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, firstSquadId]);

  /*************
   * Form Data *
   *************/
  // null until the tournament and its stage are both loaded
  const tmntFormData = useMemo<tmntFormDataType | null>(() => {
    if (!isLoaded || stage === null) return null;
    return {
      tmntFullData: stateTmntFullData,
      stage,
      parentForm: tmntFormParent.EDIT,
    };
  }, [isLoaded, stage, stateTmntFullData]);

  // the tournament is loaded by the layout; only the squad stage is left
  const showLoading = isLoaded && stage === null;

  return (
    <>
      <WaitModal show={showLoading} message="Loading..." />
      {tmntFormData && (
        <div className="d-flex flex-column justify-content-center align-items-center">
          <div className="shadow p-3 m-3 rounded-3 container">
            {stageError && (
              <div className="text-danger mb-2">
                Stage error: {stageError}
              </div>
            )}
            <h2 className="mb-3">Edit Tournament</h2>
            <TmntDataForm
              tmntProps={tmntFormData}
              markPendingChanges={markPendingChanges}
            />
          </div>
        </div>
      )}
    </>
  );
}
