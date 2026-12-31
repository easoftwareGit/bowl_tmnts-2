// test/app/(private)/dataEntry/tmnts/oneToNSquads/oneToNSquads.interactions.test.tsx
// tests for src/app/(private)/dataEntry/tmntForm/oneToNSquads.tsx
// (rendering only tests belong in oneToNSquads.render.test.tsx)
import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { cloneDeep } from "lodash";
import OneToNSquads, {
  updatedLanes,
  validLanes,
} from "@/app/(private)/dataEntry/tmntForm/oneToNSquads";
import {
  mockLanes,
  mockSquads,
} from "../../../../../mocks/tmnts/singlesAndDoubles/mockSquads";
import { mockEvents } from "../../../../../mocks/tmnts/singlesAndDoubles/mockEvents";
import { initSquad } from "@/lib/db/initVals";
import { todayStr } from "@/lib/dateTools";
import {
  maxLaneCount,
  maxStartLane,
  minLaneCount,
  minStartLane,
} from "@/lib/validation/constants";
import {
  acdnErrClassName,
  getAcdnErrMsg,
  noAcdnErr,
  objErrClassName,
} from "@/app/(private)/dataEntry/tmntForm/errors";
import type { laneType, squadType } from "@/lib/types/types";

type Props = React.ComponentProps<typeof OneToNSquads>;

// Must match multipleSquadsAllowed in oneToNSquads.tsx.
// false: the Add and Delete buttons are disabled, so the tests that add and
//        delete squads are skipped
// true:  those tests run, and the "only 1 squad allowed" tests are skipped
const multipleSquadsAllowed = false as boolean;
const describeIfMultiple = multipleSquadsAllowed ? describe : describe.skip;
const describeIfSingle = multipleSquadsAllowed ? describe.skip : describe;

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

/** fresh copy of mockSquads with all errors cleared */
const cleanSquads = (): squadType[] =>
  cloneDeep(mockSquads).map((s) => ({
    ...s,
    event_id_err: "",
    squad_name_err: "",
    games_err: "",
    starting_lane_err: "",
    lane_count_err: "",
    squad_date_err: "",
    squad_time_err: "",
    errClassName: "",
  }));

/** cleanSquads plus a 3rd squad ("Trios") on lanes 31-34 */
const thirdSquadId = "sqd_3";
const cleanSquadsPlusThird = (): squadType[] => [
  ...cleanSquads(),
  {
    ...initSquad,
    id: thirdSquadId,
    event_id: mockEvents[0].id,
    sort_order: 3,
    squad_name: "Trios",
    tab_title: "Trios",
    starting_lane: 31,
    lane_count: 4,
  },
];

/** mockLanes plus lanes 31-34 for the 3rd squad */
const lanesPlusThird = (): laneType[] => [
  ...cloneDeep(mockLanes),
  ...[31, 32, 33, 34].map((n) => ({
    id: `lan_${n}`,
    lane_number: n,
    squad_id: thirdSquadId,
    in_use: true,
  })),
];

/** renders OneToNSquads with mock setters; any prop can be overridden */
const renderSquads = (overrides: Partial<Props> = {}) => {
  const setSquads = jest.fn();
  const setLanes = jest.fn();
  const setAcdnErr = jest.fn();
  const markPendingChanges = jest.fn();
  const props: Props = {
    squads: cleanSquads(),
    setSquads,
    lanes: cloneDeep(mockLanes),
    setLanes,
    events: cloneDeep(mockEvents),
    setAcdnErr,
    isDisabled: false,
    markPendingChanges,
    ...overrides,
  };
  render(<OneToNSquads {...props} />);
  return { props, setSquads, setLanes, setAcdnErr, markPendingChanges };
};

/** wraps OneToNSquads in real state, so setSquads and setLanes re-render it */
const StatefulSquads: React.FC<{
  initialSquads: squadType[];
  initialLanes?: laneType[];
}> = ({ initialSquads, initialLanes = cloneDeep(mockLanes) }) => {
  const [squads, setSquads] = React.useState(initialSquads);
  const [lanes, setLanes] = React.useState(initialLanes);
  return (
    <OneToNSquads
      squads={squads}
      setSquads={setSquads}
      lanes={lanes}
      setLanes={setLanes}
      events={mockEvents}
      setAcdnErr={jest.fn()}
      isDisabled={false}
    />
  );
};

const lastArg = <T,>(fn: jest.Mock): T =>
  fn.mock.calls[fn.mock.calls.length - 1][0];

/** one squad from the last setSquads call */
const lastSquad = (setSquads: jest.Mock, id: string): squadType => {
  const squad = lastArg<squadType[]>(setSquads).find((s) => s.id === id);
  if (!squad) throw new Error(`squad ${id} not in last setSquads call`);
  return squad;
};

/** lane numbers for one squad, in order */
const laneNumbers = (lanes: laneType[], squadId: string) =>
  lanes.filter((l) => l.squad_id === squadId).map((l) => l.lane_number);

/** lane numbers from start, count long */
const range = (start: number, count: number) =>
  Array.from({ length: count }, (_, i) => start + i);

const acdnErr = (objName: string, errMsg: string) => ({
  errClassName: acdnErrClassName,
  message: getAcdnErrMsg(objName, errMsg),
});

/** the "Create Squad" tab's container, null when isDisabled */
const createContainer = () => screen.queryByTestId("createSquadContainer");

