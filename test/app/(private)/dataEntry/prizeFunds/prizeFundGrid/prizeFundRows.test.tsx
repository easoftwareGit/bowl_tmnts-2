// test/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundRows.test.tsx
// tests for src/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundRows.ts

import { populatePfRows } from "@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundRows";
import type { prizeFundType } from "@/lib/types/types";
import { btDbUuid } from "@/lib/uuid";
import { cloneDeep } from "lodash";

jest.mock("@/lib/uuid", () => ({
  btDbUuid: jest.fn(),
}));

const mockBtDbUuid = jest.mocked(btDbUuid);

describe("populatePfRows", () => {
  const divId = "div_12345678901234567890123456789012";
  const potId = "pot_12345678901234567890123456789012";
  const elimId = "elm_12345678901234567890123456789012";

  beforeEach(() => {
    jest.clearAllMocks();

    // generated ids start at ..._2 so they never collide with the
    // ..._1 ids used for existing prize funds in the fixtures
    let uuidCount = 2;
    mockBtDbUuid.mockImplementation((prefix: string) => {
      const suffix = String(uuidCount).padStart(32, "0");
      uuidCount += 1;
      return `${prefix}_${suffix}`;
    });
  });

  /*****************
   * invalid input *
   *****************/

  describe("invalid input", () => {
    const testPrizeFunds: prizeFundType[] = [
      {
        id: "dpf_00000000000000000000000000000001",
        parent_id: divId,
        position: 1,
        amount: 100,
      },
    ];

    it("returns an empty array when prizeFund is negative", () => {
      expect(populatePfRows(testPrizeFunds, divId, -100, 1)).toEqual([]);
      expect(mockBtDbUuid).not.toHaveBeenCalled();
    });

    it("returns an empty array when prizeFund is just below 0", () => {
      expect(populatePfRows(testPrizeFunds, divId, -0.01, 1)).toEqual([]);
      expect(mockBtDbUuid).not.toHaveBeenCalled();
    });

    it.each([
      ["NaN", NaN],
      ["Infinity", Infinity],
      ["-Infinity", -Infinity],
    ])("returns an empty array when prizeFund is %s", (_label, badFund) => {
      expect(populatePfRows(testPrizeFunds, divId, badFund, 1)).toEqual([]);
      expect(mockBtDbUuid).not.toHaveBeenCalled();
    });

    it.each([
      ["NaN", NaN],
      ["Infinity", Infinity],
      ["-Infinity", -Infinity],
    ])("returns an empty array when positions is %s", (_label, badPositions) => {
      expect(populatePfRows(testPrizeFunds, divId, 200, badPositions)).toEqual(
        [],
      );
      expect(mockBtDbUuid).not.toHaveBeenCalled();
    });

    it("returns an empty array when positions is 0", () => {
      expect(populatePfRows([], divId, 100, 0)).toEqual([]);
      expect(mockBtDbUuid).not.toHaveBeenCalled();
    });

    it("returns an empty array when positions is negative", () => {
      expect(populatePfRows([], divId, 100, -2)).toEqual([]);
      expect(mockBtDbUuid).not.toHaveBeenCalled();
    });

    it.each([
      ["an unknown prefix", "brk_12345678901234567890123456789012"],
      ["an upper-case prefix", "DIV_12345678901234567890123456789012"],
      ["a prefix without the underscore", "div12345678901234567890123456789012"],
      ["an empty string", ""],
    ])("returns an empty array when the parent id has %s", (_label, badId) => {
      expect(populatePfRows([], badId, 200, 3)).toEqual([]);
      expect(mockBtDbUuid).not.toHaveBeenCalled();
    });
  });

  /*************************
   * prizeFund of 0        *
   *************************/

  /*
   * A prize fund of 0 happens when a division, pot, or eliminator has no
   * entry fees yet. The rows are still built, one per position, so the
   * grid matches the casher count; percentages are 0 because there is
   * nothing to divide by.
   */
  describe("prizeFund of 0", () => {
    it("creates one empty row per position when there are no prize funds", () => {
      const result = populatePfRows([], elimId, 0, 2);

      expect(result).toEqual([
        {
          id: "epf_00000000000000000000000000000002",
          parent_id: elimId,
          position: 1,
          amount: 0,
          percentage: 0,
        },
        {
          id: "epf_00000000000000000000000000000003",
          parent_id: elimId,
          position: 2,
          amount: 0,
          percentage: 0,
        },
      ]);
      expect(mockBtDbUuid).toHaveBeenCalledTimes(2);
      expect(mockBtDbUuid).toHaveBeenCalledWith("epf");
    });

    it("creates the single first row for a new eliminator with 1 casher", () => {
      const result = populatePfRows([], elimId, 0, 1);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(
        expect.objectContaining({
          parent_id: elimId,
          position: 1,
          amount: 0,
          percentage: 0,
        }),
      );
    });

    it("keeps existing prize funds with a 0 percentage", () => {
      const testPrizeFunds: prizeFundType[] = [
        {
          id: "dpf_00000000000000000000000000000001",
          parent_id: divId,
          position: 1,
          amount: 50,
        },
      ];

      const result = populatePfRows(testPrizeFunds, divId, 0, 1);

      expect(result).toEqual([
        {
          id: "dpf_00000000000000000000000000000001",
          parent_id: divId,
          position: 1,
          amount: 50,
          percentage: 0,
        },
      ]);
      expect(mockBtDbUuid).not.toHaveBeenCalled();
    });

    it("keeps existing prize funds and fills missing positions", () => {
      const testPrizeFunds: prizeFundType[] = [
        {
          id: "ppf_00000000000000000000000000000001",
          parent_id: potId,
          position: 1,
          amount: 40,
        },
      ];

      const result = populatePfRows(testPrizeFunds, potId, 0, 2);

      expect(result).toEqual([
        {
          id: "ppf_00000000000000000000000000000001",
          parent_id: potId,
          position: 1,
          amount: 40,
          percentage: 0,
        },
        {
          id: "ppf_00000000000000000000000000000002",
          parent_id: potId,
          position: 2,
          amount: 0,
          percentage: 0,
        },
      ]);
      expect(mockBtDbUuid).toHaveBeenCalledTimes(1);
    });

    it("never produces a NaN or Infinity percentage", () => {
      const testPrizeFunds: prizeFundType[] = [
        {
          id: "dpf_00000000000000000000000000000001",
          parent_id: divId,
          position: 1,
          amount: 100,
        },
        {
          id: "dpf_00000000000000000000000000000002",
          parent_id: divId,
          position: 2,
          amount: 0,
        },
      ];

      const result = populatePfRows(testPrizeFunds, divId, 0, 3);

      result.forEach((row) => {
        expect(Number.isFinite(row.percentage)).toBe(true);
        expect(row.percentage).toBe(0);
      });
    });
  });

  /**************************
   * existing prize funds   *
   **************************/

  describe("existing prize funds", () => {
    it("populates rows from existing prize funds", () => {
      const testPrizeFunds: prizeFundType[] = [
        {
          id: "dpf_00000000000000000000000000000001",
          parent_id: divId,
          position: 1,
          amount: 100,
        },
        {
          id: "dpf_00000000000000000000000000000002",
          parent_id: divId,
          position: 2,
          amount: 50,
        },
      ];

      const result = populatePfRows(testPrizeFunds, divId, 200, 2);

      expect(result).toEqual([
        {
          id: "dpf_00000000000000000000000000000001",
          parent_id: divId,
          position: 1,
          amount: 100,
          percentage: 0.5,
        },
        {
          id: "dpf_00000000000000000000000000000002",
          parent_id: divId,
          position: 2,
          amount: 50,
          percentage: 0.25,
        },
      ]);
      expect(mockBtDbUuid).not.toHaveBeenCalled();
    });

    it("returns rows in position order even when the input is unordered", () => {
      const testPrizeFunds: prizeFundType[] = [
        {
          id: "dpf_00000000000000000000000000000003",
          parent_id: divId,
          position: 3,
          amount: 25,
        },
        {
          id: "dpf_00000000000000000000000000000001",
          parent_id: divId,
          position: 1,
          amount: 100,
        },
        {
          id: "dpf_00000000000000000000000000000002",
          parent_id: divId,
          position: 2,
          amount: 50,
        },
      ];

      const result = populatePfRows(testPrizeFunds, divId, 200, 3);

      expect(result.map((row) => row.position)).toEqual([1, 2, 3]);
      expect(result.map((row) => row.id)).toEqual([
        "dpf_00000000000000000000000000000001",
        "dpf_00000000000000000000000000000002",
        "dpf_00000000000000000000000000000003",
      ]);
      expect(mockBtDbUuid).not.toHaveBeenCalled();
    });

    it("only returns rows up to the requested number of positions", () => {
      const testPrizeFunds: prizeFundType[] = [
        {
          id: "dpf_00000000000000000000000000000001",
          parent_id: divId,
          position: 1,
          amount: 100,
        },
        {
          id: "dpf_00000000000000000000000000000002",
          parent_id: divId,
          position: 2,
          amount: 75,
        },
        {
          id: "dpf_00000000000000000000000000000003",
          parent_id: divId,
          position: 3,
          amount: 50,
        },
      ];

      const result = populatePfRows(testPrizeFunds, divId, 300, 2);

      expect(result).toHaveLength(2);
      expect(result.map((row) => row.position)).toEqual([1, 2]);
      expect(mockBtDbUuid).not.toHaveBeenCalled();
    });

    it("converts an existing null amount to 0", () => {
      const testPrizeFunds: prizeFundType[] = [
        {
          id: "dpf_00000000000000000000000000000001",
          parent_id: divId,
          position: 1,
          amount: null,
        },
      ];

      const result = populatePfRows(testPrizeFunds, divId, 200, 1);

      expect(result).toEqual([
        {
          id: "dpf_00000000000000000000000000000001",
          parent_id: divId,
          position: 1,
          amount: 0,
          percentage: 0,
        },
      ]);
      expect(mockBtDbUuid).not.toHaveBeenCalled();
    });

    it("keeps an existing row whose amount is 0", () => {
      const testPrizeFunds: prizeFundType[] = [
        {
          id: "dpf_00000000000000000000000000000001",
          parent_id: divId,
          position: 1,
          amount: 0,
        },
      ];

      const result = populatePfRows(testPrizeFunds, divId, 200, 1);

      expect(result).toEqual([
        {
          id: "dpf_00000000000000000000000000000001",
          parent_id: divId,
          position: 1,
          amount: 0,
          percentage: 0,
        },
      ]);
      expect(mockBtDbUuid).not.toHaveBeenCalled();
    });

    it("only uses existing prize funds for the requested parent", () => {
      const otherDivId = "div_99999999999999999999999999999999";

      const testPrizeFunds: prizeFundType[] = [
        {
          id: "dpf_00000000000000000000000000000001",
          parent_id: otherDivId,
          position: 1,
          amount: 150,
        },
      ];

      const result = populatePfRows(testPrizeFunds, divId, 200, 1);

      expect(result).toEqual([
        {
          id: "dpf_00000000000000000000000000000002",
          parent_id: divId,
          position: 1,
          amount: 0,
          percentage: 0,
        },
      ]);
      expect(mockBtDbUuid).toHaveBeenCalledTimes(1);
      expect(mockBtDbUuid).toHaveBeenCalledWith("dpf");
    });

    it("uses the first match when two prize funds share a position", () => {
      const testPrizeFunds: prizeFundType[] = [
        {
          id: "dpf_00000000000000000000000000000001",
          parent_id: divId,
          position: 1,
          amount: 100,
        },
        {
          id: "dpf_00000000000000000000000000000009",
          parent_id: divId,
          position: 1,
          amount: 40,
        },
      ];

      const result = populatePfRows(testPrizeFunds, divId, 200, 1);

      expect(result).toEqual([
        {
          id: "dpf_00000000000000000000000000000001",
          parent_id: divId,
          position: 1,
          amount: 100,
          percentage: 0.5,
        },
      ]);
    });

    it("does not modify the input prize-fund array", () => {
      const testPrizeFunds: prizeFundType[] = [
        {
          id: "dpf_00000000000000000000000000000001",
          parent_id: divId,
          position: 1,
          amount: null,
        },
      ];
      const original = cloneDeep(testPrizeFunds);

      populatePfRows(testPrizeFunds, divId, 200, 3);

      expect(testPrizeFunds).toEqual(original);
    });
  });

  /****************
   * missing rows *
   ****************/

  describe("missing rows", () => {
    it.each([
      ["division", divId, "dpf"],
      ["pot", potId, "ppf"],
      ["eliminator", elimId, "epf"],
    ])(
      "creates missing rows with generated ids - %s prize fund",
      (_label, parentId, prefix) => {
        const testPrizeFunds: prizeFundType[] = [
          {
            id: `${prefix}_00000000000000000000000000000001`,
            parent_id: parentId,
            position: 1,
            amount: 100,
          },
        ];

        const result = populatePfRows(testPrizeFunds, parentId, 200, 3);

        expect(result).toEqual([
          {
            id: `${prefix}_00000000000000000000000000000001`,
            parent_id: parentId,
            position: 1,
            amount: 100,
            percentage: 0.5,
          },
          {
            id: `${prefix}_00000000000000000000000000000002`,
            parent_id: parentId,
            position: 2,
            amount: 0,
            percentage: 0,
          },
          {
            id: `${prefix}_00000000000000000000000000000003`,
            parent_id: parentId,
            position: 3,
            amount: 0,
            percentage: 0,
          },
        ]);

        expect(mockBtDbUuid).toHaveBeenCalledTimes(2);
        expect(mockBtDbUuid).toHaveBeenNthCalledWith(1, prefix);
        expect(mockBtDbUuid).toHaveBeenNthCalledWith(2, prefix);
      },
    );

    it("creates every row when there are no existing prize funds", () => {
      const result = populatePfRows([], potId, 100, 2);

      expect(result).toEqual([
        {
          id: "ppf_00000000000000000000000000000002",
          parent_id: potId,
          position: 1,
          amount: 0,
          percentage: 0,
        },
        {
          id: "ppf_00000000000000000000000000000003",
          parent_id: potId,
          position: 2,
          amount: 0,
          percentage: 0,
        },
      ]);
      expect(mockBtDbUuid).toHaveBeenCalledTimes(2);
    });

    it("fills gaps around an existing middle position", () => {
      const testPrizeFunds: prizeFundType[] = [
        {
          id: "dpf_00000000000000000000000000000001",
          parent_id: divId,
          position: 2,
          amount: 50,
        },
      ];

      const result = populatePfRows(testPrizeFunds, divId, 200, 3);

      expect(result).toEqual([
        {
          id: "dpf_00000000000000000000000000000002",
          parent_id: divId,
          position: 1,
          amount: 0,
          percentage: 0,
        },
        {
          id: "dpf_00000000000000000000000000000001",
          parent_id: divId,
          position: 2,
          amount: 50,
          percentage: 0.25,
        },
        {
          id: "dpf_00000000000000000000000000000003",
          parent_id: divId,
          position: 3,
          amount: 0,
          percentage: 0,
        },
      ]);
      expect(mockBtDbUuid).toHaveBeenCalledTimes(2);
    });

    /*
     * Current behavior: positions is not checked for a whole number.
     * The loop runs while p <= positions, so 2.5 builds 2 rows.
     * Callers pass whole casher counts.
     */
    it("builds only the whole positions when positions has a fraction", () => {
      const result = populatePfRows([], divId, 200, 2.5);

      expect(result.map((row) => row.position)).toEqual([1, 2]);
    });
  });

  /**************
   * percentage *
   **************/

  describe("percentage", () => {
    it("stores the percentage as a fraction of prizeFund, not as 0-100", () => {
      const testPrizeFunds: prizeFundType[] = [
        {
          id: "epf_00000000000000000000000000000001",
          parent_id: elimId,
          position: 1,
          amount: 200,
        },
      ];

      const [row] = populatePfRows(testPrizeFunds, elimId, 200, 1);

      expect(row.percentage).toBe(1);
    });

    it("does not round repeating fractions", () => {
      const testPrizeFunds: prizeFundType[] = [
        {
          id: "dpf_00000000000000000000000000000001",
          parent_id: divId,
          position: 1,
          amount: 100,
        },
      ];

      const [row] = populatePfRows(testPrizeFunds, divId, 300, 1);

      expect(row.percentage).toBeCloseTo(1 / 3, 10);
    });

    it("divides by a small positive prizeFund", () => {
      const testPrizeFunds: prizeFundType[] = [
        {
          id: "dpf_00000000000000000000000000000001",
          parent_id: divId,
          position: 1,
          amount: 0.01,
        },
      ];

      const [row] = populatePfRows(testPrizeFunds, divId, 0.01, 1);

      expect(row.percentage).toBe(1);
    });

    // intentionally not capped: over-allocation is guarded in data entry,
    // so the grid should show the real value
    it("allows a percentage above 1 when an amount exceeds prizeFund", () => {
      const testPrizeFunds: prizeFundType[] = [
        {
          id: "dpf_00000000000000000000000000000001",
          parent_id: divId,
          position: 1,
          amount: 300,
        },
      ];

      const [row] = populatePfRows(testPrizeFunds, divId, 200, 1);

      expect(row.percentage).toBe(1.5);
    });
  });
});


