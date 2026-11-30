// test/app/components/layout/tmntLayout.test.tsx
// tests for src/components/layouts/TmntDataLayout.tsx

import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

/*********
 * Mocks *
 *********/

jest.mock("next/navigation", () => ({
  __esModule: true,
  useParams: jest.fn(),
}));

jest.mock("react-redux", () => ({
  __esModule: true,
  useDispatch: jest.fn(),
  useSelector: jest.fn(),
}));

// selectors read from the mock state built in each test
jest.mock("@/redux/features/tmntFullData/tmntFullDataSlice", () => ({
  __esModule: true,
  fetchTmntFullData: jest.fn(),
  selectTmntFullData: (state: MockState) => state.tmntFullData.tmntFullData,
  getTmntFullDataLoadStatus: (state: MockState) =>
    state.tmntFullData.loadStatus,
  getTmntFullDataError: (state: MockState) => state.tmntFullData.error,
}));

jest.mock("@/components/modal/waitModal", () => ({
  __esModule: true,
  default: ({ show, message }: { show: boolean; message: string }) =>
    show ? <div role="status">{message}</div> : null,
}));

// Imports after mocks
import TmntDataLayout from "@/components/layouts/TmntDataLayout";
import { useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { fetchTmntFullData } from "@/redux/features/tmntFullData/tmntFullDataSlice";

const mockUseParams = useParams as jest.Mock;
const mockUseDispatch = useDispatch as unknown as jest.Mock;
const mockUseSelector = useSelector as unknown as jest.Mock;
const mockFetchTmntFullData = fetchTmntFullData as unknown as jest.Mock;

/*************
 * Test data *
 *************/

type MockState = {
  tmntFullData: {
    tmntFullData: { tmnt: { id: string } } | null;
    loadStatus: string;
    error: string | null;
  };
};

const tmntId = "tmt_1";

let mockState: MockState;
const mockDispatch = jest.fn();

/***********
 * Helpers *
 ***********/

// what the store holds: which tournament (or none) and its load status
const setStore = (
  storedTmntId: string | null,
  loadStatus: string,
  error: string | null = null,
) => {
  mockState.tmntFullData = {
    tmntFullData: storedTmntId ? { tmnt: { id: storedTmntId } } : null,
    loadStatus,
    error,
  };
};

const page = <div data-testid="page">Page</div>;

const renderLayout = () => render(<TmntDataLayout>{page}</TmntDataLayout>);

/*********
 * Tests *
 *********/

describe("TmntDataLayout", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockState = {
      tmntFullData: { tmntFullData: null, loadStatus: "idle", error: null },
    };
    mockUseSelector.mockImplementation(
      (selector: (state: MockState) => unknown) => selector(mockState),
    );

    mockUseDispatch.mockReturnValue(mockDispatch);
    mockUseParams.mockReturnValue({ tmntId });

    mockFetchTmntFullData.mockImplementation((id: string) => ({
      type: "tmntFullData/fetchTmntFullData",
      payload: id,
    }));
  });

  describe("when the store does not hold this tournament", () => {
    it("fetches the tournament when the store is empty (page reload)", () => {
      renderLayout();

      expect(mockFetchTmntFullData).toHaveBeenCalledTimes(1);
      expect(mockFetchTmntFullData).toHaveBeenCalledWith(tmntId);
      expect(mockDispatch).toHaveBeenCalledWith({
        type: "tmntFullData/fetchTmntFullData",
        payload: tmntId,
      });
    });

    it("fetches the tournament when the store holds a different one (Back button)", () => {
      setStore("tmt_other", "succeeded");

      renderLayout();

      expect(mockFetchTmntFullData).toHaveBeenCalledWith(tmntId);
    });

    it("does not show the page for a different stored tournament", () => {
      setStore("tmt_other", "succeeded");

      renderLayout();

      expect(screen.queryByTestId("page")).not.toBeInTheDocument();
      expect(screen.getByRole("status")).toHaveTextContent(
        "Loading Tournament...",
      );
    });

    it.each(["idle", "loading"])(
      "shows the loading message and not the page while %s",
      (loadStatus) => {
        setStore(null, loadStatus);

        renderLayout();

        expect(screen.getByRole("status")).toHaveTextContent(
          "Loading Tournament...",
        );
        expect(screen.queryByTestId("page")).not.toBeInTheDocument();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      },
    );

    it("fetches only once, even after re-renders", () => {
      const { rerender } = renderLayout();

      setStore(null, "loading");
      rerender(<TmntDataLayout>{page}</TmntDataLayout>);
      rerender(<TmntDataLayout>{page}</TmntDataLayout>);

      expect(mockFetchTmntFullData).toHaveBeenCalledTimes(1);
    });
  });

  describe("when the URL has no tmntId", () => {
    it.each([
      ["params is null", null],
      ["tmntId is missing", {}],
      ["tmntId is empty", { tmntId: "" }],
    ])("does not fetch when %s", (_, params) => {
      mockUseParams.mockReturnValue(params);

      renderLayout();

      expect(mockFetchTmntFullData).not.toHaveBeenCalled();
      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("shows the loading message and not the page", () => {
      mockUseParams.mockReturnValue({});

      renderLayout();

      expect(screen.getByRole("status")).toHaveTextContent(
        "Loading Tournament...",
      );
      expect(screen.queryByTestId("page")).not.toBeInTheDocument();
    });
  });

  describe("when the store already holds this tournament", () => {
    it("shows the page right away", () => {
      setStore(tmntId, "succeeded");

      renderLayout();

      expect(screen.getByTestId("page")).toBeInTheDocument();
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("does not fetch it again", () => {
      setStore(tmntId, "succeeded");

      renderLayout();

      expect(mockFetchTmntFullData).not.toHaveBeenCalled();
      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("waits when this tournament is stored but its status is not succeeded", () => {
      setStore(tmntId, "loading");

      renderLayout();

      expect(screen.queryByTestId("page")).not.toBeInTheDocument();
      expect(screen.getByRole("status")).toBeInTheDocument();
    });
  });

  describe("after loading", () => {
    it("shows the page once the fetch succeeds", () => {
      const { rerender } = renderLayout();

      setStore(tmntId, "succeeded");
      rerender(<TmntDataLayout>{page}</TmntDataLayout>);

      expect(screen.getByTestId("page")).toBeInTheDocument();
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("keeps the page mounted when a page re-fetches the tournament", () => {
      setStore(tmntId, "succeeded");
      const { rerender } = renderLayout();
      const pageBefore = screen.getByTestId("page");

      // a page dispatches its own fetch: status goes back to loading
      setStore(tmntId, "loading");
      rerender(<TmntDataLayout>{page}</TmntDataLayout>);

      const pageAfter = screen.getByTestId("page");
      expect(pageAfter).toBe(pageBefore); // same element: not remounted
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("does not fetch again when a page re-fetches the tournament", () => {
      setStore(tmntId, "succeeded");
      const { rerender } = renderLayout();

      setStore(tmntId, "loading");
      rerender(<TmntDataLayout>{page}</TmntDataLayout>);
      setStore(tmntId, "succeeded");
      rerender(<TmntDataLayout>{page}</TmntDataLayout>);

      expect(mockFetchTmntFullData).not.toHaveBeenCalled();
    });

    it("keeps the page mounted when a page's re-fetch fails", () => {
      setStore(tmntId, "succeeded");
      const { rerender } = renderLayout();

      setStore(tmntId, "failed", "Network error");
      rerender(<TmntDataLayout>{page}</TmntDataLayout>);

      expect(screen.getByTestId("page")).toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  describe("when loading fails", () => {
    it("shows the error and not the page", () => {
      setStore(null, "failed", "Network error");

      renderLayout();

      expect(screen.getByRole("alert")).toHaveTextContent(
        "Could not load the tournament. Network error",
      );
      expect(screen.queryByTestId("page")).not.toBeInTheDocument();
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("shows the error without a message when there is none", () => {
      setStore(null, "failed");

      renderLayout();

      expect(screen.getByRole("alert")).toHaveTextContent(
        /^Could not load the tournament\.$/,
      );
    });
  });

  describe("when the tournament in the URL changes", () => {
    it("fetches the new tournament", () => {
      setStore(tmntId, "succeeded");
      const { rerender } = renderLayout();

      mockUseParams.mockReturnValue({ tmntId: "tmt_2" });
      rerender(<TmntDataLayout>{page}</TmntDataLayout>);

      expect(mockFetchTmntFullData).toHaveBeenCalledTimes(1);
      expect(mockFetchTmntFullData).toHaveBeenCalledWith("tmt_2");
    });

    it("hides the old tournament's page until the new one loads", () => {
      setStore(tmntId, "succeeded");
      const { rerender } = renderLayout();

      mockUseParams.mockReturnValue({ tmntId: "tmt_2" });
      rerender(<TmntDataLayout>{page}</TmntDataLayout>);

      expect(screen.queryByTestId("page")).not.toBeInTheDocument();
      expect(screen.getByRole("status")).toBeInTheDocument();

      setStore("tmt_2", "succeeded");
      rerender(<TmntDataLayout>{page}</TmntDataLayout>);

      expect(screen.getByTestId("page")).toBeInTheDocument();
    });
  });
});