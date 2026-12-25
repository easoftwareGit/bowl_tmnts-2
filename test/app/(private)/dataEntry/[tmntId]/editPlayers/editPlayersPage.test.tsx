// test/app/(private)/dataEntry/[tmntId]/editPlayers/editPlayersPage.test.tsx
// tests for src/app/(private)/dataEntry/[tmntId]/editPlayers/page.tsx

import React from "react";
import { render, screen, act, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { cloneDeep } from "lodash";
import { SquadStage } from "@prisma/client";
import tmntFullDataReducer, {
  fetchTmntFullData,
} from "@/redux/features/tmntFullData/tmntFullDataSlice";
import type { tmntFullDataState } from "@/redux/features/tmntFullData/tmntFullDataSlice";
import type { ioStatusType } from "@/redux/statusTypes";
import type { tmntFullType } from "@/lib/types/types";
import {
  mockTmntFullData,
  brktId1,
  brktId2,
  brktId3,
  brktId4,
  divId1,
  divId2,
  elimId1,
  elimId2,
  elimId3,
  elimId4,
  potId1,
  potId2,
  potId3,
  potId4,
  potId5,
} from "../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import {
  playerEntryRow,
  populatePlayerRows,
} from "@/app/(private)/dataEntry/playersForm/populatePlayerRows";
import {
  entryFeeColName,
  entryNumBrktsColName,
} from "@/app/(private)/dataEntry/playersForm/sfCreatePlayerColumns";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { getSquadStage } from "@/app/(private)/dataEntry/tmntForm/tmntTools";

import EditPlayersPage from "@/app/(private)/dataEntry/[tmntId]/editPlayers/page";

// ---------------------------------------------------------------------------
// module mocks
// ---------------------------------------------------------------------------

// the page reads the tournament id from the URL
const mockUseParams = jest.fn();
jest.mock("next/navigation", () => ({
  useParams: () => mockUseParams(),
}));

// keep the real reducer, selectors and action creators; replace the fetch
// thunk with one that does nothing, so each test sets the store state itself
// and can check the page never fetches (dataEntry/[tmntId]/layout.tsx does).
// fulfilled/pending/rejected are kept so tests can dispatch them.
jest.mock("@/redux/features/tmntFullData/tmntFullDataSlice", () => {
  const actual = jest.requireActual("@/redux/features/tmntFullData/tmntFullDataSlice");
  return {
    __esModule: true,
    ...actual,
    fetchTmntFullData: Object.assign(
      jest.fn(() => () => undefined),
      {
        pending: actual.fetchTmntFullData.pending,
        fulfilled: actual.fetchTmntFullData.fulfilled,
        rejected: actual.fetchTmntFullData.rejected,
        typePrefix: actual.fetchTmntFullData.typePrefix,
      },
    ),
  };
});

// the form has its own tests; here it only records the props the page passes
type FormProps = {
  rows: playerEntryRow[];
  setRows: React.Dispatch<React.SetStateAction<playerEntryRow[]>>;
  enableEditing?: boolean;
  onNavigateAfterSave?: () => void;
  onSaved?: (rows: playerEntryRow[]) => void;
};
let mockFormProps: FormProps | null = null;

jest.mock("@/app/(private)/dataEntry/playersForm/playersForm", () => ({
  __esModule: true,
  default: (props: FormProps) => {
    mockFormProps = props;
    return (
      <div
        data-testid="PlayersEntryFormMock"
        data-enable-editing={String(props.enableEditing)}
        data-rows={String(props.rows.length)}
      />
    );
  },
}));

jest.mock("@/components/modal/waitModal", () => ({
  __esModule: true,
  default: ({ show, message }: { show: boolean; message: string }) =>
    show ? (
      <div role="dialog" aria-label="wait-modal">
        {message}
      </div>
    ) : null,
}));

jest.mock("@/hooks/useUnsavedChangesGuard", () => ({
  __esModule: true,
  useUnsavedChangesGuard: jest.fn(),
}));

jest.mock("@/app/(private)/dataEntry/tmntForm/tmntTools", () => ({
  __esModule: true,
  getSquadStage: jest.fn(),
}));