// // test/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundRows.test.tsx
// // tests for src/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundRows.ts

// import { populatePfRows } from "@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundRows";
// import type { prizeFundType } from "@/lib/types/types";
// import { btDbUuid } from "@/lib/uuid";
// import { cloneDeep } from "lodash";

// jest.mock("@/lib/uuid", () => ({
//   btDbUuid: jest.fn(),
// }));

// const mockBtDbUuid = jest.mocked(btDbUuid);

// describe("populatePfRows", () => {
//   const divId = "div_12345678901234567890123456789012";
//   const potId = "pot_12345678901234567890123456789012";
//   const elimId = "elm_12345678901234567890123456789012";

//   beforeEach(() => {
//     jest.clearAllMocks();

//     // generated ids start at ..._2 so they never collide with the
//     // ..._1 ids used for existing prize funds in the fixtures
//     let uuidCount = 2;
//     mockBtDbUuid.mockImplementation((prefix: string) => {
//       const suffix = String(uuidCount).padStart(32, "0");
//       uuidCount += 1;
//       return `${prefix}_${suffix}`;
//     });
//   });

//   /*****************
//    * invalid input *
//    *****************/

//   describe("invalid input", () => {
//     const testPrizeFunds: prizeFundType[] = [
//       {
//         id: "dpf_00000000000000000000000000000001",
//         parent_id: divId,
//         position: 1,
//         amount: 100,
//       },
//     ];

