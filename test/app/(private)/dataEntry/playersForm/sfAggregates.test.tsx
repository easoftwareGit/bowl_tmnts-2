// test/app/(private)/dataEntry/playersForm/sfPlayerAggregates.test.tsx
// tests for src/app/(private)/dataEntry/playersForm/sfPlayerAggregates.tsx

import React from "react";
import { render, screen } from "@testing-library/react";
import type { AggregateFooterProps } from "@/lib/types/types";
import { createAggregates } from "@/app/(private)/dataEntry/playersForm/sfPlayerAggregates";
import {
  createStackedPlayerColumns,
  divEntryHdcpColName,
  entryFeeColName,
  entryNumBrktsColName,
} from "@/app/(private)/dataEntry/playersForm/sfCreatePlayerColumns";
import {
  mockTmntFullData,
  brktId1,
  brktId2,
  brktId3,
  brktId4,
  divId1,
  divId2,
  elimId1,
  elimId2,
  elimId3,
  elimId4,
  potId1,
  potId2,
  potId3,
  potId4,
  potId5,
} from "../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

const { divs, pots, brkts, elims } = mockTmntFullData;

// ids in mockTmntFullData, in sort order
const potIds = [potId1, potId2, potId3, potId4, potId5];
const brktIds = [brktId1, brktId2, brktId3, brktId4];
const elimIds = [elimId1, elimId2, elimId3, elimId4];

const buildAll = () => createAggregates(divs, pots, brkts, elims);

type Aggregate = ReturnType<typeof createAggregates>[number];

const findAgg = (aggregates: Aggregate[], field: string): Aggregate => {
  const agg = aggregates.find((a) => a.field === field);
  if (!agg) throw new Error(`no aggregate for ${field}`);
  return agg;
};

// renders an aggregate's footer template with the given props
const renderFooter = (agg: Aggregate, props: Partial<AggregateFooterProps> = {}) => {
  const Footer = agg.footerTemplate as (p: AggregateFooterProps) => React.ReactElement;
  return render(<Footer {...(props as AggregateFooterProps)} />);
};

const fieldsOf = (aggregates: Aggregate[]) => aggregates.map((a) => a.field);

// escapes characters like $ and . so text can be matched exactly with a RegExp
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ---------------------------------------------------------------------------
// tests
// ---------------------------------------------------------------------------

