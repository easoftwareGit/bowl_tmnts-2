// test/app/(private)/dataEntry/tmnts/tmntForm.bowlModal.test.tsx
// Add Bowl tests for src/app/(private)/dataEntry/tmntForm/tmntForm.tsx with the
// REAL BowlModal and the REAL bowls slice. Only the API call is mocked.
//
// This file checks that the form and BowlModal work together: when the
// Add Bowl button shows, and what happens to the tournament when a bowl is
// added, cancelled or not saved.
// BowlModal itself (its fields, validation and save) is tested in
// test/components/modal/bowlModal.test.tsx.
// The form's other modals are tested in tmntForm.modals.test.tsx.
import React from "react";
import { render, screen, waitFor, within, act } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import userEvent from "@testing-library/user-event";
import { configureStore } from "@reduxjs/toolkit";
import { SquadStage } from "@prisma/client";
import { cloneDeep } from "lodash";
import tmntFullDataReducer, {
  saveTmntFullData,
} from "@/redux/features/tmntFullData/tmntFullDataSlice";
import bowlsReducer from "@/redux/features/bowls/bowlsSlice";
import TmntDataForm from "@/app/(private)/dataEntry/tmntForm/tmntForm";
import type { tmntFormDataType } from "@/lib/types/types";
import { tmntFormParent } from "@/lib/enums/enums";
import { upsertBowl } from "@/lib/db/bowls/dbBowls";
import { validateEvents } from "@/app/(private)/dataEntry/tmntForm/oneToNEvents";
import { validateDivs } from "@/app/(private)/dataEntry/tmntForm/oneToNDivs";
import { validateSquads } from "@/app/(private)/dataEntry/tmntForm/oneToNSquads";
import { validatePots } from "@/app/(private)/dataEntry/tmntForm/zeroToNPots";
import { validateBrkts } from "@/app/(private)/dataEntry/tmntForm/zeroToNBrkts";
import { validateElims } from "@/app/(private)/dataEntry/tmntForm/zeroToNElims";
import {
  mockBowl,
  mockTmntFullData,
} from "../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

// ---- mocks ----

const mockPush = jest.fn();
const mockMarkPendingChanges = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    prefetch: jest.fn(),
  }),
}));

// the bowls API: BowlModal's save ends here
jest.mock("@/lib/db/bowls/dbBowls");
const mockUpsertBowl = jest.mocked(upsertBowl);

// redux: keep the real reducer, replace the tournament save thunk
jest.mock("@/redux/features/tmntFullData/tmntFullDataSlice", () => ({
  __esModule: true,
  ...jest.requireActual("@/redux/features/tmntFullData/tmntFullDataSlice"),
  saveTmntFullData: jest.fn(),
}));
const mockSaveTmnt = saveTmntFullData as unknown as jest.Mock;

jest.mock("@/lib/db/stages/dbStages", () => ({
  __esModule: true,
  postInitialStageForSquad: jest.fn(),
}));

