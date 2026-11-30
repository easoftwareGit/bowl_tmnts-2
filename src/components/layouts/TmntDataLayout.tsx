"use client";

import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "next/navigation";
import type { AppDispatch } from "@/redux/store";
import {
  fetchTmntFullData,
  getTmntFullDataError,
  getTmntFullDataLoadStatus,
  selectTmntFullData,
} from "@/redux/features/tmntFullData/tmntFullDataSlice";
import WaitModal from "@/components/modal/waitModal";

/**
 * Shared layout for every route segment with a [tmntId] in the URL, such as
 * dataEntry/[tmntId] and reports/[tmntId].
 *
 * Makes sure the tournament in the URL is the one in the redux store before
 * rendering the page, so a page reload, a direct link or the browser's Back
 * button works. The pages can then read the tournament from redux.
 *
 * - fetches the tournament when the store does not already hold it
 * - shows a loading message until it is loaded, or an error if it fails
 * - once loaded, keeps the page mounted even if a page re-fetches the
 *   tournament later, so the page's edits and state are not lost
 *
 * @param props.children - the page being rendered
 * @returns the page, once the tournament in the URL is loaded
 */
export default function TmntDataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams<{ tmntId: string }>();
  const tmntId = params?.tmntId ?? "";

  const dispatch = useDispatch<AppDispatch>();

  const tmntFullData = useSelector(selectTmntFullData);
  const loadStatus = useSelector(getTmntFullDataLoadStatus);
  const loadError = useSelector(getTmntFullDataError);

  // the store keeps the last tournament loaded; only use it if it's this one
  const hasThisTmnt =
    loadStatus === "succeeded" && tmntFullData?.tmnt?.id === tmntId;

  // the tournament the page was first rendered for. Once set, a page that
  // re-fetches the tournament (status back to "loading") stays mounted.
  const [readyForTmntId, setReadyForTmntId] = useState<string | null>(null);
  if (hasThisTmnt && readyForTmntId !== tmntId) {
    // update during render (React's recommended pattern), not in an effect
    setReadyForTmntId(tmntId);
  }
  const isReady = hasThisTmnt || readyForTmntId === tmntId;

  // the tournament this layout already checked, so it fetches at most once
  // per tournament, even when a page's own re-fetch changes the load status
  const checkedForRef = useRef<string | null>(null);

  useEffect(() => {
    if (!tmntId) return;
    if (checkedForRef.current === tmntId) return;
    checkedForRef.current = tmntId;

    if (hasThisTmnt) return; // already in the store, nothing to fetch
    dispatch(fetchTmntFullData(tmntId));
  }, [tmntId, hasThisTmnt, dispatch]);

  if (isReady) {
    return <>{children}</>;
  }

  if (loadStatus === "failed") {
    return (
      <div className="alert alert-danger" role="alert">
        Could not load the tournament.{loadError ? ` ${loadError}` : ""}
      </div>
    );
  }

  return <WaitModal show={true} message="Loading Tournament..." />;
}