describe("createAggregates", () => {

  describe("fixed aggregates", () => {

    it("creates only the two fixed aggregates when there is nothing else", () => {
      const aggregates = createAggregates([], [], [], []);

      expect(fieldsOf(aggregates)).toEqual(["first_name", "feeTotal"]);
    });

    it("creates the Totals label on first_name", () => {
      const agg = findAgg(buildAll(), "first_name");

      expect(agg).toMatchObject({ field: "first_name", type: "Custom" });
      expect(agg.customAggregate?.({} as never)).toBe("");

      renderFooter(agg);
      expect(screen.getByText("Totals:")).toBeInTheDocument();
    });

    it("sums feeTotal as currency", () => {
      const agg = findAgg(buildAll(), "feeTotal");

      expect(agg).toMatchObject({ field: "feeTotal", type: "Sum", format: "C2" });

      renderFooter(agg, { Sum: "$1,234.00" });
      expect(screen.getByText("$1,234.00")).toBeInTheDocument();
    });
  });

  describe("entry aggregates", () => {

    it("creates one currency sum per division fee", () => {
      const aggregates = createAggregates(divs, [], [], []);

      expect(aggregates.slice(2)).toEqual([
        expect.objectContaining({ field: entryFeeColName(divId1), type: "Sum", format: "C2" }),
        expect.objectContaining({ field: entryFeeColName(divId2), type: "Sum", format: "C2" }),
      ]);
    });

    it("does not total the division HDCP columns", () => {
      const fields = fieldsOf(buildAll());

      expect(fields).not.toContain(divEntryHdcpColName(divId1));
      expect(fields).not.toContain(divEntryHdcpColName(divId2));
    });

    it("creates one currency sum per pot fee", () => {
      const aggregates = createAggregates([], pots, [], []);

      expect(aggregates.slice(2)).toEqual(
        potIds.map((id) =>
          expect.objectContaining({ field: entryFeeColName(id), type: "Sum", format: "C2" }),
        ),
      );
    });

    it("creates a count sum and a currency sum for each bracket, count first", () => {
      const aggregates = createAggregates([], [], brkts, []);

      expect(aggregates.slice(2)).toEqual(
        brktIds.flatMap((id) => [
          expect.objectContaining({ field: entryNumBrktsColName(id), type: "Sum", format: "N0" }),
          expect.objectContaining({ field: entryFeeColName(id), type: "Sum", format: "C2" }),
        ]),
      );
    });

    it("creates one currency sum per eliminator fee", () => {
      const aggregates = createAggregates([], [], [], elims);

      expect(aggregates.slice(2)).toEqual(
        elimIds.map((id) =>
          expect.objectContaining({ field: entryFeeColName(id), type: "Sum", format: "C2" }),
        ),
      );
    });

    it("returns aggregates in the expected order", () => {
      expect(fieldsOf(buildAll())).toEqual([
        "first_name",
        "feeTotal",
        entryFeeColName(divId1),
        entryFeeColName(divId2),
        entryFeeColName(potId1),
        entryFeeColName(potId2),
        entryFeeColName(potId3),
        entryFeeColName(potId4),
        entryFeeColName(potId5),
        entryNumBrktsColName(brktId1),
        entryFeeColName(brktId1),
        entryNumBrktsColName(brktId2),
        entryFeeColName(brktId2),
        entryNumBrktsColName(brktId3),
        entryFeeColName(brktId3),
        entryNumBrktsColName(brktId4),
        entryFeeColName(brktId4),
        entryFeeColName(elimId1),
        entryFeeColName(elimId2),
        entryFeeColName(elimId3),
        entryFeeColName(elimId4),
      ]);
    });

    it("creates one aggregate per field, with no duplicates", () => {
      const fields = fieldsOf(buildAll());
      expect(new Set(fields).size).toBe(fields.length);
    });

    // an aggregate whose field is not a grid column silently shows nothing
    it("only totals fields that are columns in the player grid", () => {
      const columnFields = new Set(
        createStackedPlayerColumns(divs, pots, brkts, elims, 32, 29)
          .flatMap((group) => group.columns)
          .map((col) => col.field),
      );

      fieldsOf(buildAll()).forEach((field) => {
        expect(columnFields.has(field)).toBe(true);
      });
    });
  });

  describe("sum footer", () => {

    const sumAggregates = () => buildAll().filter((a) => a.type === "Sum");

    it("is used by every Sum aggregate", () => {
      const footers = new Set(sumAggregates().map((a) => a.footerTemplate));

      // feeTotal 1 + divs 2 + pots 5 + brkts 4 x 2 (count and fee) + elims 4
      expect(sumAggregates()).toHaveLength(20);
      expect(footers.size).toBe(1);
    });

    it.each<[string, unknown, string]>([
      ["a formatted currency value", "$510.00", "$510.00"],
      ["a number", 123, "123"],
      ["0", 0, "0"],
    ])("shows %s", (_label, sum, expected) => {
      const { container } = renderFooter(findAgg(buildAll(), "feeTotal"), {
        Sum: sum as AggregateFooterProps["Sum"],
      });

      // anchored regex = exact match (a plain string only checks "contains")
      expect(container).toHaveTextContent(new RegExp(`^${escapeRegExp(expected)}$`));
    });

    it.each<[string, unknown]>([
      ["missing", undefined],
      ["null", null],
    ])("shows nothing when Sum is %s", (_label, sum) => {
      const { container } = renderFooter(findAgg(buildAll(), "feeTotal"), {
        Sum: sum as AggregateFooterProps["Sum"],
      });

      // anchored empty regex = no text at all
      expect(container).toHaveTextContent(/^$/);
    });
  });
});