// the form's other modals are not part of these tests
jest.mock("@/components/modal/confirmModal", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("@/components/modal/errorModal", () => ({
  __esModule: true,
  cannotSaveTitle: "Cannot Save",
  default: () => null,
}));
jest.mock("@/components/modal/waitModal", () => ({
  __esModule: true,
  default: () => null,
}));

// the tournament sections are not part of these tests; stub them and make
// their validators pass, so only the tournament info can block a save
jest.mock("@/app/(private)/dataEntry/tmntForm/oneToNEvents", () => ({
  __esModule: true,
  default: () => <div>MockEvents</div>,
  validateEvents: jest.fn(),
}));
jest.mock("@/app/(private)/dataEntry/tmntForm/oneToNDivs", () => ({
  __esModule: true,
  default: () => <div>MockDivs</div>,
  validateDivs: jest.fn(),
}));
jest.mock("@/app/(private)/dataEntry/tmntForm/oneToNSquads", () => ({
  __esModule: true,
  default: () => <div>MockSquads</div>,
  validateSquads: jest.fn(),
}));
jest.mock("@/app/(private)/dataEntry/tmntForm/oneToNLanes", () => ({
  __esModule: true,
  default: () => <div>MockLanes</div>,
}));
jest.mock("@/app/(private)/dataEntry/tmntForm/zeroToNPots", () => ({
  __esModule: true,
  default: () => <div>MockPots</div>,
  validatePots: jest.fn(),
}));
jest.mock("@/app/(private)/dataEntry/tmntForm/zeroToNBrkts", () => ({
  __esModule: true,
  default: () => <div>MockBrkts</div>,
  validateBrkts: jest.fn(),
}));
jest.mock("@/app/(private)/dataEntry/tmntForm/zeroToNElims", () => ({
  __esModule: true,
  default: () => <div>MockElims</div>,
  validateElims: jest.fn(),
}));

// ---- helpers ----

// starts from each slice's real initial state, so new slice fields are present
const makeStore = () => {
  const initAction = { type: "@@test/init" };
  const tmntFullDataInit = tmntFullDataReducer(undefined, initAction);
  const bowlsInit = bowlsReducer(undefined, initAction);

  return configureStore({
    reducer: {
      tmntFullData: tmntFullDataReducer,
      bowls: bowlsReducer,
    },
    preloadedState: {
      bowls: { ...bowlsInit, bowls: [mockBowl] },
      tmntFullData: tmntFullDataInit,
    },
  });
};

// a tournament with no bowl selected yet
const noBowlTmntData = () => {
  const data = cloneDeep(mockTmntFullData);
  data.tmnt.bowl_id = "";
  return data;
};

// a tournament that already uses mockBowl
const withBowlTmntData = () => {
  const data = cloneDeep(mockTmntFullData);
  data.tmnt.bowl_id = mockBowl.id;
  return data;
};

const renderForm = (overrides: Partial<tmntFormDataType> = {}) => {
  const user = userEvent.setup();
  render(
    <Provider store={makeStore()}>
      <TmntDataForm
        tmntProps={{
          tmntFullData: noBowlTmntData(),
          stage: SquadStage.DEFINE,
          parentForm: tmntFormParent.NEW,
          ...overrides,
        }}
        markPendingChanges={mockMarkPendingChanges}
      />
    </Provider>,
  );
  return { user };
};

type User = ReturnType<typeof userEvent.setup>;

const addBowlButton = () => screen.getByRole("button", { name: "Add Bowl" });
const bowlSelect = () => screen.getByTestId("inputBowlName");
const nameInput = () => screen.getByLabelText(/tournament name/i);

const openBowlModal = async (user: User) => {
  await user.click(addBowlButton());
  return screen.findByRole("dialog");
};

const newBowl = {
  bowl_name: "Brand New Lanes",
  city: "Austin",
  state: "TX",
  url: "https://www.brandnew.com",
};
const newBowlOption = "Brand New Lanes - Austin, TX";

// types the new bowl into the open modal. Does not save it.
const typeNewBowl = async (user: User, dialog: HTMLElement) => {
  const box = (name: string) => within(dialog).getByRole("textbox", { name });
  await user.type(box("Bowl Name"), newBowl.bowl_name);
  await user.type(box("City"), newBowl.city);
  await user.type(box("State"), newBowl.state);
  await user.type(box("Web Page"), newBowl.url);
};

const clickInModal = (user: User, dialog: HTMLElement, name: string) =>
  user.click(within(dialog).getByRole("button", { name }));

const expectModalClosed = () =>
  waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

const addNewBowl = async (user: User) => {
  const dialog = await openBowlModal(user);
  await typeNewBowl(user, dialog);
  await clickInModal(user, dialog, "Save");
  await expectModalClosed();
};

// the id BowlModal made for the new bowl
const savedBowlId = () => mockUpsertBowl.mock.calls[0][0].id;

// handleSave only runs when the Save button itself has focus
const clickSaveTmnt = async (user: User) => {
  const saveBtn = screen.getByRole("button", { name: /save tournament/i });
  act(() => {
    saveBtn.focus();
  });
  await user.click(saveBtn);
};

beforeEach(() => {
  jest.clearAllMocks();

  (validateEvents as jest.Mock).mockReturnValue(true);
  (validateDivs as jest.Mock).mockReturnValue(true);
  (validateSquads as jest.Mock).mockReturnValue(true);
  (validatePots as jest.Mock).mockReturnValue(true);
  (validateBrkts as jest.Mock).mockReturnValue(true);
  (validateElims as jest.Mock).mockReturnValue(true);

  // the API returns the bowl it saved
  mockUpsertBowl.mockImplementation(async (bowl) => bowl);
  // these tests only check what is sent to the save, so it never finishes
  mockSaveTmnt.mockImplementation(() => () =>
    Object.assign(Promise.resolve(undefined), {
      unwrap: () => new Promise(() => {}),
    }),
  );
});

// ---- tests ----

describe("TmntDataForm - Add Bowl", () => {
  describe("Add Bowl button", () => {
    it.each([
      ["NEW, stage DEFINE", tmntFormParent.NEW, SquadStage.DEFINE],
      ["EDIT, stage DEFINE", tmntFormParent.EDIT, SquadStage.DEFINE],
    ])("shows for %s", (_label, parentForm, stage) => {
      renderForm({ parentForm, stage });

      expect(addBowlButton()).toBeEnabled();
    });

    it.each([
      ["NEW, stage ENTRIES", tmntFormParent.NEW, SquadStage.ENTRIES],
      ["EDIT, stage ENTRIES", tmntFormParent.EDIT, SquadStage.ENTRIES],
      ["RUN, stage DEFINE", tmntFormParent.RUN, SquadStage.DEFINE],
      ["RUN, stage ENTRIES", tmntFormParent.RUN, SquadStage.ENTRIES],
    ])("does not show for %s, because the bowl can't be changed", (_label, parentForm, stage) => {
      renderForm({ parentForm, stage });

      expect(
        screen.queryByRole("button", { name: "Add Bowl" }),
      ).not.toBeInTheDocument();
    });

    it("opens BowlModal with blank fields", async () => {
      // even when the tournament already has a bowl
      const { user } = renderForm({ tmntFullData: withBowlTmntData() });
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

      const dialog = await openBowlModal(user);

      expect(within(dialog).getByText("Add Bowl")).toBeInTheDocument();
      for (const textbox of within(dialog).getAllByRole("textbox")) {
        expect(textbox).toHaveValue("");
      }
    });

    it("does not save the tournament or mark pending changes when clicked", async () => {
      const { user } = renderForm({ tmntFullData: withBowlTmntData() });

      await openBowlModal(user);

      expect(mockSaveTmnt).not.toHaveBeenCalled();
      expect(mockMarkPendingChanges).not.toHaveBeenCalled();
    });
  });

  describe("after a bowl is added", () => {
    it("closes the modal and selects the new bowl", async () => {
      const { user } = renderForm();
      expect(bowlSelect()).toHaveValue("Choose...");

      await addNewBowl(user);

      expect(mockUpsertBowl).toHaveBeenCalledTimes(1);
      expect(mockUpsertBowl).toHaveBeenCalledWith(
        expect.objectContaining(newBowl),
      );
      expect(bowlSelect()).toHaveValue(savedBowlId());
      expect(bowlSelect()).toHaveDisplayValue(newBowlOption);
    });

    it("keeps the other bowls in the dropdown list", async () => {
      const { user } = renderForm();

      await addNewBowl(user);

      expect(
        screen.getByRole("option", {
          name: `${mockBowl.bowl_name} - ${mockBowl.city}, ${mockBowl.state}`,
        }),
      ).toBeInTheDocument();
      // "Choose...", mockBowl and the new bowl
      expect(screen.getAllByRole("option")).toHaveLength(3);
    });

    it("replaces the bowl of a tournament being edited", async () => {
      const { user } = renderForm({
        tmntFullData: withBowlTmntData(),
        parentForm: tmntFormParent.EDIT,
      });
      expect(bowlSelect()).toHaveValue(mockBowl.id);

      await addNewBowl(user);

      expect(bowlSelect()).toHaveDisplayValue(newBowlOption);
    });

    it("marks pending changes", async () => {
      const { user } = renderForm();

      await addNewBowl(user);

      expect(mockMarkPendingChanges).toHaveBeenCalledWith(true);
    });

    it("works when markPendingChanges is not provided", async () => {
      const user = userEvent.setup();
      render(
        <Provider store={makeStore()}>
          <TmntDataForm
            tmntProps={{
              tmntFullData: noBowlTmntData(),
              stage: SquadStage.DEFINE,
              parentForm: tmntFormParent.NEW,
            }}
          />
        </Provider>,
      );

      await addNewBowl(user);

      expect(bowlSelect()).toHaveDisplayValue(newBowlOption);
    });

    it("keeps what the user already typed in the tournament", async () => {
      const { user } = renderForm();
      await user.clear(nameInput());
      await user.type(nameInput(), "My Tmnt");

      await addNewBowl(user);

      expect(nameInput()).toHaveValue("My Tmnt");
    });

    it("clears the 'Bowl Name is required' error", async () => {
      const { user } = renderForm();
      await clickSaveTmnt(user);
      expect(screen.getByTestId("dangerBowlName")).toHaveTextContent(
        "Bowl Name is required",
      );

      await addNewBowl(user);

      expect(screen.getByTestId("dangerBowlName")).toBeEmptyDOMElement();
      expect(bowlSelect()).not.toHaveClass("is-invalid");
    });

    it("saves the tournament with the new bowl's id", async () => {
      const { user } = renderForm();

      await addNewBowl(user);
      // adding a bowl saves only the bowl
      expect(mockSaveTmnt).not.toHaveBeenCalled();
      await clickSaveTmnt(user);

      expect(mockSaveTmnt).toHaveBeenCalledTimes(1);
      expect(mockSaveTmnt).toHaveBeenCalledWith(
        expect.objectContaining({
          tmnt: expect.objectContaining({ bowl_id: savedBowlId() }),
        }),
      );
    });
  });

  describe("when no bowl is added", () => {
    it("Cancel closes the modal and keeps the selected bowl", async () => {
      const { user } = renderForm({ tmntFullData: withBowlTmntData() });

      const dialog = await openBowlModal(user);
      await typeNewBowl(user, dialog);
      await clickInModal(user, dialog, "Cancel");
      await expectModalClosed();

      expect(bowlSelect()).toHaveValue(mockBowl.id);
      expect(mockUpsertBowl).not.toHaveBeenCalled();
      expect(mockMarkPendingChanges).not.toHaveBeenCalled();
      // cancels only the bowl, not the tournament
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("starts blank again after a cancel", async () => {
      const { user } = renderForm();
      const firstDialog = await openBowlModal(user);
      await typeNewBowl(user, firstDialog);
      await clickInModal(user, firstDialog, "Cancel");
      await expectModalClosed();

      const dialog = await openBowlModal(user);

      expect(
        within(dialog).getByRole("textbox", { name: "Bowl Name" }),
      ).toHaveValue("");
    });

    it("a failed save shows the error in the modal and keeps the selected bowl", async () => {
      const message = "A bowl with this name, city and state already exists.";
      mockUpsertBowl.mockRejectedValue(new Error(message));
      const { user } = renderForm({ tmntFullData: withBowlTmntData() });

      const dialog = await openBowlModal(user);
      await typeNewBowl(user, dialog);
      await clickInModal(user, dialog, "Save");

      expect(await within(dialog).findByRole("alert")).toHaveTextContent(message);
      expect(bowlSelect()).toHaveValue(mockBowl.id);
      expect(mockMarkPendingChanges).not.toHaveBeenCalled();
    });
  });
});
