// test/app/(private)/user/tmnts/userTmnts.test.tsx
// tests for src/app/(private)/user/tmnts/page.tsx
import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useDispatch } from "react-redux";
import UserTmntsPage from "@/app/(private)/user/tmnts/page";
import { fetchUserTmnts } from "@/redux/features/userTmnts/userTmntsSlice";
import { fetchBowls } from "@/redux/features/bowls/bowlsSlice";
import type { userTmntsListType } from "@/lib/types/types";
import { SquadStage } from "@prisma/client";

type mockStateType = {
  userTmnts: userTmntsListType[];
  userTmntsStatus: string;
  userTmntsError: string | undefined;
  bowlsStatus: string;
  bowlsError: string | undefined;
};

// what the mocked selectors read. Each test sets the values it needs
let mockState: mockStateType;

jest.mock("react-redux", () => ({
  useDispatch: jest.fn(),
  useSelector: (selector: (state: unknown) => unknown) => selector(mockState),
}));

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
}));

jest.mock("next-auth/react", () => ({
  useSession: jest.fn(),
}));

jest.mock("@/redux/features/userTmnts/userTmntsSlice", () => ({
  fetchUserTmnts: jest.fn((userId: string) => ({
    type: "fetchUserTmnts",
    payload: userId,
  })),
  selectUserTmnts: (state: mockStateType) => state.userTmnts,
  getUserTmntStatus: (state: mockStateType) => state.userTmntsStatus,
  getUserTmntError: (state: mockStateType) => state.userTmntsError,
}));

jest.mock("@/redux/features/bowls/bowlsSlice", () => ({
  fetchBowls: jest.fn(() => ({ type: "fetchBowls" })),
  getBowlsLoadStatus: (state: mockStateType) => state.bowlsStatus,
  getBowlsError: (state: mockStateType) => state.bowlsError,
}));

jest.mock("@/components/modal/waitModal", () => ({
  __esModule: true,
  default: ({ show, message }: { show: boolean; message: string }) =>
    show ? <div data-testid="waitModal">{message}</div> : null,
}));

jest.mock("@/components/modal/errorModal", () => ({
  __esModule: true,
  default: ({
    show,
    title,
    message,
    onCancel,
  }: {
    show: boolean;
    title: string;
    message: string;
    onCancel: () => void;
  }) =>
    show ? (
      <div data-testid="errorModal">
        <h2>{title}</h2>
        <p>{message}</p>
        <button onClick={onCancel}>OK</button>
      </div>
    ) : null,
}));

// the grid has its own tests. Here, only check the rows passed to it
jest.mock("@/app/(private)/user/tmnts/userTmntsForm", () => ({
  __esModule: true,
  default: ({ rows }: { rows: userTmntsListType[] }) => (
    <ul data-testid="userTmntsForm">
      {rows.map((row) => (
        <li key={row.id}>{`${row.tmnt_name}: ${row.stage}`}</li>
      ))}
    </ul>
  ),
}));

const userId = "usr_1";

const bowl = {
  bowl_name: "Earl Anthony's Dublin Bowl",
  city: "Dublin",
  state: "CA",
  url: "https://www.earlanthonysdublinbowl.com",
};

const mockUserTmnts: userTmntsListType[] = [
  {
    id: "tmt_1",
    user_id: userId,
    tmnt_name: "Gold Pin",
    start_date_str: "2026-08-19",
    bowl,
    stage: SquadStage.ENTRIES,
  },
  {
    id: "tmt_2",
    user_id: userId,
    tmnt_name: "New Year's Eve 6 Gamer",
    start_date_str: "2023-12-31",
    bowl,
    stage: SquadStage.FINISHED,
  },
];

const mockDispatch = jest.fn();
const mockPush = jest.fn();

const mockSession = (id: string | undefined) => {
  (useSession as jest.Mock).mockReturnValue({
    data: id === undefined ? null : { user: { id } },
  });
};