//     it("returns an empty array when prizeFund is 0", () => {
//       expect(populatePfRows(testPrizeFunds, divId, 0, 1)).toEqual([]);
//       expect(mockBtDbUuid).not.toHaveBeenCalled();
//     });

//     it("returns an empty array when prizeFund is negative", () => {
//       expect(populatePfRows(testPrizeFunds, divId, -100, 1)).toEqual([]);
//       expect(mockBtDbUuid).not.toHaveBeenCalled();
//     });

//     it.each([
//       ["NaN", NaN],
//       ["Infinity", Infinity],
//       ["-Infinity", -Infinity],
//     ])("returns an empty array when prizeFund is %s", (_label, badFund) => {
//       expect(populatePfRows(testPrizeFunds, divId, badFund, 1)).toEqual([]);
//       expect(mockBtDbUuid).not.toHaveBeenCalled();
//     });

//     it.each([
//       ["NaN", NaN],
//       ["Infinity", Infinity],
//       ["-Infinity", -Infinity],
//     ])("returns an empty array when positions is %s", (_label, badPositions) => {
//       expect(populatePfRows(testPrizeFunds, divId, 200, badPositions)).toEqual(
//         [],
//       );
//       expect(mockBtDbUuid).not.toHaveBeenCalled();
//     });

