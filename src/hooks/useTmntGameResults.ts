import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch } from "@/redux/store";
import type { tmntGameResult } from "@/lib/types/resultsTypes";
import {
  fetchOneTmntGameResults,
  getOneTmntGameResultsError,
  getOneTmntGameResultsLoadStatus,
  getOneTmntGameResultsRequestedTmntId,
  getOneTmntGameResultsTmntId,
  selectOneTmntGameResults,
} from "@/redux/features/oneTmntGameResults/oneTmntGameResultsSlice";

type TmntGameResults = {
  games: tmntGameResult[];
  /** true when the results are loaded for this tournament, by this page */
  isReady: boolean;
  /** set when the fetch failed */
  error: string | null;
};

/**
 * Fetches the game results for a tournament, once when the page loads.
 *
 * Unlike the results pages, this always fetches, even when redux already
 * holds results for this tournament that are not marked stale. Scores entered
 * on another computer do not mark this browser's results stale, and a report
 * that pays out money must use the saved scores.
 *
 * isReady waits for the fetch this hook started. Do not use games until
 * isReady is true. Before that they can be empty, out of date, or belong to
 * a different tournament.
 *
 * The bracket lists from getBrktListRecordsWithResults read the same results
 * from redux, so they are also up to date once isReady is true.
 *
 * @param tmntId - tournament id from the URL
 * @param maxScore300 - the tournament's max_score_300 setting; the handicap
 *   scores in the results depend on it
 * @param enabled - pass false to skip the fetch when the page does not need
 *   the results; ignore the returned values in that case
 */
export const useTmntGameResults = (
  tmntId: string,
  maxScore300: boolean,
  enabled: boolean = true,
): TmntGameResults => {
  const dispatch = useDispatch<AppDispatch>();

  const games = useSelector(selectOneTmntGameResults);
  const loadStatus = useSelector(getOneTmntGameResultsLoadStatus);
  const loadError = useSelector(getOneTmntGameResultsError);
  const requestedTmntId = useSelector(getOneTmntGameResultsRequestedTmntId);
  const resultsTmntId = useSelector(getOneTmntGameResultsTmntId);

  // the tournament whose fetch, started by this hook, has finished
  const [fetchedTmntId, setFetchedTmntId] = useState<string | null>(null);

  useEffect(() => {
    if (!tmntId || !enabled) return;

    // cleanup required when async may outlive the component
    let cancelled = false;

    // a thunk's promise resolves after it succeeds or fails; it never rejects
    void dispatch(fetchOneTmntGameResults({ tmntId, maxScore300 })).then(() => {
      if (!cancelled) setFetchedTmntId(tmntId);
    });

    return () => {
      cancelled = true;
    };
  }, [tmntId, maxScore300, enabled, dispatch]);

  const fetchedThisTmnt = enabled && fetchedTmntId === tmntId;

  const isReady =
    fetchedThisTmnt &&
    loadStatus === "succeeded" &&
    requestedTmntId === tmntId &&
    resultsTmntId === tmntId;

  const error =
    fetchedThisTmnt && loadStatus === "failed" && requestedTmntId === tmntId
      ? loadError || "Could not load the game results."
      : null;

  return { games, isReady, error };
};