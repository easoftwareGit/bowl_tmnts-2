// test/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundGrid.saveError.test.tsx
// save error tests for src/app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundGrid.tsx

import { act } from "@testing-library/react";
import {
  clickSave,
  clickSaveAndClose,
  closeErrorModal,
  defaultSaveErrorMessage,
  getLatestGridProps,
  mockBatchCancel,
  performSave,
  performSaveAndClose,
  queryErrorModal,
  saveErrorTitle,
  setup,
  standardBeforeEach,
} from "./prizeFundGrid.testSetup";

/*
 * A failed save:
 *   click Save / Save and Close -> validation passes -> grid.batchSave()
 *   -> Syncfusion raises actionComplete("batchsave")
 *   -> onSave(current grid rows) rejects
 *   -> handleActionComplete catches the error, resets the close flag and
 *      shows the "Save Error" modal
 *   -> onSaveComplete / onNavigateAfterSave are NOT called
 *
 * Successful saves are in saveSuccessful.test and saveClose.test.
 * Validation failures (onSave never called) are in saveValidation.test.
 */

const saveFailedMsg = "Database unavailable";

describe("PrizeFundGrid save error", () => {
  beforeEach(standardBeforeEach);

  /*****************
   * Error message *
   *****************/

  describe("error modal", () => {
    it("shows the Save Error modal with the error's message", async () => {
      const { user, triggerActionComplete } = setup({
        onSave: jest.fn().mockRejectedValue(new Error(saveFailedMsg)),
      });

      await performSave(user, triggerActionComplete);

      const modal = queryErrorModal();
      expect(modal).toBeInTheDocument();
      expect(modal).toHaveTextContent(saveErrorTitle);
      expect(modal).toHaveTextContent(saveFailedMsg);
    });

    it.each([
      ["a string", "network down"],
      ["a plain object with a message", { message: "network down" }],
      ["undefined", undefined],
      ["null", null],
    ])(
      "shows the default message when the rejection is %s, not an Error",
      async (_label, reason) => {
        const { user, triggerActionComplete } = setup({
          onSave: jest.fn().mockRejectedValue(reason),
        });

        await performSave(user, triggerActionComplete);

        const modal = queryErrorModal();
        expect(modal).toHaveTextContent(saveErrorTitle);
        expect(modal).toHaveTextContent(defaultSaveErrorMessage);
        expect(modal).not.toHaveTextContent("network down");
      },
    );

    it("uses the message of an Error subclass", async () => {
      const { user, triggerActionComplete } = setup({
        onSave: jest.fn().mockRejectedValue(new TypeError("bad response")),
      });

      await performSave(user, triggerActionComplete);

      expect(queryErrorModal()).toHaveTextContent("bad response");
    });

    it("does not show the modal until onSave rejects", async () => {
      const { user, onSave } = setup();

      let rejectSave!: (reason: unknown) => void;
      onSave.mockImplementation(
        () =>
          new Promise<void>((_resolve, reject) => {
            rejectSave = reject;
          }),
      );

      await clickSave(user);

      let pending: void | Promise<void> = undefined;
      act(() => {
        pending = getLatestGridProps()?.actionComplete?.({
          requestType: "batchsave",
        });
      });

      // onSave still running
      expect(queryErrorModal()).not.toBeInTheDocument();

      await act(async () => {
        rejectSave(new Error(saveFailedMsg));
        await pending;
      });

      expect(queryErrorModal()).toHaveTextContent(saveFailedMsg);
    });

    it("hides the modal when the user closes it", async () => {
      const { user, triggerActionComplete } = setup({
        onSave: jest.fn().mockRejectedValue(new Error(saveFailedMsg)),
      });

      await performSave(user, triggerActionComplete);
      expect(queryErrorModal()).toBeInTheDocument();

      await closeErrorModal(user);

      expect(queryErrorModal()).not.toBeInTheDocument();
    });
  });

  /********************
   * Error is handled *
   ********************/

  describe("handling", () => {
    it("catches the error instead of letting it propagate", async () => {
      const { user, triggerActionComplete } = setup({
        onSave: jest.fn().mockRejectedValue(new Error(saveFailedMsg)),
      });

      await clickSave(user);

      await expect(triggerActionComplete("batchsave")).resolves.toBeUndefined();
    });

    it("does not complete the save after a failed Save", async () => {
      const {
        user,
        onSave,
        onSaveComplete,
        onNavigateAfterSave,
        onGridDataReset,
        onGridDataChanged,
        setRows,
        triggerActionComplete,
      } = setup({
        onSave: jest.fn().mockRejectedValue(new Error(saveFailedMsg)),
      });

      await performSave(user, triggerActionComplete);

      expect(onSave).toHaveBeenCalledTimes(1);
      expect(onSaveComplete).not.toHaveBeenCalled();
      expect(onNavigateAfterSave).not.toHaveBeenCalled();
      // the data is still unsaved, so the parent's "changed" state is left alone
      expect(onGridDataReset).not.toHaveBeenCalled();
      expect(onGridDataChanged).not.toHaveBeenCalled();
      expect(setRows).not.toHaveBeenCalled();
    });

    it("does not complete the save or navigate after a failed Save and Close", async () => {
      const {
        user,
        onSaveComplete,
        onNavigateAfterSave,
        onBack,
        triggerActionComplete,
      } = setup({
        onSave: jest.fn().mockRejectedValue(new Error(saveFailedMsg)),
      });

      await performSaveAndClose(user, triggerActionComplete);

      expect(queryErrorModal()).toHaveTextContent(saveFailedMsg);
      expect(onSaveComplete).not.toHaveBeenCalled();
      expect(onNavigateAfterSave).not.toHaveBeenCalled();
      expect(onBack).not.toHaveBeenCalled();
    });

    it("keeps the user's edits in the grid (does not cancel the batch)", async () => {
      const { user, triggerActionComplete } = setup({
        onSave: jest.fn().mockRejectedValue(new Error(saveFailedMsg)),
      });

      await performSave(user, triggerActionComplete);

      expect(mockBatchCancel).not.toHaveBeenCalled();
    });

    it("ignores a stray batchsave event after the failure", async () => {
      const { user, onSave, triggerActionComplete } = setup({
        onSave: jest.fn().mockRejectedValue(new Error(saveFailedMsg)),
      });

      await performSave(user, triggerActionComplete);
      await triggerActionComplete("batchsave");

      expect(onSave).toHaveBeenCalledTimes(1);
    });

    it("tolerates missing optional callbacks", async () => {
      const { user, triggerActionComplete } = setup({
        omitOptionalCallbacks: true,
        onSave: jest.fn().mockRejectedValue(new Error(saveFailedMsg)),
      });

      await performSaveAndClose(user, triggerActionComplete);

      expect(queryErrorModal()).toHaveTextContent(saveFailedMsg);
    });
  });

  /***********************
   * Retry after failure *
   ***********************/

  describe("retrying", () => {
    it("lets the user Save again after a failed Save", async () => {
      const { user, onSave, onSaveComplete, triggerActionComplete } = setup();
      onSave.mockRejectedValueOnce(new Error(saveFailedMsg));

      await performSave(user, triggerActionComplete);
      expect(onSaveComplete).not.toHaveBeenCalled();

      await closeErrorModal(user);
      await performSave(user, triggerActionComplete);

      expect(onSave).toHaveBeenCalledTimes(2);
      // the retry sends the same grid rows the failed save did
      expect(onSave.mock.calls[1][0]).toEqual(onSave.mock.calls[0][0]);
      expect(onSaveComplete).toHaveBeenCalledTimes(1);
      expect(queryErrorModal()).not.toBeInTheDocument();
    });

    it("clears the old error when a retry fails with a new one", async () => {
      const { user, onSave, triggerActionComplete } = setup();
      onSave
        .mockRejectedValueOnce(new Error(saveFailedMsg))
        .mockRejectedValueOnce(new Error("Timed out"));

      await performSave(user, triggerActionComplete);
      await closeErrorModal(user);
      await performSave(user, triggerActionComplete);

      const modal = queryErrorModal();
      expect(modal).toHaveTextContent("Timed out");
      expect(modal).not.toHaveTextContent(saveFailedMsg);
    });

    it("a failed Save and Close does not make a later plain Save navigate", async () => {
      const {
        user,
        onSave,
        onSaveComplete,
        onNavigateAfterSave,
        triggerActionComplete,
      } = setup();
      onSave.mockRejectedValueOnce(new Error(saveFailedMsg));

      await performSaveAndClose(user, triggerActionComplete);
      await closeErrorModal(user);

      /*
       * Every Save / Save and Close click sets the close flag again before
       * batchSave, so this passes whether or not the catch block resets it.
       * The reset in the catch block is defensive and has no visible effect.
       */
      await performSave(user, triggerActionComplete);

      expect(onSaveComplete).toHaveBeenCalledTimes(1);
      expect(onNavigateAfterSave).not.toHaveBeenCalled();
    });

    it("Save and Close succeeds and navigates on retry after a failure", async () => {
      const {
        user,
        onSave,
        onSaveComplete,
        onNavigateAfterSave,
        triggerActionComplete,
      } = setup();
      onSave.mockRejectedValueOnce(new Error(saveFailedMsg));

      await performSaveAndClose(user, triggerActionComplete);
      expect(onNavigateAfterSave).not.toHaveBeenCalled();

      await closeErrorModal(user);
      await clickSaveAndClose(user);
      await triggerActionComplete("batchsave");

      expect(onSave).toHaveBeenCalledTimes(2);
      expect(onSaveComplete).toHaveBeenCalledTimes(1);
      expect(onNavigateAfterSave).toHaveBeenCalledTimes(1);
    });
  });
});


