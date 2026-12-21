// test/lib/valildation/validate_moneys.test.tsx
// tests for src/lib/validation/moneys/validate.ts
import {
  exportedForTesting,
  sanitizeTmntMoney,
  validateTmntMoney,
  validateTmntMoneys,
  validTmntMoneyAmount,
  validCategoryValue,
  validFlowValue,
} from "@/lib/validation/moneys/validate";

import { blankTmntMoney, initTmntMoney } from "@/lib/db/initVals";
import { ErrorCode } from "@/lib/enums/enums";
import { MoneyCategory, MoneyFlow } from "@prisma/client";
import type { validTmntMoneyType, tmntMoneyType } from "@/lib/types/types";
import { maxMoney } from "@/lib/validation/constants";
import { mockTmntFullData } from "../../mocks/tmnts/tmntFullData/mockTmntFullData";

const { gotTmntMoneyData, validTmntMoneyData } = exportedForTesting;

const potId = "pot_11111111111111111111111111111111";
const brktId = "brk_11111111111111111111111111111111";
const elimId = "elm_11111111111111111111111111111111";

const validTmntMoney: tmntMoneyType = {
  ...initTmntMoney,
  id: "mon_652fc6c5556e407291c4b5666b2dccd7",
  event_id: "evt_7116ce5f80164830830a7157eb093396",
  squad_id: "sqd_7116ce5f80164830830a7157eb093396",
  div_id: "div_f30aea2c534f4cfe87f4315531cef8ef",
  category: MoneyCategory.ENTRIES,
  flow: MoneyFlow.IN,
  amount: 80,
  pot_id: null,
  brkt_id: null,
  elim_id: null,
  sort_order: 1,
};

const mockTmntMoneys: tmntMoneyType[] = [
  { ...validTmntMoney },
  {
    ...validTmntMoney,
    id: "mon_22222222222222222222222222222222",
  },
];

// copy of mockTmntMoneys with the second row changed
const withSecondRow = (changes: Record<string, unknown>) => {
  const tmntMoneysToValidate = [...mockTmntMoneys];
  tmntMoneysToValidate[1] = {
    ...tmntMoneysToValidate[1],
    ...changes,
  } as tmntMoneyType;
  return tmntMoneysToValidate;
};

const allCategories = Object.values(MoneyCategory);
const allFlows = Object.values(MoneyFlow);

const requiredKeys = [
  "id",
  "event_id",
  "squad_id",
  "div_id",
  "category",
  "flow",
  "amount",
  "sort_order",
] as const;

const requiredStringKeys = [
  "id",
  "event_id",
  "squad_id",
  "div_id",
  "category",
  "flow",
] as const;

const optionalIdKeys = ["pot_id", "brkt_id", "elim_id"] as const;

const longStr = "abcdefghijklmopqrstuvwxyzabcdefghijklmopqrstuvwxyz";
const trimmedStr = "abcdefghijklmopqrstuvwxyzabcdefghijk";