// simple, predictable bracket counts: full = total brackets / 2, 1 bye = remainder
let mockPlayersWithRefunds = false;

jest.mock("@/components/brackets/bracketListClass", () => ({
  __esModule: true,
  BracketList: class BracketListMock {
    brktId: string;
    brktEntries: unknown[] = [];
    fullCount = 0;
    oneByeCount = 0;
    playersWithRefunds = false;

    constructor(brktId: string) {
      this.brktId = brktId;
    }

    calcTotalBrkts(rows: Record<string, unknown>[]) {
      const col = `${this.brktId}_brkts`;
      this.brktEntries = rows.filter((row) => Number(row[col]) > 0);
      const total = this.brktEntries.reduce<number>(
        (sum, row) => sum + Number((row as Record<string, unknown>)[col]),
        0,
      );
      this.fullCount = Math.floor(total / 2);
      this.oneByeCount = total % 2;
      this.playersWithRefunds = mockPlayersWithRefunds;
    }
  },
}));

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

const mockGetSquadStage = getSquadStage as jest.Mock;
const mockFetch = fetchTmntFullData as unknown as jest.Mock;
const tmntId = mockTmntFullData.tmnt.id;
const otherTmntId = "tmt_00000000000000000000000000000000";
const mockGuard = useUnsavedChangesGuard as jest.Mock;

// 1 and 2 are in the scratch division, 3 and 4 in the handicap division;
// pot 5 (Series) is in the scratch division
const potIds = [potId1, potId2, potId3, potId4, potId5];
const brktIds = [brktId1, brktId2, brktId3, brktId4];
const elimIds = [elimId1, elimId2, elimId3, elimId4];

const makeStore = (opts: {
  tmntFullData?: tmntFullType | null;
  loadStatus?: ioStatusType;
  error?: string;
  requestedTmntId?: string;
}) => {
  const tmntFullData =
    opts.tmntFullData === undefined ? mockTmntFullData : opts.tmntFullData;
  const preloaded: tmntFullDataState = {
    tmntFullData: tmntFullData as tmntFullType,
    requestedTmntId:
      opts.requestedTmntId ?? tmntFullData?.tmnt?.id ?? mockTmntFullData.tmnt.id,
    loadStatus: opts.loadStatus ?? "succeeded",
    saveStatus: "idle",
    error: opts.error ?? "",
  };

  return configureStore({
    reducer: { tmntFullData: tmntFullDataReducer },
    preloadedState: { tmntFullData: preloaded },
  });
};

const renderPage = (opts: Parameters<typeof makeStore>[0] = {}) => {
  const store = makeStore(opts);
  const view = render(
    <Provider store={store}>
      <EditPlayersPage />
    </Provider>,
  );
  return { store, ...view };
};

// renders and waits until the stage has loaded and the form is shown
const renderLoadedPage = async (opts: Parameters<typeof makeStore>[0] = {}) => {
  const { store } = renderPage(opts);
  await screen.findByTestId("PlayersEntryFormMock");
  return { store };
};

const formProps = (): FormProps => {
  if (!mockFormProps) throw new Error("PlayersEntryForm was not rendered");
  return mockFormProps;
};

const lastGuardArg = () => mockGuard.mock.calls[mockGuard.mock.calls.length - 1][0];

// $0 division fee rule:
// a $0 division fee is an entry only when the tournament has exactly one
// event and that event's entry fee is $0 (league night). Otherwise $0 is blank.
// mockTmntFullData has one $85 event, so $0 is blank there.

// every division entry is $0
const withZeroDivFees = (tmntFullData: tmntFullType): tmntFullType => ({
  ...tmntFullData,
  divEntries: tmntFullData.divEntries.map((d) => ({ ...d, fee: "0" })),
});

// one event with a $0 entry fee -> $0 is an entry
const leagueNightTmnt = (): tmntFullType => {
  const data = cloneDeep(mockTmntFullData);
  data.events = [{ ...data.events[0], entry_fee: "0" }];
  return data;
};

