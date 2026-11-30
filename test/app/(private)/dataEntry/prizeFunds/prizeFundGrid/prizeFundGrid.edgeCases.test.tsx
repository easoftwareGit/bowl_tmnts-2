// test/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundGrid.edgeCases.test.tsx
// edge case tests for src/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundGrid.tsx

import { act, fireEvent, screen } from "@testing-library/react";
import {
  clickSave,
  clickSaveAndClose,
  closeErrorModal,
  flushTimeouts,
  getLatestGridProps,
  mockBatchSave,
  mockEditCell,
  queryErrorModal,
  setup,
  standardBeforeEach,
} from "./prizeFundGrid.testSetup";

/*
 * Edge cases that do not belong to a single feature file.
 *
 * Covered elsewhere (do not duplicate here):
 *   - getCurrentRows() with no rows                -> interactions.test
 *   - ignored / unrequested actionComplete events -> saveSuccessful.test
 *   - saving with no rows                         -> saveValidation.test
 *   - invalid prizeFundType                       -> render.test
 *   - unknown toolbar ids                         -> toolbar.test
 *
 * Several tests below need two clicks to land before the component's
 * setTimeout(0) runs, so they use fireEvent (synchronous) instead of
 * userEvent (which yields to timers between actions).
 */

const clickNow = (name: string): void => {
  fireEvent.click(screen.getByRole("button", { name }));
};

/**
 * Collects errors thrown inside timer callbacks.
 *
 * jsdom catches those errors and reports them as window "error" events
 * instead of failing the test, so `await flushTimeouts()` resolving does
 * not prove nothing threw. preventDefault keeps them out of the console.
 */
const captureUncaughtErrors = () => {
  const errors: unknown[] = [];
  const onError = (event: ErrorEvent) => {
    errors.push(event.error);
    event.preventDefault();
  };

  window.addEventListener("error", onError);

  return {
    errors,
    stop: () => window.removeEventListener("error", onError),
  };
};

describe("PrizeFundGrid edge cases", () => {
  beforeEach(standardBeforeEach);

  /************************************
   * Clicks before validation has run *
   ************************************/

  describe("repeated clicks before validation runs", () => {
    it("two quick Save clicks start two batch saves but save only once", async () => {
      const { onSave, onSaveComplete, setRows, triggerActionComplete } = setup();

      clickNow("Save");
      clickNow("Save");
      await flushTimeouts();

      expect(mockBatchSave).toHaveBeenCalledTimes(2);

      await triggerActionComplete("batchsave");
      await triggerActionComplete("batchsave");

      expect(onSave).toHaveBeenCalledTimes(1);
      expect(onSaveComplete).toHaveBeenCalledTimes(1);
      expect(setRows).not.toHaveBeenCalled();
    });

    it("Save then Save and Close: the last click decides whether to close", async () => {
      const { onNavigateAfterSave, setRows, triggerActionComplete } = setup();

      clickNow("Save");
      clickNow("Save and Close");
      await flushTimeouts();
      await triggerActionComplete("batchsave");

      expect(onNavigateAfterSave).toHaveBeenCalledTimes(1);
      expect(setRows).not.toHaveBeenCalled();
    });

    it("Save and Close then Save: the last click decides not to close", async () => {
      const { onNavigateAfterSave, onSaveComplete, triggerActionComplete } =
        setup();

      clickNow("Save and Close");
      clickNow("Save");
      await flushTimeouts();
      await triggerActionComplete("batchsave");

      expect(onSaveComplete).toHaveBeenCalledTimes(1);
      expect(onNavigateAfterSave).not.toHaveBeenCalled();
    });
  });

  /*****************************
   * Close flag between saves  *
   *****************************/

  describe("close-after-save flag", () => {
    it("a Save and Close that fails validation does not make a later Save close", async () => {
      // 300 does not match the rows' 200, so validation fails
      const {
        user,
        onNavigateAfterSave,
        onSaveComplete,
        rerenderWithTotalPrizeFund,
        triggerActionComplete,
      } = setup({ totalPrizeFund: 300 });

      await clickSaveAndClose(user);

      expect(queryErrorModal()).toBeInTheDocument();
      expect(mockBatchSave).not.toHaveBeenCalled();

      await closeErrorModal(user);
      rerenderWithTotalPrizeFund(200);

      await clickSave(user);
      await triggerActionComplete("batchsave");

      expect(onSaveComplete).toHaveBeenCalledTimes(1);
      expect(onNavigateAfterSave).not.toHaveBeenCalled();
    });
  });

  /********************************
   * Second save while one pends  *
   ********************************/

  describe("saving while a previous onSave is still pending", () => {
    /*
     * Documents current behavior: there is no in-flight guard, so a second
     * Save during a slow onSave calls onSave again. In the app the parent's
     * saveStatus="saving" wait modal is what stops the second click.
     */
    it("calls onSave again for a second Save before the first resolves", async () => {
      let resolveFirstSave: () => void = () => undefined;
      const onSave = jest
        .fn()
        .mockImplementationOnce(
          () =>
            new Promise<void>((resolve) => {
              resolveFirstSave = resolve;
            }),
        )
        .mockResolvedValue(undefined);

      const { user, onSaveComplete, triggerActionComplete } = setup({ onSave });

      await clickSave(user);

      // start the first save without waiting for onSave to settle
      act(() => {
        void getLatestGridProps()?.actionComplete?.({ requestType: "batchsave" });
      });

      await clickSave(user);
      await triggerActionComplete("batchsave");

      expect(onSave).toHaveBeenCalledTimes(2);
      expect(onSaveComplete).toHaveBeenCalledTimes(1);

      await act(async () => {
        resolveFirstSave();
      });

      expect(onSaveComplete).toHaveBeenCalledTimes(2);
    });
  });

  /*********************************
   * Unmount with pending timeouts *
   *********************************/

  describe("unmounting with work still pending", () => {
    it("does not save when unmounted before validation runs", async () => {
      const { view, onSave } = setup();
      const uncaught = captureUncaughtErrors();

      try {
        clickNow("Save");
        view.unmount();
        await flushTimeouts();
      } finally {
        uncaught.stop();
      }

      expect(uncaught.errors).toEqual([]);
      // gridRef.current is null after unmount, so the total reads as 0,
      // does not match 200, and validation stops before batchSave
      expect(mockBatchSave).not.toHaveBeenCalled();
      expect(onSave).not.toHaveBeenCalled();
    });

    it("does not throw when unmounted before the Edit timeout runs", async () => {
      const { view } = setup();
      const uncaught = captureUncaughtErrors();

      try {
        clickNow("Edit");
        view.unmount();
        await flushTimeouts();
      } finally {
        uncaught.stop();
      }

      expect(uncaught.errors).toEqual([]);
      // editCell still runs on the grid instance captured before unmount
      expect(mockEditCell).toHaveBeenCalledTimes(1);
    });
  });
});