//     it("returns an empty array when positions is 0", () => {
//       expect(populatePfRows([], divId, 100, 0)).toEqual([]);
//       expect(mockBtDbUuid).not.toHaveBeenCalled();
//     });

//     it("returns an empty array when positions is negative", () => {
//       expect(populatePfRows([], divId, 100, -2)).toEqual([]);
//       expect(mockBtDbUuid).not.toHaveBeenCalled();
//     });

//     it.each([
//       ["an unknown prefix", "brk_12345678901234567890123456789012"],
//       ["an upper-case prefix", "DIV_12345678901234567890123456789012"],
//       ["a prefix without the underscore", "div12345678901234567890123456789012"],
//       ["an empty string", ""],
//     ])("returns an empty array when the parent id has %s", (_label, badId) => {
//       expect(populatePfRows([], badId, 200, 3)).toEqual([]);
//       expect(mockBtDbUuid).not.toHaveBeenCalled();
//     });
//   });

//   /**************************
//    * existing prize funds   *
//    **************************/

//   describe("existing prize funds", () => {
//     it("populates rows from existing prize funds", () => {
//       const testPrizeFunds: prizeFundType[] = [
//         {
//           id: "dpf_00000000000000000000000000000001",
//           parent_id: divId,
//           position: 1,
//           amount: 100,
//         },
//         {
//           id: "dpf_00000000000000000000000000000002",
//           parent_id: divId,
//           position: 2,
//           amount: 50,
//         },
//       ];