// two events with $0 entry fees -> $0 is blank
const twoEventTmnt = (): tmntFullType => {
  const data = cloneDeep(mockTmntFullData);
  data.events = [
    { ...data.events[0], entry_fee: "0" },
    { ...data.events[0], id: "evt_00000000000000000000000000000099", entry_fee: "0" },
  ];
  return data;
};

// ---------------------------------------------------------------------------
// tests
// ---------------------------------------------------------------------------

describe("EditPlayersPage", () => {

  beforeEach(() => {
    jest.clearAllMocks();
    mockFormProps = null;
    mockPlayersWithRefunds = false;
    mockGetSquadStage.mockResolvedValue(SquadStage.ENTRIES);
    mockUseParams.mockReturnValue({ tmntId });
  });

  // dataEntry/[tmntId]/layout.tsx loads the tournament before rendering the
  // page, so the page itself never fetches it
  describe("fetching", () => {

    it("does not fetch the tournament when it is in the store", async () => {
      await renderLoadedPage();

      expect(mockFetch).not.toHaveBeenCalled();
    });

    it("does not fetch the tournament when a different one is in the store", () => {
      const data = cloneDeep(mockTmntFullData);
      data.tmnt.id = otherTmntId;

      renderPage({ tmntFullData: data });

      expect(mockFetch).not.toHaveBeenCalled();
    });
  });

  // the store keeps the last tournament loaded; the page must only use it
  // when it is the tournament in the URL
  describe("a different tournament in the store", () => {

    const otherTmnt = () => {
      const data = cloneDeep(mockTmntFullData);
      data.tmnt.id = otherTmntId;
      return data;
    };

    it("shows no form and reads no stage", () => {
      renderPage({ tmntFullData: otherTmnt() });

      expect(screen.queryByTestId("PlayersEntryFormMock")).not.toBeInTheDocument();
      expect(screen.queryByRole("heading", { name: "Bowlers" })).not.toBeInTheDocument();
      expect(mockGetSquadStage).not.toHaveBeenCalled();
    });

    it("shows the right tournament once it arrives", async () => {
      const { store } = renderPage({
        tmntFullData: otherTmnt(),
        requestedTmntId: tmntId,
      });

      act(() => {
        store.dispatch({
          type: fetchTmntFullData.fulfilled.type,
          payload: cloneDeep(mockTmntFullData),
          meta: { arg: tmntId },
        });
      });

      await screen.findByTestId("PlayersEntryFormMock");
      expect(formProps().rows).toEqual(populatePlayerRows(mockTmntFullData));
      expect(mockGetSquadStage).toHaveBeenCalledWith(mockTmntFullData.squads[0].id);
    });
  });

  describe("loading", () => {

    it("shows the wait modal while the squad stage loads", () => {
      mockGetSquadStage.mockReturnValue(new Promise<SquadStage>(() => {}));

      renderPage();

      expect(screen.getByRole("dialog", { name: "wait-modal" })).toHaveTextContent(
        "Loading Tournament configuration...",
      );
      expect(screen.queryByTestId("PlayersEntryFormMock")).not.toBeInTheDocument();
    });

    it("keeps the wait modal up until the squad stage has loaded", async () => {
      let resolveStage: (stage: SquadStage) => void = () => {};
      mockGetSquadStage.mockReturnValue(
        new Promise<SquadStage>((resolve) => {
          resolveStage = resolve;
        }),
      );

      renderPage();

      expect(screen.getByRole("dialog", { name: "wait-modal" })).toBeInTheDocument();
      expect(screen.queryByTestId("PlayersEntryFormMock")).not.toBeInTheDocument();

      await act(async () => resolveStage(SquadStage.ENTRIES));

      expect(screen.queryByRole("dialog", { name: "wait-modal" })).not.toBeInTheDocument();
      expect(screen.getByTestId("PlayersEntryFormMock")).toBeInTheDocument();
    });

    it("reads the stage of the first squad", async () => {
      await renderLoadedPage();

      expect(mockGetSquadStage).toHaveBeenCalledWith(mockTmntFullData.squads[0].id);
    });

    it("shows the heading and form once loaded", async () => {
      await renderLoadedPage();

      expect(screen.getByRole("heading", { name: "Bowlers" })).toBeInTheDocument();
    });

    // the layout shows the tournament's loading and error messages; once it
    // renders the page, the page uses the tournament whatever the load status
    it.each<ioStatusType>(["idle", "loading", "failed"])(
      "uses the tournament in the store when the load status is %s",
      async (loadStatus) => {
        await renderLoadedPage({ loadStatus, error: "Network down" });

        expect(formProps().rows).toEqual(populatePlayerRows(mockTmntFullData));
      },
    );

    it("does not show the tournament's load error (the layout does)", async () => {
      await renderLoadedPage({ loadStatus: "failed", error: "Network down" });

      expect(screen.queryByText(/Network down/)).not.toBeInTheDocument();
      expect(screen.queryByText(/Tmnt Error/)).not.toBeInTheDocument();
    });

    // the layout keeps the page mounted if the tournament is re-fetched
    it("keeps the form and the user's rows while the tournament is re-fetched", async () => {
      const { store } = await renderLoadedPage();
      act(() => formProps().setRows(formProps().rows.slice(1)));

      act(() => {
        store.dispatch({
          type: fetchTmntFullData.pending.type,
          meta: { arg: tmntId, requestId: "re-fetch" },
        });
      });

      expect(screen.getByTestId("PlayersEntryFormMock")).toBeInTheDocument();
      expect(formProps().rows).toHaveLength(mockTmntFullData.players.length - 1);
      expect(screen.queryByRole("dialog", { name: "wait-modal" })).not.toBeInTheDocument();
    });
  });

  describe("form props", () => {

    it("passes the rows built from the tournament data", async () => {
      await renderLoadedPage();

      expect(formProps().rows).toEqual(populatePlayerRows(mockTmntFullData));
    });

    it.each<[SquadStage, boolean]>([
      [SquadStage.DEFINE, true],
      [SquadStage.ENTRIES, true],
      [SquadStage.SCORES, false],
      [SquadStage.ERROR, false],
    ])("sets enableEditing for stage %s to %p", async (stage, expected) => {
      mockGetSquadStage.mockResolvedValue(stage);

      await renderLoadedPage();

      expect(formProps().enableEditing).toBe(expected);
    });

    it("disables editing when the stage cannot be read", async () => {
      mockGetSquadStage.mockRejectedValue(new Error("DB down"));

      await renderLoadedPage();

      expect(formProps().enableEditing).toBe(false);
    });

    // the form saves at the SCORES stage just before it navigates away;
    // editing must stay on until the page is gone
    it("keeps editing enabled after the form starts navigating", async () => {
      mockGetSquadStage.mockResolvedValue(SquadStage.SCORES);
      await renderLoadedPage();

      act(() => formProps().onNavigateAfterSave?.());

      expect(formProps().enableEditing).toBe(true);
    });
  });

  describe("entry counts", () => {

    it("counts division, pot and eliminator entries", async () => {
      await renderLoadedPage();

      // mock data: players 1-8 in both divisions, player 9 in div1 only,
      // player 10 in div2 only -> 9 entries in each division;
      // players 1-6 in all 5 pots, players 1-8 in all 4 eliminators
      expect(screen.getByTestId(`inputDivEntryCount${divId1}`)).toHaveValue("9");
      expect(screen.getByTestId(`inputDivEntryCount${divId2}`)).toHaveValue("9");
      potIds.forEach((potId) => {
        expect(screen.getByTestId(`inputPotEntryCount${potId}`)).toHaveValue("6");
      });
      elimIds.forEach((elimId) => {
        expect(screen.getByTestId(`inputElimEntryCount${elimId}`)).toHaveValue("8");
      });
    });

    it("shows one count for each division, pot, bracket and eliminator", async () => {
      await renderLoadedPage();

      expect(screen.getAllByTestId(/^inputDivEntryCount/)).toHaveLength(2);
      expect(screen.getAllByTestId(/^inputPotEntryCount/)).toHaveLength(potIds.length);
      expect(screen.getAllByTestId(/^inputPlayersCount/)).toHaveLength(brktIds.length);
      expect(screen.getAllByTestId(/^inputElimEntryCount/)).toHaveLength(elimIds.length);
    });

    // league night: a $0 division entry is still an entry
    it("counts $0 division entries on league night", async () => {
      await renderLoadedPage({ tmntFullData: withZeroDivFees(leagueNightTmnt()) });

      expect(screen.getByTestId(`inputDivEntryCount${divId1}`)).toHaveValue("9");
      expect(screen.getByTestId(`inputDivEntryCount${divId2}`)).toHaveValue("9");
    });

    it.each<[string, () => tmntFullType]>([
      ["the event has an entry fee", () => cloneDeep(mockTmntFullData)],
      ["there are two events", twoEventTmnt],
    ])("does not count $0 division entries when %s", async (_label, makeTmnt) => {
      await renderLoadedPage({ tmntFullData: withZeroDivFees(makeTmnt()) });

      expect(screen.getByTestId(`inputDivEntryCount${divId1}`)).toHaveValue("0");
      expect(screen.getByTestId(`inputDivEntryCount${divId2}`)).toHaveValue("0");
    });

    it("stops counting a division entry when the form changes its fee to $0", async () => {
      await renderLoadedPage();
      const col = entryFeeColName(divId1);
      const rows = formProps().rows.map((row, i) => (i === 0 ? { ...row, [col]: 0 } : row));

      act(() => formProps().setRows(rows));

      expect(screen.getByTestId(`inputDivEntryCount${divId1}`)).toHaveValue("8");
      // the other division is not changed
      expect(screen.getByTestId(`inputDivEntryCount${divId2}`)).toHaveValue("9");
    });

    it("keeps counting a division entry changed to $0 on league night", async () => {
      await renderLoadedPage({ tmntFullData: leagueNightTmnt() });
      const col = entryFeeColName(divId1);
      const rows = formProps().rows.map((row, i) => (i === 0 ? { ...row, [col]: 0 } : row));

      act(() => formProps().setRows(rows));

      expect(screen.getByTestId(`inputDivEntryCount${divId1}`)).toHaveValue("9");
    });

    it.each<[string, unknown]>([
      ["blank", ""],
      ["null", null],
      ["negative", -5],
    ])("does not count a %s division fee, even on league night", async (_label, fee) => {
      await renderLoadedPage({ tmntFullData: leagueNightTmnt() });
      const col = entryFeeColName(divId1);
      const rows = formProps().rows.map((row, i) => (i === 0 ? { ...row, [col]: fee } : row));

      act(() => formProps().setRows(rows));

      expect(screen.getByTestId(`inputDivEntryCount${divId1}`)).toHaveValue("8");
    });

    it("counts a formatted division fee", async () => {
      await renderLoadedPage();
      const col = entryFeeColName(divId2);
      // clear every div2 fee, then give only the first row a formatted fee
      const rows = formProps().rows.map((row, i) => ({
        ...row,
        [col]: i === 0 ? "$1,085.00" : "",
      }));

      act(() => formProps().setRows(rows));

      expect(screen.getByTestId(`inputDivEntryCount${divId2}`)).toHaveValue("1");
    });

    it("counts each division's entries separately", async () => {
      await renderLoadedPage();
      const col = entryFeeColName(divId1);
      const rows = formProps().rows.map((row) => ({ ...row, [col]: "" }));

      act(() => formProps().setRows(rows));

      expect(screen.getByTestId(`inputDivEntryCount${divId1}`)).toHaveValue("0");
      expect(screen.getByTestId(`inputDivEntryCount${divId2}`)).toHaveValue("9");
    });

    it("updates the counts when the form changes the rows", async () => {
      await renderLoadedPage();
      const rows = formProps().rows;

      // remove player 1 (in both divisions, and in every pot, bracket and elim)
      act(() => formProps().setRows(rows.slice(1)));

      expect(screen.getByTestId(`inputDivEntryCount${divId1}`)).toHaveValue("8");
      expect(screen.getByTestId(`inputDivEntryCount${divId2}`)).toHaveValue("8");
      potIds.forEach((potId) => {
        expect(screen.getByTestId(`inputPotEntryCount${potId}`)).toHaveValue("5");
      });
      elimIds.forEach((elimId) => {
        expect(screen.getByTestId(`inputElimEntryCount${elimId}`)).toHaveValue("7");
      });
      brktIds.forEach((brktId) => {
        expect(screen.getByTestId(`inputPlayersCount${brktId}`)).toHaveValue("7");
      });
    });

    it("does not count pot or eliminator fees of 0", async () => {
      await renderLoadedPage();
      const rows = formProps().rows.map((row) => ({
        ...row,
        [entryFeeColName(potId1)]: 0,
        [entryFeeColName(elimId1)]: 0,
      }));

      act(() => formProps().setRows(rows));

      expect(screen.getByTestId(`inputPotEntryCount${potId1}`)).toHaveValue("0");
      expect(screen.getByTestId(`inputElimEntryCount${elimId1}`)).toHaveValue("0");
      // the other pots and eliminators are not changed
      expect(screen.getByTestId(`inputPotEntryCount${potId2}`)).toHaveValue("6");
      expect(screen.getByTestId(`inputElimEntryCount${elimId2}`)).toHaveValue("8");
    });

    // pots and eliminators: 0 is never an entry, even on league night
    it("does not count pot or eliminator fees of 0 on league night", async () => {
      await renderLoadedPage({ tmntFullData: leagueNightTmnt() });
      const rows = formProps().rows.map((row) => ({
        ...row,
        [entryFeeColName(potId1)]: 0,
        [entryFeeColName(elimId1)]: 0,
      }));

      act(() => formProps().setRows(rows));

      expect(screen.getByTestId(`inputPotEntryCount${potId1}`)).toHaveValue("0");
      expect(screen.getByTestId(`inputElimEntryCount${elimId1}`)).toHaveValue("0");
    });

    it("shows the bracket players, full, 1 bye and total counts", async () => {
      await renderLoadedPage();
      const rows = formProps().rows;

      brktIds.forEach((brktId) => {
        const col = entryNumBrktsColName(brktId);
        const players = rows.filter((r) => Number(r[col]) > 0).length;
        const total = rows.reduce((sum, r) => sum + (Number(r[col]) || 0), 0);
        const full = Math.floor(total / 2);
        const oneBye = total % 2;

        expect(screen.getByTestId(`inputPlayersCount${brktId}`)).toHaveValue(String(players));
        expect(screen.getByTestId(`inputFullCount${brktId}`)).toHaveValue(String(full));
        expect(screen.getByTestId(`inputOneByeCount${brktId}`)).toHaveValue(String(oneBye));
        expect(screen.getByTestId(`inputTotalCount${brktId}`)).toHaveValue(String(full + oneBye));
      });
    });

    it("updates the bracket counts when a player's bracket count changes", async () => {
      await renderLoadedPage();
      const col = entryNumBrktsColName(brktId1);
      const rows = formProps().rows.map((row, i) => (i === 0 ? { ...row, [col]: 11 } : row));

      act(() => formProps().setRows(rows));

      const total = rows.reduce((sum, r) => sum + (Number(r[col]) || 0), 0);
      expect(screen.getByTestId(`inputFullCount${brktId1}`)).toHaveValue(String(Math.floor(total / 2)));
      expect(screen.getByTestId(`inputOneByeCount${brktId1}`)).toHaveValue(String(total % 2));
    });

    it("marks brackets that have refunds", async () => {
      mockPlayersWithRefunds = true;

      await renderLoadedPage();

      expect(screen.getAllByText("*")).toHaveLength(mockTmntFullData.brkts.length);
    });

    it("does not mark brackets without refunds", async () => {
      await renderLoadedPage();

      expect(screen.queryByText("*")).not.toBeInTheDocument();
    });
  });

  describe("tabs", () => {

    it("starts on the Divisions tab", async () => {
      await renderLoadedPage();

      expect(screen.getByRole("tab", { name: "Divisions" })).toHaveAttribute(
        "aria-selected",
        "true",
      );
    });

    it.each(["Pots", "Brackets", "Elims"])("switches to the %s tab", async (tabName) => {
      const user = userEvent.setup();
      await renderLoadedPage();

      await user.click(screen.getByRole("tab", { name: tabName }));

      expect(screen.getByRole("tab", { name: tabName })).toHaveAttribute("aria-selected", "true");
      expect(screen.getByRole("tab", { name: "Divisions" })).toHaveAttribute(
        "aria-selected",
        "false",
      );
    });
  });

  describe("redux updates after loading", () => {

    it("does not overwrite the user's rows when the tournament data changes", async () => {
      const { store } = await renderLoadedPage();
      act(() => formProps().setRows(formProps().rows.slice(1)));
      expect(formProps().rows).toHaveLength(mockTmntFullData.players.length - 1);

      // a new copy of the tournament arrives in redux (for example a re-fetch)
      act(() => {
        store.dispatch({
          type: fetchTmntFullData.fulfilled.type,
          payload: cloneDeep(mockTmntFullData),
          meta: { arg: mockTmntFullData.tmnt.id },
        });
      });

      expect(formProps().rows).toHaveLength(mockTmntFullData.players.length - 1);
    });
  });

  describe("stage errors", () => {

    const noSquadMsg = "This tournament has no squad, so bowlers cannot be edited.";
    const stageReadMsg =
      "Could not read the tournament stage. Player editing is disabled. Please reload the page.";

    // null data can't be the tournament in the URL, so it is never used
    it("shows no form when the tournament data is null", () => {
      renderPage({ tmntFullData: null });

      expect(screen.queryByTestId("PlayersEntryFormMock")).not.toBeInTheDocument();
      expect(screen.queryByRole("dialog", { name: "wait-modal" })).not.toBeInTheDocument();
      expect(mockGetSquadStage).not.toHaveBeenCalled();
    });

    it.each<[string, unknown]>([
      ["squads is missing", undefined],
      ["there are no squads", []],
      ["the first squad has no id", [{}]],
    ])("shows a message instead of the form when %s", async (_label, squads) => {
      const tmntFullData = cloneDeep(mockTmntFullData);
      tmntFullData.squads = squads as tmntFullType["squads"];

      renderPage({ tmntFullData });

      expect(await screen.findByRole("alert")).toHaveTextContent(noSquadMsg);
      expect(screen.queryByTestId("PlayersEntryFormMock")).not.toBeInTheDocument();
      expect(mockGetSquadStage).not.toHaveBeenCalled();
    });

    it("explains why editing is off when the stage cannot be read", async () => {
      mockGetSquadStage.mockRejectedValue(new Error("DB down"));

      await renderLoadedPage();

      expect(screen.getByRole("alert")).toHaveTextContent(stageReadMsg);
      expect(formProps().enableEditing).toBe(false);
    });

    it("shows no stage message when the stage loads", async () => {
      await renderLoadedPage();

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  describe("unsaved changes guard", () => {

    it("is off when nothing has changed", async () => {
      await renderLoadedPage();

      expect(lastGuardArg()).toBe(false);
    });

    it("turns on when the rows change", async () => {
      await renderLoadedPage();

      act(() => formProps().setRows(formProps().rows.slice(1)));

      await waitFor(() => expect(lastGuardArg()).toBe(true));
    });

    it("turns off after a successful save that stays on the page", async () => {
      await renderLoadedPage();
      const savedRows = formProps().rows.slice(1);

      act(() => formProps().setRows(savedRows));
      await waitFor(() => expect(lastGuardArg()).toBe(true));

      act(() => formProps().onSaved?.(savedRows));

      await waitFor(() => expect(lastGuardArg()).toBe(false));
    });

    it("turns on again when rows change after a save", async () => {
      await renderLoadedPage();
      const savedRows = formProps().rows.slice(1);

      act(() => formProps().setRows(savedRows));
      act(() => formProps().onSaved?.(savedRows));
      act(() => formProps().setRows(savedRows.slice(1)));

      await waitFor(() => expect(lastGuardArg()).toBe(true));
    });

    it("turns off when the form navigates after a save", async () => {
      await renderLoadedPage();

      act(() => formProps().setRows(formProps().rows.slice(1)));
      act(() => formProps().onNavigateAfterSave?.());

      await waitFor(() => expect(lastGuardArg()).toBe(false));
    });
  });
});
