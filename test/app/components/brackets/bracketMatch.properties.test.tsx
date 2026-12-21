// test/app/components/brackets/bracketMatch.properties.test.tsx
// properties tests for src/components/brackets/bracketMatchClass.ts
import { Bracket } from "@/components/brackets/bracketClass";
import { BracketList } from "@/components/brackets/bracketListClass";
import { BracketMatch } from "@/components/brackets/bracketMatchClass";
import { getGameScoreKey } from "@/components/brackets/bracketMaps";
import {
  brktId1,
  divId1,
  mockGames,
  mockTmntFullData,
  oneBrktId1,
  playerId1,
} from "../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import { cloneDeep } from "lodash";

describe("BracketMatch properties", () => {
  
  const createBrktList = (maxScore300: boolean): BracketList => {
    const tmntFullData = cloneDeep(mockTmntFullData);
    tmntFullData.tmnt.max_score_300 = maxScore300;
    return new BracketList(brktId1, 2, 3, undefined, undefined, {
      tmntFullData,
      divId: divId1,
    });
  };
  
  describe("BracketMatch.grandParent", () => {

    it("returns the BracketList that owns the bracket", () => {
      const brktList = createBrktList(true);
      const bracketMatch = new BracketMatch(brktList.brackets[0]);

      expect(bracketMatch.grandParent).toBe(brktList);
    });

    it("returns null, and empty values, when the bracket has no parent", () => {
      const bracketMatch = new BracketMatch(new Bracket(oneBrktId1));

      expect(bracketMatch.grandParent).toBeNull();
      expect(bracketMatch.gameScoreMap).toBeNull();
      expect(bracketMatch.playerMap).toBeNull();
      expect(bracketMatch.maxScore300).toBeUndefined();
    });

    it("uses a parent that is set after the BracketMatch is created", () => {
      const brktList = createBrktList(true);
      const bracket = new Bracket(oneBrktId1);
      const bracketMatch = new BracketMatch(bracket);
      expect(bracketMatch.grandParent).toBeNull();

      bracket.parent = brktList;

      expect(bracketMatch.grandParent).toBe(brktList);
      expect(bracketMatch.gameScoreMap).toBe(brktList.gameScoreMap);
      expect(bracketMatch.playerMap).toBe(brktList.playersMap);
      expect(bracketMatch.maxScore300).toBe(true);
    });

    it("follows the bracket when its parent changes", () => {
      const firstList = createBrktList(true);
      const secondList = createBrktList(false);
      const bracket = new Bracket(oneBrktId1);
      bracket.parent = firstList;
      const bracketMatch = new BracketMatch(bracket);
      expect(bracketMatch.maxScore300).toBe(true);

      bracket.parent = secondList;

      expect(bracketMatch.grandParent).toBe(secondList);
      expect(bracketMatch.maxScore300).toBe(false);
    });
    
  });

  describe("other properties", () => {
    it("parent returns the bracket passed to the constructor", () => {
      const bracket = new Bracket(oneBrktId1);
      const bracketMatch = new BracketMatch(bracket);

      expect(bracketMatch.parent).toBe(bracket);
    });

    it("handles a BracketList created without initial data", () => {
      const brktList = new BracketList(brktId1, 2, 3);
      const bracket = new Bracket(oneBrktId1);
      bracket.parent = brktList;
      const bracketMatch = new BracketMatch(bracket);

      expect(bracketMatch.grandParent).toBe(brktList);
      expect(bracketMatch.playerMap).toBeNull();
      expect(bracketMatch.maxScore300).toBeUndefined();
      // a BracketList always has a game score map, even with no scores
      expect(bracketMatch.gameScoreMap).not.toBeNull();
      expect(bracketMatch.gameScoreMap?.size).toBe(0);
    });

    it("gameScoreMap has scores loaded after the BracketMatch is created", () => {
      const brktList = createBrktList(true);
      const bracketMatch = new BracketMatch(brktList.brackets[0]);
      const scoreKey = getGameScoreKey(playerId1, 1);
      expect(bracketMatch.gameScoreMap?.get(scoreKey)).toBeUndefined();

      brktList.createGameScoresMap(cloneDeep(mockGames));

      expect(bracketMatch.gameScoreMap).toBe(brktList.gameScoreMap);
      expect(bracketMatch.gameScoreMap?.get(scoreKey)).toBe(201);
    });
  });  
});