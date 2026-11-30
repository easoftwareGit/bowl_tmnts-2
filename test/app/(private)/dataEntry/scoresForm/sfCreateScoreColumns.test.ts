// test/app/(private)/dataEntry/scoresForm/sfCreateScoreColumns.test.ts
// tests for src/app/(private)/dataEntry/scoresForm/sfCreateScoreColumns.ts

import {
  createScoreColumns,
  gameScoreColHeaderName,
  gameScoreColName,
  scoreEntryFirstNameColName,
  scoreEntryIdColName,
  scoreEntryLanePosColName,
  scoreEntryLastNameColName,
  scoreEntryPlayerIdColName,
  scoreEntryPlusMinusColName,
  scoreEntryTotalColName,
} from "@/app/(private)/dataEntry/scoresForm/sfCreateScoreColumns";
import {
  scoreEntryData,
  toGameColName,
} from "@/app/(private)/dataEntry/scoresForm/scoreRows";
import {
  createOptionalIntegerEdit,
  isOptionalIntegerValid,
} from "@/lib/syncfusionTools";
import { isTouchDevice } from "@/lib/mobileDevices/mobileDevices";
import { maxScore, minScore } from "@/lib/validation/constants";
import type {
  syncfusionColumnDef,
  SyncfusionValidationArgs,
  tmntFullType,
} from "@/lib/types/types";
import { cloneDeep } from "lodash";
import { mockTmntFullData } from "../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

/*
 * The Syncfusion editor and validator helpers have their own tests.
 * Here they are mocked so the tests can check what createScoreColumns
 * passes to them, without creating real Syncfusion editors.
 */
jest.mock("@/lib/syncfusionTools", () => ({
  createOptionalIntegerEdit: jest.fn(() => ({ mockEdit: true })),
  isOptionalIntegerValid: jest.fn(() => true),
}));

jest.mock("@/lib/mobileDevices/mobileDevices", () => ({
  isTouchDevice: jest.fn(() => false),
}));

const mockCreateOptionalIntegerEdit = jest.mocked(createOptionalIntegerEdit);
const mockIsOptionalIntegerValid = jest.mocked(isOptionalIntegerValid);
const mockIsTouchDevice = jest.mocked(isTouchDevice);

// squads[0]: currently only one squad per tournament
const numGames = mockTmntFullData.squads[0].games;

const playerFields = [
  scoreEntryIdColName,
  scoreEntryFirstNameColName,
  scoreEntryLastNameColName,
  scoreEntryLanePosColName,
];
const totalFields = [scoreEntryTotalColName, scoreEntryPlusMinusColName];
const readOnlyFields = [
  scoreEntryFirstNameColName,
  scoreEntryLastNameColName,
  scoreEntryLanePosColName,
  scoreEntryTotalColName,
  scoreEntryPlusMinusColName,
];

/** Tournament data with the first squad set to the given number of games. */
const tmntWithGames = (games: number): tmntFullType => {
  const data = cloneDeep(mockTmntFullData);
  data.squads[0].games = games;
  return data;
};

const columnByField = (
  columns: syncfusionColumnDef[],
  field: string,
): syncfusionColumnDef => {
  const col = columns.find((c) => c.field === field);
  if (!col) throw new Error(`no column ${field}`);
  return col;
};

const gameColumns = (columns: syncfusionColumnDef[]) =>
  columns.filter((c) => String(c.field).startsWith("game_"));

type ScoreRangeRule = [(args: SyncfusionValidationArgs) => boolean, string];

/** The scoreRangeRule [validator, message] on a game column. */
const scoreRangeRule = (col: syncfusionColumnDef): ScoreRangeRule => {
  const rules = col.validationRules as
    | Record<string, unknown>
    | undefined;
  const rule = rules?.scoreRangeRule as ScoreRangeRule | undefined;
  if (!rule) throw new Error(`no scoreRangeRule on ${String(col.field)}`);
  return rule;
};

/** Validation args as Syncfusion passes them: the value and its input. */
const validationArgs = (
  value: unknown,
  validateNow?: "true" | "false",
): SyncfusionValidationArgs => {
  const input = document.createElement("input");
  if (validateNow !== undefined) input.dataset.validateNow = validateNow;
  return { value, element: input } as unknown as SyncfusionValidationArgs;
};

