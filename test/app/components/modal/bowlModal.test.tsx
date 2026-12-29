/**
 * @jest-environment jsdom
 */
import "@testing-library/jest-dom";
import React from "react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BowlModal from "@/components/modal/bowlModal";
import bowlsReducer from "@/redux/features/bowls/bowlsSlice";
import { upsertBowl } from "@/lib/db/bowls/dbBowls";
import { blankBowl } from "@/lib/db/initVals";
import type { bowlType } from "@/lib/types/types";

jest.mock("@/lib/db/bowls/dbBowls");
const mockedUpsertBowl = jest.mocked(upsertBowl);

const bowl: bowlType = {
  ...blankBowl,
  id: "bwl_00000000000000000000000000000001",
  bowl_name: "Alpha Lanes",
  city: "Reno",
  state: "NV",
  url: "https://www.alpha.com",
};

const onSaved = jest.fn();
const onCancel = jest.fn();

const renderModal = (bowlToEdit: bowlType | null, show = true) =>
  render(
    <Provider store={configureStore({ reducer: { bowls: bowlsReducer } })}>
      <BowlModal
        show={show}
        bowl={bowlToEdit}
        onSaved={onSaved}
        onCancel={onCancel}
      />
    </Provider>
  );

const nameBox = () => screen.getByRole("textbox", { name: "Bowl Name" });
const cityBox = () => screen.getByRole("textbox", { name: "City" });
const stateBox = () => screen.getByRole("textbox", { name: "State" });
const urlBox = () => screen.getByRole("textbox", { name: "Web Page" });
const saveButton = () => screen.getByRole("button", { name: "Save" });

describe("BowlModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedUpsertBowl.mockImplementation(async (b) => b);
  });

  describe("render", () => {
    it("should show nothing when show is false", () => {
      renderModal(null, false);

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("should show blank fields when adding a bowl", () => {
      renderModal(null);

      expect(screen.getByText("Add Bowl")).toBeInTheDocument();
      expect(nameBox()).toHaveValue("");
      expect(cityBox()).toHaveValue("");
      expect(stateBox()).toHaveValue("");
      expect(urlBox()).toHaveValue("");
    });

    it("should show the bowl when editing", () => {
      renderModal(bowl);

      expect(screen.getByText("Edit Bowl")).toBeInTheDocument();
      expect(nameBox()).toHaveValue("Alpha Lanes");
      expect(cityBox()).toHaveValue("Reno");
      expect(stateBox()).toHaveValue("NV");
      expect(urlBox()).toHaveValue("https://www.alpha.com");
    });
  });

  describe("validation", () => {
    it("should show an error for each blank field, and not save", async () => {
      const user = userEvent.setup();
      renderModal(null);

      await user.click(saveButton());

      expect(screen.getByText("Bowl Name is required.")).toBeInTheDocument();
      expect(screen.getByText("City is required.")).toBeInTheDocument();
      expect(screen.getByText("State is required.")).toBeInTheDocument();
      expect(screen.getByText("Web Page is required.")).toBeInTheDocument();
      expect(mockedUpsertBowl).not.toHaveBeenCalled();
      expect(onSaved).not.toHaveBeenCalled();
    });

    it.each(["www.alpha.com", "ftp://alpha.com", "javascript:alert(1)"])(
      "should not save web page '%s'",
      async (url) => {
        const user = userEvent.setup();
        renderModal(bowl);

        await user.clear(urlBox());
        await user.type(urlBox(), url);
        await user.click(saveButton());

        expect(urlBox()).toBeInvalid();
        expect(screen.getByText(/Enter the full address/)).toBeInTheDocument();
        expect(mockedUpsertBowl).not.toHaveBeenCalled();
      }
    );

    it("should clear a field's error when the user types in it", async () => {
      const user = userEvent.setup();
      renderModal(null);
      await user.click(saveButton());

      await user.type(nameBox(), "B");

      expect(
        screen.queryByText("Bowl Name is required.")
      ).not.toBeInTheDocument();
      expect(screen.getByText("City is required.")).toBeInTheDocument();
    });
  });

  describe("save", () => {
    it("should save an edited bowl with the same id", async () => {
      const user = userEvent.setup();
      renderModal(bowl);

      await user.clear(cityBox());
      await user.type(cityBox(), "Sparks");
      await user.click(saveButton());

      const expected = { ...bowl, city: "Sparks" };
      await waitFor(() => expect(onSaved).toHaveBeenCalledWith(expected));
      expect(mockedUpsertBowl).toHaveBeenCalledTimes(1);
      expect(mockedUpsertBowl).toHaveBeenCalledWith(expected);
    });

    it("should save a new bowl with a new bowl id, using the Enter key", async () => {
      const user = userEvent.setup();
      renderModal(null);

      await user.type(nameBox(), "Beta Bowl");
      await user.type(cityBox(), "Reno");
      await user.type(stateBox(), "NV");
      await user.type(urlBox(), "https://www.beta.com{Enter}");

      await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
      expect(mockedUpsertBowl).toHaveBeenCalledWith({
        ...blankBowl,
        id: expect.stringMatching(/^bwl_[a-f0-9]{32}$/),
        bowl_name: "Beta Bowl",
        city: "Reno",
        state: "NV",
        url: "https://www.beta.com",
      });
    });

    it("should show the server's message and stay open when the save fails", async () => {
      const message = "A bowl with this name, city and state already exists.";
      mockedUpsertBowl.mockRejectedValue(new Error(message));
      const user = userEvent.setup();
      renderModal(bowl);

      await user.click(saveButton());

      expect(await screen.findByRole("alert")).toHaveTextContent(message);
      expect(onSaved).not.toHaveBeenCalled();
      // what the user typed is still there, and can be saved again
      expect(nameBox()).toHaveValue("Alpha Lanes");
      expect(saveButton()).toBeEnabled();
    });

    it("should disable the buttons while saving", async () => {
      let finishSave: (b: bowlType) => void = () => {};
      mockedUpsertBowl.mockReturnValue(
        new Promise((resolve) => {
          finishSave = resolve;
        })
      );
      const user = userEvent.setup();
      renderModal(bowl);

      await user.click(saveButton());

      expect(screen.getByRole("button", { name: "Saving..." })).toBeDisabled();
      expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();

      finishSave(bowl);
      await waitFor(() => expect(onSaved).toHaveBeenCalledWith(bowl));
    });

    it("should not submit a form that the modal was opened from", async () => {
      const onOuterSubmit = jest.fn();
      const user = userEvent.setup();
      render(
        <Provider store={configureStore({ reducer: { bowls: bowlsReducer } })}>
          <form onSubmit={onOuterSubmit}>
            <BowlModal
              show={true}
              bowl={bowl}
              onSaved={onSaved}
              onCancel={onCancel}
            />
          </form>
        </Provider>
      );

      await user.click(saveButton());

      await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
      expect(onOuterSubmit).not.toHaveBeenCalled();
    });
  });

  it.each(["Cancel", "Close"])(
    "should call onCancel and not save when %s is clicked",
    async (name) => {
      const user = userEvent.setup();
      renderModal(bowl);

      await user.click(screen.getByRole("button", { name }));

      expect(onCancel).toHaveBeenCalledTimes(1);
      expect(mockedUpsertBowl).not.toHaveBeenCalled();
    }
  );
});