describe("validate tmntMoneys", () => {
  describe("gotTmntMoneyData()", () => {
    it("should return ErrorCode.NONE when all data is present", () => {
      expect(gotTmntMoneyData(validTmntMoney)).toBe(ErrorCode.NONE);
    });

    it("should return ErrorCode.NONE when pot_id, brkt_id and elim_id are set", () => {
      // optional ids are not checked for missing data
      expect(
        gotTmntMoneyData({ ...validTmntMoney, pot_id: potId, brkt_id: brktId }),
      ).toBe(ErrorCode.NONE);
    });

    it.each([null, undefined])(
      "should return ErrorCode.MISSING_DATA when tmntMoney is %p",
      (value) => {
        expect(gotTmntMoneyData(value as any)).toBe(ErrorCode.MISSING_DATA);
      },
    );

    it.each(requiredKeys)(
      "should return ErrorCode.MISSING_DATA when %s is null",
      (key) => {
        expect(
          gotTmntMoneyData({ ...validTmntMoney, [key]: null as any }),
        ).toBe(ErrorCode.MISSING_DATA);
      },
    );

    it.each(requiredKeys)(
      "should return ErrorCode.MISSING_DATA when %s is undefined",
      (key) => {
        expect(
          gotTmntMoneyData({ ...validTmntMoney, [key]: undefined as any }),
        ).toBe(ErrorCode.MISSING_DATA);
      },
    );

    it.each(requiredStringKeys)(
      "should return ErrorCode.MISSING_DATA when %s is blank",
      (key) => {
        expect(
          gotTmntMoneyData({ ...validTmntMoney, [key]: "" as any }),
        ).toBe(ErrorCode.MISSING_DATA);
      },
    );

    it("should return ErrorCode.NONE when amount is 0", () => {
      expect(gotTmntMoneyData({ ...validTmntMoney, amount: 0 })).toBe(
        ErrorCode.NONE,
      );
    });

    it("should return ErrorCode.MISSING_DATA when sort_order is 0", () => {
      expect(gotTmntMoneyData({ ...validTmntMoney, sort_order: 0 })).toBe(
        ErrorCode.MISSING_DATA,
      );
    });

    it("should not validate data, only check that it is present", () => {
      expect(
        gotTmntMoneyData({
          ...validTmntMoney,
          id: "abc",
          category: "BAD" as any,
          amount: -1,
        }),
      ).toBe(ErrorCode.NONE);
    });
  });

  describe("validTmntMoneyAmount()", () => {
    it.each([80, 0, maxMoney, 1.1])("should return true for %p", (amount) => {
      expect(validTmntMoneyAmount(amount)).toBe(true);
    });

    it.each([
      null,
      undefined,
      "80",
      "abc",
      -1,
      maxMoney + 1,
      NaN,
      Infinity,
      -Infinity,
      {},
      [],
    ])(
      "should return false for %p",
      (amount) => {
        expect(validTmntMoneyAmount(amount)).toBe(false);
      },
    );
  });

  describe("validCategoryValue()", () => {
    it.each(allCategories)("should return true for %s", (category) => {
      expect(validCategoryValue(category)).toBe(true);
    });

    it("should return false for invalid value", () => {
      expect(validCategoryValue("BAD_VALUE")).toBe(false);
    });

    it("should return false for a lower case value", () => {
      expect(validCategoryValue(MoneyCategory.ENTRIES.toLowerCase())).toBe(
        false,
      );
    });

    it("should return false for a description", () => {
      expect(validCategoryValue("Division: Scratch")).toBe(false);
    });

    it("should return false for a flow value", () => {
      expect(validCategoryValue(MoneyFlow.IN)).toBe(false);
    });

    it.each([null, undefined, "", 1, {}, []])(
      "should return false for %p",
      (value) => {
        expect(validCategoryValue(value)).toBe(false);
      },
    );
  });

  describe("validFlowValue()", () => {
    it.each(allFlows)("should return true for %s", (flow) => {
      expect(validFlowValue(flow)).toBe(true);
    });

    it("should return false for invalid value", () => {
      expect(validFlowValue("BAD_VALUE")).toBe(false);
    });

    it("should return false for a lower case value", () => {
      expect(validFlowValue(MoneyFlow.IN.toLowerCase())).toBe(false);
    });

    it("should return false for a category value", () => {
      expect(validFlowValue(MoneyCategory.ENTRIES)).toBe(false);
    });

    it.each([null, undefined, "", 1, {}, []])(
      "should return false for %p",
      (value) => {
        expect(validFlowValue(value)).toBe(false);
      },
    );
  });

  describe("validTmntMoneyData()", () => {
    it("should return ErrorCode.NONE when data is valid", () => {
      expect(validTmntMoneyData(validTmntMoney)).toBe(ErrorCode.NONE);
    });

    it("should return ErrorCode.INVALID_DATA when tmntMoney is null", () => {
      expect(validTmntMoneyData(null as any)).toBe(ErrorCode.INVALID_DATA);
    });

    it.each([
      ["id", "abc"],
      ["id", "evt_652fc6c5556e407291c4b5666b2dccd7"], // wrong prefix
      ["event_id", "abc"],
      ["event_id", "sqd_7116ce5f80164830830a7157eb093396"], // wrong prefix
      ["squad_id", "abc"],
      ["squad_id", "evt_7116ce5f80164830830a7157eb093396"], // wrong prefix
      ["div_id", "abc"],
      ["div_id", "sqd_f30aea2c534f4cfe87f4315531cef8ef"], // wrong prefix
    ] as const)(
      "should return ErrorCode.INVALID_DATA when %s is %p",
      (key, value) => {
        expect(validTmntMoneyData({ ...validTmntMoney, [key]: value })).toBe(
          ErrorCode.INVALID_DATA,
        );
      },
    );

    it.each(allCategories)(
      "should return ErrorCode.NONE for category %s",
      (category) => {
        expect(validTmntMoneyData({ ...validTmntMoney, category })).toBe(
          ErrorCode.NONE,
        );
      },
    );

    it.each(allFlows)("should return ErrorCode.NONE for flow %s", (flow) => {
      expect(validTmntMoneyData({ ...validTmntMoney, flow })).toBe(
        ErrorCode.NONE,
      );
    });

    it.each(["BAD", null])(
      "should return ErrorCode.INVALID_DATA when category is %p",
      (category) => {
        expect(
          validTmntMoneyData({ ...validTmntMoney, category: category as any }),
        ).toBe(ErrorCode.INVALID_DATA);
      },
    );

    it.each(["BAD", null])(
      "should return ErrorCode.INVALID_DATA when flow is %p",
      (flow) => {
        expect(
          validTmntMoneyData({ ...validTmntMoney, flow: flow as any }),
        ).toBe(ErrorCode.INVALID_DATA);
      },
    );

    it.each([-1, maxMoney + 1, NaN, "80", null])(
      "should return ErrorCode.INVALID_DATA when amount is %p",
      (amount) => {
        expect(
          validTmntMoneyData({ ...validTmntMoney, amount: amount as any }),
        ).toBe(ErrorCode.INVALID_DATA);
      },
    );

    it("should return ErrorCode.NONE when amount is 0", () => {
      expect(validTmntMoneyData({ ...validTmntMoney, amount: 0 })).toBe(
        ErrorCode.NONE,
      );
    });

    it.each([
      ["pot_id", potId],
      ["brkt_id", brktId],
      ["elim_id", elimId],
    ] as const)(
      "should return ErrorCode.NONE with only a valid %s",
      (key, value) => {
        expect(validTmntMoneyData({ ...validTmntMoney, [key]: value })).toBe(
          ErrorCode.NONE,
        );
      },
    );

    it.each([
      ["pot_id", "abc"],
      ["pot_id", brktId], // wrong prefix
      ["brkt_id", "abc"],
      ["brkt_id", potId], // wrong prefix
      ["elim_id", "abc"],
      ["elim_id", potId], // wrong prefix
    ] as const)(
      "should return ErrorCode.INVALID_DATA when %s is %p",
      (key, value) => {
        expect(validTmntMoneyData({ ...validTmntMoney, [key]: value })).toBe(
          ErrorCode.INVALID_DATA,
        );
      },
    );

    it.each([
      ["pot_id and brkt_id", { pot_id: potId, brkt_id: brktId }],
      ["pot_id and elim_id", { pot_id: potId, elim_id: elimId }],
      ["brkt_id and elim_id", { brkt_id: brktId, elim_id: elimId }],
      [
        "pot_id, brkt_id and elim_id",
        { pot_id: potId, brkt_id: brktId, elim_id: elimId },
      ],
    ])(
      "should return ErrorCode.INVALID_DATA when %s all exist",
      (_label, ids) => {
        expect(validTmntMoneyData({ ...validTmntMoney, ...ids })).toBe(
          ErrorCode.INVALID_DATA,
        );
      },
    );

    it.each([-1, null])(
      "should return ErrorCode.INVALID_DATA when sort_order is %p",
      (sortOrder) => {
        expect(
          validTmntMoneyData({
            ...validTmntMoney,
            sort_order: sortOrder as any,
          }),
        ).toBe(ErrorCode.INVALID_DATA);
      },
    );
  });

  describe("sanitizeTmntMoney()", () => {
    it("should return unchanged valid tmntMoney", () => {
      expect(sanitizeTmntMoney(validTmntMoney)).toEqual(validTmntMoney);
    });

    it("should return null when tmntMoney is null", () => {
      expect(sanitizeTmntMoney(null as any)).toBeNull();
    });

    it("should return a new object", () => {
      expect(sanitizeTmntMoney(validTmntMoney)).not.toBe(validTmntMoney);
    });

    it("should not change the tmntMoney passed in", () => {
      const toSanitize = { ...validTmntMoney, amount: "80.000" as any };
      const before = { ...toSanitize };

      sanitizeTmntMoney(toSanitize);

      expect(toSanitize).toEqual(before);
    });

    it("should drop properties that are not in tmntMoneyType", () => {
      const result = sanitizeTmntMoney({
        ...validTmntMoney,
        extra: "x",
      } as any);

      expect(result).not.toHaveProperty("extra");
      expect(result).toEqual(validTmntMoney);
    });

    it.each(["id", "event_id", "squad_id", "div_id"] as const)(
      "should allow invalid %s",
      (key) => {
        const result = sanitizeTmntMoney({ ...validTmntMoney, [key]: "abc" });
        expect(result[key]).toBe("abc");
      },
    );

    it.each(["id", "event_id", "squad_id", "div_id"] as const)(
      "should trim long %s",
      (key) => {
        const result = sanitizeTmntMoney({ ...validTmntMoney, [key]: longStr });
        expect(result[key]).toBe(trimmedStr);
      },
    );

    it.each(["id", "event_id", "squad_id", "div_id"] as const)(
      "should set a blank %s to the blank value",
      (key) => {
        const result = sanitizeTmntMoney({ ...validTmntMoney, [key]: "" });
        expect(result[key]).toBe(blankTmntMoney[key]);
      },
    );

    it.each(allCategories)("should keep category %s", (category) => {
      const result = sanitizeTmntMoney({ ...validTmntMoney, category });
      expect(result.category).toBe(category);
    });

    it.each(["BAD", null, undefined])(
      "should set category %p to null",
      (category) => {
        const result = sanitizeTmntMoney({
          ...validTmntMoney,
          category: category as any,
        });
        expect(result.category).toBeNull();
      },
    );

    it.each(allFlows)("should keep flow %s", (flow) => {
      const result = sanitizeTmntMoney({ ...validTmntMoney, flow });
      expect(result.flow).toBe(flow);
    });

    it.each(["BAD", null, undefined])("should set flow %p to null", (flow) => {
      const result = sanitizeTmntMoney({
        ...validTmntMoney,
        flow: flow as any,
      });
      expect(result.flow).toBeNull();
    });

    it("should sanitize amount", () => {
      const result = sanitizeTmntMoney({
        ...validTmntMoney,
        amount: "80.000" as any,
      });
      expect(result.amount).toBe(80);
    });

    it("should keep an amount of 0", () => {
      const result = sanitizeTmntMoney({ ...validTmntMoney, amount: 0 });
      expect(result.amount).toBe(0);
    });

    it.each([null, undefined])(
      "should set amount %p to the blank amount",
      (amount) => {
        const result = sanitizeTmntMoney({
          ...validTmntMoney,
          amount: amount as any,
        });
        expect(result.amount).toBe(blankTmntMoney.amount);
      },
    );

    it.each(optionalIdKeys)("should allow invalid %s", (key) => {
      const result = sanitizeTmntMoney({ ...validTmntMoney, [key]: "abc" });
      expect(result[key]).toBe("abc");
    });

    it.each(optionalIdKeys)("should trim long %s", (key) => {
      const result = sanitizeTmntMoney({ ...validTmntMoney, [key]: longStr });
      expect(result[key]).toBe(trimmedStr);
    });

    it.each(optionalIdKeys)(
      "should set a blank or missing %s to null",
      (key) => {
        expect(
          sanitizeTmntMoney({ ...validTmntMoney, [key]: "" })[key],
        ).toBeNull();
        expect(
          sanitizeTmntMoney({ ...validTmntMoney, [key]: undefined as any })[
            key
          ],
        ).toBeNull();
      },
    );

    it.each([
      ["pot_id", potId],
      ["brkt_id", brktId],
      ["elim_id", elimId],
    ] as const)("should keep valid %s", (key, value) => {
      expect(sanitizeTmntMoney({ ...validTmntMoney, [key]: value })[key]).toBe(
        value,
      );
    });

    it("should not reject more than one optional id (validation does that)", () => {
      const result = sanitizeTmntMoney({
        ...validTmntMoney,
        pot_id: potId,
        brkt_id: brktId,
      });
      expect(result.pot_id).toBe(potId);
      expect(result.brkt_id).toBe(brktId);
    });

    it("should preserve valid sort_order", () => {
      expect(sanitizeTmntMoney(validTmntMoney).sort_order).toBe(1);
    });

    it("should preserve null sort_order", () => {
      const result = sanitizeTmntMoney({
        ...validTmntMoney,
        sort_order: null as any,
      });
      expect(result.sort_order).toBeNull();
    });

    it("should reset invalid sort_order", () => {
      const result = sanitizeTmntMoney({
        ...validTmntMoney,
        sort_order: "abc" as any,
      });
      expect(result.sort_order).toBe(blankTmntMoney.sort_order);
    });
  });

  describe("validateTmntMoney()", () => {
    it("should return ErrorCode.NONE for valid data", () => {
      expect(validateTmntMoney(validTmntMoney)).toBe(ErrorCode.NONE);
    });

    it("should return ErrorCode.NONE when amount is 0", () => {
      expect(validateTmntMoney({ ...validTmntMoney, amount: 0 })).toBe(
        ErrorCode.NONE,
      );
    });

    it.each(allFlows)("should return ErrorCode.NONE for flow %s", (flow) => {
      expect(validateTmntMoney({ ...validTmntMoney, flow })).toBe(
        ErrorCode.NONE,
      );
    });

    it("should return ErrorCode.MISSING_DATA when tmntMoney is null", () => {
      expect(validateTmntMoney(null as any)).toBe(ErrorCode.MISSING_DATA);
    });

    it.each(requiredKeys)(
      "should return ErrorCode.MISSING_DATA when %s is missing",
      (key) => {
        expect(
          validateTmntMoney({ ...validTmntMoney, [key]: null as any }),
        ).toBe(ErrorCode.MISSING_DATA);
      },
    );

    it("should return ErrorCode.MISSING_DATA before checking for invalid data", () => {
      expect(
        validateTmntMoney({ ...validTmntMoney, id: "abc", amount: null }),
      ).toBe(ErrorCode.MISSING_DATA);
    });

    it.each([
      ["id", "abc"],
      ["id", "evt_652fc6c5556e407291c4b5666b2dccd7"], // wrong prefix
      ["event_id", "abc"],
      ["squad_id", "abc"],
      ["div_id", "abc"],
      ["category", "BAD"],
      ["flow", "BAD"],
      ["amount", maxMoney + 1],
      ["amount", -1],
      ["pot_id", "abc"],
      ["brkt_id", "abc"],
      ["elim_id", "abc"],
      ["sort_order", -1],
    ] as const)(
      "should return ErrorCode.INVALID_DATA when %s is %p",
      (key, value) => {
        expect(
          validateTmntMoney({ ...validTmntMoney, [key]: value as any }),
        ).toBe(ErrorCode.INVALID_DATA);
      },
    );

    it.each([
      ["pot_id and brkt_id", { pot_id: potId, brkt_id: brktId }],
      ["pot_id and elim_id", { pot_id: potId, elim_id: elimId }],
      ["brkt_id and elim_id", { brkt_id: brktId, elim_id: elimId }],
    ])(
      "should return ErrorCode.INVALID_DATA when %s both exist",
      (_label, ids) => {
        expect(validateTmntMoney({ ...validTmntMoney, ...ids })).toBe(
          ErrorCode.INVALID_DATA,
        );
      },
    );

    it("should return ErrorCode.MISSING_DATA when sort_order is 0", () => {
      expect(validateTmntMoney({ ...validTmntMoney, sort_order: 0 })).toBe(
        ErrorCode.MISSING_DATA,
      );
    });
  });

  describe("validateTmntMoneys()", () => {
    it("should return ErrorCode.NONE when all data is valid", () => {
      const result = validateTmntMoneys(mockTmntMoneys);

      expect(result.errorCode).toBe(ErrorCode.NONE);
      expect(result.tmntMoneys).toHaveLength(2);
    });

    it("should return the sanitized tmntMoneys, with category kept", () => {
      const result = validateTmntMoneys(mockTmntMoneys);

      expect(result.tmntMoneys).toEqual(mockTmntMoneys);
      result.tmntMoneys.forEach((money) => {
        expect(money.category).toBe(MoneyCategory.ENTRIES);
      });
    });

    it("should keep pot_id, brkt_id and elim_id on valid rows", () => {
      const tmntMoneysToValidate: tmntMoneyType[] = [
        { ...validTmntMoney, pot_id: potId },
        {
          ...validTmntMoney,
          id: "mon_22222222222222222222222222222222",
          brkt_id: brktId,
        },
        {
          ...validTmntMoney,
          id: "mon_33333333333333333333333333333333",
          elim_id: elimId,
          flow: MoneyFlow.OUT,
        },
      ];

      const result = validateTmntMoneys(tmntMoneysToValidate);

      expect(result.errorCode).toBe(ErrorCode.NONE);
      expect(result.tmntMoneys).toEqual(tmntMoneysToValidate);
    });

    it("should validate every money row in mockTmntFullData", () => {
      const result = validateTmntMoneys(mockTmntFullData.moneys);

      expect(result.errorCode).toBe(ErrorCode.NONE);
      expect(result.tmntMoneys).toHaveLength(mockTmntFullData.moneys.length);
      result.tmntMoneys.forEach((money, i) => {
        expect(money.id).toBe(mockTmntFullData.moneys[i].id);
        expect(money.category).toBe(mockTmntFullData.moneys[i].category);
        expect(money.flow).toBe(mockTmntFullData.moneys[i].flow);
        expect(money.amount).toBe(mockTmntFullData.moneys[i].amount);
      });
    });

    it.each([[], null, undefined, {}])(
      "should return ErrorCode.MISSING_DATA and no rows for %p",
      (value) => {
        const result = validateTmntMoneys(value as any);

        expect(result.errorCode).toBe(ErrorCode.MISSING_DATA);
        expect(result.tmntMoneys).toEqual([]);
      },
    );

    it("should sanitize amount values", () => {
      const tmntMoneysToValidate = withSecondRow({ amount: "85.000" });

      const result: validTmntMoneyType =
        validateTmntMoneys(tmntMoneysToValidate);

      expect(result.errorCode).toBe(ErrorCode.NONE);
      expect(result.tmntMoneys).toHaveLength(tmntMoneysToValidate.length);
      expect(result.tmntMoneys[1].amount).toBe(85);
    });

    it("should return ErrorCode.INVALID_DATA when id is invalid", () => {
      const result = validateTmntMoneys(
        withSecondRow({ id: '<script>alert("xss")</script>' }),
      );

      expect(result.errorCode).toBe(ErrorCode.INVALID_DATA);
      expect(result.tmntMoneys).toHaveLength(1);
    });

    it.each([
      ["event_id", "abc"],
      ["squad_id", "abc"],
      ["div_id", "abc"],
      ["pot_id", "abc"],
      ["sort_order", -1],
    ] as const)(
      "should return ErrorCode.INVALID_DATA when %s is %p",
      (key, value) => {
        const result = validateTmntMoneys(withSecondRow({ [key]: value }));

        expect(result.errorCode).toBe(ErrorCode.INVALID_DATA);
        expect(result.tmntMoneys).toHaveLength(1);
      },
    );

    it("should return ErrorCode.INVALID_DATA when a row has pot_id and brkt_id", () => {
      const result = validateTmntMoneys(
        withSecondRow({ pot_id: potId, brkt_id: brktId }),
      );

      expect(result.errorCode).toBe(ErrorCode.INVALID_DATA);
      expect(result.tmntMoneys).toHaveLength(1);
    });

    it("should return ErrorCode.MISSING_DATA when category sanitizes to blank", () => {
      const result = validateTmntMoneys(
        withSecondRow({ category: "BAD_VALUE" }),
      );

      expect(result.errorCode).toBe(ErrorCode.MISSING_DATA);
      expect(result.tmntMoneys).toHaveLength(1);
    });

    it("should return ErrorCode.MISSING_DATA when flow sanitizes to blank", () => {
      const result = validateTmntMoneys(withSecondRow({ flow: "BAD_VALUE" }));

      expect(result.errorCode).toBe(ErrorCode.MISSING_DATA);
      expect(result.tmntMoneys).toHaveLength(1);
    });

    it("should return ErrorCode.MISSING_DATA when amount sanitizes to blank", () => {
      const result = validateTmntMoneys(withSecondRow({ amount: "abc" }));

      expect(result.errorCode).toBe(ErrorCode.MISSING_DATA);
      expect(result.tmntMoneys).toHaveLength(1);
    });

    it.each(requiredKeys)(
      "should return ErrorCode.MISSING_DATA when %s is null",
      (key) => {
        const result = validateTmntMoneys(withSecondRow({ [key]: null }));

        expect(result.errorCode).toBe(ErrorCode.MISSING_DATA);
        // the first row was valid, so it is returned
        expect(result.tmntMoneys).toHaveLength(1);
      },
    );

    it("should return ErrorCode.MISSING_DATA when a row is null", () => {
      const result = validateTmntMoneys([validTmntMoney, null as any]);

      expect(result.errorCode).toBe(ErrorCode.MISSING_DATA);
      expect(result.tmntMoneys).toHaveLength(1);
    });

    it("should stop at the first invalid row", () => {
      const tmntMoneysToValidate = [
        { ...validTmntMoney, id: "abc" }, // invalid
        ...mockTmntMoneys,
      ];

      const result = validateTmntMoneys(tmntMoneysToValidate);

      expect(result.errorCode).toBe(ErrorCode.INVALID_DATA);
      expect(result.tmntMoneys).toEqual([]);
    });

    it("should not change the array passed in", () => {
      const tmntMoneysToValidate = withSecondRow({ amount: "85.000" });
      const before = tmntMoneysToValidate.map((m) => ({ ...m }));

      validateTmntMoneys(tmntMoneysToValidate);

      expect(tmntMoneysToValidate).toEqual(before);
    });
  });
});