describe("sfCreateScoreColumns", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCreateOptionalIntegerEdit.mockReturnValue(
      { mockEdit: true } as unknown as ReturnType<
        typeof createOptionalIntegerEdit
      >,
    );
    mockIsOptionalIntegerValid.mockReturnValue(true);
    mockIsTouchDevice.mockReturnValue(false);
  });

  /******************
   * Name helpers   *
   ******************/

  describe("gameScoreColName", () => {
    it.each([
      [1, "game_1"],
      [6, "game_6"],
    ])("returns the field for game %p: %p", (gameNum, expected) => {
      expect(gameScoreColName(gameNum)).toBe(expected);
    });

    it("is toGameColName from scoreRows, so both build the same keys", () => {
      expect(gameScoreColName).toBe(toGameColName);
      for (let g = 1; g <= numGames; g++) {
        expect(gameScoreColName(g)).toBe(toGameColName(g));
      }
    });
  });

  describe("gameScoreColHeaderName", () => {
    it.each([
      [1, "Gm 1"],
      [6, "Gm 6"],
    ])("returns the header for game %p: %p", (gameNum, expected) => {
      expect(gameScoreColHeaderName(gameNum)).toBe(expected);
    });
  });

  describe("column name constants", () => {
    it("exports the expected column names", () => {
      expect(scoreEntryIdColName).toBe("id");
      expect(scoreEntryPlayerIdColName).toBe("player_id");
      expect(scoreEntryFirstNameColName).toBe("first_name");
      expect(scoreEntryLastNameColName).toBe("last_name");
      expect(scoreEntryLanePosColName).toBe("lanePos");
      expect(scoreEntryTotalColName).toBe("total");
      expect(scoreEntryPlusMinusColName).toBe("plus_minus");
    });
  });

  describe("column field names", () => {
    // the grid reads each column's field from the rows populateScoreRows builds
    it.each([
      scoreEntryIdColName,
      scoreEntryPlayerIdColName,
      scoreEntryFirstNameColName,
      scoreEntryLastNameColName,
      scoreEntryLanePosColName,
      scoreEntryTotalColName,
      scoreEntryPlusMinusColName,
    ])("%s is a field of a score entry row", (field) => {
      expect(scoreEntryData).toHaveProperty(field);
    });
  });

  /*******************
   * Missing data    *
   *******************/

  describe("when the tournament data is incomplete", () => {
    it.each([
      ["null", null],
      ["undefined", undefined],
    ])("returns no columns when the tournament is %s", (_label, value) => {
      expect(createScoreColumns(value as unknown as tmntFullType)).toEqual([]);
    });

    /*
     * A tournament cannot be saved without a division, so one without a
     * division means the database is wrong: createScoreColumns throws.
     */
    it.each([
      ["no divisions", { divs: [] }],
      ["no divs property", { divs: undefined }],
      ["divisions that are not an array", { divs: "x" }],
    ])("throws when the tournament has %s", (_label, changes) => {
      const data = { ...cloneDeep(mockTmntFullData), ...changes };

      expect(() =>
        createScoreColumns(data as unknown as tmntFullType),
      ).toThrow(/has no division/);
      expect(mockCreateOptionalIntegerEdit).not.toHaveBeenCalled();
    });

    it("names the tournament in the no-division error", () => {
      const data = { ...cloneDeep(mockTmntFullData), divs: [] };

      expect(() => createScoreColumns(data)).toThrow(
        mockTmntFullData.tmnt.id,
      );
    });

    it("checks for a division before the squad", () => {
      // both missing: the division error wins
      const data = { ...cloneDeep(mockTmntFullData), divs: [], squads: [] };

      expect(() => createScoreColumns(data)).toThrow(/has no division/);
    });

    // the same for a squad: a tournament cannot be saved without one
    it.each([
      ["no squads", { squads: [] }],
      ["no squads property", { squads: undefined }],
      ["squads that are not an array", { squads: "x" }],
    ])("throws when the tournament has %s", (_label, changes) => {
      const data = { ...cloneDeep(mockTmntFullData), ...changes };

      expect(() =>
        createScoreColumns(data as unknown as tmntFullType),
      ).toThrow(/has no squad/);
      expect(mockCreateOptionalIntegerEdit).not.toHaveBeenCalled();
    });

    it("names the tournament in the no-squad error", () => {
      const data = { ...cloneDeep(mockTmntFullData), squads: [] };

      expect(() => createScoreColumns(data)).toThrow(
        mockTmntFullData.tmnt.id,
      );
    });

    it("does not throw when the tournament has a division and a squad", () => {
      expect(() => createScoreColumns(mockTmntFullData)).not.toThrow();
    });
  });

  /*******************
   * Column layout   *
   *******************/

  describe("column layout", () => {
    it("lists the player columns, one column per game, then the totals", () => {
      const columns = createScoreColumns(mockTmntFullData);

      const expectedFields = [
        ...playerFields,
        ...Array.from({ length: numGames }, (_, i) => gameScoreColName(i + 1)),
        ...totalFields,
      ];

      expect(columns.map((c) => c.field)).toEqual(expectedFields);
    });

    it.each([1, 3, 6])(
      "creates %p game columns for a squad with that many games",
      (games) => {
        const columns = createScoreColumns(tmntWithGames(games));

        expect(gameColumns(columns)).toHaveLength(games);
        expect(columns).toHaveLength(playerFields.length + games + totalFields.length);
      },
    );

    it("creates no game columns when the squad has 0 games", () => {
      const columns = createScoreColumns(tmntWithGames(0));

      expect(gameColumns(columns)).toHaveLength(0);
      expect(columns.map((c) => c.field)).toEqual([
        ...playerFields,
        ...totalFields,
      ]);
    });

    it("gives every column a unique field", () => {
      const fields = createScoreColumns(mockTmntFullData).map((c) => c.field);

      expect(new Set(fields).size).toBe(fields.length);
    });
  });

  /*******************
   * Player columns  *
   *******************/

  describe("player and total columns", () => {
    it("uses a hidden id column as the primary key", () => {
      const id = columnByField(
        createScoreColumns(mockTmntFullData),
        scoreEntryIdColName,
      );

      expect(id).toMatchObject({ isPrimaryKey: true, visible: false });
    });

    it("has exactly one primary key column", () => {
      const keys = createScoreColumns(mockTmntFullData).filter(
        (c) => c.isPrimaryKey,
      );

      expect(keys.map((c) => c.field)).toEqual([scoreEntryIdColName]);
    });

    it.each(readOnlyFields)("makes %s read only", (field) => {
      const col = columnByField(createScoreColumns(mockTmntFullData), field);

      expect(col.allowEditing).toBe(false);
      expect(col.customAttributes).toEqual({ class: "readonly-col" });
    });

    it.each([
      [scoreEntryFirstNameColName, "First Name"],
      [scoreEntryLastNameColName, "Last Name"],
      [scoreEntryLanePosColName, "Lane-Pos"],
      [scoreEntryTotalColName, "Total"],
    ])("gives %s the header %p", (field, header) => {
      const col = columnByField(createScoreColumns(mockTmntFullData), field);

      expect(col.headerText).toBe(header);
    });

    it("labels the plus/minus column +/-", () => {
      const col = columnByField(
        createScoreColumns(mockTmntFullData),
        scoreEntryPlusMinusColName,
      );

      expect(String(col.headerText).trim()).toBe("+/-");
    });

    it("centers Lane-Pos and right-aligns the totals", () => {
      const columns = createScoreColumns(mockTmntFullData);

      expect(columnByField(columns, scoreEntryLanePosColName).textAlign).toBe(
        "Center",
      );
      expect(columnByField(columns, scoreEntryTotalColName).textAlign).toBe(
        "Right",
      );
      expect(
        columnByField(columns, scoreEntryPlusMinusColName).textAlign,
      ).toBe("Right");
    });

    it("shows the total as a number and plus/minus as text", () => {
      const columns = createScoreColumns(mockTmntFullData);

      expect(columnByField(columns, scoreEntryTotalColName).type).toBe(
        "number",
      );
      // populateScoreRows stores plus_minus as text ("+25"), so the column
      // must not be a number column
      expect(
        columnByField(columns, scoreEntryPlusMinusColName).type,
      ).not.toBe("number");
    });
  });

  /*****************
   * Game columns  *
   *****************/

  describe("game columns", () => {
    it("sets each game column's field and header", () => {
      const games = gameColumns(createScoreColumns(mockTmntFullData));

      games.forEach((col, i) => {
        expect(col.field).toBe(gameScoreColName(i + 1));
        expect(col.headerText).toBe(gameScoreColHeaderName(i + 1));
      });
    });

    it("makes game columns editable, right-aligned number columns", () => {
      const games = gameColumns(createScoreColumns(mockTmntFullData));

      games.forEach((col) => {
        expect(col).toMatchObject({
          allowEditing: true,
          textAlign: "Right",
          type: "number",
          editType: "numericedit",
        });
        expect(col.customAttributes).toBeUndefined();
      });
    });

    it("creates one integer editor per game, limited to minScore to maxScore", () => {
      createScoreColumns(mockTmntFullData);

      expect(mockCreateOptionalIntegerEdit).toHaveBeenCalledTimes(numGames);
      for (let g = 1; g <= numGames; g++) {
        expect(mockCreateOptionalIntegerEdit).toHaveBeenNthCalledWith(
          g,
          expect.objectContaining({
            placeholder: gameScoreColHeaderName(g),
            min: minScore,
            max: maxScore,
          }),
        );
      }
    });

    it("uses the editor from createOptionalIntegerEdit", () => {
      const editor = { mockEdit: "game editor" };
      mockCreateOptionalIntegerEdit.mockReturnValue(
        editor as unknown as ReturnType<typeof createOptionalIntegerEdit>,
      );

      const games = gameColumns(createScoreColumns(mockTmntFullData));

      games.forEach((col) => expect(col.edit).toBe(editor));
    });

    it("passes onAutoCommit to every game editor", () => {
      const onAutoCommit = jest.fn();

      createScoreColumns(mockTmntFullData, onAutoCommit);

      mockCreateOptionalIntegerEdit.mock.calls.forEach(([options]) => {
        expect(options).toEqual(
          expect.objectContaining({ onAutoCommit }),
        );
      });
    });

    it("passes no onAutoCommit when none is given", () => {
      createScoreColumns(mockTmntFullData);

      mockCreateOptionalIntegerEdit.mock.calls.forEach(([options]) => {
        expect(
          (options as { onAutoCommit?: unknown }).onAutoCommit,
        ).toBeUndefined();
      });
    });

    it("does not create editors for the read-only columns", () => {
      const columns = createScoreColumns(mockTmntFullData);

      readOnlyFields.forEach((field) => {
        expect(columnByField(columns, field).edit).toBeUndefined();
      });
    });
  });

  /*********************
   * Score validation  *
   *********************/

  describe("score range validation", () => {
    const firstGameRule = () =>
      scoreRangeRule(gameColumns(createScoreColumns(mockTmntFullData))[0]);

    it("gives every game column the score range rule", () => {
      const games = gameColumns(createScoreColumns(mockTmntFullData));

      games.forEach((col) => {
        expect(() => scoreRangeRule(col)).not.toThrow();
      });
    });

    it("explains the allowed range in its message", () => {
      const [, message] = firstGameRule();

      expect(message).toBe(
        `Score must be an integer from ${minScore} to ${maxScore}`,
      );
    });

    it.each([
      ["has no validate-now flag", undefined],
      ["has validate-now set to false", "false" as const],
    ])(
      "passes without checking the value when the input %s",
      (_label, flag) => {
        const [validate] = firstGameRule();
        mockIsOptionalIntegerValid.mockReturnValue(false);

        expect(validate(validationArgs(999, flag))).toBe(true);
        expect(mockIsOptionalIntegerValid).not.toHaveBeenCalled();
      },
    );

    it("passes without checking the value when there is no input element", () => {
      const [validate] = firstGameRule();
      mockIsOptionalIntegerValid.mockReturnValue(false);

      const args = { value: 999 } as unknown as SyncfusionValidationArgs;

      expect(validate(args)).toBe(true);
      expect(mockIsOptionalIntegerValid).not.toHaveBeenCalled();
    });

    it("checks the value from minScore to maxScore when validate-now is set", () => {
      const [validate] = firstGameRule();

      validate(validationArgs("250", "true"));

      expect(mockIsOptionalIntegerValid).toHaveBeenCalledTimes(1);
      expect(mockIsOptionalIntegerValid).toHaveBeenCalledWith(
        "250",
        minScore,
        maxScore,
      );
    });

    it.each([true, false])(
      "returns the range check's result (%p) when validate-now is set",
      (result) => {
        const [validate] = firstGameRule();
        mockIsOptionalIntegerValid.mockReturnValue(result);

        expect(validate(validationArgs("250", "true"))).toBe(result);
      },
    );
  });

  /*****************
   * Touch devices *
   *****************/

  describe("touch devices", () => {
    it("checks whether the device is a touch device", () => {
      createScoreColumns(mockTmntFullData);

      expect(mockIsTouchDevice).toHaveBeenCalled();
    });

    // the widths are currently the same on touch and other devices
    it("uses the same column widths on touch devices", () => {
      mockIsTouchDevice.mockReturnValue(false);
      const desktop = createScoreColumns(mockTmntFullData).map((c) => c.width);

      mockIsTouchDevice.mockReturnValue(true);
      const touch = createScoreColumns(mockTmntFullData).map((c) => c.width);

      expect(touch).toEqual(desktop);
    });
  });
});