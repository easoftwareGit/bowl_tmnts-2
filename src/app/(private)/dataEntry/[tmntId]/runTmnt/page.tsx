"use client";
import React, { useEffect, useMemo, useState } from "react";
import TmntDataForm from "@/app/(private)/dataEntry/tmntForm/tmntForm";
import { useParams, useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import type { tmntFormDataType } from "@/lib/types/types";
import { tmntFormParent } from "@/lib/enums/enums";
import Link from "next/link";
import WaitModal from "@/components/modal/waitModal";
import ErrorModalMsg from "@/components/modal/errorModal";
import { initModalObj } from "@/components/modal/modalObjType";
import { selectTmntFullData } from "@/redux/features/tmntFullData/tmntFullDataSlice";
import { getSquadStage } from "@/app/(private)/dataEntry/tmntForm/tmntTools";
import { SquadStage } from "@prisma/client";
import PrizeFundOptions from "@/components/prizeFunds/prizeFundOptions";
import ReportOptions from "@/app/(private)/reports/[tmntId]/components/ReportOptions";

// src/app/(private)/dataEntry/[tmntId]/runTmnt/page.tsx
// http://localhost:3000/dataEntry/tmt_d237a388a8fc4641a2e37233f1d6bebd/runTmnt
//
// The tournament (tmntFullData) is fetched by dataEntry/[tmntId]/layout.tsx,
// which also shows the tournament's loading state and errors, and renders
// this page only after the tournament in the URL has loaded. This page only
// loads the squad stage.

const RunTmntPage = () => {
  const params = useParams();
  const router = useRouter();
  const tmntId = params.tmntId as string;

  const stateTmntFullData = useSelector(selectTmntFullData);

  // The layout guarantees this on first render. It is still checked so the
  // page never shows or acts on a different tournament's data.
  const gotTmntData = stateTmntFullData?.tmnt?.id === tmntId;

  const [stage, setStage] = useState<SquadStage | null>(null);
  const [stageError, setStageError] = useState<string | null>(null);
  const [errModalObj, setErrModalObj] = useState(initModalObj);
  const [showPrizeFundOptions, setShowPrizeFundOptions] = useState(false);
  const [showReportOptions, setShowReportOptions] = useState(false);

  // NOTE: Squad stage is intentionally *not* stored in Redux.
  // always read it directly from the DB via getSquadStage to avoid stale stage
  // values when other processes update the stage.

  // squads[0]: currently only one squad per tournament.
  // The effect depends on this id, not on the whole tournament, so a new
  // tournament object in Redux (e.g. after a save) does not read the stage
  // again. A string compares by value, so the same id is no change.
  const firstSquadId = stateTmntFullData?.squads?.[0]?.id;

  useEffect(() => {
    if (!gotTmntData) {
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
  }, [gotTmntData, firstSquadId]);

  // null until the tournament and its stage are both loaded
  const tmntFormData = useMemo<tmntFormDataType | null>(() => {
    if (!gotTmntData || stage === null) return null;
    return {
      tmntFullData: stateTmntFullData,
      stage,
      parentForm: tmntFormParent.RUN,
    };
  }, [gotTmntData, stage, stateTmntFullData]);

  // The layout shows its own loading state for the tournament; this page
  // only waits for the squad stage.
  const showLoading = gotTmntData && stage === null;

  const canceledModalErr = () => {
    setErrModalObj(initModalObj); // reset modal object (hides modal)
  };

  const handleEditPlayerssClick = () => {
    router.push(`/dataEntry/${tmntId}/editPlayers/`);
  };

  const handleEnterScoresClick = () => {
    const squadId = stateTmntFullData.squads[0]?.id; // only 1 squad at this point
    if (!squadId || stage !== SquadStage.SCORES) {
      setErrModalObj({
        show: true,
        title: "Enter Scores Error",
        message:
          'Cannot enter scores until stage is Validated. Click the "Validate and Save" button when editing bowlers.',
        id: squadId ?? initModalObj.id,
      });
      return;
    }
    router.push(`/dataEntry/${tmntId}/scores/${squadId}`);
  };

  return (
    <>
      <WaitModal show={showLoading} message="Loading..." />
      <ErrorModalMsg
        show={errModalObj.show}
        title={errModalObj.title}
        message={errModalObj.message}
        onCancel={canceledModalErr}
      />
      {tmntFormData && stage !== null && (
        <div className="d-flex flex-column justify-content-center align-items-center">
          <div className="shadow p-3 m-3 rounded-3 container">
            {stageError && (
              <div className="text-danger mb-2">
                Stage error: {stageError}
              </div>
            )}
            <div className="row g-3">
              <div className="col-6">
                <h2 className="mb-3">Run Tournament</h2>
              </div>
              <div className="col-4">
                <Link className="btn btn-primary" href="/user/tmnts">
                  Back to list
                </Link>
              </div>
            </div>
            <div className="row g-3 mb-2">
              <div className="col-2">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleEditPlayerssClick}
                >
                  Edit Players
                </button>
              </div>
              <div className="col-2">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleEnterScoresClick}
                >
                  Enter Scores
                </button>
              </div>
              <div className="col-2 d-grid gap-2">
                <div className="position-relative">
                  <button
                    type="button"
                    className="btn btn-success h-100 w-100"
                    onClick={() => setShowPrizeFundOptions(true)}
                  >
                    Prize Funds
                  </button>
                  <PrizeFundOptions
                    show={showPrizeFundOptions}
                    fullTmntData={stateTmntFullData}
                    onClose={() => setShowPrizeFundOptions(false)}
                    stage={stage}
                  />
                </div>
              </div>
              <div className="col-2 d-grid gap-2">
                <div className="position-relative">
                  <button
                    type="button"
                    className="btn btn-info h-100 w-100"
                    onClick={() => setShowReportOptions(true)}
                  >
                    Reports
                  </button>
                  <ReportOptions
                    show={showReportOptions}
                    tmntId={tmntId}
                    onClose={() => setShowReportOptions(false)}
                    stage={stage}
                  />
                </div>
              </div>
              <div className="col-2 d-grid gap-2">
                {/* not built yet */}
                <button
                  type="button"
                  className="btn btn-block btn-dark"
                  disabled
                  title="Coming soon"
                >
                  Finalize
                </button>
              </div>
            </div>
            {/* RUN mode: the form is read only, so no markPendingChanges */}
            <TmntDataForm tmntProps={tmntFormData} />
          </div>
        </div>
      )}
    </>
  );
};

export default RunTmntPage;
