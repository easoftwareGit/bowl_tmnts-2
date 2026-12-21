import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { ioStatusType } from "@/redux/statusTypes";
import { RootState } from "@/redux/store";
import { getGameResultsForTmnt } from "@/lib/db/results/dbResults";
import type { tmntGameResult } from "@/lib/types/resultsTypes";
import { updateGamesForSquad } from "@/redux/features/gamesForSquad/gamesForSquadSlice";

export interface oneTmntGameResultsState {
  games: tmntGameResult[];
  requestedTmntId: string;
  tmntId: string;
  loadStatus: ioStatusType;
  error: string | undefined;
  stale: boolean;
}

const initialState: oneTmntGameResultsState = {
  games: [],
  requestedTmntId: "",
  tmntId: "",
  loadStatus: "idle",
  error: "",
  stale: false,
};

// createAsyncThunk passes ONE argument to the payload creator (the second
// parameter is thunkAPI), so multiple values go in one object.
export interface fetchOneTmntGameResultsArgs {
  tmntId: string;
  maxScore300: boolean;
}

export const fetchOneTmntGameResults = createAsyncThunk(
  "oneTmntGameResults/fetchOneTmntGameResults",
  async ({ tmntId, maxScore300 }: fetchOneTmntGameResultsArgs) => {
    // Do not use try / catch blocks here. Need the promise to be fulfilled or
    // rejected which will have the appropriate response in the extraReducers.
    const games = await getGameResultsForTmnt(tmntId, maxScore300);
    if (!games) {
      throw new Error("Error fetching game results for tournament");
    }
    return games;
  },
);

export const oneTmntGameResultsSlice = createSlice({
  name: "oneTmntGameResults",
  initialState,
  reducers: {
    // call after scores (or anything else that changes results) are saved
    markOneTmntGameResultsStale: (state) => {
      state.stale = true;
    },    
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOneTmntGameResults.pending, (state, action) => {
        state.loadStatus = "loading";
        state.requestedTmntId = action.meta.arg.tmntId;
        state.error = "";
        state.stale = false;
      })
      .addCase(fetchOneTmntGameResults.fulfilled, (state, action) => {
        if (action.meta.arg.tmntId !== state.requestedTmntId) return; // stale response
        state.loadStatus = "succeeded";
        state.tmntId = action.meta.arg.tmntId;
        state.games = action.payload;
      })
      .addCase(fetchOneTmntGameResults.rejected, (state, action) => {
        if (action.meta.arg.tmntId !== state.requestedTmntId) return; // stale failure
        state.loadStatus = "failed";
        state.error = action.error.message ?? "Unknown error fetching games";
      })
      // scores were saved, so the results are out of date
      .addCase(updateGamesForSquad.fulfilled, (state) => {
        state.stale = true;
      });
  },
});

export const selectOneTmntGameResults = (state: RootState) =>
  state.oneTmntGameResults.games;
export const getOneTmntGameResultsRequestedTmntId = (state: RootState) =>
  state.oneTmntGameResults.requestedTmntId;
export const getOneTmntGameResultsTmntId = (state: RootState) =>
  state.oneTmntGameResults.tmntId;
export const getOneTmntGameResultsLoadStatus = (state: RootState) =>
  state.oneTmntGameResults.loadStatus;
export const getOneTmntGameResultsError = (state: RootState) =>
  state.oneTmntGameResults.error;
export const getOneTmntGameResultsStale = (state: RootState) =>
  state.oneTmntGameResults.stale;
export const { markOneTmntGameResultsStale } = oneTmntGameResultsSlice.actions;

export default oneTmntGameResultsSlice.reducer;