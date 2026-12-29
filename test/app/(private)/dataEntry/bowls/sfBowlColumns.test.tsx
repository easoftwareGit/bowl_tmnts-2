/**
 * @jest-environment jsdom
 */
// test/app/(private)/dataEntry/bowls/sfBowlColumns.test.tsx
// tests for src/app/(private)/dataEntry/bowls/sfBowlColumns.tsx
import "@testing-library/jest-dom";
import React from "react";
import { render, screen } from "@testing-library/react";
import {
  bowlIdColName,
  bowlNameColName,
  cityColName,
  createBowlColumns,
  stateColName,
  urlColName,
} from "@/app/(private)/dataEntry/bowls/sfBowlColumns";
import { blankBowl } from "@/lib/db/initVals";
import type { bowlType, syncfusionColumnDef } from "@/lib/types/types";

jest.mock("@/lib/mobileDevices/mobileDevices", () => ({
  isTouchDevice: () => false,
}));

const bowl: bowlType = {
  ...blankBowl,
  id: "bwl_00000000000000000000000000000001",
  bowl_name: "Alpha Lanes",
  city: "Reno",
  state: "NV",
  url: "https://www.alpha.com",
};

const getColumn = (field: string): syncfusionColumnDef => {
  const column = createBowlColumns().find((col) => col.field === field);
  if (!column) throw new Error(`no column for ${field}`);
  return column;
};

describe("sfBowlColumns", () => {
  describe("createBowlColumns()", () => {
    it("should return the columns in order, with their headers", () => {
      const columns = createBowlColumns();

      expect(columns.map((col) => [col.field, col.headerText])).toEqual([
        [bowlIdColName, "ID"],
        [bowlNameColName, "Bowl Name"],
        [cityColName, "City"],
        [stateColName, "State"],
        [urlColName, "Web Page"],
      ]);
    });

    it("should use field names that exist in a bowl", () => {
      // a misspelled field name would show an empty column
      createBowlColumns().forEach((col) => {
        expect(bowl).toHaveProperty(col.field);
      });
    });

    it("should use only the id as the primary key, and hide it", () => {
      const primaryKeys = createBowlColumns().filter((col) => col.isPrimaryKey);

      expect(primaryKeys.map((col) => col.field)).toEqual([bowlIdColName]);
      expect(getColumn(bowlIdColName).visible).toBe(false);
    });

    it("should show all the other columns", () => {
      const hidden = createBowlColumns().filter((col) => col.visible === false);

      expect(hidden.map((col) => col.field)).toEqual([bowlIdColName]);
    });
  });

  describe("column widths", () => {
    // The widths are set once, when the file is first loaded. So load a new
    // copy of the file for each kind of device.
    const getWidths = (isTouch: boolean) => {
      jest.resetModules();
      jest.doMock("@/lib/mobileDevices/mobileDevices", () => ({
        isTouchDevice: () => isTouch,
      }));
      const { createBowlColumns: createColumns } = jest.requireActual<
        typeof import("@/app/(private)/dataEntry/bowls/sfBowlColumns")
      >("@/app/(private)/dataEntry/bowls/sfBowlColumns");

      return createColumns()
        .filter((col) => col.visible !== false)
        .map((col) => col.width);
    };

    it("should use the wide columns on a computer", () => {
      expect(getWidths(false)).toEqual(["180", "110", "100", "250"]);
    });

    it("should use the narrow columns on a touch device", () => {
      expect(getWidths(true)).toEqual(["150", "100", "50", "120"]);
    });
  });

  describe("web page column", () => {
    // shows the cell the way the grid does, by calling the column's template
    const renderCell = (url: unknown) => {
      const template = getColumn(urlColName).template as (
        row: bowlType
      ) => React.ReactElement;
      return render(template({ ...bowl, url } as bowlType));
    };

    it("should be the only column with a template", () => {
      const withTemplate = createBowlColumns().filter((col) => col.template);

      expect(withTemplate.map((col) => col.field)).toEqual([urlColName]);
    });

    it.each([
      "https://www.alpha.com",
      "http://www.alpha.com",
      "HTTPS://WWW.ALPHA.COM",
    ])("should show %s as a link that opens in a new tab", (url) => {
      renderCell(url);

      const link = screen.getByRole("link", { name: url });
      expect(link).toHaveAttribute("href", url);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
      expect(link).toHaveAttribute("title", url);
    });

    it.each([
      "javascript:alert(1)",
      "data:text/html,hello",
      "ftp://alpha.com",
      "www.alpha.com",
      " https://www.alpha.com",
    ])("should show '%s' as plain text, not a link", (url) => {
      renderCell(url);

      expect(screen.getByText(url.trim())).toBeInTheDocument();
      expect(screen.queryByRole("link")).not.toBeInTheDocument();
    });

    it.each(["", null, undefined])(
      "should not show a link when the url is %p",
      (url) => {
        renderCell(url);

        expect(screen.queryByRole("link")).not.toBeInTheDocument();
      }
    );
  });
});