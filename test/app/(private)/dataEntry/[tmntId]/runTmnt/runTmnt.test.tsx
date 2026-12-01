// test/app/(private)/dataEntry/[tmntId]/runTmnt/runTmnt.test.tsx
// Tests for src/app/(private)/dataEntry/[tmntId]/runTmnt/page.tsx
//
// dataEntry/[tmntId]/layout.tsx fetches the tournament, shows its loading
// state and errors, and renders the page only after the route tournament
// has loaded. The page is rendered here without the layout: each test puts
// the state the layout would leave behind into a real tmntFullData store.
// The page itself only reads the squad stage.

import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { SquadStage } from "@prisma/client";
import { cloneDeep } from "lodash";
import tmntFullDataReducer, {
  fetchTmntFullData,
} from "@/redux/features/tmntFullData/tmntFullDataSlice";
import RunTmntPage from "@/app/(private)/dataEntry/[tmntId]/runTmnt/page";
import { getSquadStage } from "@/app/(private)/dataEntry/tmntForm/tmntTools";
import { tmntFormParent } from "@/lib/enums/enums";
import type { tmntFormDataType, tmntFullType } from "@/lib/types/types";
import type { ioStatusType } from "@/redux/statusTypes";
import { mockTmntFullData } from "../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";

// ---- mocks ----

const mockUseParams = jest.fn();
const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useParams: () => mockUseParams(),
  useRouter: () => ({ push: mockPush }),
}));