// // test/app/(private)/dataEntry/prizeFundGrid.prizeFundGrid.saveError.test.tsx
// // save error tests for src//app/(private)/dataEntry/prizeFunds/prizeFundGrid/prizeFundGrid.tsx

// import { act } from "@testing-library/react";
// import {
//   clickSave,
//   clickSaveAndClose,
//   closeErrorModal,
//   defaultSaveErrorMessage,
//   getLatestGridProps,
//   mockBatchCancel,
//   performSave,
//   performSaveAndClose,
//   queryErrorModal,
//   saveErrorTitle,
//   setup,
//   standardBeforeEach,
// } from "./prizeFundGrid.testSetup";

// /*
//  * A failed save:
//  *   click Save / Save and Close -> validation passes -> grid.batchSave()
//  *   -> Syncfusion raises actionComplete("batchsave")
//  *   -> onSave(current grid rows) rejects
//  *   -> handleActionComplete catches the error, resets the close flag and
//  *      shows the "Save Error" modal
//  *   -> onSaveComplete / onNavigateAfterSave are NOT called
//  *
//  * Successful saves are in saveSuccessful.test and saveClose.test.
//  * Validation failures (onSave never called) are in saveValidation.test.
//  */

// const saveFailedMsg = "Database unavailable";

// describe("PrizeFundGrid save error", () => {
//   beforeEach(standardBeforeEach);

