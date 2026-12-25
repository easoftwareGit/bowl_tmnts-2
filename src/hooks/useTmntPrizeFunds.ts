import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "@/redux/store";
import type { divPfType, elimPfType, potPfType } from "@/lib/types/types";
import {
  fetchDivPfs,
  getDivPfsError,
  getDivPfsLoadStatus,
  getDivPfsRequestedTmntId,
  getDivPfsTmntId,
  selectDivPfs,
} from "@/redux/features/divPfs/divPfsSlice";
import {
  fetchPotPfs,
  getPotPfsError,
  getPotPfsLoadStatus,
  getPotPfsRequestedTmntId,
  getPotPfsTmntId,
  selectPotPfs,
} from "@/redux/features/potPfs/potPfsSlice";
import {
  fetchElimPfs,
  getElimPfsError,
  getElimPfsLoadStatus,
  getElimPfsRequestedTmntId,
  getElimPfsTmntId,
  selectElimPfs,
} from "@/redux/features/elimPfs/elimPfsSlice";

type TmntPrizeFunds = {
  divPfs: divPfType[];
  potPfs: potPfType[];
  elimPfs: elimPfType[];
  /** true when all three are loaded for this tournament, by this page */
  isReady: boolean;
  /** set when any fetch failed */
  error: string | null;
};

/**
 * Fetches the saved division, pot and eliminator prize funds for a
 * tournament, once when the page loads.
 *
 * isReady waits for the fetches this hook started. Prize funds already in
 * redux from an earlier page may be out of date, so they are not used, even
 * if they are for the same tournament.
 *
 * Do not use divPfs, potPfs or elimPfs until isReady is true. Before that
 * they can be empty, out of date, or belong to a different tournament.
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

  const divPfs = useSelector(selectDivPfs);
  const divPfsStatus = useSelector(getDivPfsLoadStatus);
  const divPfsError = useSelector(getDivPfsError);
  const divPfsRequestedTmntId = useSelector(getDivPfsRequestedTmntId);
  const divPfsTmntId = useSelector(getDivPfsTmntId);

  const potPfs = useSelector(selectPotPfs);
  const potPfsStatus = useSelector(getPotPfsLoadStatus);
  const potPfsError = useSelector(getPotPfsError);
  const potPfsRequestedTmntId = useSelector(getPotPfsRequestedTmntId);
  const potPfsTmntId = useSelector(getPotPfsTmntId);

  const elimPfs = useSelector(selectElimPfs);
  const elimPfsStatus = useSelector(getElimPfsLoadStatus);
  const elimPfsError = useSelector(getElimPfsError);
  const elimPfsRequestedTmntId = useSelector(getElimPfsRequestedTmntId);
  const elimPfsTmntId = useSelector(getElimPfsTmntId);

  // the tournament whose fetches, started by this hook, have all finished
  const [fetchedTmntId, setFetchedTmntId] = useState<string | null>(null);

  useEffect(() => {
    if (!tmntId || !enabled) return;

    // cleanup required when async may outlive the component
    let cancelled = false;

    // a thunk's promise resolves after it succeeds or fails; it never rejects
    void Promise.all([
      dispatch(fetchDivPfs(tmntId)),
      dispatch(fetchPotPfs(tmntId)),
      dispatch(fetchElimPfs(tmntId)),
    ]).then(() => {
      if (!cancelled) setFetchedTmntId(tmntId);
    });

    return () => {
      cancelled = true;
    };
  }, [tmntId, enabled, dispatch]);

  const fetchedThisTmnt = enabled && fetchedTmntId === tmntId;

  const isReady =
    fetchedThisTmnt &&
    divPfsStatus === "succeeded" &&
    divPfsTmntId === tmntId &&
    potPfsStatus === "succeeded" &&
    potPfsTmntId === tmntId &&
    elimPfsStatus === "succeeded" &&
    elimPfsTmntId === tmntId;

  let error: string | null = null;
  if (fetchedThisTmnt) {
    if (divPfsStatus === "failed" && divPfsRequestedTmntId === tmntId) {
      error = divPfsError || "Could not load the division prize funds.";
    } else if (potPfsStatus === "failed" && potPfsRequestedTmntId === tmntId) {
      error = potPfsError || "Could not load the pot prize funds.";
    } else if (elimPfsStatus === "failed" && elimPfsRequestedTmntId === tmntId) {
      error = elimPfsError || "Could not load the eliminator prize funds.";
    }
  }

  return { divPfs, potPfs, elimPfs, isReady, error };
};


// import { useEffect, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import type { AppDispatch } from "@/redux/store";
// import type { divPfType, elimPfType, potPfType } from "@/lib/types/types";
// import {
//   fetchDivPfs,
//   getDivPfsError,
//   getDivPfsLoadStatus,
//   getDivPfsRequestedTmntId,
//   getDivPfsTmntId,
//   selectDivPfs,
// } from "@/redux/features/divPfs/divPfsSlice";
// import {
//   fetchPotPfs,
//   getPotPfsError,
//   getPotPfsLoadStatus,
//   getPotPfsRequestedTmntId,
//   getPotPfsTmntId,
//   selectPotPfs,
// } from "@/redux/features/potPfs/potPfsSlice";
// import {
//   fetchElimPfs,
//   getElimPfsError,
//   getElimPfsLoadStatus,
//   getElimPfsRequestedTmntId,
//   getElimPfsTmntId,
//   selectElimPfs,
// } from "@/redux/features/elimPfs/elimPfsSlice";

// type TmntPrizeFunds = {
//   divPfs: divPfType[];
//   potPfs: potPfType[];
//   elimPfs: elimPfType[];
//   /** true when all three are loaded for this tournament, by this page */
//   isReady: boolean;
//   /** set when any fetch failed */
//   error: string | null;
// };