const expectOnlyWaitModal = () => {
  expect(screen.getByTestId("waitModal")).toHaveTextContent(
    "Loading tournaments...",
  );
  expect(screen.queryByTestId("errorModal")).not.toBeInTheDocument();
  expect(screen.queryByTestId("userTmntsForm")).not.toBeInTheDocument();
};

const expectOnlyErrorModal = (title: string, message: string) => {
  expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
  expect(screen.getByText(message)).toBeInTheDocument();
  expect(screen.getAllByTestId("errorModal")).toHaveLength(1);
  expect(screen.queryByTestId("waitModal")).not.toBeInTheDocument();
  expect(screen.queryByTestId("userTmntsForm")).not.toBeInTheDocument();
};

describe("UserTmntsPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useDispatch as unknown as jest.Mock).mockReturnValue(mockDispatch);
    (useRouter as jest.Mock).mockReturnValue({ push: mockPush });
    mockSession(userId);
    mockState = {
      userTmnts: mockUserTmnts,
      userTmntsStatus: "succeeded",
      userTmntsError: "",
      bowlsStatus: "succeeded",
      bowlsError: "",
    };
  });

  describe("fetch data", () => {
    it("fetches the logged in user's tournaments once", () => {
      const { rerender } = render(<UserTmntsPage />);
      rerender(<UserTmntsPage />);

      expect(fetchUserTmnts).toHaveBeenCalledTimes(1);
      expect(fetchUserTmnts).toHaveBeenCalledWith(userId);
      expect(mockDispatch).toHaveBeenCalledWith({
        type: "fetchUserTmnts",
        payload: userId,
      });
    });

    it("fetches the bowls once", () => {
      const { rerender } = render(<UserTmntsPage />);
      rerender(<UserTmntsPage />);

      expect(fetchBowls).toHaveBeenCalledTimes(1);
      expect(mockDispatch).toHaveBeenCalledWith({ type: "fetchBowls" });
    });

    it("does not fetch tournaments when there is no session", () => {
      mockSession(undefined);
      render(<UserTmntsPage />);

      expect(fetchUserTmnts).not.toHaveBeenCalled();
      expect(fetchBowls).toHaveBeenCalledTimes(1);
    });

    it("fetches tournaments when the session finishes loading", () => {
      mockSession(undefined);
      const { rerender } = render(<UserTmntsPage />);
      expect(fetchUserTmnts).not.toHaveBeenCalled();

      mockSession(userId);
      rerender(<UserTmntsPage />);

      expect(fetchUserTmnts).toHaveBeenCalledTimes(1);
      expect(fetchUserTmnts).toHaveBeenCalledWith(userId);
      expect(fetchBowls).toHaveBeenCalledTimes(1); // not fetched again
    });

    it("fetches tournaments again when the user changes", () => {
      const { rerender } = render(<UserTmntsPage />);

      mockSession("usr_2");
      rerender(<UserTmntsPage />);

      expect(fetchUserTmnts).toHaveBeenCalledTimes(2);
      expect(fetchUserTmnts).toHaveBeenLastCalledWith("usr_2");
    });
  });

  describe("loading", () => {
    it.each(["idle", "loading"])(
      "shows only the wait modal when the tournaments status is %s",
      (status) => {
        mockState.userTmntsStatus = status;
        render(<UserTmntsPage />);

        expectOnlyWaitModal();
      },
    );

    it.each(["idle", "loading"])(
      "shows only the wait modal when the bowls status is %s",
      (status) => {
        mockState.bowlsStatus = status;
        render(<UserTmntsPage />);

        expectOnlyWaitModal();
      },
    );
  });

  describe("loading errors", () => {
    it("shows the error when the tournaments did not load", () => {
      mockState.userTmntsStatus = "failed";
      mockState.userTmntsError = "tmnts network error";
      render(<UserTmntsPage />);

      expectOnlyErrorModal(
        "Error Loading Tournaments",
        "Error: tmnts network error",
      );
    });

    it("shows the error when the bowls did not load", () => {
      mockState.bowlsStatus = "failed";
      mockState.bowlsError = "bowls network error";
      render(<UserTmntsPage />);

      expectOnlyErrorModal("Error Loading Bowls", "Error: bowls network error");
    });

    it("shows only the tournaments error when both did not load", () => {
      mockState.userTmntsStatus = "failed";
      mockState.userTmntsError = "tmnts network error";
      mockState.bowlsStatus = "failed";
      mockState.bowlsError = "bowls network error";
      render(<UserTmntsPage />);

      expectOnlyErrorModal(
        "Error Loading Tournaments",
        "Error: tmnts network error",
      );
    });

    it("shows the tournaments error while the bowls are still loading", () => {
      mockState.userTmntsStatus = "failed";
      mockState.userTmntsError = "tmnts network error";
      mockState.bowlsStatus = "loading";
      render(<UserTmntsPage />);

      expectOnlyErrorModal(
        "Error Loading Tournaments",
        "Error: tmnts network error",
      );
    });

    it("shows the bowls error while the tournaments are still loading", () => {
      mockState.userTmntsStatus = "loading";
      mockState.bowlsStatus = "failed";
      mockState.bowlsError = "bowls network error";
      render(<UserTmntsPage />);

      expectOnlyErrorModal("Error Loading Bowls", "Error: bowls network error");
    });

    it("goes to the home page when the tournaments error is closed", () => {
      mockState.userTmntsStatus = "failed";
      render(<UserTmntsPage />);
      expect(mockPush).not.toHaveBeenCalled();

      fireEvent.click(screen.getByRole("button", { name: "OK" }));

      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith("/");
    });

    it("goes to the home page when the bowls error is closed", () => {
      mockState.bowlsStatus = "failed";
      render(<UserTmntsPage />);
      expect(mockPush).not.toHaveBeenCalled();

      fireEvent.click(screen.getByRole("button", { name: "OK" }));

      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith("/");
    });
  });

  describe("loaded", () => {
    it("shows the heading and passes the tournaments, with their stage, to the grid", () => {
      render(<UserTmntsPage />);

      expect(
        screen.getByRole("heading", { name: "Tournaments" }),
      ).toBeInTheDocument();
      const rows = screen
        .getAllByRole("listitem")
        .map((item) => item.textContent);
      expect(rows).toEqual([
        "Gold Pin: ENTRIES",
        "New Year's Eve 6 Gamer: FINISHED",
      ]);
      expect(screen.queryByTestId("waitModal")).not.toBeInTheDocument();
      expect(screen.queryByTestId("errorModal")).not.toBeInTheDocument();
    });

    it("shows an empty grid when the user has no tournaments", () => {
      mockState.userTmnts = [];
      render(<UserTmntsPage />);

      expect(screen.getByTestId("userTmntsForm")).toBeInTheDocument();
      expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    });

    it("removes a deleted tournament from the grid", () => {
      const { rerender } = render(<UserTmntsPage />);
      expect(screen.getByText("Gold Pin: ENTRIES")).toBeInTheDocument();

      // deleting a tournament removes it from redux
      mockState = { ...mockState, userTmnts: [mockUserTmnts[1]] };
      rerender(<UserTmntsPage />);

      expect(screen.queryByText("Gold Pin: ENTRIES")).not.toBeInTheDocument();
      expect(
        screen.getByText("New Year's Eve 6 Gamer: FINISHED"),
      ).toBeInTheDocument();
    });

    it("keeps showing the grid when a delete fails", () => {
      // a failed delete sets the slice's error, but not its status
      mockState.userTmntsError =
        "deleteTmnt failed: Request failed with status code 500";
      render(<UserTmntsPage />);

      expect(screen.getByTestId("userTmntsForm")).toBeInTheDocument();
      expect(screen.queryByTestId("errorModal")).not.toBeInTheDocument();
    });
  });
});
