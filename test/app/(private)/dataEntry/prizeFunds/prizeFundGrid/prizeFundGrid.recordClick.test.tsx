// test/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundGrid.recordClick.test.tsx
// record click tests for src/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundGrid.tsx

import { act } from "@testing-library/react";
import {
  clickEdit,
  getLatestGridProps,
  makeRows,
  mockEditCell,
  mockSelectCell,
  setup,
  standardBeforeEach,
} from "./prizeFundGrid.testSetup";

/*
 * recordClick and recordDoubleClick only remember the focused row index.
 * The index is private (a ref), so these tests observe it through the
 * Edit toolbar button, which starts editing on the remembered row.
 *
 * amount is index 2 in the default visible columns.
 */

const AMOUNT_CELL_INDEX = 2;

/** Checks that exactly one Edit started, on the given row. */
const expectEditStartedOnRow = (rowIndex: number): void => {
  expect(mockSelectCell).toHaveBeenCalledTimes(1);
  expect(mockSelectCell).toHaveBeenCalledWith({
    rowIndex,
    cellIndex: AMOUNT_CELL_INDEX,
  });
  expect(mockEditCell).toHaveBeenCalledTimes(1);
  expect(mockEditCell).toHaveBeenCalledWith(rowIndex, "amount");
};

type ClickKind = "recordClick" | "recordDoubleClick";

/** setup() plus a single trigger for whichever click kind is under test. */
const setupFor = (kind: ClickKind, options?: Parameters<typeof setup>[0]) => {
  const result = setup(options);
  const triggerClick =
    kind === "recordClick"
      ? result.triggerRecordClick
      : result.triggerRecordDoubleClick;

  /** Fires the event the way Syncfusion would if it had no rowIndex. */
  const triggerClickWithoutIndex = (): void => {
    act(() => {
      getLatestGridProps()?.[kind]?.({});
    });
  };

  return { ...result, triggerClick, triggerClickWithoutIndex };
};

describe("PrizeFundGrid record selection", () => {
  beforeEach(standardBeforeEach);

  describe.each<ClickKind>(["recordClick", "recordDoubleClick"])(
    "%s",
    (kind) => {
      it("makes Edit start on the clicked row", async () => {
        const { user, triggerClick } = setupFor(kind);

        triggerClick(2);
        await clickEdit(user);

        expectEditStartedOnRow(2);
      });

      it("uses the most recently clicked row", async () => {
        const { user, triggerClick } = setupFor(kind);

        triggerClick(2);
        triggerClick(1);
        await clickEdit(user);

        expectEditStartedOnRow(1);
      });

      it("only remembers the row; it does not select, edit, or mark data changed", () => {
        const { triggerClick, onGridDataChanged } = setupFor(kind);

        triggerClick(1);

        expect(mockSelectCell).not.toHaveBeenCalled();
        expect(mockEditCell).not.toHaveBeenCalled();
        expect(onGridDataChanged).not.toHaveBeenCalled();
      });

      // 3 rows: 3 is the first index past the end
      it.each([3, 5])(
        "falls back to the first row when the clicked index (%p) is past the last row",
        async (rowIndex) => {
          const { user, triggerClick } = setupFor(kind);

          triggerClick(rowIndex);
          await clickEdit(user);

          expectEditStartedOnRow(0);
        },
      );

      it("falls back to the first row when the clicked index is negative", async () => {
        const { user, triggerClick } = setupFor(kind);

        triggerClick(-1);
        await clickEdit(user);

        expectEditStartedOnRow(0);
      });

      it("starts Edit on the first row when Syncfusion sends no rowIndex", async () => {
        const { user, triggerClickWithoutIndex } = setupFor(kind);

        triggerClickWithoutIndex();
        await clickEdit(user);

        expectEditStartedOnRow(0);
      });

      it("forgets an earlier row when Syncfusion then sends no rowIndex", async () => {
        const { user, triggerClick, triggerClickWithoutIndex } = setupFor(kind);

        triggerClick(2);
        triggerClickWithoutIndex();
        await clickEdit(user);

        expectEditStartedOnRow(0);
      });
    },
  );

  it("starts Edit on the first row when no row has been clicked", async () => {
    const { user } = setup();

    await clickEdit(user);

    expectEditStartedOnRow(0);
  });

  it("uses whichever of click or double-click happened last", async () => {
    const { user, triggerRecordClick, triggerRecordDoubleClick } = setup();

    triggerRecordDoubleClick(2);
    triggerRecordClick(1);
    await clickEdit(user);

    expectEditStartedOnRow(1);
  });

  it("keeps the remembered row across rerenders", async () => {
    const { user, triggerRecordClick, rerender } = setup();

    triggerRecordClick(2);
    rerender({ gridDataWasChanged: true });
    await clickEdit(user);

    expectEditStartedOnRow(2);
  });

  it("keeps the remembered row for a second Edit", async () => {
    const { user, triggerRecordClick } = setup();

    triggerRecordClick(2);
    await clickEdit(user);
    await clickEdit(user);

    expect(mockEditCell).toHaveBeenNthCalledWith(1, 2, "amount");
    expect(mockEditCell).toHaveBeenNthCalledWith(2, 2, "amount");
  });

  it("falls back to the first row when the remembered row no longer exists", async () => {
    const { user, triggerRecordClick, rerender } = setup();

    triggerRecordClick(2);
    rerender({ rows: makeRows().slice(0, 2) }); // row 2 is gone
    await clickEdit(user);

    expectEditStartedOnRow(0);
  });

  it("uses the remembered row again once the rows grow back", async () => {
    // The fallback only picks row 0 for that click; it does not overwrite
    // the remembered index.
    const { user, triggerRecordClick, rerender } = setup();

    triggerRecordClick(2);
    rerender({ rows: makeRows().slice(0, 2) });
    await clickEdit(user);

    rerender({ rows: makeRows() });
    await clickEdit(user);

    expect(mockEditCell).toHaveBeenNthCalledWith(1, 0, "amount");
    expect(mockEditCell).toHaveBeenNthCalledWith(2, 2, "amount");
  });
});

