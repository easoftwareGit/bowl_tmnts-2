"use client";

import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import type { AppDispatch } from "@/redux/store";
import WaitModal from "@/components/modal/waitModal";
import ErrorModalMsg from "@/components/modal/errorModal";
import {
  fetchUserTmnts,
  getUserTmntError,
  getUserTmntStatus,
  selectUserTmnts,
} from "@/redux/features/userTmnts/userTmntsSlice";
import {
  fetchBowls,
  getBowlsError,
  getBowlsLoadStatus,
} from "@/redux/features/bowls/bowlsSlice";
import UserTmntsForm from "./userTmntsForm";

export default function UserTmntsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();

  const { data } = useSession();
  const userId = data?.user?.id || "";

  const userTmnts = useSelector(selectUserTmnts);
  const userTmntsStatus = useSelector(getUserTmntStatus);
  const userTmntsError = useSelector(getUserTmntError);
  const bowlsStatus = useSelector(getBowlsLoadStatus);
  const bowlsError = useSelector(getBowlsError);

  useEffect(() => {
    if (userId !== "") {
      dispatch(fetchUserTmnts(userId));
    }
  }, [userId, dispatch]);

  useEffect(() => {
    dispatch(fetchBowls());
  }, [dispatch]);   

  if (userTmntsStatus === "failed") {
    return (
      <ErrorModalMsg
        show={true}
        title="Error Loading Tournaments"
        message={`Error: ${userTmntsError}`}
        onCancel={() => router.push("/")}
      />
    );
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
  if (
    userTmntsStatus === "idle" ||
    userTmntsStatus === "loading" ||
    bowlsStatus === "idle" ||
    bowlsStatus === "loading"
  ) {
    return <WaitModal show={true} message="Loading tournaments..." />;
  }

  // deleting a tournament updates redux, which updates the grid
  return (
    <div className="page-width-768">
      <h2>Tournaments</h2>
      <UserTmntsForm rows={userTmnts} />
    </div>
  );
}
