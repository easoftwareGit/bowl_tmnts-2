import { BracketList } from "@/components/brackets/bracketListClass";
import { createByePlayer } from "@/components/brackets/byePlayer";
import type { tmntFullType, errInfoType, brktType } from "@/lib/types/types";
import { playerEntryRow } from "./populatePlayerRows";
import { defaultBrktGames, defaultPlayersPerMatch } from "@/lib/db/initVals";
import { getBrktOrElimName } from "@/lib/getName";

type createBrktListArgs = {
  rows: playerEntryRow[];
  tmntData: tmntFullType;
};

const brktListError = (
  brkt: brktType,
  tmntData: tmntFullType,
  errMsg: string
): errInfoType => {
  const brktName = getBrktOrElimName(brkt, tmntData.divs);
  return {
    id: brkt.id,
    column: "",
    msg: `Error creating bracket list ${brktName}: ${errMsg}`,
  };
};

export const randomizeAllBrkts = ({
  rows,
  tmntData,
}: createBrktListArgs): BracketList[] | errInfoType => {
  if (rows == null || !Array.isArray(rows) || rows.length === 0) {
    return {
      id: "",
      column: "",
      msg: "No rows",
    };
  }
  if (tmntData.brkts == null || tmntData.brkts.length === 0) {
    return []; // no brackets, not an error
  }
  if (tmntData.squads == null || tmntData.squads.length === 0) {
    return {
      id: "",
      column: "",
      msg: "No squads",
    };
  }

  const brktLists: BracketList[] = [];

  // create bye player for all bracket lists
  const byePlayer = createByePlayer(tmntData.squads[0].id); // only one squad for now

  for (const brkt of tmntData.brkts) {
    const gameNumbers = Array.from(
      { length: defaultBrktGames },
      (_, i) => brkt.start + i
    );
    // right now only 2 players per match
    const brktList = new BracketList(
      brkt.id,
      defaultPlayersPerMatch,
      defaultBrktGames,
      gameNumbers,
      byePlayer
    );
    brktList.calcTotalBrkts(rows); // calc total brkts - simple math calc
    if (!brktList.canRandomize()) {
      return brktListError(brkt, tmntData, brktList.errorMessage);
    }
    brktList.randomize([]);
    if (brktList.errorCode !== BracketList.noError) {
      return brktListError(brkt, tmntData, brktList.errorMessage);
    }
    brktLists.push(brktList);
  }
  return brktLists;
};