//       const result = populatePfRows(testPrizeFunds, divId, 200, 2);

//       expect(result).toEqual([
//         {
//           id: "dpf_00000000000000000000000000000001",
//           parent_id: divId,
//           position: 1,
//           amount: 100,
//           percentage: 0.5,
//         },
//         {
//           id: "dpf_00000000000000000000000000000002",
//           parent_id: divId,
//           position: 2,
//           amount: 50,
//           percentage: 0.25,
//         },
//       ]);
//       expect(mockBtDbUuid).not.toHaveBeenCalled();
//     });

//     it("returns rows in position order even when the input is unordered", () => {
//       const testPrizeFunds: prizeFundType[] = [
//         {
//           id: "dpf_00000000000000000000000000000003",
//           parent_id: divId,
//           position: 3,
//           amount: 25,
//         },
//         {
//           id: "dpf_00000000000000000000000000000001",
//           parent_id: divId,
//           position: 1,
//           amount: 100,
//         },
//         {
//           id: "dpf_00000000000000000000000000000002",
//           parent_id: divId,
//           position: 2,
//           amount: 50,
//         },
//       ];

//       const result = populatePfRows(testPrizeFunds, divId, 200, 3);

//       expect(result.map((row) => row.position)).toEqual([1, 2, 3]);
//       expect(result.map((row) => row.id)).toEqual([
//         "dpf_00000000000000000000000000000001",
//         "dpf_00000000000000000000000000000002",
//         "dpf_00000000000000000000000000000003",
//       ]);
//       expect(mockBtDbUuid).not.toHaveBeenCalled();
//     });

