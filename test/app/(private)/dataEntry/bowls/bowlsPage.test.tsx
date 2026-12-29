/**
 * @jest-environment jsdom
 */
// test/app/(private)/dataEntry/bowls/bowlsPage.test.tsx
// tests for src/app/(private)/dataEntry/bowls/page.tsx
import "@testing-library/jest-dom";
import React from "react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BowlsPage from "@/app/(private)/dataEntry/bowls/page";
import bowlsReducer, {
  removeBowl,
  saveBowl,
} from "@/redux/features/bowls/bowlsSlice";
import { deleteBowl, getBowls, upsertBowl } from "@/lib/db/bowls/dbBowls";
import { blankBowl } from "@/lib/db/initVals";
import type { bowlType } from "@/lib/types/types";

// Only the API calls are mocked, so these tests use the real bowls slice
jest.mock("@/lib/db/bowls/dbBowls");
const mockedGetBowls = jest.mocked(getBowls);
const mockedUpsertBowl = jest.mocked(upsertBowl);
const mockedDeleteBowl = jest.mocked(deleteBowl);

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

// The form and the modals have their own tests, so show only what the page
// passes to them.
jest.mock("@/app/(private)/dataEntry/bowls/bowlsForm", () => ({
  __esModule: true,
  default: ({ rows }: { rows: bowlType[] }) => (
    <ul aria-label="bowls form">
      {rows.map((row) => (
        <li key={row.id}>{row.bowl_name}</li>
      ))}
    </ul>
  ),
}));
jest.mock("@/components/modal/waitModal", () => ({
  __esModule: true,
  default: ({ show, message }: { show: boolean; message: string }) =>
    show ? <div role="status">{message}</div> : null,
}));
jest.mock("@/components/modal/errorModal", () => ({
  __esModule: true,
  default: (props: {
    show: boolean;
    title: string;
    message: string;
    onCancel: () => void;
  }) =>
    props.show ? (
      <div role="alert">
        <h4>{props.title}</h4>
        <p>{props.message}</p>
        <button onClick={props.onCancel}>OK</button>
      </div>
    ) : null,
}));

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

const renderPage = () => {
  const store = configureStore({ reducer: { bowls: bowlsReducer } });
  render(
    <Provider store={store}>
      <BowlsPage />
    </Provider>
  );
  return { store };
};

const findForm = () => screen.findByRole("list", { name: "bowls form" });
const queryForm = () => screen.queryByRole("list", { name: "bowls form" });
const bowlNames = () =>
  screen.queryAllByRole("listitem").map((item) => item.textContent);

describe("BowlsPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGetBowls.mockResolvedValue([alpha, beta]);
  });

  describe("loading", () => {
    it("should show the wait message until the bowls load", async () => {
      let finishLoad: (bowls: bowlType[]) => void = () => {};
      mockedGetBowls.mockReturnValue(
        new Promise((resolve) => {
          finishLoad = resolve;
        })
      );
      renderPage();

      expect(screen.getByRole("status")).toHaveTextContent("Loading bowls...");
      expect(queryForm()).not.toBeInTheDocument();

      await act(async () => finishLoad([alpha, beta]));

      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      expect(await findForm()).toBeInTheDocument();
    });

    it("should get the bowls once", async () => {
      renderPage();
      await findForm();

      expect(mockedGetBowls).toHaveBeenCalledTimes(1);
    });
  });

  describe("loaded", () => {
    it("should show the heading and pass the bowls to the form", async () => {
      renderPage();
      await findForm();

      expect(screen.getByRole("heading", { name: "Bowls" })).toBeInTheDocument();
      expect(bowlNames()).toEqual(["Alpha Lanes", "Beta Bowl"]);
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("should show the form when there are no bowls, so one can be added", async () => {
      mockedGetBowls.mockResolvedValue([]);
      renderPage();

      expect(await findForm()).toBeInTheDocument();
      expect(bowlNames()).toEqual([]);
    });

    it("should update the form after a bowl is saved", async () => {
      const newBowl = makeBowl(3, "Apple Bowl");
      mockedUpsertBowl.mockResolvedValue(newBowl);
      const { store } = renderPage();
      await findForm();

      await act(async () => {
        await store.dispatch(saveBowl(newBowl));
      });

      expect(bowlNames()).toEqual(["Alpha Lanes", "Apple Bowl", "Beta Bowl"]);
    });

    it("should update the form after a bowl is deleted", async () => {
      mockedDeleteBowl.mockResolvedValue(1);
      const { store } = renderPage();
      await findForm();

      await act(async () => {
        await store.dispatch(removeBowl(alpha.id));
      });

      expect(bowlNames()).toEqual(["Beta Bowl"]);
    });

    it("should keep showing the form when a save fails", async () => {
      // the form shows save errors. The page only shows load errors.
      mockedUpsertBowl.mockRejectedValue(new Error("save failed"));
      const { store } = renderPage();
      await findForm();

      await act(async () => {
        await store.dispatch(saveBowl(alpha));
      });

      expect(queryForm()).toBeInTheDocument();
      expect(bowlNames()).toEqual(["Alpha Lanes", "Beta Bowl"]);
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  describe("load error", () => {
    beforeEach(() => {
      mockedGetBowls.mockRejectedValue(new Error("connection failed"));
    });

    it("should show the error and not the form", async () => {
      renderPage();

      const alert = await screen.findByRole("alert");
      expect(alert).toHaveTextContent("Error Loading Bowls");
      expect(alert).toHaveTextContent("Error: connection failed");
      expect(queryForm()).not.toBeInTheDocument();
    });

    it("should go to the home page when the error is closed", async () => {
      const user = userEvent.setup();
      renderPage();

      await user.click(await screen.findByRole("button", { name: "OK" }));

      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith("/");
    });
  });
});
