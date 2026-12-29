/**
 * @jest-environment jsdom
 */
import "@testing-library/jest-dom";
import React from "react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BowlsForm from "@/app/(private)/dataEntry/bowls/bowlsForm";
import bowlsReducer from "@/redux/features/bowls/bowlsSlice";
import { deleteBowl, upsertBowl } from "@/lib/db/bowls/dbBowls";
import { blankBowl } from "@/lib/db/initVals";
import type { bowlType } from "@/lib/types/types";

jest.mock("@/lib/syncfusion-license", () => ({}));
jest.mock("@/lib/db/bowls/dbBowls");
const mockedDeleteBowl = jest.mocked(deleteBowl);
const mockedUpsertBowl = jest.mocked(upsertBowl);

// Replaces the Syncfusion grid with a simple list and toolbar buttons.
// Clicking a bowl selects it; double-clicking calls recordDoubleClick.
jest.mock("@syncfusion/ej2-react-grids", () => {
  const { forwardRef, useImperativeHandle, useRef } =
    jest.requireActual<typeof import("react")>("react");
  const Empty = () => null;
  return {
    GridComponent: forwardRef(function MockGrid(props: any, ref) {
      const selected = useRef<unknown[]>([]);
      useImperativeHandle(ref, () => ({
        getSelectedRecords: () => selected.current,
      }));
      return (
        <div>
          {props.toolbar.map((item: any) => (
            <button key={item.id} onClick={() => props.toolbarClick({ item })}>
              {item.text}
            </button>
          ))}
          <ul>
            {props.dataSource.map((row: any) => (
              <li
                key={row.id}
                onClick={() => {
                  selected.current = [row];
                }}
                onDoubleClick={(e) =>
                  props.recordDoubleClick({ rowData: row, target: e.target })
                }
              >
                <span>{row.bowl_name}</span>
                <a href={row.url}>{row.url}</a>
              </li>
            ))}
          </ul>
        </div>
      );
    }),
    ColumnsDirective: Empty,
    ColumnDirective: Empty,
    Inject: Empty,
    Filter: {},
    Resize: {},
    Sort: {},
    Toolbar: {},
  };
});

const makeBowl = (num: number, bowl_name: string): bowlType => ({
  ...blankBowl,
  id: `bwl_0000000000000000000000000000000${num}`,
  bowl_name,
  city: "Reno",
  state: "NV",
  url: `https://www.bowl${num}.com`,
});
const alpha = makeBowl(1, "Alpha Lanes");
const beta = makeBowl(2, "Beta Bowl");

const renderForm = () =>
  render(
    <Provider store={configureStore({ reducer: { bowls: bowlsReducer } })}>
      <BowlsForm rows={[alpha, beta]} />
    </Provider>
  );

const clickButton = (user: ReturnType<typeof userEvent.setup>, name: string) =>
  user.click(screen.getByRole("button", { name }));

describe("BowlsForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedDeleteBowl.mockResolvedValue(1);
    mockedUpsertBowl.mockImplementation(async (b) => b);
  });

  it("should show the bowls", () => {
    renderForm();

    expect(screen.getByText("Alpha Lanes")).toBeInTheDocument();
    expect(screen.getByText("Beta Bowl")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("should open a blank modal when Add is clicked", async () => {
    const user = userEvent.setup();
    renderForm();

    await clickButton(user, "Add");

    expect(await screen.findByText("Add Bowl")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Bowl Name" })).toHaveValue("");
  });

  it("should open the selected bowl when Edit is clicked", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByText("Beta Bowl"));
    await clickButton(user, "Edit");

    expect(await screen.findByText("Edit Bowl")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Bowl Name" })).toHaveValue(
      "Beta Bowl"
    );
  });

  it("should open a bowl when it is double-clicked", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.dblClick(screen.getByText("Alpha Lanes"));

    expect(await screen.findByText("Edit Bowl")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Bowl Name" })).toHaveValue(
      "Alpha Lanes"
    );
  });

  it("should not open a bowl when its web page link is double-clicked", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.dblClick(screen.getByRole("link", { name: alpha.url }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("should close the modal after a save", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.dblClick(screen.getByText("Alpha Lanes"));
    await clickButton(user, "Save");

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    );
    expect(mockedUpsertBowl).toHaveBeenCalledWith(alpha);
  });

  it.each(["Edit", "Delete"])(
    "should ask the user to select a bowl when %s is clicked first",
    async (name) => {
      const user = userEvent.setup();
      renderForm();

      await clickButton(user, name);

      expect(await screen.findByText("No Bowl Selected")).toBeInTheDocument();
    }
  );

  describe("delete", () => {
    const openDelete = async (user: ReturnType<typeof userEvent.setup>) => {
      await user.click(screen.getByText("Alpha Lanes"));
      await clickButton(user, "Delete");
      return screen.findByRole("dialog");
    };

    it("should delete the selected bowl after Yes is clicked", async () => {
      const user = userEvent.setup();
      renderForm();

      const dialog = await openDelete(user);
      expect(dialog).toHaveTextContent("Do you want to delete Alpha Lanes?");
      expect(mockedDeleteBowl).not.toHaveBeenCalled();
      await user.click(within(dialog).getByRole("button", { name: "Yes" }));

      await waitFor(() =>
        expect(mockedDeleteBowl).toHaveBeenCalledWith(alpha.id)
      );
    });

    it("should not delete the bowl after No is clicked", async () => {
      const user = userEvent.setup();
      renderForm();

      const dialog = await openDelete(user);
      await user.click(within(dialog).getByRole("button", { name: "No" }));

      expect(mockedDeleteBowl).not.toHaveBeenCalled();
    });

    it("should show the server's message when a tournament uses the bowl", async () => {
      const message =
        "This bowl is used by 3 tournaments, so it can't be deleted.";
      mockedDeleteBowl.mockRejectedValue(new Error(message));
      const user = userEvent.setup();
      renderForm();

      const dialog = await openDelete(user);
      await user.click(within(dialog).getByRole("button", { name: "Yes" }));

      expect(await screen.findByText(message)).toBeInTheDocument();
    });
  });
});