//     it("only returns rows up to the requested number of positions", () => {
//       const testPrizeFunds: prizeFundType[] = [
//         {
//           id: "dpf_00000000000000000000000000000001",
//           parent_id: divId,
//           position: 1,
//           amount: 100,
//         },
//         {
//           id: "dpf_00000000000000000000000000000002",
//           parent_id: divId,
//           position: 2,
//           amount: 75,
//         },
//         {
//           id: "dpf_00000000000000000000000000000003",
//           parent_id: divId,
//           position: 3,
//           amount: 50,
//         },
//       ];

//       const result = populatePfRows(testPrizeFunds, divId, 300, 2);

//       expect(result).toHaveLength(2);
//       expect(result.map((row) => row.position)).toEqual([1, 2]);
//       expect(mockBtDbUuid).not.toHaveBeenCalled();
//     });

//     it("converts an existing null amount to 0", () => {
//       const testPrizeFunds: prizeFundType[] = [
//         {
//           id: "dpf_00000000000000000000000000000001",
//           parent_id: divId,
//           position: 1,
//           amount: null,
//         },
//       ];

//       const result = populatePfRows(testPrizeFunds, divId, 200, 1);

//       expect(result).toEqual([
//         {
//           id: "dpf_00000000000000000000000000000001",
//           parent_id: divId,
//           position: 1,
//           amount: 0,
//           percentage: 0,
//         },
//       ]);
//       expect(mockBtDbUuid).not.toHaveBeenCalled();
//     });

