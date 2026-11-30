// test/app/(private)/dataEntry/[tmntId]/prizeFund/pot/potPfPage.backButton.test.tsx
// back Button tests for src/app/(private)/dataEntry/[tmntId]/prizeFund/pot/[potId]/page.tsx
//
// The full Run Tournament URL is checked in afterSave.test. The
// "Back to Run Tournament" button on the "Pot not found" view is
// tested in infrastructure.test.

/*
 * Import the setup module first: it registers the jest.mock() calls.
 * Do not import page.tsx here; setup() renders it.
 */
import {
  getCashersInput,
  getExpensesInput,
  getGridCancelButton,
  getLatestRows,
  mockPush,
  mockWindowConfirm,
  setup,
  standardBeforeEach,
  triggerGridCancel,
} from "./potPfPage.testSetup";
import { screen } from "@testing-library/react";

const leavePageMessage = "You have unsaved changes. Leave this page?";

/**
 * Clicks the Back button rendered by the (mocked) prize-fund grid.
 * Unlike triggerBack(), this is a real click, so a focused input blurs
 * (and applies its value) first.
 */
const clickBack = async (
  user: ReturnType<typeof setup>["user"],
): Promise<void> => {
  await user.click(screen.getByRole("button", { name: "Back" }));
};

describe("Pot Prize Fund web page back button", () => {
  beforeEach(standardBeforeEach);

  /**********************
   * No unsaved changes *
   **********************/

  describe("no unsaved changes", () => {
    it("navigates back immediately when there are no unsaved changes", () => {
      const { triggerBack, runTmntUrl } = setup();

      triggerBack();

      expect(mockWindowConfirm).not.toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("navigates back when the grid's Back button is clicked", async () => {
      const { user, runTmntUrl } = setup();

      await clickBack(user);

      expect(mockWindowConfirm).not.toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("does not ask after changes are saved", () => {
      const {
        triggerBack,
        triggerGridDataChanged,
        triggerSaveComplete,
        runTmntUrl,
      } = setup();

      triggerGridDataChanged();
      triggerSaveComplete();

      triggerBack();

      expect(mockWindowConfirm).not.toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("does not ask after page input changes are cancelled", async () => {
      const { user, triggerBack, runTmntUrl } = setup();

      await user.type(getExpensesInput(), "1");
      triggerGridCancel();

      triggerBack();

      expect(mockWindowConfirm).not.toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("does not ask after the grid's Cancel button is clicked while typing in Expenses", async () => {
      const { user, runTmntUrl } = setup();

      await user.type(getExpensesInput(), "1");

      // mousedown on Cancel -> Expenses blur discards the typed value ->
      // Cancel restores the saved state and clears the changed flags
      await user.click(getGridCancelButton());
      await clickBack(user);

      expect(mockWindowConfirm).not.toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("does not ask after grid changes are reset", () => {
      const {
        triggerBack,
        triggerGridDataChanged,
        triggerGridDataReset,
        runTmntUrl,
      } = setup();

      triggerGridDataChanged();
      triggerGridDataReset();

      triggerBack();

      expect(mockWindowConfirm).not.toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("does not ask when typed Expenses characters are rejected", async () => {
      const { user, runTmntUrl } = setup();

      /*
       * handleExpensesChange returns before setDataWasChanged(true)
       * for text that fails the money pattern, so nothing is changed.
       * (No clear(): an empty string is accepted and would mark changed.)
       */
      await user.type(getExpensesInput(), "a");
      await clickBack(user);

      expect(mockWindowConfirm).not.toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });
  });

  /*******************
   * Unsaved changes *
   *******************/

  describe("unsaved changes, user confirms leaving", () => {
    it("asks before leaving when expenses were changed", async () => {
      const { user, triggerBack, runTmntUrl } = setup();

      await user.type(getExpensesInput(), "1");

      triggerBack();

      expect(mockWindowConfirm).toHaveBeenCalledTimes(1);
      expect(mockWindowConfirm).toHaveBeenCalledWith(leavePageMessage);
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("asks before leaving when cashers were added", async () => {
      const { user, expected, triggerBack, runTmntUrl } = setup();

      const newCashers = expected.numCashers + 1;
      expect(expected.numPlayers).toBeGreaterThanOrEqual(newCashers);

      await user.clear(getCashersInput());
      await user.type(getCashersInput(), String(newCashers));
      await user.keyboard("{Enter}");
      expect(getLatestRows()).toHaveLength(newCashers);

      triggerBack();

      expect(mockWindowConfirm).toHaveBeenCalledWith(leavePageMessage);
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("asks before leaving when there are unsaved grid changes", () => {
      const {
        triggerBack,
        triggerGridDataChanged,
        runTmntUrl,
      } = setup();

      triggerGridDataChanged();

      triggerBack();

      expect(mockWindowConfirm).toHaveBeenCalledTimes(1);
      expect(mockWindowConfirm).toHaveBeenCalledWith(leavePageMessage);
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("asks only once when both the page and the grid have unsaved changes", async () => {
      const { user, triggerBack, triggerGridDataChanged, runTmntUrl } =
        setup();

      await user.type(getExpensesInput(), "1");
      triggerGridDataChanged();

      triggerBack();

      expect(mockWindowConfirm).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });

    it("asks when the grid's Back button is clicked while typing in Expenses", async () => {
      const { user, runTmntUrl } = setup();

      await user.type(getExpensesInput(), "1");
      // the click blurs Expenses (applying the value), then calls onBack
      await clickBack(user);

      expect(mockWindowConfirm).toHaveBeenCalledTimes(1);
      expect(mockWindowConfirm).toHaveBeenCalledWith(leavePageMessage);
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });
  });

  describe("unsaved changes, user stays on the page", () => {
    it("does not navigate when page changes exist and the confirmation is cancelled", async () => {
      const { user, triggerBack } = setup({
        confirmLeavePage: false,
      });

      await user.type(getExpensesInput(), "1");

      triggerBack();

      expect(mockWindowConfirm).toHaveBeenCalledWith(leavePageMessage);
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("does not navigate when grid changes exist and the confirmation is cancelled", () => {
      const {
        triggerBack,
        triggerGridDataChanged,
      } = setup({
        confirmLeavePage: false,
      });

      triggerGridDataChanged();

      triggerBack();

      expect(mockWindowConfirm).toHaveBeenCalledWith(leavePageMessage);
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("keeps the unsaved changes when the user stays on the page", async () => {
      const { user, triggerBack } = setup({
        confirmLeavePage: false,
      });

      await user.clear(getExpensesInput());
      await user.type(getExpensesInput(), "5");

      triggerBack();

      expect(getExpensesInput()).toHaveValue("5");
      expect(screen.getByTestId("mock-grid-data-was-changed"))
        .toHaveTextContent("true");
    });

    it("applies a typed Cashers value before asking to leave", async () => {
      const { user, expected } = setup({ confirmLeavePage: false });

      const newCashers = expected.numCashers + 1;
      expect(expected.numPlayers).toBeGreaterThanOrEqual(newCashers);

      // Type a larger count but do not leave the field.
      await user.clear(getCashersInput());
      await user.type(getCashersInput(), String(newCashers));

      // Clicking Back blurs Cashers first, which adds the row.
      await clickBack(user);

      expect(mockWindowConfirm).toHaveBeenCalledTimes(1);
      expect(mockPush).not.toHaveBeenCalled();
      expect(getCashersInput()).toHaveValue(newCashers);
      expect(getLatestRows()).toHaveLength(newCashers);
    });

    it("asks again on the next Back click", async () => {
      const { user, triggerBack, runTmntUrl } = setup({
        confirmLeavePage: false,
      });

      await user.type(getExpensesInput(), "1");

      triggerBack();
      expect(mockPush).not.toHaveBeenCalled();

      // This time the user confirms.
      mockWindowConfirm.mockReturnValue(true);
      triggerBack();

      expect(mockWindowConfirm).toHaveBeenCalledTimes(2);
      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith(runTmntUrl);
    });
  });
});