/** leaves out the "Create Squad" inputs, so index 0 is the first squad */
const squadTabsOnly = <T extends HTMLElement>(elements: HTMLElement[]) =>
  elements.filter((el) => !createContainer()?.contains(el)) as T[];

// inputs in the existing squad tabs
const nameInputs = () =>
  squadTabsOnly<HTMLInputElement>(
    screen.getAllByRole("textbox", { name: /squad name/i }),
  );
const spinbuttons = (name: RegExp) =>
  squadTabsOnly<HTMLInputElement>(screen.getAllByRole("spinbutton", { name }));
const gamesInputs = () => spinbuttons(/squad games/i);
const startLaneInputs = () => spinbuttons(/starting lane/i);
const laneCountInputs = () => spinbuttons(/# of lanes/i);
const eventSelects = () =>
  squadTabsOnly<HTMLSelectElement>(
    screen.getAllByRole("combobox", { name: /event/i }),
  );
const dateInputs = () =>
  squadTabsOnly<HTMLInputElement>(screen.getAllByLabelText(/^date$/i));
const timeInputs = () =>
  squadTabsOnly<HTMLInputElement>(screen.getAllByLabelText(/start time/i));

// inputs and button in the "Create Squad" tab
const inCreate = () => within(screen.getByTestId("createSquadContainer"));
const createInput = (label: RegExp) =>
  inCreate().getByLabelText(label) as HTMLInputElement;
const createName = () => createInput(/squad name/i);
const createGames = () => createInput(/squad games/i);
const createEvent = () =>
  inCreate().getByRole("combobox", { name: /event/i }) as HTMLSelectElement;
const createStartLane = () => createInput(/starting lane/i);
const createLaneCount = () => createInput(/# of lanes/i);
const createDate = () => createInput(/^date$/i);
const createTime = () => createInput(/start time/i);
const addButton = () => inCreate().getByRole("button", { name: "Add Squad" });

const change = (input: HTMLElement, value: string | number) =>
  fireEvent.change(input, { target: { value: String(value) } });

/** enters values that can be added: no other squad uses this date and time */
const newDate = "2025-01-15";
const enterValidSquad = (time = "14:30") => {
  change(createGames(), mockEvents[0].games);
  change(createDate(), newDate);
  change(createTime(), time);
};

const getTab = (name: string) => screen.getByRole("tab", { name });

const deleteBtn = (id: string) => screen.getByTestId(`squadDel${id}`);

/** clicks Delete for a squad, then Yes in the confirm dialog */
const deleteAndConfirm = async (
  user: ReturnType<typeof userEvent.setup>,
  id: string,
) => {
  await user.click(deleteBtn(id));
  const dialog = await screen.findByRole("dialog");
  await user.click(within(dialog).getByRole("button", { name: /yes/i }));
};

// ---------------------------------------------------------------------------

describe("OneToNSquads - interactions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describeIfSingle("only 1 squad allowed", () => {
    it("disables Add, and clicking it does nothing", async () => {
      const user = userEvent.setup();
      const { setSquads, setLanes, setAcdnErr, markPendingChanges } =
        renderSquads();

      expect(addButton()).toBeDisabled();
      await user.click(addButton());

      expect(setSquads).not.toHaveBeenCalled();
      expect(setLanes).not.toHaveBeenCalled();
      expect(setAcdnErr).not.toHaveBeenCalled();
      expect(markPendingChanges).not.toHaveBeenCalled();
    });

    it("disables Delete on every squad, and clicking it opens no dialog", async () => {
      const user = userEvent.setup();
      const squads = cleanSquadsPlusThird();
      const { setSquads, setLanes, markPendingChanges } = renderSquads({
        squads,
        lanes: lanesPlusThird(),
      });

      for (const squad of squads) {
        expect(deleteBtn(squad.id)).toBeDisabled();
        await user.click(deleteBtn(squad.id));
      }

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(setSquads).not.toHaveBeenCalled();
      expect(setLanes).not.toHaveBeenCalled();
      expect(markPendingChanges).not.toHaveBeenCalled();
    });

    it("changing the Create Squad tab does not mark pending changes", () => {
      const { markPendingChanges } = renderSquads();

      change(createName(), "Late Squad");
      change(createStartLane(), 11);
      change(createEvent(), mockEvents[1].id);

      // the squad can't be added, so there is nothing to save
      expect(markPendingChanges).not.toHaveBeenCalled();
    });
  });

  describe("Create Squad tab - editing", () => {
    it("clicking the Create Squad tab makes it active", async () => {
      const user = userEvent.setup();
      renderSquads();
      expect(getTab("Create Squad")).toHaveAttribute("aria-selected", "false");

      await user.click(getTab("Create Squad"));

      expect(getTab("Create Squad")).toHaveAttribute("aria-selected", "true");
    });

    it("changes only the create tab, not the squads, lanes or accordion", () => {
      const squads = cleanSquads();
      const { setSquads, setLanes, setAcdnErr } = renderSquads({ squads });

      change(createName(), "Late Squad");
      change(createGames(), 5);
      change(createEvent(), mockEvents[1].id);
      change(createStartLane(), 11);
      change(createLaneCount(), 8);
      change(createDate(), newDate);
      change(createTime(), "14:30");

      expect(createName()).toHaveValue("Late Squad");
      expect(createGames()).toHaveValue(5);
      expect(createEvent()).toHaveValue(mockEvents[1].id);
      expect(createStartLane()).toHaveValue(11);
      expect(createLaneCount()).toHaveValue(8);
      expect(createDate()).toHaveValue(newDate);
      expect(createTime()).toHaveValue("14:30");

      expect(getTab("Create Squad")).toBeInTheDocument(); // title is fixed
      expect(nameInputs().map((input) => input.value)).toEqual(
        squads.map((squad) => squad.squad_name),
      );
      expect(setSquads).not.toHaveBeenCalled();
      expect(setLanes).not.toHaveBeenCalled();
      expect(setAcdnErr).not.toHaveBeenCalled();
    });

    it("an empty name resets to 'Squad <next number>'", async () => {
      const user = userEvent.setup();
      const squads = cleanSquads();
      const nextSort = squads[squads.length - 1].sort_order + 1;
      renderSquads({ squads });

      await user.clear(createName());
      expect(createName()).toHaveValue("");
      await user.tab();

      expect(createName()).toHaveValue(`Squad ${nextSort}`);
    });
  });

  describeIfMultiple("add squad", () => {
    it("passes the squads plus one new squad with correct defaults to setSquads", async () => {
      const user = userEvent.setup();
      const startingSquads = cleanSquads();
      const { setSquads, markPendingChanges } = renderSquads({
        squads: startingSquads,
      });

      enterValidSquad();
      await user.click(addButton());

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      expect(setSquads).toHaveBeenCalledTimes(1);

      const updated = lastArg<squadType[]>(setSquads);
      expect(updated).toHaveLength(startingSquads.length + 1);
      expect(updated.slice(0, startingSquads.length)).toEqual(startingSquads);

      const lastSort = startingSquads[startingSquads.length - 1].sort_order;
      const newSquad = updated[updated.length - 1];
      expect(newSquad).toEqual({
        ...initSquad,
        id: newSquad.id,
        event_id: mockEvents[0].id,
        sort_order: lastSort + 1,
        squad_name: `Squad ${lastSort + 1}`,
        tab_title: `Squad ${lastSort + 1}`,
        games: mockEvents[0].games,
        squad_date_str: newDate,
        squad_time: "14:30",
      });
      expect(newSquad.id).toMatch(/^sqd_/);
    });

    it("links the new squad to the first event, which is the one its select shows", async () => {
      const user = userEvent.setup();
      const { setSquads } = renderSquads();

      enterValidSquad();
      await user.click(addButton());

      const updated = lastArg<squadType[]>(setSquads);
      // before the fix this was blank, so validation said "Event not found"
      expect(updated[updated.length - 1].event_id).toBe(mockEvents[0].id);
    });

    it("adds lanes for the new squad and keeps every other lane", async () => {
      const user = userEvent.setup();
      const lanes = cloneDeep(mockLanes);
      const { setSquads, setLanes } = renderSquads({ lanes });

      enterValidSquad();
      await user.click(addButton());

      const updatedSquads = lastArg<squadType[]>(setSquads);
      const newSquad = updatedSquads[updatedSquads.length - 1];
      const updatedLanesArg = lastArg<laneType[]>(setLanes);

      expect(updatedLanesArg.slice(0, lanes.length)).toEqual(lanes);
      expect(laneNumbers(updatedLanesArg, newSquad.id)).toEqual(
        range(newSquad.starting_lane, newSquad.lane_count),
      );
    });

    it("links the new squad to the event the user chose", async () => {
      const user = userEvent.setup();
      const { setSquads } = renderSquads();

      enterValidSquad();
      change(createEvent(), mockEvents[1].id);
      change(createGames(), mockEvents[1].games);
      await user.click(addButton());

      const updated = lastArg<squadType[]>(setSquads);
      expect(updated[updated.length - 1].event_id).toBe(mockEvents[1].id);
    });

    it("links the new squad to the first event if the chosen event was deleted", async () => {
      const user = userEvent.setup();
      const setSquads = jest.fn();
      const props: Props = {
        squads: cleanSquads().slice(0, 1), // linked to the first event
        setSquads,
        lanes: cloneDeep(mockLanes),
        setLanes: jest.fn(),
        events: cloneDeep(mockEvents),
        setAcdnErr: jest.fn(),
        isDisabled: false,
      };
      const { rerender } = render(<OneToNSquads {...props} />);
      enterValidSquad();
      change(createEvent(), mockEvents[1].id);

      // the 2nd event is deleted in the events accordion
      rerender(<OneToNSquads {...props} events={props.events.slice(0, 1)} />);
      await user.click(addButton());

      const updated = lastArg<squadType[]>(setSquads);
      expect(updated[updated.length - 1].event_id).toBe(mockEvents[0].id);
    });

    it("appends a new tab, keeps the Create Squad tab active, and numbers each new squad", async () => {
      const user = userEvent.setup();
      const startingSquads = cleanSquads();
      const lastSort = startingSquads[startingSquads.length - 1].sort_order;
      render(<StatefulSquads initialSquads={startingSquads} />);

      await user.click(getTab("Create Squad"));
      enterValidSquad("14:30");
      await user.click(addButton());
      // the tab was reset, so the time has to be entered again
      expect(createName()).toHaveValue(`Squad ${lastSort + 2}`);
      expect(createTime()).toHaveValue("");
      enterValidSquad("16:30");
      await user.click(addButton());

      // Create Squad + the starting squads + 2 new squads
      const tabs = screen.getAllByRole("tab");
      expect(tabs).toHaveLength(startingSquads.length + 3);
      expect(tabs[0]).toHaveTextContent("Create Squad");
      expect(tabs[0]).toHaveAttribute("aria-selected", "true");
      expect(getTab(`Squad ${lastSort + 1}`)).toBeInTheDocument();
      expect(getTab(`Squad ${lastSort + 2}`)).toBeInTheDocument();
    });

    /** the input, an invalid value, and the error expected after clicking Add */
    const invalidValues: [
      string,
      () => HTMLInputElement,
      string | number,
      string,
      string,
    ][] = [
      [
        "a name with only spaces",
        createName,
        "   ",
        "dangerCreateSquadName",
        "Squad Name is required",
      ],
      [
        "a name that is already used",
        createName,
        mockSquads[0].squad_name,
        "dangerCreateSquadName",
        `"${mockSquads[0].squad_name}" has already been used.`,
      ],
      [
        "more games than the event has",
        createGames,
        mockEvents[0].games + 1,
        "dangerCreateSquadGames",
        "Squad Games cannot be more than " + mockEvents[0].games,
      ],
      [
        "an even starting lane",
        createStartLane,
        2,
        "dangerCreateStartingLane",
        "Starting Lane cannot be even",
      ],
      [
        "a starting lane over the maximum",
        createStartLane,
        maxStartLane + 2,
        "dangerCreateStartingLane",
        "Starting Lane cannot be more than " + maxStartLane,
      ],
      [
        "an odd # of lanes",
        createLaneCount,
        11,
        "dangerCreateLaneCount",
        "Number of Lanes cannot be odd",
      ],
      [
        "a # of lanes over the maximum",
        createLaneCount,
        maxLaneCount + 2,
        "dangerCreateLaneCount",
        "Number of Lanes cannot be more than " + maxLaneCount,
      ],
      [
        "no start time",
        createTime,
        "",
        "dangerCreateSquadTime",
        "Time is required",
      ],
    ];

    it.each(invalidValues)(
      "%s shows an error in the create tab and does not add the squad",
      async (_label, getInput, value, dangerId, errMsg) => {
        const user = userEvent.setup();
        const { setSquads, setLanes, setAcdnErr } = renderSquads();

        enterValidSquad();
        change(getInput(), value);
        await user.click(addButton());

        expect(screen.getByTestId(dangerId)).toHaveTextContent(errMsg);
        expect(setSquads).not.toHaveBeenCalled();
        expect(setLanes).not.toHaveBeenCalled();
        expect(setAcdnErr).not.toHaveBeenCalled();
      },
    );

    it("a date and time that are already used show an error, and changing the time fixes it", async () => {
      const user = userEvent.setup();
      const squads = cleanSquads();
      const { squad_date_str: usedDate, squad_time: usedTime } = squads[0];
      const { setSquads } = renderSquads({ squads });

      enterValidSquad();
      change(createDate(), usedDate);
      change(createTime(), usedTime as string);
      await user.click(addButton());

      expect(screen.getByTestId("dangerCreateSquadTime")).toHaveTextContent(
        `${usedDate} - ${usedTime} has already been used.`,
      );
      expect(createTime()).toHaveClass("is-invalid");
      expect(setSquads).not.toHaveBeenCalled();

      change(createTime(), "14:30");
      expect(createTime()).not.toHaveClass("is-invalid");
      expect(screen.getByTestId("dangerCreateSquadTime")).toBeEmptyDOMElement();

      await user.click(addButton());
      expect(setSquads).toHaveBeenCalledTimes(1);
    });
  });

  describe("Delete buttons", () => {
    it("gives every squad its own Delete button", () => {
      const squads = cleanSquadsPlusThird();
      renderSquads({ squads, lanes: lanesPlusThird() });

      const ids = screen
        .getAllByRole("button", { name: "Delete Squad" })
        .map((btn) => btn.id);
      expect(ids).toEqual(squads.map((squad) => `squadDel${squad.id}`));
    });

    it("disables Delete when there is only one squad", () => {
      const squads = cleanSquads().slice(0, 1);
      renderSquads({ squads });

      expect(deleteBtn(squads[0].id)).toBeDisabled();
    });
  });

  describeIfMultiple("delete squad", () => {
    it("can delete the first squad, then focuses the next one and disables its Delete button", async () => {
      const user = userEvent.setup();
      const squads = cleanSquads();
      render(<StatefulSquads initialSquads={squads} />);

      await deleteAndConfirm(user, squads[0].id);

      expect(
        screen.queryByRole("tab", { name: squads[0].tab_title }),
      ).not.toBeInTheDocument();
      expect(getTab(squads[1].tab_title)).toHaveAttribute(
        "aria-selected",
        "true",
      );
      // only 1 squad left, so it can't be deleted
      expect(deleteBtn(squads[1].id)).toBeDisabled();
    });

    it("asks to confirm, then removes the squad and its lanes", async () => {
      const user = userEvent.setup();
      const squads = cleanSquadsPlusThird();
      const lanes = lanesPlusThird();
      const { setSquads, setLanes, setAcdnErr, markPendingChanges } =
        renderSquads({ squads, lanes });

      await user.click(deleteBtn(thirdSquadId));
      const dialog = await screen.findByRole("dialog");
      expect(
        within(dialog).getByText("Do you want to delete Squad: Trios?"),
      ).toBeInTheDocument();
      expect(setSquads).not.toHaveBeenCalled();

      await user.click(within(dialog).getByRole("button", { name: /yes/i }));

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      expect(lastArg(setSquads)).toEqual(
        squads.filter((s) => s.id !== thirdSquadId),
      );
      expect(lastArg(setLanes)).toEqual(
        lanes.filter((l) => l.squad_id !== thirdSquadId),
      );
      expect(lastArg(setAcdnErr)).toEqual(noAcdnErr);
      await waitFor(() =>
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
      );
    });

    it("after a delete, sets the accordion error to the next squad that still has an error", async () => {
      const user = userEvent.setup();
      const squads = cleanSquadsPlusThird();
      squads[0].games_err = "Games error";
      const { setAcdnErr } = renderSquads({ squads, lanes: lanesPlusThird() });

      await deleteAndConfirm(user, thirdSquadId);

      expect(lastArg(setAcdnErr)).toEqual(
        acdnErr(squads[0].squad_name, "Games error"),
      );
    });

    it("deleting down to one squad clears its 'Time is required' error, red tab and accordion error", async () => {
      const user = userEvent.setup();
      const squads = cleanSquads();
      // the squad that is KEPT has the time error
      squads[0].squad_time_err = "Time is required";
      squads[0].errClassName = objErrClassName;
      const { setSquads, setAcdnErr } = renderSquads({ squads });

      await deleteAndConfirm(user, squads[1].id);

      const [kept] = lastArg<squadType[]>(setSquads);
      expect(lastArg<squadType[]>(setSquads)).toHaveLength(1);
      expect(kept.squad_time_err).toBe("");
      // before the fix the tab stayed red
      expect(kept.errClassName).toBe("");
      expect(lastArg(setAcdnErr)).toEqual(noAcdnErr);
    });

    it("deleting down to one squad keeps its other errors", async () => {
      const user = userEvent.setup();
      const squads = cleanSquads();
      squads[0].squad_time_err = "Time is required";
      squads[0].games_err = "Games error";
      squads[0].errClassName = objErrClassName;
      const { setSquads, setAcdnErr } = renderSquads({ squads });

      await deleteAndConfirm(user, squads[1].id);

      const [kept] = lastArg<squadType[]>(setSquads);
      expect(kept.squad_time_err).toBe("");
      expect(kept.games_err).toBe("Games error");
      expect(kept.errClassName).toBe(objErrClassName);
      expect(lastArg(setAcdnErr)).toEqual(
        acdnErr(squads[0].squad_name, "Games error"),
      );
    });

    it("after a delete, makes the first squad's tab active", async () => {
      const user = userEvent.setup();
      const squads = cleanSquadsPlusThird();
      render(
        <StatefulSquads
          initialSquads={squads}
          initialLanes={lanesPlusThird()}
        />,
      );

      await user.click(getTab("Trios"));
      await deleteAndConfirm(user, thirdSquadId);

      // Create Squad + 2 squads
      expect(screen.getAllByRole("tab")).toHaveLength(3);
      expect(getTab(squads[0].tab_title)).toHaveAttribute(
        "aria-selected",
        "true",
      );
    });

    it("does not delete when the user clicks No", async () => {
      const user = userEvent.setup();
      const { setSquads, setLanes, setAcdnErr, markPendingChanges } =
        renderSquads({ squads: cleanSquadsPlusThird(), lanes: lanesPlusThird() });

      await user.click(deleteBtn(thirdSquadId));
      const dialog = await screen.findByRole("dialog");
      await user.click(within(dialog).getByRole("button", { name: /no/i }));

      expect(setSquads).not.toHaveBeenCalled();
      expect(setLanes).not.toHaveBeenCalled();
      expect(setAcdnErr).not.toHaveBeenCalled();
      expect(markPendingChanges).not.toHaveBeenCalled();
      await waitFor(() =>
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
      );
    });
  });

  describe("editing fields", () => {
    it("updating the name sets the tab title and clears the name error and accordion error", () => {
      const squads = cleanSquads();
      squads[1].squad_name_err = "Squad Name is required";
      squads[1].errClassName = objErrClassName;
      const { setSquads, setAcdnErr, markPendingChanges } = renderSquads({
        squads,
      });

      fireEvent.change(nameInputs()[1], { target: { value: "New Name" } });

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      const updated = lastSquad(setSquads, squads[1].id);
      expect(updated.squad_name).toBe("New Name");
      expect(updated.tab_title).toBe("New Name");
      expect(updated.squad_name_err).toBe("");
      expect(updated.errClassName).toBe("");
      expect(lastArg(setAcdnErr)).toEqual(noAcdnErr);
    });

    it("only changes the edited squad", () => {
      const squads = cleanSquads();
      const { setSquads } = renderSquads({ squads });

      fireEvent.change(nameInputs()[1], { target: { value: "Changed" } });

      expect(lastArg<squadType[]>(setSquads)[0]).toBe(squads[0]);
    });

    it("keeps other errors on the edited squad and leaves it marked as an error", () => {
      const squads = cleanSquads();
      squads[1].games_err = "Games error";
      squads[1].errClassName = objErrClassName;
      const { setSquads, setAcdnErr } = renderSquads({ squads });

      fireEvent.change(nameInputs()[1], { target: { value: "Changed" } });

      const updated = lastSquad(setSquads, squads[1].id);
      expect(updated.games_err).toBe("Games error");
      expect(updated.errClassName).toBe(objErrClassName);
      expect(lastArg(setAcdnErr)).toEqual(acdnErr("Changed", "Games error"));
    });

    it("sets the accordion error to another squad's error when the edited one is fixed", () => {
      const squads = cleanSquads();
      squads[0].lane_count_err = "Lane count error";
      squads[1].squad_name_err = "Squad Name is required";
      const { setAcdnErr } = renderSquads({ squads });

      fireEvent.change(nameInputs()[1], { target: { value: "Fixed" } });

      expect(lastArg(setAcdnErr)).toEqual(
        acdnErr(squads[0].squad_name, "Lane count error"),
      );
    });

    it("updating games stores a number and clears its error", () => {
      const squads = cleanSquads();
      squads[0].games_err = "Games error";
      const { setSquads } = renderSquads({ squads });

      fireEvent.change(gamesInputs()[0], { target: { value: "6" } });

      const updated = lastSquad(setSquads, squads[0].id);
      expect(updated.games).toBe(6);
      expect(updated.games_err).toBe("");
    });

    it("choosing an event sets event_id and clears its error, red tab and accordion error", () => {
      const squads = cleanSquads();
      squads[0].event_id = mockEvents[0].id;
      squads[0].event_id_err = "Event not found";
      squads[0].errClassName = objErrClassName;
      const { setSquads, setAcdnErr, markPendingChanges } = renderSquads({ squads });

      fireEvent.change(eventSelects()[0], {
        target: { value: mockEvents[1].id },
      });

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      const updated = lastSquad(setSquads, squads[0].id);
      expect(updated.event_id).toBe(mockEvents[1].id);
      expect(updated.event_id_err).toBe("");
      expect(updated.errClassName).toBe("");
      expect(lastArg(setAcdnErr)).toEqual(noAcdnErr);
    });

    it("updating the date sets squad_date_str and clears its error", () => {
      const squads = cleanSquads();
      squads[0].squad_date_err = "Date is required";
      const { setSquads } = renderSquads({ squads });

      fireEvent.change(dateInputs()[0], { target: { value: "2025-01-15" } });

      const updated = lastSquad(setSquads, squads[0].id);
      expect(updated.squad_date_str).toBe("2025-01-15");
      expect(updated.squad_date_err).toBe("");
    });

    it("an incomplete date leaves the squad's date and date error as they were", () => {
      const squads = cleanSquads();
      squads[0].squad_date_err = "Date is required";
      const { setSquads } = renderSquads({ squads });

      // a date input reports "" until the date is complete
      fireEvent.change(dateInputs()[0], { target: { value: "" } });

      const updated = lastSquad(setSquads, squads[0].id);
      expect(updated.squad_date_str).toBe(squads[0].squad_date_str);
      expect(updated.squad_date_err).toBe("Date is required");
    });

    it("updating the start time sets squad_time and clears its error", () => {
      const squads = cleanSquads();
      squads[0].squad_time_err = "Time is required";
      const { setSquads } = renderSquads({ squads });

      fireEvent.change(timeInputs()[0], { target: { value: "09:30" } });

      const updated = lastSquad(setSquads, squads[0].id);
      expect(updated.squad_time).toBe("09:30");
      expect(updated.squad_time_err).toBe("");
    });
  });

  describe("starting lane and # of lanes update the squad's lanes", () => {
    /** squad 1 on 4 lanes starting at 1 */
    const setup = () => {
      const squads = cleanSquads();
      squads[0] = { ...squads[0], starting_lane: 1, lane_count: 4 };
      const lanes = cloneDeep(mockLanes);
      return { squads, lanes, ...renderSquads({ squads, lanes }) };
    };
    const otherLanes = (lanes: laneType[], squadId: string) =>
      lanes.filter((l) => l.squad_id !== squadId);

    it("a valid starting lane rebuilds the squad's lanes from that lane", () => {
      const { squads, lanes, setSquads, setLanes } = setup();

      fireEvent.change(startLaneInputs()[0], { target: { value: "15" } });

      expect(lastSquad(setSquads, squads[0].id).starting_lane).toBe(15);
      const updated = lastArg<laneType[]>(setLanes);
      expect(laneNumbers(updated, squads[0].id)).toEqual(range(15, 4));
      expect(otherLanes(updated, squads[0].id)).toEqual(
        otherLanes(lanes, squads[0].id),
      );
    });

    it("a valid # of lanes rebuilds the squad's lanes with that many lanes", () => {
      const { squads, lanes, setLanes } = setup();

      fireEvent.change(laneCountInputs()[0], { target: { value: "16" } });

      const updated = lastArg<laneType[]>(setLanes);
      expect(laneNumbers(updated, squads[0].id)).toEqual(range(1, 16));
      expect(otherLanes(updated, squads[0].id)).toEqual(
        otherLanes(lanes, squads[0].id),
      );
    });

    it.each([
      ["an even starting lane", startLaneInputs, "2"],
      ["a starting lane over the maximum", startLaneInputs, String(maxStartLane + 2)],
      ["an odd # of lanes", laneCountInputs, "11"],
      ["a # of lanes over the maximum", laneCountInputs, String(maxLaneCount + 2)],
    ])(
      "%s removes the squad's lanes and keeps every other lane",
      (_label, getInputs, value) => {
        const { squads, lanes, setLanes } = setup();

        fireEvent.change(getInputs()[0], { target: { value } });

        const updated = lastArg<laneType[]>(setLanes);
        expect(laneNumbers(updated, squads[0].id)).toEqual([]);
        expect(updated).toEqual(otherLanes(lanes, squads[0].id));
      },
    );
  });

  describe("handleBlur", () => {
    it("an empty name resets to 'Squad <sort_order>' and clears the name error", () => {
      const squads = cleanSquads();
      squads[1].squad_name_err = "Squad Name is required";
      const { setSquads, markPendingChanges } = renderSquads({ squads });

      fireEvent.blur(nameInputs()[1], { target: { name: "name", value: "" } });

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      const updated = lastSquad(setSquads, squads[1].id);
      expect(updated.squad_name).toBe(`Squad ${squads[1].sort_order}`);
      expect(updated.tab_title).toBe(`Squad ${squads[1].sort_order}`);
      expect(updated.squad_name_err).toBe("");
    });

    it("empty games resets to 3 and clears its error", () => {
      const squads = cleanSquads();
      squads[0].games_err = "Games error";
      const { setSquads } = renderSquads({ squads });

      fireEvent.blur(gamesInputs()[0], { target: { name: "games", value: "" } });

      const updated = lastSquad(setSquads, squads[0].id);
      expect(updated.games).toBe(3);
      expect(updated.games_err).toBe("");
    });

    it("an empty starting lane resets to 1 and rebuilds the squad's lanes", () => {
      const squads = cleanSquads();
      squads[0] = { ...squads[0], starting_lane: 7, lane_count: 4 };
      const { setSquads, setLanes } = renderSquads({ squads });

      fireEvent.blur(startLaneInputs()[0], {
        target: { name: "starting_lane", value: "" },
      });

      expect(lastSquad(setSquads, squads[0].id).starting_lane).toBe(1);
      // before the fix the lanes stayed cleared
      expect(laneNumbers(lastArg(setLanes), squads[0].id)).toEqual(range(1, 4));
    });

    it("an empty # of lanes resets to 2 and rebuilds the squad's lanes", () => {
      const squads = cleanSquads();
      squads[0] = { ...squads[0], starting_lane: 5, lane_count: 8 };
      const { setSquads, setLanes } = renderSquads({ squads });

      fireEvent.blur(laneCountInputs()[0], {
        target: { name: "lane_count", value: "" },
      });

      expect(lastSquad(setSquads, squads[0].id).lane_count).toBe(2);
      expect(laneNumbers(lastArg(setLanes), squads[0].id)).toEqual([5, 6]);
    });

    it("does not rebuild lanes when the other lane field is still invalid", () => {
      const squads = cleanSquads();
      squads[0] = { ...squads[0], starting_lane: 7, lane_count: 3 }; // odd count
      const { setLanes } = renderSquads({ squads });

      fireEvent.blur(startLaneInputs()[0], {
        target: { name: "starting_lane", value: "" },
      });

      expect(setLanes).not.toHaveBeenCalled();
    });

    it("an empty date resets to today and clears its error", () => {
      const squads = cleanSquads();
      squads[0].squad_date_err = "Date is required";
      const { setSquads } = renderSquads({ squads });

      fireEvent.blur(dateInputs()[0], {
        target: { name: "squad_date_str", value: "" },
      });

      const updated = lastSquad(setSquads, squads[0].id);
      expect(updated.squad_date_str).toBe(todayStr());
      expect(updated.squad_date_err).toBe("");
    });

    it("an empty start time is stored as '' and clears its error", () => {
      const squads = cleanSquads();
      squads[0].squad_time_err = "Time is required";
      const { setSquads } = renderSquads({ squads });

      fireEvent.blur(timeInputs()[0], {
        target: { name: "squad_time", value: "" },
      });

      const updated = lastSquad(setSquads, squads[0].id);
      expect(updated.squad_time).toBe("");
      expect(updated.squad_time_err).toBe("");
    });

    it("a non-empty value does nothing", () => {
      const { setSquads, setLanes, markPendingChanges } = renderSquads();

      fireEvent.blur(nameInputs()[0], {
        target: { name: "name", value: "Still Here" },
      });
      fireEvent.blur(startLaneInputs()[0], {
        target: { name: "starting_lane", value: "3" },
      });

      expect(setSquads).not.toHaveBeenCalled();
      expect(setLanes).not.toHaveBeenCalled();
      expect(markPendingChanges).not.toHaveBeenCalled();
    });
  });

  describe("isDisabled = true", () => {
    it("hides the Create Squad tab and keeps the first squad active", () => {
      const squads = cleanSquads();
      renderSquads({ squads, isDisabled: true });

      expect(createContainer()).not.toBeInTheDocument();
      expect(screen.queryByTestId("squadAdd")).not.toBeInTheDocument();
      expect(
        screen.queryByRole("tab", { name: "Create Squad" }),
      ).not.toBeInTheDocument();
      expect(getTab(squads[0].tab_title)).toHaveAttribute(
        "aria-selected",
        "true",
      );
    });

    it("disables Delete, and clicking it opens no dialog", async () => {
      const user = userEvent.setup();
      const { setSquads, setLanes, markPendingChanges } = renderSquads({
        squads: cleanSquadsPlusThird(),
        lanes: lanesPlusThird(),
        isDisabled: true,
      });

      expect(deleteBtn(thirdSquadId)).toBeDisabled();
      await user.click(deleteBtn(thirdSquadId));

      expect(setSquads).not.toHaveBeenCalled();
      expect(setLanes).not.toHaveBeenCalled();
      expect(markPendingChanges).not.toHaveBeenCalled();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it.each([
      ["Squad Name", nameInputs, "New Name"],
      ["Squad Games", gamesInputs, "5"],
      ["Starting Lane", startLaneInputs, "9"],
      ["# of Lanes", laneCountInputs, "6"],
      ["Start Time", timeInputs, "10:00"],
    ] as const)(
      "disables every %s input, and typing does nothing",
      async (_label, getInputs, text) => {
        const user = userEvent.setup();
        const { setSquads, setLanes, markPendingChanges } = renderSquads({
          isDisabled: true,
        });

        for (const input of getInputs()) {
          expect(input).toBeDisabled();
          await user.type(input, text);
        }

        expect(setSquads).not.toHaveBeenCalled();
        expect(setLanes).not.toHaveBeenCalled();
        expect(markPendingChanges).not.toHaveBeenCalled();
      },
    );

    it("disables every Event select and Date input", () => {
      renderSquads({ isDisabled: true });

      [...eventSelects(), ...dateInputs()].forEach((el) =>
        expect(el).toBeDisabled(),
      );
    });
  });

  describe("without the optional markPendingChanges prop", () => {
    it("changes the Create Squad tab without crashing", () => {
      renderSquads({ markPendingChanges: undefined });

      change(createName(), "Late Squad");

      expect(createName()).toHaveValue("Late Squad");
    });

    it("edits the name, event and starting lane without crashing", () => {
      const { setSquads, setLanes } = renderSquads({
        markPendingChanges: undefined,
      });

      fireEvent.change(nameInputs()[0], { target: { value: "Updated" } });
      fireEvent.change(eventSelects()[0], {
        target: { value: mockEvents[1].id },
      });
      fireEvent.change(startLaneInputs()[0], { target: { value: "15" } });

      expect(setSquads).toHaveBeenCalledTimes(3);
      expect(setLanes).toHaveBeenCalled();
    });
  });

  describeIfMultiple("without markPendingChanges, multiple squads", () => {
    it("adds a squad without crashing", async () => {
      const user = userEvent.setup();
      const { setSquads, setLanes } = renderSquads({
        markPendingChanges: undefined,
      });

      enterValidSquad();
      await user.click(addButton());

      expect(setSquads).toHaveBeenCalled();
      expect(setLanes).toHaveBeenCalled();
    });

    it("deletes a squad without crashing", async () => {
      const user = userEvent.setup();
      const { setSquads, setLanes } = renderSquads({
        squads: cleanSquadsPlusThird(),
        lanes: lanesPlusThird(),
        markPendingChanges: undefined,
      });

      await deleteAndConfirm(user, thirdSquadId);

      expect(setSquads).toHaveBeenCalled();
      expect(setLanes).toHaveBeenCalled();
    });
  });

  describe("updatedLanes", () => {
    const squad: squadType = {
      ...initSquad,
      id: "sqd_A",
      starting_lane: 5,
      lane_count: 4,
    };
    const other: laneType = {
      id: "lan_other",
      lane_number: 1,
      squad_id: "sqd_B",
      in_use: true,
    };
    const old: laneType = {
      id: "lan_old",
      lane_number: 9,
      squad_id: "sqd_A",
      in_use: false,
    };

    it("keeps other squads' lanes and replaces this squad's lanes", () => {
      const result = updatedLanes([other, old], squad);

      expect(result[0]).toBe(other);
      expect(result.some((l) => l.id === "lan_old")).toBe(false);
      expect(laneNumbers(result, "sqd_A")).toEqual([5, 6, 7, 8]);
    });

    it("makes every new lane in use, with a new lane id", () => {
      const result = updatedLanes([], squad);

      result.forEach((lane) => {
        expect(lane.in_use).toBe(true);
        expect(lane.id).toMatch(/^lan_/);
      });
      expect(new Set(result.map((l) => l.id)).size).toBe(result.length);
    });

    it("returns [] for a squad with no id", () => {
      expect(updatedLanes([other], { ...squad, id: "" })).toEqual([]);
    });
  });

  describe("validLanes", () => {
    const base: squadType = {
      ...initSquad,
      starting_lane: minStartLane,
      lane_count: minLaneCount,
    };

    it("accepts the minimum and maximum starting lane and # of lanes", () => {
      expect(validLanes(base)).toBe(true);
      expect(
        validLanes({ ...base, starting_lane: maxStartLane, lane_count: maxLaneCount }),
      ).toBe(true);
    });

    it.each([
      ["starting lane below the minimum", { starting_lane: minStartLane - 2 }],
      ["starting lane above the maximum", { starting_lane: maxStartLane + 2 }],
      ["even starting lane", { starting_lane: minStartLane + 1 }],
      ["# of lanes below the minimum", { lane_count: minLaneCount - 2 }],
      ["# of lanes above the maximum", { lane_count: maxLaneCount + 2 }],
      ["odd # of lanes", { lane_count: minLaneCount + 1 }],
    ])("rejects a %s", (_label, change) => {
      expect(validLanes({ ...base, ...change })).toBe(false);
    });
  });
});