//     it("keeps an existing row whose amount is 0", () => {
//       const testPrizeFunds: prizeFundType[] = [
//         {
//           id: "dpf_00000000000000000000000000000001",
//           parent_id: divId,
//           position: 1,
//           amount: 0,
//         },
//       ];

//       const result = populatePfRows(testPrizeFunds, divId, 200, 1);

//       expect(result).toEqual([
//         {
//           id: "dpf_00000000000000000000000000000001",
//           parent_id: divId,
//           position: 1,
//           amount: 0,
//           percentage: 0,
//         },
//       ]);
//       expect(mockBtDbUuid).not.toHaveBeenCalled();
//     });

//     it("only uses existing prize funds for the requested parent", () => {
//       const otherDivId = "div_99999999999999999999999999999999";

//       const testPrizeFunds: prizeFundType[] = [
//         {
//           id: "dpf_00000000000000000000000000000001",
//           parent_id: otherDivId,
//           position: 1,
//           amount: 150,
//         },
//       ];

//       const result = populatePfRows(testPrizeFunds, divId, 200, 1);

//       expect(result).toEqual([
//         {
//           id: "dpf_00000000000000000000000000000002",
//           parent_id: divId,
//           position: 1,
//           amount: 0,
//           percentage: 0,
//         },
//       ]);
//       expect(mockBtDbUuid).toHaveBeenCalledTimes(1);
//       expect(mockBtDbUuid).toHaveBeenCalledWith("dpf");
//     });

//     it("uses the first match when two prize funds share a position", () => {
//       const testPrizeFunds: prizeFundType[] = [
//         {
//           id: "dpf_00000000000000000000000000000001",
//           parent_id: divId,
//           position: 1,
//           amount: 100,
//         },
//         {
//           id: "dpf_00000000000000000000000000000009",
//           parent_id: divId,
//           position: 1,
//           amount: 40,
//         },
//       ];

//       const result = populatePfRows(testPrizeFunds, divId, 200, 1);

//       expect(result).toEqual([
//         {
//           id: "dpf_00000000000000000000000000000001",
//           parent_id: divId,
//           position: 1,
//           amount: 100,
//           percentage: 0.5,
//         },
//       ]);
//     });

//     it("does not modify the input prize-fund array", () => {
//       const testPrizeFunds: prizeFundType[] = [
//         {
//           id: "dpf_00000000000000000000000000000001",
//           parent_id: divId,
//           position: 1,
//           amount: null,
//         },
//       ];
//       const original = cloneDeep(testPrizeFunds);

//       populatePfRows(testPrizeFunds, divId, 200, 3);

//       expect(testPrizeFunds).toEqual(original);
//     });
//   });

//   /****************
//    * missing rows *
//    ****************/

//   describe("missing rows", () => {
//     it.each([
//       ["division", divId, "dpf"],
//       ["pot", potId, "ppf"],
//       ["eliminator", elimId, "epf"],
//     ])(
//       "creates missing rows with generated ids - %s prize fund",
//       (_label, parentId, prefix) => {
//         const testPrizeFunds: prizeFundType[] = [
//           {
//             id: `${prefix}_00000000000000000000000000000001`,
//             parent_id: parentId,
//             position: 1,
//             amount: 100,
//           },
//         ];

//         const result = populatePfRows(testPrizeFunds, parentId, 200, 3);