// /**
//  * Fetches the saved division, pot and eliminator prize funds for a
//  * tournament, once when the page loads.
//  *
//  * isReady waits for the fetches this hook started. Prize funds already in
//  * redux from an earlier page may be out of date, so they are not used, even
//  * if they are for the same tournament.
//  *
//  * Do not use divPfs, potPfs or elimPfs until isReady is true. Before that
//  * they can be empty, out of date, or belong to a different tournament.
//  *
//  * @param tmntId - tournament id from the URL
//  * @param enabled - pass false to skip the fetch when the page does not need
//  *   the prize funds; ignore the returned values in that case
//  */
// export const useTmntPrizeFunds = (
//   tmntId: string,
//   enabled: boolean = true,
// ): TmntPrizeFunds => {
//   const dispatch = useDispatch<AppDispatch>();

//   const divPfs = useSelector(selectDivPfs);
//   const divPfsStatus = useSelector(getDivPfsLoadStatus);
//   const divPfsError = useSelector(getDivPfsError);
//   const divPfsRequestedTmntId = useSelector(getDivPfsRequestedTmntId);
//   const divPfsTmntId = useSelector(getDivPfsTmntId);

//   const potPfs = useSelector(selectPotPfs);
//   const potPfsStatus = useSelector(getPotPfsLoadStatus);
//   const potPfsError = useSelector(getPotPfsError);
//   const potPfsRequestedTmntId = useSelector(getPotPfsRequestedTmntId);
//   const potPfsTmntId = useSelector(getPotPfsTmntId);

//   const elimPfs = useSelector(selectElimPfs);
//   const elimPfsStatus = useSelector(getElimPfsLoadStatus);
//   const elimPfsError = useSelector(getElimPfsError);
//   const elimPfsRequestedTmntId = useSelector(getElimPfsRequestedTmntId);
//   const elimPfsTmntId = useSelector(getElimPfsTmntId);

//   // the tournament whose fetches, started by this hook, have all finished
//   const [fetchedTmntId, setFetchedTmntId] = useState<string | null>(null);

//   useEffect(() => {
//     if (!tmntId || !enabled) return;

//     // cleanup required when async may outlive the component
//     let cancelled = false;

//     // a thunk's promise resolves after it succeeds or fails; it never rejects
//     void Promise.all([
//       dispatch(fetchDivPfs(tmntId)),
//       dispatch(fetchPotPfs(tmntId)),
//       dispatch(fetchElimPfs(tmntId)),
//     ]).then(() => {
//       if (!cancelled) setFetchedTmntId(tmntId);
//     });

//     return () => {
//       cancelled = true;
//     };
//   }, [tmntId, enabled, dispatch]);

//   const fetchedThisTmnt = enabled && fetchedTmntId === tmntId;

//   const isReady =
//     fetchedThisTmnt &&
//     divPfsStatus === "succeeded" &&
//     divPfsTmntId === tmntId &&
//     potPfsStatus === "succeeded" &&
//     potPfsTmntId === tmntId &&
//     elimPfsStatus === "succeeded" &&
//     elimPfsTmntId === tmntId;

//   let error: string | null = null;
//   if (fetchedThisTmnt) {
//     if (divPfsStatus === "failed" && divPfsRequestedTmntId === tmntId) {
//       error = divPfsError || "Could not load the division prize funds.";
//     } else if (potPfsStatus === "failed" && potPfsRequestedTmntId === tmntId) {
//       error = potPfsError || "Could not load the pot prize funds.";
//     } else if (elimPfsStatus === "failed" && elimPfsRequestedTmntId === tmntId) {
//       error = elimPfsError || "Could not load the eliminator prize funds.";
//     }
//   }

//   return { divPfs, potPfs, elimPfs, isReady, error };
// };
