"use client";

import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import type { AppDispatch } from "@/redux/store";
import WaitModal from "@/components/modal/waitModal";
import ErrorModalMsg from "@/components/modal/errorModal";
import {
  fetchBowls,
  getBowlsError,
  getBowlsLoadStatus,
  selectAllBowls,
} from "@/redux/features/bowls/bowlsSlice";
import BowlsForm from "./bowlsForm";

export default function BowlsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();

  const bowls = useSelector(selectAllBowls);
  const bowlsStatus = useSelector(getBowlsLoadStatus);
  const bowlsError = useSelector(getBowlsError);

  useEffect(() => {
    dispatch(fetchBowls());
  }, [dispatch]);

  if (bowlsStatus === "idle" || bowlsStatus === "loading") {
    return <WaitModal show={true} message="Loading bowls..." />;
  }
  if (bowlsStatus === "failed") {
    return (
      <ErrorModalMsg
        show={true}
        title="Error Loading Bowls"
        message={`Error: ${bowlsError}`}
        onCancel={() => router.push("/")}
      />
    );
  }

  // saving or deleting a bowl updates redux, which updates the grid
  return (
    <div className="page-width-768">
      <h2>Bowls</h2>
      <BowlsForm rows={bowls} />
    </div>
  );
}