//   /*****************
//    * Error message *
//    *****************/

//   describe("error modal", () => {
//     it("shows the Save Error modal with the error's message", async () => {
//       const { user, triggerActionComplete } = setup({
//         onSave: jest.fn().mockRejectedValue(new Error(saveFailedMsg)),
//       });

//       await performSave(user, triggerActionComplete);

//       const modal = queryErrorModal();
//       expect(modal).toBeInTheDocument();
//       expect(modal).toHaveTextContent(saveErrorTitle);
//       expect(modal).toHaveTextContent(saveFailedMsg);
//     });

//     it("shows the default message when the rejection is not an Error", async () => {
//       const { user, triggerActionComplete } = setup({
//         onSave: jest.fn().mockRejectedValue("network down"),
//       });

//       await performSave(user, triggerActionComplete);

//       const modal = queryErrorModal();
//       expect(modal).toHaveTextContent(saveErrorTitle);
//       expect(modal).toHaveTextContent(defaultSaveErrorMessage);
//       expect(modal).not.toHaveTextContent("network down");
//     });

//     it("does not show the modal until onSave rejects", async () => {
//       const { user, onSave } = setup();

//       let rejectSave!: (reason: unknown) => void;
//       onSave.mockImplementation(
//         () =>
//           new Promise<void>((_resolve, reject) => {
//             rejectSave = reject;
//           }),
//       );

//       await clickSave(user);

//       let pending: void | Promise<void> = undefined;
//       act(() => {
//         pending = getLatestGridProps()?.actionComplete?.({
//           requestType: "batchsave",
//         });
//       });

//       // onSave still running
//       expect(queryErrorModal()).not.toBeInTheDocument();

//       await act(async () => {
//         rejectSave(new Error(saveFailedMsg));
//         await pending;
//       });

//       expect(queryErrorModal()).toHaveTextContent(saveFailedMsg);
//     });

//     it("hides the modal when the user closes it", async () => {
//       const { user, triggerActionComplete } = setup({
//         onSave: jest.fn().mockRejectedValue(new Error(saveFailedMsg)),
//       });

//       await performSave(user, triggerActionComplete);
//       expect(queryErrorModal()).toBeInTheDocument();

//       await closeErrorModal(user);

//       expect(queryErrorModal()).not.toBeInTheDocument();
//     });
//   });

//   /********************
//    * Error is handled *
//    ********************/

//   describe("handling", () => {
//     it("catches the error instead of letting it propagate", async () => {
//       const { user, triggerActionComplete } = setup({
//         onSave: jest.fn().mockRejectedValue(new Error(saveFailedMsg)),
//       });

//       await clickSave(user);

//       await expect(triggerActionComplete("batchsave")).resolves.toBeUndefined();
//     });