// // test/app/(private)/dataEntry/prizeFundGrid.prizeFundGrid.recordClick.test.tsx
// // record click tests for src//app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundGrid.tsx

// import { act } from "@testing-library/react";
// import {
//   clickEdit,
//   getLatestGridProps,
//   makeRows,
//   mockEditCell,
//   mockSelectCell,
//   setup,
//   standardBeforeEach,
// } from "./prizeFundGrid.testSetup";

// /*
//  * recordClick and recordDoubleClick only remember the focused row index.
//  * The index is private (a ref), so these tests observe it through the
//  * Edit toolbar button, which starts editing on the remembered row.
//  *
//  * amount is index 2 in the default visible columns.
//  */

// const AMOUNT_CELL_INDEX = 2;

// const expectEditStartedOnRow = (rowIndex: number): void => {
//   expect(mockSelectCell).toHaveBeenCalledWith({
//     rowIndex,
//     cellIndex: AMOUNT_CELL_INDEX,
//   });
//   expect(mockEditCell).toHaveBeenCalledWith(rowIndex, "amount");
// };

// type ClickKind = "recordClick" | "recordDoubleClick";

// /** setup() plus a single trigger for whichever click kind is under test. */
// const setupFor = (kind: ClickKind, options?: Parameters<typeof setup>[0]) => {
//   const result = setup(options);
//   const triggerClick =
//     kind === "recordClick"
//       ? result.triggerRecordClick
//       : result.triggerRecordDoubleClick;

//   return { ...result, triggerClick };
// };

// describe("PrizeFundGrid record selection", () => {
//   beforeEach(standardBeforeEach);

//   describe.each<ClickKind>(["recordClick", "recordDoubleClick"])(
//     "%s",
//     (kind) => {
//       it("makes Edit start on the clicked row", async () => {
//         const { user, triggerClick } = setupFor(kind);

//         triggerClick(2);
//         await clickEdit(user);

//         expectEditStartedOnRow(2);
//       });

//       it("uses the most recently clicked row", async () => {
//         const { user, triggerClick } = setupFor(kind);

//         triggerClick(2);
//         triggerClick(1);
//         await clickEdit(user);

//         expectEditStartedOnRow(1);
//       });

//       it("only remembers the row; it does not select, edit, or mark data changed", () => {
//         const { triggerClick, onGridDataChanged } = setupFor(kind);

//         triggerClick(1);

//         expect(mockSelectCell).not.toHaveBeenCalled();
//         expect(mockEditCell).not.toHaveBeenCalled();
//         expect(onGridDataChanged).not.toHaveBeenCalled();
//       });

//       it("falls back to the first row when the clicked index is past the last row", async () => {
//         const { user, triggerClick } = setupFor(kind);

//         triggerClick(5); // only 3 rows

//         await clickEdit(user);

//         expectEditStartedOnRow(0);
//       });

//       it("falls back to the first row when the clicked index is negative", async () => {
//         const { user, triggerClick } = setupFor(kind);

//         triggerClick(-1);
//         await clickEdit(user);

//         expectEditStartedOnRow(0);
//       });
//     },
//   );

//   it("starts Edit on the first row when no row has been clicked", async () => {
//     const { user } = setup();

//     await clickEdit(user);

//     expectEditStartedOnRow(0);
//   });

//   it("starts Edit on the first row when Syncfusion sends no rowIndex", async () => {
//     const { user } = setup();

//     act(() => {
//       getLatestGridProps()?.recordClick?.({});
//     });
//     await clickEdit(user);

//     expectEditStartedOnRow(0);
//   });

//   it("uses whichever of click or double-click happened last", async () => {
//     const { user, triggerRecordClick, triggerRecordDoubleClick } = setup();

//     triggerRecordDoubleClick(2);
//     triggerRecordClick(1);
//     await clickEdit(user);

//     expectEditStartedOnRow(1);
//   });

//   it("keeps the remembered row across rerenders", async () => {
//     const { user, triggerRecordClick, rerender } = setup();

//     triggerRecordClick(2);
//     rerender({ gridDataWasChanged: true });
//     await clickEdit(user);

//     expectEditStartedOnRow(2);
//   });

//   it("falls back to the first row when the remembered row no longer exists", async () => {
//     const { user, triggerRecordClick, rerender } = setup();

//     triggerRecordClick(2);
//     rerender({ rows: makeRows().slice(0, 2) }); // row 2 is gone
//     await clickEdit(user);

//     expectEditStartedOnRow(0);
//   });
// });

