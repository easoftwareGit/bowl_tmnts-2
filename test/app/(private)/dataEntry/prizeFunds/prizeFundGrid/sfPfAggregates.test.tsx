// test/app/(private)/dataEntry/prizeFunds/prizeFundGrid/sfPfAggregates.test.tsx
// tests for src/app/(private)/dataEntry/prizeFunds/prizeFundGrid/sfPfAggregates.tsx

import React from "react";
import { render, screen } from "@testing-library/react";
import {
  createPfDiffAggregates,
  createPfTotalAggregates,
} from "@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/sfPfAggregates";
import {
  pfEntryAmountColName,
  pfEntryPercentColName,
  pfEntryPositionColName,
} from "@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/sfCreatePfColumns";
import type {
  prizeFundEntryRow,
  syncFusionAggregateDef,
} from "@/lib/types/types";

/*
 * next/image is replaced by a plain <img> so the check / X icons can be
 * queried by role and alt text without Next's image loader.
 */
jest.mock("next/image", () => ({
  __esModule: true,
  default: ({
    src,
    alt,
    title,
    width,
    height,
    className,
  }: {
    src: string;
    alt: string;
    title?: string;
    width?: number;
    height?: number;
    className?: string;
  }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      title={title}
      width={width}
      height={height}
      className={className}
    />
  ),
}));

const goodSumAlt = "Amounts equal the prize fund";
const badSumAlt = "Amounts do not equal the prize fund";

const queryCheck = () => screen.queryByRole("img", { name: goodSumAlt });
const queryX = () => screen.queryByRole("img", { name: badSumAlt });

const makeRow = (position: number, amount: number): prizeFundEntryRow => ({
  id: `dpf_${String(position).padStart(32, "0")}`,
  parent_id: "div_00000000000000000000000000000001",
  position,
  amount,
  percentage: 0,
});

/** 100 + 50 = 150 */
const rows: prizeFundEntryRow[] = [makeRow(1, 100), makeRow(2, 50)];

/** finds an aggregate by field so tests don't depend on array order */
const getAgg = (
  aggregates: syncFusionAggregateDef[],
  field: string,
): syncFusionAggregateDef => {
  const agg = aggregates.find((a) => a.field === field);
  if (!agg) {
    throw new Error(`aggregate "${field}" not found`);
  }
  return agg;
};

/***************************
 * createPfTotalAggregates *
 ***************************/