//     it("does not complete the save after a failed Save", async () => {
//       const {
//         user,
//         onSave,
//         onSaveComplete,
//         onNavigateAfterSave,
//         setRows,
//         triggerActionComplete,
//       } = setup({
//         onSave: jest.fn().mockRejectedValue(new Error(saveFailedMsg)),
//       });

//       await performSave(user, triggerActionComplete);

//       expect(onSave).toHaveBeenCalledTimes(1);
//       expect(onSaveComplete).not.toHaveBeenCalled();
//       expect(onNavigateAfterSave).not.toHaveBeenCalled();
//       expect(setRows).not.toHaveBeenCalled();
//     });

//     it("does not complete the save or navigate after a failed Save and Close", async () => {
//       const {
//         user,
//         onSaveComplete,
//         onNavigateAfterSave,
//         onBack,
//         triggerActionComplete,
//       } = setup({
//         onSave: jest.fn().mockRejectedValue(new Error(saveFailedMsg)),
//       });

//       await performSaveAndClose(user, triggerActionComplete);

//       expect(queryErrorModal()).toHaveTextContent(saveFailedMsg);
//       expect(onSaveComplete).not.toHaveBeenCalled();
//       expect(onNavigateAfterSave).not.toHaveBeenCalled();
//       expect(onBack).not.toHaveBeenCalled();
//     });

//     it("keeps the user's edits in the grid (does not cancel the batch)", async () => {
//       const { user, triggerActionComplete } = setup({
//         onSave: jest.fn().mockRejectedValue(new Error(saveFailedMsg)),
//       });

//       await performSave(user, triggerActionComplete);

//       expect(mockBatchCancel).not.toHaveBeenCalled();
//     });

//     it("ignores a stray batchsave event after the failure", async () => {
//       const { user, onSave, triggerActionComplete } = setup({
//         onSave: jest.fn().mockRejectedValue(new Error(saveFailedMsg)),
//       });

//       await performSave(user, triggerActionComplete);
//       await triggerActionComplete("batchsave");

//       expect(onSave).toHaveBeenCalledTimes(1);
//     });

//     it("tolerates missing optional callbacks", async () => {
//       const { user, triggerActionComplete } = setup({
//         omitOptionalCallbacks: true,
//         onSave: jest.fn().mockRejectedValue(new Error(saveFailedMsg)),
//       });

//       await performSaveAndClose(user, triggerActionComplete);

//       expect(queryErrorModal()).toHaveTextContent(saveFailedMsg);
//     });
//   });

//   /**********************
//    * Retry after failure *
//    **********************/

//   describe("retrying", () => {
//     it("lets the user Save again after a failed Save", async () => {
//       const { user, onSave, onSaveComplete, triggerActionComplete } = setup();
//       onSave.mockRejectedValueOnce(new Error(saveFailedMsg));

//       await performSave(user, triggerActionComplete);
//       expect(onSaveComplete).not.toHaveBeenCalled();

//       await closeErrorModal(user);
//       await performSave(user, triggerActionComplete);

//       expect(onSave).toHaveBeenCalledTimes(2);
//       expect(onSaveComplete).toHaveBeenCalledTimes(1);
//       expect(queryErrorModal()).not.toBeInTheDocument();
//     });

//     it("a failed Save and Close does not make a later plain Save navigate", async () => {
//       const {
//         user,
//         onSave,
//         onSaveComplete,
//         onNavigateAfterSave,
//         triggerActionComplete,
//       } = setup();
//       onSave.mockRejectedValueOnce(new Error(saveFailedMsg));

//       await performSaveAndClose(user, triggerActionComplete);
//       await closeErrorModal(user);

//       // close flag must have been reset by the failure
//       await performSave(user, triggerActionComplete);

//       expect(onSaveComplete).toHaveBeenCalledTimes(1);
//       expect(onNavigateAfterSave).not.toHaveBeenCalled();
//     });

//     it("Save and Close succeeds and navigates on retry after a failure", async () => {
//       const {
//         user,
//         onSave,
//         onSaveComplete,
//         onNavigateAfterSave,
//         triggerActionComplete,
//       } = setup();
//       onSave.mockRejectedValueOnce(new Error(saveFailedMsg));

//       await performSaveAndClose(user, triggerActionComplete);
//       expect(onNavigateAfterSave).not.toHaveBeenCalled();

//       await closeErrorModal(user);
//       await clickSaveAndClose(user);
//       await triggerActionComplete("batchsave");

//       expect(onSave).toHaveBeenCalledTimes(2);
//       expect(onSaveComplete).toHaveBeenCalledTimes(1);
//       expect(onNavigateAfterSave).toHaveBeenCalledTimes(1);
//     });
//   });
// });