//         expect(result).toEqual([
//           {
//             id: `${prefix}_00000000000000000000000000000001`,
//             parent_id: parentId,
//             position: 1,
//             amount: 100,
//             percentage: 0.5,
//           },
//           {
//             id: `${prefix}_00000000000000000000000000000002`,
//             parent_id: parentId,
//             position: 2,
//             amount: 0,
//             percentage: 0,
//           },
//           {
//             id: `${prefix}_00000000000000000000000000000003`,
//             parent_id: parentId,
//             position: 3,
//             amount: 0,
//             percentage: 0,
//           },
//         ]);

//         expect(mockBtDbUuid).toHaveBeenCalledTimes(2);
//         expect(mockBtDbUuid).toHaveBeenNthCalledWith(1, prefix);
//         expect(mockBtDbUuid).toHaveBeenNthCalledWith(2, prefix);
//       },
//     );

//     it("creates every row when there are no existing prize funds", () => {
//       const result = populatePfRows([], potId, 100, 2);

//       expect(result).toEqual([
//         {
//           id: "ppf_00000000000000000000000000000002",
//           parent_id: potId,
//           position: 1,
//           amount: 0,
//           percentage: 0,
//         },
//         {
//           id: "ppf_00000000000000000000000000000003",
//           parent_id: potId,
//           position: 2,
//           amount: 0,
//           percentage: 0,
//         },
//       ]);
//       expect(mockBtDbUuid).toHaveBeenCalledTimes(2);
//     });

//     it("fills gaps around an existing middle position", () => {
//       const testPrizeFunds: prizeFundType[] = [
//         {
//           id: "dpf_00000000000000000000000000000001",
//           parent_id: divId,
//           position: 2,
//           amount: 50,
//         },
//       ];

//       const result = populatePfRows(testPrizeFunds, divId, 200, 3);

//       expect(result).toEqual([
//         {
//           id: "dpf_00000000000000000000000000000002",
//           parent_id: divId,
//           position: 1,
//           amount: 0,
//           percentage: 0,
//         },
//         {
//           id: "dpf_00000000000000000000000000000001",
//           parent_id: divId,
//           position: 2,
//           amount: 50,
//           percentage: 0.25,
//         },
//         {
//           id: "dpf_00000000000000000000000000000003",
//           parent_id: divId,
//           position: 3,
//           amount: 0,
//           percentage: 0,
//         },
//       ]);
//       expect(mockBtDbUuid).toHaveBeenCalledTimes(2);
//     });
//   });

//   /**************
//    * percentage *
//    **************/

//   describe("percentage", () => {
//     it("stores the percentage as a fraction of prizeFund, not as 0-100", () => {
//       const testPrizeFunds: prizeFundType[] = [
//         {
//           id: "epf_00000000000000000000000000000001",
//           parent_id: elimId,
//           position: 1,
//           amount: 200,
//         },
//       ];

//       const [row] = populatePfRows(testPrizeFunds, elimId, 200, 1);

//       expect(row.percentage).toBe(1);
//     });

//     it("does not round repeating fractions", () => {
//       const testPrizeFunds: prizeFundType[] = [
//         {
//           id: "dpf_00000000000000000000000000000001",
//           parent_id: divId,
//           position: 1,
//           amount: 100,
//         },
//       ];

//       const [row] = populatePfRows(testPrizeFunds, divId, 300, 1);

//       expect(row.percentage).toBeCloseTo(1 / 3, 10);
//     });

//     // intentionally not capped: over-allocation is guarded in data entry,
//     // so the grid should show the real value
//     it("allows a percentage above 1 when an amount exceeds prizeFund", () => {
//       const testPrizeFunds: prizeFundType[] = [
//         {
//           id: "dpf_00000000000000000000000000000001",
//           parent_id: divId,
//           position: 1,
//           amount: 300,
//         },
//       ];

//       const [row] = populatePfRows(testPrizeFunds, divId, 200, 1);

//       expect(row.percentage).toBe(1.5);
//     });
//   });
// });