// // test/app/(private)/dataEntry/prizeFundGrid.prizeFundGrid.edgeCases.test.tsx
// // edge case tests for src//app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundGrid.tsx

// import { fireEvent, screen } from "@testing-library/react";
// import {
//   flushTimeouts,
//   getCurrentRowsFromHandle,
//   mockBatchSave,
//   mockEditCell,
//   setup,
//   standardBeforeEach,
// } from "./prizeFundGrid.testSetup";

// /*
//  * Edge cases that do not belong to a single feature file.
//  *
//  * Covered elsewhere (do not duplicate here):
//  *   - ignored / unrequested actionComplete events -> saveSuccessful.test
//  *   - saving with no rows                         -> saveValidation.test
//  *   - invalid prizeFundType                       -> render.test
//  *   - unknown toolbar ids                         -> toolbar.test
//  *
//  * Several tests below need two clicks to land before the component's
//  * setTimeout(0) runs, so they use fireEvent (synchronous) instead of
//  * userEvent (which yields to timers between actions).
//  */

// const clickNow = (name: string): void => {
//   fireEvent.click(screen.getByRole("button", { name }));
// };

// describe("PrizeFundGrid edge cases", () => {
//   beforeEach(standardBeforeEach);

//   /*******************
//    * Empty grid      *
//    *******************/

//   it("getCurrentRows() returns an empty array when the grid has no rows", () => {
//     const { gridHandleRef } = setup({
//       rows: [],
//       currentRows: [],
//       totalPrizeFund: 0,
//     });

//     expect(getCurrentRowsFromHandle(gridHandleRef)).toEqual([]);
//   });

//   /************************************
//    * Clicks before validation has run *
//    ************************************/

//   describe("repeated clicks before validation runs", () => {
//     it("two quick Save clicks start two batch saves but save only once", async () => {
//       const { onSave, onSaveComplete, setRows, triggerActionComplete } = setup();

//       clickNow("Save");
//       clickNow("Save");
//       await flushTimeouts();

//       expect(mockBatchSave).toHaveBeenCalledTimes(2);

//       await triggerActionComplete("batchsave");
//       await triggerActionComplete("batchsave");

//       expect(onSave).toHaveBeenCalledTimes(1);
//       expect(onSaveComplete).toHaveBeenCalledTimes(1);
//       expect(setRows).not.toHaveBeenCalled();
//     });

//     it("Save then Save and Close: the last click decides whether to close", async () => {
//       const { onNavigateAfterSave, setRows, triggerActionComplete } = setup();

//       clickNow("Save");
//       clickNow("Save and Close");
//       await flushTimeouts();
//       await triggerActionComplete("batchsave");

//       expect(onNavigateAfterSave).toHaveBeenCalledTimes(1);
//       expect(setRows).not.toHaveBeenCalled();
//     });
//   });

//   /*********************************
//    * Unmount with pending timeouts *
//    *********************************/

//   describe("unmounting with work still pending", () => {
//     it("does not save when unmounted before validation runs", async () => {
//       const { view, onSave } = setup();

//       clickNow("Save");
//       view.unmount();

//       await expect(flushTimeouts()).resolves.toBeUndefined();

//       // gridRef is cleared on unmount, so validation cannot pass
//       expect(mockBatchSave).not.toHaveBeenCalled();
//       expect(onSave).not.toHaveBeenCalled();
//     });

//     it("does not throw when unmounted before the Edit timeout runs", async () => {
//       const { view } = setup();

//       clickNow("Edit");
//       view.unmount();

//       await expect(flushTimeouts()).resolves.toBeUndefined();
//       // editCell still runs on the grid instance captured before unmount
//       expect(mockEditCell).toHaveBeenCalledTimes(1);
//     });
//   });
// });

