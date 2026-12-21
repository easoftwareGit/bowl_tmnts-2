import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "@/redux/store";
import type { elimPfType, potPfType } from "@/lib/types/types";
import {
  fetchPotPfs,
  getPotPfsError,
  getPotPfsLoadStatus,
  getPotPfsRequestedTmntId,
  selectPotPfs,
} from "@/redux/features/potPfs/potPfsSlice";
import {
  fetchElimPfs,
  getElimPfsError,
  getElimPfsLoadStatus,
  getElimPfsRequestedTmntId,
  selectElimPfs,
} from "@/redux/features/elimPfs/elimPfsSlice";

type TmntPrizeFunds = {
  potPfs: potPfType[];
  elimPfs: elimPfType[];
  /** true when both are loaded for this tournament */
  isReady: boolean;
  /** set when either fetch failed */
  error: string | null;
};

/**
 * Fetches the saved pot and eliminator prize funds for a tournament, once
 * when the page loads.
 *
 * Do not use potPfs or elimPfs until isReady is true. Before that they can be
 * empty, or belong to a different tournament.
 *
 * @param tmntId - tournament id from the URL
 * @param enabled - pass false to skip the fetch when the page does not need
 *   the prize funds; ignore the returned values in that case
 */
export const useTmntPrizeFunds = (
  tmntId: string,
  enabled: boolean = true,
): TmntPrizeFunds => {
  const dispatch = useDispatch<AppDispatch>();

  const potPfs = useSelector(selectPotPfs);
  const potPfsStatus = useSelector(getPotPfsLoadStatus);
  const potPfsError = useSelector(getPotPfsError);
  const potPfsTmntId = useSelector(getPotPfsRequestedTmntId);

  const elimPfs = useSelector(selectElimPfs);
  const elimPfsStatus = useSelector(getElimPfsLoadStatus);
  const elimPfsError = useSelector(getElimPfsError);
  const elimPfsTmntId = useSelector(getElimPfsRequestedTmntId);

  useEffect(() => {
    if (!tmntId || !enabled) return;
    dispatch(fetchPotPfs(tmntId));
    dispatch(fetchElimPfs(tmntId));
  }, [tmntId, enabled, dispatch]);

  const isReady =
    potPfsStatus === "succeeded" &&
    potPfsTmntId === tmntId &&
    elimPfsStatus === "succeeded" &&
    elimPfsTmntId === tmntId;

  let error: string | null = null;
  if (potPfsStatus === "failed") {
    error = potPfsError || "Could not load the pot prize funds.";
  } else if (elimPfsStatus === "failed") {
    error = elimPfsError || "Could not load the eliminator prize funds.";
  }

  return { potPfs, elimPfs, isReady, error };
};