describe("createPfTotalAggregates", () => {
  it("creates the position, amount and percent aggregates in order", () => {
    const result = createPfTotalAggregates();

    expect(result.map((a) => a.field)).toEqual([
      pfEntryPositionColName,
      pfEntryAmountColName,
      pfEntryPercentColName,
    ]);
  });

  it("defines each aggregate exactly", () => {
    const result = createPfTotalAggregates();

    expect(getAgg(result, pfEntryPositionColName)).toEqual({
      field: pfEntryPositionColName,
      type: "Custom",
      customAggregate: expect.any(Function),
      footerTemplate: expect.any(Function),
    });
    expect(getAgg(result, pfEntryAmountColName)).toEqual({
      field: pfEntryAmountColName,
      type: "Sum",
      format: "C2",
      footerTemplate: expect.any(Function),
    });
    expect(getAgg(result, pfEntryPercentColName)).toEqual({
      field: pfEntryPercentColName,
      type: "Sum",
      format: "P2",
      footerTemplate: expect.any(Function),
    });
  });

  it("gives the position column an empty custom value", () => {
    const result = createPfTotalAggregates();

    expect(getAgg(result, pfEntryPositionColName).customAggregate?.(rows)).toBe(
      "",
    );
  });

  it("renders Total in the position footer, with no icon", () => {
    const result = createPfTotalAggregates();

    render(<>{getAgg(result, pfEntryPositionColName).footerTemplate?.({})}</>);

    expect(screen.getByText("Total")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("renders the Sum value in the amount and percent footers", () => {
    const result = createPfTotalAggregates();

    render(
      <>
        {getAgg(result, pfEntryAmountColName).footerTemplate?.({
          Sum: "$150.00",
        })}
        {getAgg(result, pfEntryPercentColName).footerTemplate?.({
          Sum: "75.00%",
        })}
      </>,
    );

    expect(screen.getByText("$150.00")).toBeInTheDocument();
    expect(screen.getByText("75.00%")).toBeInTheDocument();
  });

  it("renders an unformatted numeric Sum as is", () => {
    const result = createPfTotalAggregates();

    render(
      <>{getAgg(result, pfEntryAmountColName).footerTemplate?.({ Sum: 150 })}</>,
    );

    expect(screen.getByText("150")).toBeInTheDocument();
  });

  it.each([pfEntryAmountColName, pfEntryPercentColName])(
    "renders 0 in the %s footer when Sum is missing",
    (field) => {
      const result = createPfTotalAggregates();

      render(<>{getAgg(result, field).footerTemplate?.({})}</>);

      expect(screen.getByText("0")).toBeInTheDocument();
    },
  );
});

/**************************
 * createPfDiffAggregates *
 **************************/

describe("createPfDiffAggregates", () => {
  it("creates the position, amount and percent aggregates in order", () => {
    const result = createPfDiffAggregates(() => 200);

    expect(result.map((a) => a.field)).toEqual([
      pfEntryPositionColName,
      pfEntryAmountColName,
      pfEntryPercentColName,
    ]);
  });

  it("defines each aggregate exactly", () => {
    const result = createPfDiffAggregates(() => 200);

    // No format on position: its value is used for the icon, not displayed.
    expect(getAgg(result, pfEntryPositionColName)).toEqual({
      field: pfEntryPositionColName,
      type: "Custom",
      customAggregate: expect.any(Function),
      footerTemplate: expect.any(Function),
    });
    expect(getAgg(result, pfEntryAmountColName)).toEqual({
      field: pfEntryAmountColName,
      type: "Custom",
      customAggregate: expect.any(Function),
      format: "C2",
      footerTemplate: expect.any(Function),
    });
    expect(getAgg(result, pfEntryPercentColName)).toEqual({
      field: pfEntryPercentColName,
      type: "Custom",
      customAggregate: expect.any(Function),
      format: "P2",
      footerTemplate: expect.any(Function),
    });
  });

  it("does not read the total prize fund until an aggregate runs", () => {
    const getTotalPrizeFund = jest.fn(() => 200);

    const result = createPfDiffAggregates(getTotalPrizeFund);

    expect(getTotalPrizeFund).not.toHaveBeenCalled();

    getAgg(result, pfEntryAmountColName).customAggregate?.(rows);

    expect(getTotalPrizeFund).toHaveBeenCalledTimes(1);
  });

  /*********************
   * Amount difference *
   *********************/

  describe("amount difference", () => {
    const amountDiff = (total: number, data: unknown) =>
      getAgg(createPfDiffAggregates(() => total), pfEntryAmountColName)
        .customAggregate?.(data);

    it("calculates total prize fund minus the sum of the amounts", () => {
      expect(amountDiff(200, rows)).toBe(50);
    });

    it("is 0 when the amounts equal the prize fund", () => {
      expect(amountDiff(150, rows)).toBe(0);
    });

    it("is negative when the amounts exceed the prize fund", () => {
      expect(amountDiff(120, rows)).toBe(-30);
    });

    it("is the full prize fund when there are no rows", () => {
      expect(amountDiff(200, [])).toBe(200);
    });

    it("reads rows from a result object", () => {
      expect(amountDiff(200, { result: rows })).toBe(50);
    });

    it("reads rows from a data object", () => {
      expect(amountDiff(200, { data: rows })).toBe(50);
    });

    it("prefers result over data when both are present", () => {
      expect(amountDiff(200, { result: rows, data: [makeRow(1, 10)] })).toBe(
        50,
      );
    });

    it.each([
      ["an unknown object shape", { unexpected: true }],
      ["null", null],
      ["undefined", undefined],
    ])("treats %s as no rows", (_label, data) => {
      expect(amountDiff(200, data)).toBe(200);
    });

    it("treats missing amounts as 0", () => {
      expect(amountDiff(200, [{ ...rows[0], amount: null }])).toBe(200);
    });

    it("converts numeric string amounts", () => {
      const stringRow = {
        ...rows[0],
        amount: "25",
      } as unknown as prizeFundEntryRow;

      expect(amountDiff(200, [stringRow])).toBe(175);
    });

    it("treats non-numeric amounts as 0", () => {
      const badRow = {
        ...rows[0],
        amount: "abc",
      } as unknown as prizeFundEntryRow;

      expect(amountDiff(200, [badRow, rows[1]])).toBe(150);
    });

    it("uses the latest total prize fund returned by the callback", () => {
      let totalPrizeFund = 200;
      const agg = getAgg(
        createPfDiffAggregates(() => totalPrizeFund),
        pfEntryAmountColName,
      );

      expect(agg.customAggregate?.(rows)).toBe(50);

      totalPrizeFund = 250;

      expect(agg.customAggregate?.(rows)).toBe(100);
    });
  });

  /**********************
   * Percent difference *
   **********************/

  describe("percent difference", () => {
    const percentDiff = (total: number, data: unknown) =>
      getAgg(createPfDiffAggregates(() => total), pfEntryPercentColName)
        .customAggregate?.(data);

    it("calculates the unallocated share of the prize fund as a fraction", () => {
      expect(percentDiff(200, rows)).toBe(0.25);
    });

    it("is 0 when the amounts equal the prize fund", () => {
      expect(percentDiff(150, rows)).toBe(0);
    });

    it("is negative when the amounts exceed the prize fund", () => {
      expect(percentDiff(120, rows)).toBe(-0.25);
    });

    it("is 1 when there are no rows", () => {
      expect(percentDiff(200, [])).toBe(1);
    });

    it("reads rows from result and data objects", () => {
      expect(percentDiff(200, { result: rows })).toBe(0.25);
      expect(percentDiff(200, { data: rows })).toBe(0.25);
    });

    it("returns 0 when the total prize fund is 0", () => {
      expect(percentDiff(0, rows)).toBe(0);
    });

    it("uses the latest total prize fund returned by the callback", () => {
      let totalPrizeFund = 200;
      const agg = getAgg(
        createPfDiffAggregates(() => totalPrizeFund),
        pfEntryPercentColName,
      );

      expect(agg.customAggregate?.(rows)).toBe(0.25);

      totalPrizeFund = 250;

      expect(agg.customAggregate?.(rows)).toBe(0.4);
    });
  });

  /******************************
   * Position column: check / X *
   ******************************/

  describe("position column", () => {
    const renderPositionFooter = (custom: unknown) => {
      const agg = getAgg(
        createPfDiffAggregates(() => 150),
        pfEntryPositionColName,
      );
      render(
        <>
          {agg.footerTemplate?.({
            Custom: custom as string | number | undefined,
          })}
        </>,
      );
    };

    it("calculates the same dollar difference as the amount column", () => {
      const result = createPfDiffAggregates(() => 200);

      const positionDiff = getAgg(
        result,
        pfEntryPositionColName,
      ).customAggregate?.(rows);
      const amountDiff = getAgg(result, pfEntryAmountColName).customAggregate?.(
        rows,
      );

      expect(positionDiff).toBe(50);
      expect(positionDiff).toBe(amountDiff);
    });

    it("uses the latest total prize fund returned by the callback", () => {
      let totalPrizeFund = 200;
      const agg = getAgg(
        createPfDiffAggregates(() => totalPrizeFund),
        pfEntryPositionColName,
      );

      totalPrizeFund = 150;

      expect(agg.customAggregate?.(rows)).toBe(0);
    });

    it("renders Difference with the check image and tooltip when the difference is 0", () => {
      renderPositionFooter(0);

      expect(screen.getByText("Difference")).toBeInTheDocument();
      expect(queryCheck()).toHaveAttribute(
        "src",
        "/check-circle-fill-success.svg",
      );
      expect(queryCheck()).toHaveAttribute("title", goodSumAlt);
      expect(queryX()).not.toBeInTheDocument();
    });

    it("renders Difference with the X image and tooltip when the difference is not 0", () => {
      renderPositionFooter(50);

      expect(screen.getByText("Difference")).toBeInTheDocument();
      expect(queryX()).toHaveAttribute("src", "/x-circle-fill-danger.svg");
      expect(queryX()).toHaveAttribute("title", badSumAlt);
      expect(queryCheck()).not.toBeInTheDocument();
    });

    it.each([
      ["a missing value", undefined],
      ["null", null],
      ["formatted zero", "$0.00"],
      ["formatted negative zero", "-$0.00"],
      ["string zero", "0"],
      ["negative zero", -0],
      ["less than a cent over", 0.009],
      ["less than a cent under", -0.004],
    ])("shows the check for %s", (_label, custom) => {
      renderPositionFooter(custom);

      expect(queryCheck()).toBeInTheDocument();
      expect(queryX()).not.toBeInTheDocument();
    });

    it.each([
      ["one cent left over", 0.01],
      ["one cent too much", -0.01],
      ["a formatted positive amount", "$1,234.50"],
      ["a formatted negative amount", "-$25.00"],
      ["a negative number", -30],
      ["NaN", NaN],
      ["Infinity", Infinity],
      ["-Infinity", -Infinity],
    ])("shows the X for %s", (_label, custom) => {
      renderPositionFooter(custom);

      expect(queryX()).toBeInTheDocument();
      expect(queryCheck()).not.toBeInTheDocument();
    });

    it("shows the check when floating-point addition leaves a tiny remainder", () => {
      // 0.1 + 0.2 = 0.30000000000000004
      const noisyRows = [makeRow(1, 0.1), makeRow(2, 0.2)];
      const agg = getAgg(
        createPfDiffAggregates(() => 0.3),
        pfEntryPositionColName,
      );

      const difference = agg.customAggregate?.(noisyRows) as number;
      expect(difference).not.toBe(0);

      render(<>{agg.footerTemplate?.({ Custom: difference })}</>);

      expect(queryCheck()).toBeInTheDocument();
    });

    it("shows the X when a one-cent difference computes as 0.00999…", () => {
      // 300.03 - 300.02 = 0.009999999999990905; truncateToTwoDecimals must
      // still treat this as one cent, not 0
      const agg = getAgg(
        createPfDiffAggregates(() => 300.03),
        pfEntryPositionColName,
      );

      const difference = agg.customAggregate?.([makeRow(1, 300.02)]) as number;
      expect(difference).toBeLessThan(0.01);

      render(<>{agg.footerTemplate?.({ Custom: difference })}</>);

      expect(queryX()).toBeInTheDocument();
      expect(queryCheck()).not.toBeInTheDocument();
    });
  });

  /****************************
   * Amount / percent footers *
   ****************************/

  describe("amount and percent footers", () => {
    it.each([pfEntryAmountColName, pfEntryPercentColName])(
      "%s footer renders a positive difference in green",
      (field) => {
        const agg = getAgg(createPfDiffAggregates(() => 200), field);

        render(<>{agg.footerTemplate?.({ Custom: 50 })}</>);

        expect(screen.getByText("50")).toHaveClass("text-success");
      },
    );

    it.each([pfEntryAmountColName, pfEntryPercentColName])(
      "%s footer renders a negative difference in red",
      (field) => {
        const agg = getAgg(createPfDiffAggregates(() => 200), field);

        render(<>{agg.footerTemplate?.({ Custom: -25 })}</>);

        expect(screen.getByText("-25")).toHaveClass("text-danger");
      },
    );

    it("renders a zero difference without color", () => {
      const agg = getAgg(
        createPfDiffAggregates(() => 200),
        pfEntryAmountColName,
      );

      render(<>{agg.footerTemplate?.({ Custom: 0 })}</>);

      expect(screen.getByText("0")).not.toHaveClass("text-success");
      expect(screen.getByText("0")).not.toHaveClass("text-danger");
    });

    it("colors formatted values by their sign", () => {
      const result = createPfDiffAggregates(() => 200);
      const amountAgg = getAgg(result, pfEntryAmountColName);
      const percentAgg = getAgg(result, pfEntryPercentColName);

      render(
        <>
          {amountAgg.footerTemplate?.({ Custom: "$1,250.00" })}
          {amountAgg.footerTemplate?.({ Custom: "-$25.00" })}
          {percentAgg.footerTemplate?.({ Custom: "12.50%" })}
          {percentAgg.footerTemplate?.({ Custom: "-7.25%" })}
        </>,
      );

      expect(screen.getByText("$1,250.00")).toHaveClass("text-success");
      expect(screen.getByText("-$25.00")).toHaveClass("text-danger");
      expect(screen.getByText("12.50%")).toHaveClass("text-success");
      expect(screen.getByText("-7.25%")).toHaveClass("text-danger");
    });

    it.each([pfEntryAmountColName, pfEntryPercentColName])(
      "%s footer does not color floating-point noise around 0",
      (field) => {
        const agg = getAgg(createPfDiffAggregates(() => 200), field);

        // 0.3 - (0.1 + 0.2)
        render(<>{agg.footerTemplate?.({ Custom: -5.551115123125783e-17 })}</>);

        const cell = screen.getByText("-5.551115123125783e-17");
        expect(cell).not.toHaveClass("text-success");
        expect(cell).not.toHaveClass("text-danger");
      },
    );

    it("percent footer still colors a small real difference (0.01%)", () => {
      const agg = getAgg(
        createPfDiffAggregates(() => 200),
        pfEntryPercentColName,
      );

      render(<>{agg.footerTemplate?.({ Custom: 0.0001 })}</>);

      expect(screen.getByText("0.0001")).toHaveClass("text-success");
    });

    it("renders formatted zero without color", () => {
      const agg = getAgg(
        createPfDiffAggregates(() => 200),
        pfEntryAmountColName,
      );

      render(<>{agg.footerTemplate?.({ Custom: "$0.00" })}</>);

      expect(screen.getByText("$0.00")).not.toHaveClass("text-success");
      expect(screen.getByText("$0.00")).not.toHaveClass("text-danger");
    });

    it("renders 0 without color when the value is missing", () => {
      const agg = getAgg(
        createPfDiffAggregates(() => 200),
        pfEntryPercentColName,
      );

      render(<>{agg.footerTemplate?.({})}</>);

      expect(screen.getByText("0")).not.toHaveClass("text-success");
      expect(screen.getByText("0")).not.toHaveClass("text-danger");
    });
  });
});


// // test/app/(private)/dataEntry/prizeFundGrid/sfPfAggregates.test.tsx
// // tests for src/app/(private)/dataEntry/prizeFunds/prizeFundGrid/sfPfAggregates.tsx
// import React from "react";
// import { render, screen } from "@testing-library/react";
// import {
//   createPfDiffAggregates,
//   createPfTotalAggregates,
// } from "@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/sfPfAggregates";
// import {
//   pfEntryAmountColName,
//   pfEntryPercentColName,
//   pfEntryPositionColName,
// } from "@/app/(private)/dataEntry/prizeFunds/prizeFundGrid/sfCreatePfColumns";
// import type { prizeFundEntryRow } from "@/lib/types/types";

// /*
//  * next/image is replaced by a plain <img> so the check / X icons can be
//  * queried by role and alt text without Next's image loader.
//  */
// jest.mock("next/image", () => ({
//   __esModule: true,
//   default: ({
//     src,
//     alt,
//     title,
//     width,
//     height,
//     className,
//   }: {
//     src: string;
//     alt: string;
//     title?: string;
//     width?: number;
//     height?: number;
//     className?: string;
//   }) => (
//     // eslint-disable-next-line @next/next/no-img-element
//     <img
//       src={src}
//       alt={alt}
//       title={title}
//       width={width}
//       height={height}
//       className={className}
//     />
//   ),
// }));

// const goodSumAlt = "Amounts equal the prize fund";
// const badSumAlt = "Amounts do not equal the prize fund";

// const queryCheck = () => screen.queryByRole("img", { name: goodSumAlt });
// const queryX = () => screen.queryByRole("img", { name: badSumAlt });

// const makeRow = (position: number, amount: number): prizeFundEntryRow => ({
//   id: `dpf_${String(position).padStart(32, "0")}`,
//   parent_id: "div_00000000000000000000000000000001",
//   position,
//   amount,
//   percentage: 0,
// });

// /** 100 + 50 = 150 */
// const rows: prizeFundEntryRow[] = [makeRow(1, 100), makeRow(2, 50)];

// /*************************
//  * createPfTotalAggregates *
//  *************************/

// describe("createPfTotalAggregates", () => {
//   it("creates the position, amount and percent aggregates", () => {
//     const result = createPfTotalAggregates();

//     expect(result).toHaveLength(3);
//     expect(result[0]).toMatchObject({
//       field: pfEntryPositionColName,
//       type: "Custom",
//     });
//     expect(result[1]).toMatchObject({
//       field: pfEntryAmountColName,
//       type: "Sum",
//       format: "C2",
//     });
//     expect(result[2]).toMatchObject({
//       field: pfEntryPercentColName,
//       type: "Sum",
//       format: "P2",
//     });
//   });

//   it("gives the position column an empty custom value", () => {
//     const result = createPfTotalAggregates();

//     expect(result[0].customAggregate?.(rows)).toBe("");
//   });

//   it("renders Total in the position footer", () => {
//     const result = createPfTotalAggregates();

//     render(<>{result[0].footerTemplate?.({})}</>);

//     expect(screen.getByText("Total")).toBeInTheDocument();
//   });

//   it("renders the Sum value in the amount and percent footers", () => {
//     const result = createPfTotalAggregates();

//     render(
//       <>
//         {result[1].footerTemplate?.({ Sum: "$150.00" })}
//         {result[2].footerTemplate?.({ Sum: "75.00%" })}
//       </>,
//     );

//     expect(screen.getByText("$150.00")).toBeInTheDocument();
//     expect(screen.getByText("75.00%")).toBeInTheDocument();
//   });

//   it("renders 0 when Sum is missing", () => {
//     const result = createPfTotalAggregates();

//     render(<>{result[1].footerTemplate?.({})}</>);

//     expect(screen.getByText("0")).toBeInTheDocument();
//   });
// });

// /*************************
//  * createPfDiffAggregates *
//  *************************/

// describe("createPfDiffAggregates", () => {
//   it("creates the position, amount and percent aggregates", () => {
//     const result = createPfDiffAggregates(() => 200);

//     expect(result).toHaveLength(3);
//     expect(result[0]).toMatchObject({
//       field: pfEntryPositionColName,
//       type: "Custom",
//     });
//     // No format: the position column's value is used, not displayed.
//     expect(result[0].format).toBeUndefined();
//     expect(result[1]).toMatchObject({
//       field: pfEntryAmountColName,
//       type: "Custom",
//       format: "C2",
//     });
//     expect(result[2]).toMatchObject({
//       field: pfEntryPercentColName,
//       type: "Custom",
//       format: "P2",
//     });
//   });

//   /**********************
//    * Amount difference  *
//    **********************/

//   describe("amount difference", () => {
//     it("calculates total prize fund minus the sum of the amounts", () => {
//       const result = createPfDiffAggregates(() => 200);

//       expect(result[1].customAggregate?.(rows)).toBe(50);
//     });

//     it("reads rows from a result object", () => {
//       const result = createPfDiffAggregates(() => 200);

//       expect(result[1].customAggregate?.({ result: rows })).toBe(50);
//     });

//     it("reads rows from a data object", () => {
//       const result = createPfDiffAggregates(() => 200);

//       expect(result[1].customAggregate?.({ data: rows })).toBe(50);
//     });

//     it("treats an unknown data shape as no rows", () => {
//       const result = createPfDiffAggregates(() => 200);

//       expect(result[1].customAggregate?.({ unexpected: true })).toBe(200);
//     });

//     it("treats missing amounts as 0", () => {
//       const result = createPfDiffAggregates(() => 200);

//       expect(
//         result[1].customAggregate?.([{ ...rows[0], amount: null }]),
//       ).toBe(200);
//     });

//     it("is negative when the amounts exceed the prize fund", () => {
//       const result = createPfDiffAggregates(() => 120);

//       expect(result[1].customAggregate?.(rows)).toBe(-30);
//     });

//     it("uses the latest total prize fund returned by the callback", () => {
//       let totalPrizeFund = 200;
//       const result = createPfDiffAggregates(() => totalPrizeFund);

//       expect(result[1].customAggregate?.(rows)).toBe(50);

//       totalPrizeFund = 250;

//       expect(result[1].customAggregate?.(rows)).toBe(100);
//     });
//   });

//   /***********************
//    * Percent difference  *
//    ***********************/

//   describe("percent difference", () => {
//     it("calculates the unallocated share of the prize fund", () => {
//       const result = createPfDiffAggregates(() => 200);

//       expect(result[2].customAggregate?.(rows)).toBe(0.25);
//     });

//     it("returns 0 when the total prize fund is 0", () => {
//       const result = createPfDiffAggregates(() => 0);

//       expect(result[2].customAggregate?.(rows)).toBe(0);
//     });

//     it("uses the latest total prize fund returned by the callback", () => {
//       let totalPrizeFund = 200;
//       const result = createPfDiffAggregates(() => totalPrizeFund);

//       expect(result[2].customAggregate?.(rows)).toBe(0.25);

//       totalPrizeFund = 250;

//       expect(result[2].customAggregate?.(rows)).toBe(0.4);
//     });
//   });

//   /*********************************
//    * Position column: check / X    *
//    *********************************/

//   describe("position column", () => {
//     it("calculates the same dollar difference as the amount column", () => {
//       const result = createPfDiffAggregates(() => 200);

//       expect(result[0].customAggregate?.(rows)).toBe(50);
//       expect(result[0].customAggregate?.(rows)).toBe(
//         result[1].customAggregate?.(rows),
//       );
//     });

//     it("uses the latest total prize fund returned by the callback", () => {
//       let totalPrizeFund = 200;
//       const result = createPfDiffAggregates(() => totalPrizeFund);

//       totalPrizeFund = 150;

//       expect(result[0].customAggregate?.(rows)).toBe(0);
//     });

//     it("renders Difference with a check when the difference is 0", () => {
//       const result = createPfDiffAggregates(() => 150);

//       render(<>{result[0].footerTemplate?.({ Custom: 0 })}</>);

//       expect(screen.getByText("Difference")).toBeInTheDocument();
//       expect(queryCheck()).toBeInTheDocument();
//       expect(queryX()).not.toBeInTheDocument();
//     });

//     it("shows the check image and tooltip", () => {
//       const result = createPfDiffAggregates(() => 150);

//       render(<>{result[0].footerTemplate?.({ Custom: 0 })}</>);

//       expect(queryCheck()).toHaveAttribute(
//         "src",
//         "/check-circle-fill-success.svg",
//       );
//       expect(queryCheck()).toHaveAttribute("title", goodSumAlt);
//     });

//     it("renders Difference with an X when the difference is not 0", () => {
//       const result = createPfDiffAggregates(() => 200);

//       render(<>{result[0].footerTemplate?.({ Custom: 50 })}</>);

//       expect(screen.getByText("Difference")).toBeInTheDocument();
//       expect(queryX()).toBeInTheDocument();
//       expect(queryCheck()).not.toBeInTheDocument();
//     });

//     it("shows the X image and tooltip", () => {
//       const result = createPfDiffAggregates(() => 200);

//       render(<>{result[0].footerTemplate?.({ Custom: 50 })}</>);

//       expect(queryX()).toHaveAttribute("src", "/x-circle-fill-danger.svg");
//       expect(queryX()).toHaveAttribute("title", badSumAlt);
//     });

//     it.each([
//       ["a missing value", undefined],
//       ["formatted zero", "$0.00"],
//       ["string zero", "0"],
//       ["negative zero", -0],
//       ["less than a cent over", 0.009],
//       ["less than a cent under", -0.004],
//     ])("shows the check for %s", (_label, custom) => {
//       const result = createPfDiffAggregates(() => 150);

//       render(<>{result[0].footerTemplate?.({ Custom: custom })}</>);

//       expect(queryCheck()).toBeInTheDocument();
//     });

//     it.each([
//       ["one cent left over", 0.01],
//       ["one cent too much", -0.01],
//       ["a formatted positive amount", "$1,234.50"],
//       ["a formatted negative amount", "-$25.00"],
//       ["a negative number", -30],
//     ])("shows the X for %s", (_label, custom) => {
//       const result = createPfDiffAggregates(() => 150);

//       render(<>{result[0].footerTemplate?.({ Custom: custom })}</>);

//       expect(queryX()).toBeInTheDocument();
//     });

//     it("shows the check when floating-point addition leaves a tiny remainder", () => {
//       // 0.1 + 0.2 = 0.30000000000000004
//       const noisyRows = [makeRow(1, 0.1), makeRow(2, 0.2)];
//       const result = createPfDiffAggregates(() => 0.3);

//       const difference = result[0].customAggregate?.(noisyRows) as number;
//       expect(difference).not.toBe(0);

//       render(<>{result[0].footerTemplate?.({ Custom: difference })}</>);

//       expect(queryCheck()).toBeInTheDocument();
//     });
//   });

//   /****************************
//    * Amount / percent footers *
//    ****************************/

//   describe("amount and percent footers", () => {
//     it("renders a positive difference in green", () => {
//       const result = createPfDiffAggregates(() => 200);

//       render(<>{result[1].footerTemplate?.({ Custom: 50 })}</>);

//       expect(screen.getByText("50")).toHaveClass("text-success");
//     });

//     it("renders a negative difference in red", () => {
//       const result = createPfDiffAggregates(() => 200);

//       render(<>{result[1].footerTemplate?.({ Custom: -25 })}</>);

//       expect(screen.getByText("-25")).toHaveClass("text-danger");
//     });

//     it("renders a zero difference without color", () => {
//       const result = createPfDiffAggregates(() => 200);

//       render(<>{result[1].footerTemplate?.({ Custom: 0 })}</>);

//       expect(screen.getByText("0")).not.toHaveClass("text-success");
//       expect(screen.getByText("0")).not.toHaveClass("text-danger");
//     });

//     it("colors formatted values by their sign", () => {
//       const result = createPfDiffAggregates(() => 200);

//       render(
//         <>
//           {result[1].footerTemplate?.({ Custom: "$1,250.00" })}
//           {result[1].footerTemplate?.({ Custom: "-$25.00" })}
//           {result[2].footerTemplate?.({ Custom: "12.50%" })}
//         </>,
//       );

//       expect(screen.getByText("$1,250.00")).toHaveClass("text-success");
//       expect(screen.getByText("-$25.00")).toHaveClass("text-danger");
//       expect(screen.getByText("12.50%")).toHaveClass("text-success");
//     });

//     it("renders 0 without color when the value is missing", () => {
//       const result = createPfDiffAggregates(() => 200);

//       render(<>{result[2].footerTemplate?.({})}</>);

//       expect(screen.getByText("0")).not.toHaveClass("text-success");
//       expect(screen.getByText("0")).not.toHaveClass("text-danger");
//     });
//   });
// });