jest.mock("next/link", () => ({
  __esModule: true,
  default: ({
    href,
    children,
    ...rest
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
    children: React.ReactNode;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

// keep the real reducer and selectors; replace the fetch thunk with one
// that does nothing. The page should never dispatch it (the layout does),
// and the tests check that.
jest.mock("@/redux/features/tmntFullData/tmntFullDataSlice", () => ({
  __esModule: true,
  ...jest.requireActual("@/redux/features/tmntFullData/tmntFullDataSlice"),
  fetchTmntFullData: jest.fn(() => () => undefined),
}));
const mockFetch = fetchTmntFullData as unknown as jest.Mock;

jest.mock("@/app/(private)/dataEntry/tmntForm/tmntTools", () => ({
  __esModule: true,
  ...jest.requireActual("@/app/(private)/dataEntry/tmntForm/tmntTools"),
  getSquadStage: jest.fn(),
}));
const mockGetSquadStage = getSquadStage as jest.Mock;

// the form has its own tests; record the props it gets
const mockFormProps: { last?: { tmntProps: tmntFormDataType } } = {};
jest.mock("@/app/(private)/dataEntry/tmntForm/tmntForm", () => ({
  __esModule: true,
  default: (props: { tmntProps: tmntFormDataType }) => {
    mockFormProps.last = props;
    return <div data-testid="TmntDataFormMock" />;
  },
}));

jest.mock("@/components/modal/waitModal", () => ({
  __esModule: true,
  default: ({ show, message }: { show: boolean; message: string }) => (
    <div data-testid="WaitModalMock" data-show={String(!!show)}>
      {message}
    </div>
  ),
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
      <div role="dialog" aria-label={title}>
        <div>{message}</div>
        <button type="button" onClick={onCancel}>
          OK
        </button>
      </div>
    ) : null,
}));

// the option menus have their own tests; expose their props and onClose
type OptionsProps = { show: boolean; stage: SquadStage; onClose: () => void };
const mockOptionsProps: { prize?: OptionsProps & { fullTmntData: tmntFullType }; reports?: OptionsProps & { tmntId: string } } = {};
jest.mock("@/components/prizeFunds/prizeFundOptions", () => ({
  __esModule: true,
  default: (props: OptionsProps & { fullTmntData: tmntFullType }) => {
    mockOptionsProps.prize = props;
    return props.show ? (
      <button type="button" onClick={props.onClose}>
        Close prize funds
      </button>
    ) : null;
  },
}));

jest.mock("@/app/(private)/reports/[tmntId]/components/reportOptions", () => ({
  __esModule: true,
  default: (props: OptionsProps & { tmntId: string }) => {
    mockOptionsProps.reports = props;
    return props.show ? (
      <button type="button" onClick={props.onClose}>
        Close reports
      </button>
    ) : null;
  },
}));

// ---- helpers ----

const tmntId = mockTmntFullData.tmnt.id;
const firstSquadId = mockTmntFullData.squads[0].id;

// starts from the slice's real initial state, so new slice fields are present
const makeStore = (
  loadStatus: ioStatusType,
  tmntFullData: tmntFullType = mockTmntFullData,
  error = "",
) => {
  const init = tmntFullDataReducer(undefined, { type: "@@test/init" });
  return configureStore({
    reducer: { tmntFullData: tmntFullDataReducer },
    preloadedState: {
      tmntFullData: { ...init, tmntFullData, loadStatus, error },
    },
  });
};

const renderPage = (store = makeStore("succeeded" as ioStatusType)) => {
  const user = userEvent.setup();
  render(
    <Provider store={store}>
      <RunTmntPage />
    </Provider>,
  );
  return { user };
};

// renders a loaded tournament and waits until the page content is shown
const renderLoaded = async (stage: SquadStage = SquadStage.DEFINE) => {
  mockGetSquadStage.mockResolvedValue(stage);
  const { user } = renderPage();
  await screen.findByRole("heading", { level: 2, name: /^run tournament$/i });
  return { user };
};

/** The tournament left in the store from before; not the route's. */
const makeOtherTmnt = (): tmntFullType => {
  const otherTmnt = cloneDeep(mockTmntFullData);
  otherTmnt.tmnt.id = "tmt_00000000000000000000000000000000";
  return otherTmnt;
};

const waitModal = () => screen.getByTestId("WaitModalMock");
const queryHeading = () =>
  screen.queryByRole("heading", { level: 2, name: /^run tournament$/i });

beforeEach(() => {
  jest.clearAllMocks();
  delete mockFormProps.last;
  delete mockOptionsProps.prize;
  delete mockOptionsProps.reports;
  mockUseParams.mockReturnValue({ tmntId });
  mockGetSquadStage.mockResolvedValue(SquadStage.DEFINE);
});

// ---- tests ----

describe("RunTmntPage", () => {
  describe("fetching", () => {
    it("does not fetch the tournament; the layout does", async () => {
      await renderLoaded();

      expect(mockFetch).not.toHaveBeenCalled();
    });

    it("does not fetch the tournament when the store holds a different one", () => {
      renderPage(makeStore("succeeded" as ioStatusType, makeOtherTmnt()));

      expect(mockFetch).not.toHaveBeenCalled();
    });

    it("does not fetch when the URL has no tournament id", () => {
      mockUseParams.mockReturnValue({});
      renderPage();

      expect(mockFetch).not.toHaveBeenCalled();
      expect(mockGetSquadStage).not.toHaveBeenCalled();
    });
  });

  describe("tournament state from the layout", () => {
    it("leaves the tournament loading state to the layout", () => {
      renderPage(makeStore("loading" as ioStatusType, makeOtherTmnt()));

      expect(waitModal()).toHaveAttribute("data-show", "false");
      expect(queryHeading()).not.toBeInTheDocument();
      expect(mockGetSquadStage).not.toHaveBeenCalled();
    });

    it("leaves tournament errors to the layout", () => {
      renderPage(
        makeStore("failed" as ioStatusType, makeOtherTmnt(), "Tournament not found"),
      );

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(screen.queryByText(/Tournament not found/)).not.toBeInTheDocument();
      expect(waitModal()).toHaveAttribute("data-show", "false");
      expect(queryHeading()).not.toBeInTheDocument();
    });

    // e.g. the layout refetching the same tournament: the page keeps working
    it("shows the page when the route tournament is in the store, whatever its load status", async () => {
      mockGetSquadStage.mockResolvedValue(SquadStage.DEFINE);
      renderPage(makeStore("loading" as ioStatusType));

      expect(
        await screen.findByRole("heading", { level: 2, name: /^run tournament$/i }),
      ).toBeInTheDocument();
      expect(mockGetSquadStage).toHaveBeenCalledWith(firstSquadId);
    });
  });

  describe("loading the stage", () => {
    it("keeps the wait modal up until the stage is read", async () => {
      let finishStage: (s: SquadStage) => void = () => {};
      mockGetSquadStage.mockReturnValue(
        new Promise((res) => {
          finishStage = res;
        }),
      );
      renderPage();

      expect(waitModal()).toHaveAttribute("data-show", "true");
      expect(queryHeading()).not.toBeInTheDocument();

      finishStage(SquadStage.DEFINE);

      expect(
        await screen.findByRole("heading", { name: /^run tournament$/i }),
      ).toBeInTheDocument();
      expect(waitModal()).toHaveAttribute("data-show", "false");
    });

    it("shows a stage error, and hides the wait modal, when the stage can't be read", async () => {
      mockGetSquadStage.mockRejectedValue(new Error("db down"));
      renderPage();

      expect(await screen.findByText("Stage error: db down")).toBeInTheDocument();
      expect(waitModal()).toHaveAttribute("data-show", "false");
      expect(mockFormProps.last?.tmntProps.stage).toBe(SquadStage.ERROR);
    });

    it("shows 'Tournament has no squad' without reading a stage", async () => {
      const noSquads = cloneDeep(mockTmntFullData);
      noSquads.squads = [];
      renderPage(makeStore("succeeded" as ioStatusType, noSquads));

      expect(
        await screen.findByText("Stage error: Tournament has no squad"),
      ).toBeInTheDocument();
      expect(mockGetSquadStage).not.toHaveBeenCalled();
      expect(waitModal()).toHaveAttribute("data-show", "false");
    });

    // the store keeps the last tournament loaded. The layout prevents this
    // in the app; the page's own check is tested here.
    it("shows nothing from a different tournament left in the store", () => {
      renderPage(makeStore("succeeded" as ioStatusType, makeOtherTmnt()));

      expect(queryHeading()).not.toBeInTheDocument();
      expect(screen.queryByTestId("TmntDataFormMock")).not.toBeInTheDocument();
      expect(mockGetSquadStage).not.toHaveBeenCalled();
      expect(waitModal()).toHaveAttribute("data-show", "false");
    });
  });

  describe("when loaded", () => {
    it("reads the stage of the first squad", async () => {
      await renderLoaded();

      expect(mockGetSquadStage).toHaveBeenCalledWith(firstSquadId);
    });

    it("passes the tournament, its stage and RUN to the form", async () => {
      await renderLoaded(SquadStage.ENTRIES);

      expect(mockFormProps.last?.tmntProps).toEqual({
        tmntFullData: mockTmntFullData,
        stage: SquadStage.ENTRIES,
        parentForm: tmntFormParent.RUN,
      });
    });

    it("renders the Back to list link and the action buttons", async () => {
      await renderLoaded();

      expect(screen.getByRole("link", { name: /back to list/i })).toHaveAttribute(
        "href",
        "/user/tmnts",
      );
      for (const name of [/^edit players$/i, /^enter scores$/i, /^prize funds$/i, /^reports$/i]) {
        expect(screen.getByRole("button", { name })).toBeEnabled();
      }
      expect(screen.getByRole("button", { name: /^finalize$/i })).toBeDisabled();
    });

    it("passes the stage to the prize fund and report menus", async () => {
      await renderLoaded(SquadStage.SCORES);

      expect(mockOptionsProps.prize?.stage).toBe(SquadStage.SCORES);
      expect(mockOptionsProps.prize?.fullTmntData).toEqual(mockTmntFullData);
      expect(mockOptionsProps.reports?.stage).toBe(SquadStage.SCORES);
      expect(mockOptionsProps.reports?.tmntId).toBe(tmntId);
    });
  });

  describe("Edit Players", () => {
    it.each([SquadStage.DEFINE, SquadStage.ENTRIES, SquadStage.SCORES])(
      "goes to the edit players page (stage %s)",
      async (stage) => {
        const { user } = await renderLoaded(stage);

        await user.click(screen.getByRole("button", { name: /^edit players$/i }));

        expect(mockPush).toHaveBeenCalledTimes(1);
        expect(mockPush).toHaveBeenCalledWith(`/dataEntry/${tmntId}/editPlayers/`);
      },
    );
  });

  describe("Enter Scores", () => {
    it("goes to the scores page for the first squad when the stage is SCORES", async () => {
      const { user } = await renderLoaded(SquadStage.SCORES);

      await user.click(screen.getByRole("button", { name: /^enter scores$/i }));

      expect(mockPush).toHaveBeenCalledWith(
        `/dataEntry/${tmntId}/scores/${firstSquadId}`,
      );
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it.each([SquadStage.DEFINE, SquadStage.ENTRIES, SquadStage.ERROR])(
      "shows an error and stays when the stage is %s",
      async (stage) => {
        const { user } = await renderLoaded(stage);

        await user.click(screen.getByRole("button", { name: /^enter scores$/i }));

        expect(
          screen.getByRole("dialog", { name: "Enter Scores Error" }),
        ).toHaveTextContent(/cannot enter scores until stage is validated/i);
        expect(mockPush).not.toHaveBeenCalled();
      },
    );

    it("closes the error when OK is clicked", async () => {
      const { user } = await renderLoaded(SquadStage.ENTRIES);

      await user.click(screen.getByRole("button", { name: /^enter scores$/i }));
      await user.click(screen.getByRole("button", { name: /^ok$/i }));

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  describe("option menus", () => {
    it("opens and closes the prize fund menu", async () => {
      const { user } = await renderLoaded();
      expect(mockOptionsProps.prize?.show).toBe(false);

      await user.click(screen.getByRole("button", { name: /^prize funds$/i }));
      expect(mockOptionsProps.prize?.show).toBe(true);

      await user.click(screen.getByRole("button", { name: "Close prize funds" }));
      expect(mockOptionsProps.prize?.show).toBe(false);
    });

    it("opens and closes the reports menu", async () => {
      const { user } = await renderLoaded();
      expect(mockOptionsProps.reports?.show).toBe(false);

      await user.click(screen.getByRole("button", { name: /^reports$/i }));
      expect(mockOptionsProps.reports?.show).toBe(true);

      await user.click(screen.getByRole("button", { name: "Close reports" }));
      expect(mockOptionsProps.reports?.show).toBe(false);
    });
  });
});
