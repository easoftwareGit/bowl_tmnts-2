// test/app/(private)/dataEntry/tmnts/oneToNEvents/oneToNEvents.interactions.test.tsx
// tests for src/app/(private)/dataEntry/tmntForm/oneToNEvents.tsx
import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { cloneDeep } from "lodash";
import OneToNEvents from "@/app/(private)/dataEntry/tmntForm/oneToNEvents";
import { mockEvents } from "../../../../../mocks/tmnts/singlesAndDoubles/mockEvents";
import { mockSquads } from "../../../../../mocks/tmnts/singlesAndDoubles/mockSquads";
import { localConfig } from "@/lib/currency/const";
import {
  formatValue2Dec,
  formatValueSymbSep2Dec,
} from "@/lib/currency/formatValue";
import { initEvent } from "@/lib/db/initVals";
import { calcLpox, calcLpoxValid } from "@/lib/db/helpers";
import {
  maxGames,
  maxTeamSize,
  minGames,
  minTeamSize,
} from "@/lib/validation/constants";
import {
  acdnErrClassName,
  getAcdnErrMsg,
  noAcdnErr,
  objErrClassName,
} from "@/app/(private)/dataEntry/tmntForm/errors";
import type { eventType, squadType } from "@/lib/types/types";

// simple stand-ins for the modals, so tests don't depend on react-bootstrap's Modal
jest.mock("@/components/modal/confirmModal", () => ({
  __esModule: true,
  default: ({ show, title, message, onConfirm, onCancel }: any) =>
    show ? (
      <div data-testid="confirm-modal">
        <p>{title}</p>
        <p>{message}</p>
        <button onClick={onConfirm}>Confirm</button>
        <button onClick={onCancel}>Cancel</button>
      </div>
    ) : null,
  delConfTitle: "Confirm Delete",
}));

jest.mock("@/components/modal/errorModal", () => ({
  __esModule: true,
  default: ({ show, title, message, onCancel }: any) =>
    show ? (
      <div data-testid="error-modal">
        <p>{title}</p>
        <p>{message}</p>
        <button onClick={onCancel}>Close</button>
      </div>
    ) : null,
  cannotDeleteTitle: "Cannot Delete",
}));

type Props = React.ComponentProps<typeof OneToNEvents>;

// Must match multipleEventsAllowed in oneToNEvents.tsx.
// false: the Add and Delete buttons are disabled, so the tests that add and
//        delete events are skipped
// true:  those tests run, and the "only 1 event allowed" tests are skipped
const multipleEventsAllowed = false as boolean;
const describeIfMultiple = multipleEventsAllowed ? describe : describe.skip;
const describeIfSingle = multipleEventsAllowed ? describe.skip : describe;

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

/** fresh copy of mockEvents with all errors cleared */
const cleanEvents = (): eventType[] =>
  cloneDeep(mockEvents).map((e) => ({
    ...e,
    event_name_err: "",
    team_size_err: "",
    games_err: "",
    added_money_err: "",
    entry_fee_err: "",
    lineage_err: "",
    prize_fund_err: "",
    other_err: "",
    expenses_err: "",
    lpox_err: "",
    errClassName: "",
  }));

/** cleanEvents plus a 3rd event ("Trios") with no squads */
const thirdEventId = "evt_3";
const cleanEventsPlusThird = (): eventType[] => {
  const events = cleanEvents();
  return [
    ...events,
    {
      ...initEvent,
      id: thirdEventId,
      tmnt_id: events[0].tmnt_id,
      sort_order: 3,
      event_name: "Trios",
      tab_title: "Trios",
    },
  ];
};

/** renders OneToNEvents with mock setters; any prop can be overridden */
const renderEvents = (overrides: Partial<Props> = {}) => {
  const setEvents = jest.fn();
  const setSquads = jest.fn();
  const setAcdnErr = jest.fn();
  const markPendingChanges = jest.fn();
  const props: Props = {
    events: cleanEvents(),
    setEvents,
    squads: [],
    setSquads,
    setAcdnErr,
    isDisabled: false,
    markPendingChanges,
    ...overrides,
  };
  render(<OneToNEvents {...props} />);
  return { props, setEvents, setSquads, setAcdnErr, markPendingChanges };
};

/** wraps OneToNEvents in real state, so setEvents re-renders the component */
const StatefulEvents: React.FC<{ initialEvents: eventType[] }> = ({
  initialEvents,
}) => {
  const [events, setEvents] = React.useState(initialEvents);
  const [squads, setSquads] = React.useState<squadType[]>([]);
  return (
    <OneToNEvents
      events={events}
      setEvents={setEvents}
      squads={squads}
      setSquads={setSquads}
      setAcdnErr={jest.fn()}
      isDisabled={false}
    />
  );
};

const lastArg = <T,>(fn: jest.Mock): T =>
  fn.mock.calls[fn.mock.calls.length - 1][0];

/** one event from the last setEvents call */
const lastEvent = (setEvents: jest.Mock, id: string): eventType => {
  const event = lastArg<eventType[]>(setEvents).find((e) => e.id === id);
  if (!event) throw new Error(`event ${id} not in last setEvents call`);
  return event;
};

const acdnErr = (objName: string, errMsg: string) => ({
  errClassName: acdnErrClassName,
  message: getAcdnErrMsg(objName, errMsg),
});

/** the "Create Event" tab's container, null when isDisabled */
const createContainer = () => screen.queryByTestId("createEventContainer");

/** leaves out the "Create Event" inputs, so index 0 is the first event */
const eventTabsOnly = (inputs: HTMLElement[]) =>
  inputs.filter(
    (input) => !createContainer()?.contains(input),
  ) as HTMLInputElement[];

// inputs in the existing event tabs
const textboxes = (name: RegExp) =>
  eventTabsOnly(screen.getAllByRole("textbox", { name }));
const spinbuttons = (name: RegExp) =>
  eventTabsOnly(screen.getAllByRole("spinbutton", { name }));

const nameInputs = () => textboxes(/event name/i);
const teamSizeInputs = () => spinbuttons(/team size/i);
const gamesInputs = () => spinbuttons(/event games/i);
const addedInputs = () => textboxes(/added \$/i);
const entryFeeInputs = () => textboxes(/entry fee/i);
const lineageInputs = () => textboxes(/lineage/i);
const prizeInputs = () => textboxes(/prize fund/i);
const otherInputs = () => textboxes(/other/i);
const expensesInputs = () => textboxes(/expenses/i);
const lpoxInputs = () => textboxes(/L\+P\+O\+X/i);

const deleteBtn = (id: string) => screen.getByTestId(`eventDel${id}`);

// inputs and button in the "Create Event" tab
const inCreate = () => within(screen.getByTestId("createEventContainer"));
const createText = (name: RegExp) =>
  inCreate().getByRole("textbox", { name }) as HTMLInputElement;
const createNumber = (name: RegExp) =>
  inCreate().getByRole("spinbutton", { name }) as HTMLInputElement;
const addButton = () => inCreate().getByRole("button", { name: "Add Event" });

const getTab = (name: string) => screen.getByRole("tab", { name });

/** clears an input, types a value, then leaves the input */
const enter = async (
  user: ReturnType<typeof userEvent.setup>,
  input: HTMLInputElement,
  value: string,
) => {
  await user.clear(input);
  await user.type(input, value);
  await user.tab(); // blur formats the amounts and recalculates L+P+O+X
};

// ---------------------------------------------------------------------------

describe("OneToNEvents - interactions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describeIfSingle("only 1 event allowed", () => {
    it("disables Add, and clicking it does nothing", async () => {
      const user = userEvent.setup();
      const { setEvents, setAcdnErr, markPendingChanges } = renderEvents();

      expect(addButton()).toBeDisabled();
      await user.click(addButton());

      expect(setEvents).not.toHaveBeenCalled();
      expect(setAcdnErr).not.toHaveBeenCalled();
      expect(markPendingChanges).not.toHaveBeenCalled();
    });

    it("disables Delete on every event, and clicking it opens no modal", async () => {
      const user = userEvent.setup();
      const events = cleanEventsPlusThird(); // the 3rd event has no squads
      const { setEvents, markPendingChanges } = renderEvents({ events });

      for (const event of events) {
        expect(deleteBtn(event.id)).toBeDisabled();
        await user.click(deleteBtn(event.id));
      }

      expect(screen.queryByTestId("confirm-modal")).not.toBeInTheDocument();
      expect(screen.queryByTestId("error-modal")).not.toBeInTheDocument();
      expect(setEvents).not.toHaveBeenCalled();
      expect(markPendingChanges).not.toHaveBeenCalled();
    });

    it("typing in the Create Event tab does not mark pending changes", async () => {
      const user = userEvent.setup();
      const { markPendingChanges } = renderEvents();

      await enter(user, createText(/event name/i), "Trios");
      await enter(user, createText(/entry fee/i), "90");

      // the event can't be added, so there is nothing to save
      expect(markPendingChanges).not.toHaveBeenCalled();
    });
  });

  describe("Create Event tab - editing", () => {
    it("clicking the Create Event tab makes it active", async () => {
      const user = userEvent.setup();
      renderEvents();
      expect(getTab("Create Event")).toHaveAttribute("aria-selected", "false");

      await user.click(getTab("Create Event"));

      expect(getTab("Create Event")).toHaveAttribute("aria-selected", "true");
    });

    it("typing only changes the create tab, not the events, squads or accordion", async () => {
      const user = userEvent.setup();
      const events = cleanEvents();
      const { setEvents, setSquads, setAcdnErr } = renderEvents({
        events,
        squads: cloneDeep(mockSquads),
      });

      await enter(user, createText(/event name/i), "Trios");
      await enter(user, createNumber(/team size/i), "3");
      await enter(user, createNumber(/event games/i), "5");
      await enter(user, createText(/added \$/i), "500");

      expect(createText(/event name/i)).toHaveValue("Trios");
      expect(createNumber(/team size/i)).toHaveValue(3);
      expect(createNumber(/event games/i)).toHaveValue(5);
      expect(getTab("Create Event")).toBeInTheDocument(); // title is fixed
      expect(nameInputs().map((input) => input.value)).toEqual(
        events.map((event) => event.event_name),
      );
      expect(setEvents).not.toHaveBeenCalled();
      expect(setSquads).not.toHaveBeenCalled();
      expect(setAcdnErr).not.toHaveBeenCalled();
    });

    it("updates L+P+O+X as the parts of the entry fee are entered", async () => {
      const user = userEvent.setup();
      renderEvents();

      await enter(user, createText(/lineage/i), "45");
      await enter(user, createText(/prize fund/i), "95");
      await enter(user, createText(/other/i), "4");
      await enter(user, createText(/expenses/i), "6");

      expect(createText(/L\+P\+O\+X/i)).toHaveValue(
        formatValueSymbSep2Dec("150", localConfig),
      );
      expect(createText(/L\+P\+O\+X/i)).toBeDisabled();
    });

    it("an empty name resets to 'Event <next number>'", async () => {
      const user = userEvent.setup();
      const events = cleanEvents();
      const nextSort = events[events.length - 1].sort_order + 1;
      renderEvents({ events });

      await user.clear(createText(/event name/i));
      expect(createText(/event name/i)).toHaveValue("");
      await user.tab();

      expect(createText(/event name/i)).toHaveValue(`Event ${nextSort}`);
    });
  });

  describeIfMultiple("add event", () => {
    it("passes the events plus one new event with correct defaults to setEvents", async () => {
      const user = userEvent.setup();
      const startingEvents = cleanEvents();
      const { setEvents, setAcdnErr, markPendingChanges } = renderEvents({
        events: startingEvents,
      });

      await user.click(addButton());

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      expect(setEvents).toHaveBeenCalledTimes(1);

      const updated = lastArg<eventType[]>(setEvents);
      expect(updated).toHaveLength(startingEvents.length + 1);
      expect(updated.slice(0, startingEvents.length)).toEqual(startingEvents);

      const lastSort = startingEvents[startingEvents.length - 1].sort_order;
      const newEvent = updated[updated.length - 1];
      expect(newEvent).toEqual({
        ...initEvent,
        id: newEvent.id,
        tmnt_id: startingEvents[0].tmnt_id,
        sort_order: lastSort + 1,
        event_name: `Event ${lastSort + 1}`,
        tab_title: `Event ${lastSort + 1}`,
      });
      expect(newEvent.id).toMatch(/^evt_/);
      expect(startingEvents.some((e) => e.id === newEvent.id)).toBe(false);
      expect(setAcdnErr).not.toHaveBeenCalled();
    });

    it("appends a new tab and keeps the Create Event tab active", async () => {
      const user = userEvent.setup();
      render(<StatefulEvents initialEvents={cleanEvents()} />);
      // Create Event + 2 events
      expect(screen.getAllByRole("tab")).toHaveLength(3);

      await user.click(getTab("Create Event"));
      await user.click(addButton());

      const tabs = screen.getAllByRole("tab");
      expect(tabs).toHaveLength(4);
      expect(tabs[0]).toHaveTextContent("Create Event");
      expect(tabs[0]).toHaveAttribute("aria-selected", "true");
      expect(tabs[3]).toHaveAttribute("aria-selected", "false");
    });

    it("numbers each new event one higher than the last", async () => {
      const user = userEvent.setup();
      const startingEvents = cleanEvents();
      const lastSort = startingEvents[startingEvents.length - 1].sort_order;
      render(<StatefulEvents initialEvents={startingEvents} />);

      await user.click(addButton());
      await user.click(addButton());

      expect(
        screen.getByRole("tab", { name: `Event ${lastSort + 1}` }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("tab", { name: `Event ${lastSort + 2}` }),
      ).toBeInTheDocument();
    });

    it("adds an event with the values the user entered, then resets the tab", async () => {
      const user = userEvent.setup();
      const events = cleanEvents();
      const nextSort = events[events.length - 1].sort_order + 1;
      const { setEvents, markPendingChanges } = renderEvents({ events });

      await enter(user, createText(/event name/i), "Trios");
      expect(markPendingChanges).toHaveBeenCalledWith(true);
      await enter(user, createNumber(/team size/i), "3");
      await enter(user, createNumber(/event games/i), "5");
      await enter(user, createText(/entry fee/i), "150");
      await enter(user, createText(/lineage/i), "50");
      await enter(user, createText(/prize fund/i), "100");
      await user.click(addButton());

      const updated = lastArg<eventType[]>(setEvents);
      expect(updated).toHaveLength(events.length + 1);
      const newEvent = updated[updated.length - 1];
      expect(newEvent).toMatchObject({
        tmnt_id: events[0].tmnt_id,
        event_name: "Trios",
        tab_title: "Trios",
        team_size: 3,
        games: 5,
        entry_fee: formatValue2Dec("150", localConfig),
        lineage: formatValue2Dec("50", localConfig),
        prize_fund: formatValue2Dec("100", localConfig),
        lpox_err: "",
        errClassName: "",
      });
      expect(newEvent.lpox).toBe(calcLpox(newEvent));

      expect(createText(/event name/i)).toHaveValue(`Event ${nextSort + 1}`);
      expect(createNumber(/team size/i)).toHaveValue(initEvent.team_size);
      expect(createNumber(/event games/i)).toHaveValue(initEvent.games);
      expect(createText(/entry fee/i)).toHaveValue(initEvent.entry_fee);
    });

    /** the input, an invalid value, and the error expected after clicking Add */
    const invalidValues: [
      string,
      () => HTMLInputElement,
      string,
      string,
      string,
    ][] = [
      [
        "a name with only spaces",
        () => createText(/event name/i),
        "   ",
        "dangerCreateEventName",
        "Event Name is required",
      ],
      [
        "a name that is already used",
        () => createText(/event name/i),
        mockEvents[0].event_name,
        "dangerCreateEventName",
        `"${mockEvents[0].event_name}" has already been used.`,
      ],
      [
        "a Team Size that is too low",
        () => createNumber(/team size/i),
        String(minTeamSize - 1),
        "dangerCreateTeamSize",
        "Team Size cannot be less than " + minTeamSize,
      ],
      [
        "a Team Size that is too high",
        () => createNumber(/team size/i),
        String(maxTeamSize + 1),
        "dangerCreateTeamSize",
        "Team Size cannot be more than " + maxTeamSize,
      ],
      [
        "Event Games that is too low",
        () => createNumber(/event games/i),
        String(minGames - 1),
        "dangerCreateEventGames",
        "Event Games cannot be less than " + minGames,
      ],
      [
        "Event Games that is too high",
        () => createNumber(/event games/i),
        String(maxGames + 1),
        "dangerCreateEventGames",
        "Event Games cannot be more than " + maxGames,
      ],
      [
        "an Entry Fee that does not match L+P+O+X",
        () => createText(/entry fee/i),
        "150",
        "dangerCreateEventLpox",
        "Entry Fee ≠ LPOX",
      ],
    ];

    it.each(invalidValues)(
      "%s shows an error in the create tab and does not add the event",
      async (_label, getInput, value, dangerId, errMsg) => {
        const user = userEvent.setup();
        const { setEvents, setAcdnErr } = renderEvents();

        fireEvent.change(getInput(), { target: { value } });
        await user.click(addButton());

        expect(screen.getByTestId(dangerId)).toHaveTextContent(errMsg);
        expect(setEvents).not.toHaveBeenCalled();
        expect(setAcdnErr).not.toHaveBeenCalled();
      },
    );

    it("fixing the value clears the error, and the event can be added", async () => {
      const user = userEvent.setup();
      const { setEvents } = renderEvents();

      fireEvent.change(createText(/event name/i), {
        target: { value: mockEvents[0].event_name },
      });
      await user.click(addButton());
      expect(createText(/event name/i)).toHaveClass("is-invalid");

      fireEvent.change(createText(/event name/i), {
        target: { value: "Trios" },
      });
      expect(createText(/event name/i)).not.toHaveClass("is-invalid");
      expect(screen.getByTestId("dangerCreateEventName")).toBeEmptyDOMElement();

      await user.click(addButton());
      expect(setEvents).toHaveBeenCalledTimes(1);
    });
  });

  describe("Delete buttons", () => {
    it("gives every event its own Delete button", () => {
      const events = cleanEventsPlusThird();
      renderEvents({ events });

      const ids = screen
        .getAllByRole("button", { name: "Delete Event" })
        .map((btn) => btn.id);
      expect(ids).toEqual(events.map((event) => `eventDel${event.id}`));
    });

    it("disables Delete when there is only one event", () => {
      const events = cleanEvents().slice(0, 1);
      renderEvents({ events });

      expect(deleteBtn(events[0].id)).toBeDisabled();
    });
  });

  describeIfMultiple("delete event", () => {
    it("can delete the first event, then focuses the next one and disables its Delete button", async () => {
      const user = userEvent.setup();
      const events = cleanEvents();
      render(<StatefulEvents initialEvents={events} />);

      await user.click(deleteBtn(events[0].id));
      await user.click(screen.getByRole("button", { name: "Confirm" }));

      expect(
        screen.queryByRole("tab", { name: events[0].tab_title }),
      ).not.toBeInTheDocument();
      expect(getTab(events[1].tab_title)).toHaveAttribute(
        "aria-selected",
        "true",
      );
      // only 1 event left, so it can't be deleted
      expect(deleteBtn(events[1].id)).toBeDisabled();
    });

    it("asks to confirm, then removes the event and clears the accordion error", async () => {
      const user = userEvent.setup();
      const events = cleanEventsPlusThird();
      const { setEvents, setAcdnErr, markPendingChanges } = renderEvents({
        events,
      });

      await user.click(deleteBtn(thirdEventId));

      const modal = screen.getByTestId("confirm-modal");
      expect(
        within(modal).getByText("Do you want to delete Event: Trios?"),
      ).toBeInTheDocument();
      expect(setEvents).not.toHaveBeenCalled();

      await user.click(within(modal).getByRole("button", { name: "Confirm" }));

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      expect(setEvents).toHaveBeenCalledTimes(1);
      expect(lastArg(setEvents)).toEqual(
        events.filter((e) => e.id !== thirdEventId),
      );
      expect(lastArg(setAcdnErr)).toEqual(noAcdnErr);
      expect(screen.queryByTestId("confirm-modal")).not.toBeInTheDocument();
    });

    it("after a delete, sets the accordion error to the next event that still has an error", async () => {
      const user = userEvent.setup();
      const events = cleanEventsPlusThird();
      events[0].games_err = "Games error";
      const { setAcdnErr } = renderEvents({ events });

      await user.click(deleteBtn(thirdEventId));
      await user.click(screen.getByRole("button", { name: "Confirm" }));

      expect(lastArg(setAcdnErr)).toEqual(
        acdnErr(events[0].event_name, "Games error"),
      );
    });

    it("after a delete, makes the first event's tab active", async () => {
      const user = userEvent.setup();
      const events = cleanEventsPlusThird();
      render(<StatefulEvents initialEvents={events} />);

      await user.click(getTab("Trios"));
      await user.click(deleteBtn(thirdEventId));
      await user.click(screen.getByRole("button", { name: "Confirm" }));

      // Create Event + 2 events
      expect(screen.getAllByRole("tab")).toHaveLength(3);
      expect(getTab(events[0].tab_title)).toHaveAttribute(
        "aria-selected",
        "true",
      );
    });

    it("does not delete when the user cancels", async () => {
      const user = userEvent.setup();
      const { setEvents, setAcdnErr, markPendingChanges } = renderEvents({
        events: cleanEventsPlusThird(),
      });

      await user.click(deleteBtn(thirdEventId));
      await user.click(screen.getByRole("button", { name: "Cancel" }));

      expect(setEvents).not.toHaveBeenCalled();
      expect(setAcdnErr).not.toHaveBeenCalled();
      expect(markPendingChanges).not.toHaveBeenCalled();
      expect(screen.queryByTestId("confirm-modal")).not.toBeInTheDocument();
    });

    it.each([
      ["first", 0],
      ["second", 1],
    ])("shows an error and does not delete when the %s event has a squad", async (_label, index) => {
      const user = userEvent.setup();
      const events = cleanEvents();
      const target = events[index];
      const squads = [{ ...cloneDeep(mockSquads[0]), event_id: target.id }];
      const { setEvents, markPendingChanges } = renderEvents({ events, squads });

      await user.click(deleteBtn(target.id));

      const modal = screen.getByTestId("error-modal");
      expect(within(modal).getByText("Cannot Delete")).toBeInTheDocument();
      expect(
        within(modal).getByText(
          `Cannot delete Event: ${target.event_name}. It has a Squad.`,
        ),
      ).toBeInTheDocument();
      expect(screen.queryByTestId("confirm-modal")).not.toBeInTheDocument();

      await user.click(within(modal).getByRole("button", { name: "Close" }));

      expect(screen.queryByTestId("error-modal")).not.toBeInTheDocument();
      expect(setEvents).not.toHaveBeenCalled();
      expect(markPendingChanges).not.toHaveBeenCalled();
    });
  });

  describe("editing name, team size and games", () => {
    it("updating event_name sets the tab title and clears the name error and accordion error", () => {
      const events = cleanEvents();
      events[1].event_name_err = "Event Name is required";
      events[1].errClassName = objErrClassName;
      const { setEvents, setAcdnErr, markPendingChanges } = renderEvents({
        events,
      });

      fireEvent.change(nameInputs()[1], { target: { value: "New Name" } });

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      const updated = lastEvent(setEvents, events[1].id);
      expect(updated.event_name).toBe("New Name");
      expect(updated.tab_title).toBe("New Name");
      expect(updated.event_name_err).toBe("");
      expect(updated.errClassName).toBe("");
      expect(lastArg(setAcdnErr)).toEqual(noAcdnErr);
    });

    it("only changes the edited event", () => {
      const events = cleanEvents();
      const { setEvents } = renderEvents({ events });

      fireEvent.change(nameInputs()[1], { target: { value: "Changed" } });

      expect(lastArg<eventType[]>(setEvents)[0]).toBe(events[0]);
    });

    it("keeps other errors on the edited event and leaves it marked as an error", () => {
      const events = cleanEvents();
      events[1].games_err = "Games error";
      events[1].errClassName = objErrClassName;
      const { setEvents, setAcdnErr } = renderEvents({ events });

      fireEvent.change(nameInputs()[1], { target: { value: "Changed" } });

      const updated = lastEvent(setEvents, events[1].id);
      expect(updated.games_err).toBe("Games error");
      expect(updated.errClassName).toBe(objErrClassName);
      expect(lastArg(setAcdnErr)).toEqual(acdnErr("Changed", "Games error"));
    });

    it("sets the accordion error to another event's error when the edited one is fixed", () => {
      const events = cleanEvents();
      events[0].team_size_err = "Team Size error";
      events[1].event_name_err = "Event Name is required";
      const { setAcdnErr } = renderEvents({ events });

      fireEvent.change(nameInputs()[1], { target: { value: "Fixed" } });

      expect(lastArg(setAcdnErr)).toEqual(
        acdnErr(events[0].event_name, "Team Size error"),
      );
    });

    it("updating team_size stores a number and clears its error", () => {
      const events = cleanEvents();
      events[1].team_size_err = "Team Size error";
      const { setEvents } = renderEvents({ events });

      fireEvent.change(teamSizeInputs()[1], { target: { value: "3" } });

      const updated = lastEvent(setEvents, events[1].id);
      expect(updated.team_size).toBe(3);
      expect(updated.team_size_err).toBe("");
    });

    it("updating games stores a number and clears its error", () => {
      const events = cleanEvents();
      events[1].games_err = "Games error";
      const { setEvents } = renderEvents({ events });

      fireEvent.change(gamesInputs()[1], { target: { value: "5" } });

      const updated = lastEvent(setEvents, events[1].id);
      expect(updated.games).toBe(5);
      expect(updated.games_err).toBe("");
    });
  });

  describe("changing games updates the event's squads", () => {
    /** event 0 has 3 games; squads A and B belong to it, squad C does not */
    const setup = (eventGames = 3) => {
      const events = cleanEvents();
      events[0].games = eventGames;
      const base = cloneDeep(mockSquads[0]);
      const squads: squadType[] = [
        { ...base, id: "sqd_A", event_id: events[0].id, games: eventGames },
        { ...base, id: "sqd_B", event_id: events[0].id, games: 4 },
        { ...base, id: "sqd_C", event_id: events[1].id, games: eventGames },
      ];
      return { events, squads, ...renderEvents({ events, squads }) };
    };

    it("updates a squad whose games matched the event's old games", () => {
      const { setSquads } = setup();

      fireEvent.change(gamesInputs()[0], { target: { value: "5" } });

      const updated = lastArg<squadType[]>(setSquads);
      expect(updated.find((s) => s.id === "sqd_A")!.games).toBe(5);
    });

    it("keeps a squad that has its own games count", () => {
      const { setSquads } = setup();

      fireEvent.change(gamesInputs()[0], { target: { value: "5" } });

      const updated = lastArg<squadType[]>(setSquads);
      expect(updated.find((s) => s.id === "sqd_B")!.games).toBe(4);
    });

    it("does not change squads of other events", () => {
      const { setSquads, squads } = setup();

      fireEvent.change(gamesInputs()[0], { target: { value: "5" } });

      const updated = lastArg<squadType[]>(setSquads);
      expect(updated.find((s) => s.id === "sqd_C")).toBe(squads[2]);
    });

    it("updates every linked squad when the event's games was 0", () => {
      const { setSquads } = setup(0);

      fireEvent.change(gamesInputs()[0], { target: { value: "5" } });

      const updated = lastArg<squadType[]>(setSquads);
      expect(updated.find((s) => s.id === "sqd_A")!.games).toBe(5);
      expect(updated.find((s) => s.id === "sqd_B")!.games).toBe(5);
    });

    it("does not update squads when games is out of range", () => {
      const { setSquads, setEvents, events } = setup();

      fireEvent.change(gamesInputs()[0], {
        target: { value: String(maxGames + 1) },
      });

      expect(setSquads).not.toHaveBeenCalled();
      expect(lastEvent(setEvents, events[0].id).games).toBe(maxGames + 1);
    });
  });

  describe("editing money fields", () => {
    it("stores the typed entry fee and clears its error and the accordion error", () => {
      const events = cleanEvents();
      events[0].entry_fee_err = "Entry Fee error";
      events[0].errClassName = objErrClassName;
      const { setEvents, setAcdnErr, markPendingChanges } = renderEvents({
        events,
      });

      fireEvent.change(entryFeeInputs()[0], { target: { value: "150" } });

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      const updated = lastEvent(setEvents, events[0].id);
      expect(updated.entry_fee).toBe("150");
      expect(updated.entry_fee_err).toBe("");
      expect(updated.errClassName).toBe("");
      expect(lastArg(setAcdnErr)).toEqual(noAcdnErr);
    });

    it("stores an empty string when the entry fee is cleared", async () => {
      const user = userEvent.setup();
      const events = cleanEvents();
      const { setEvents } = renderEvents({ events });

      await user.clear(entryFeeInputs()[0]);

      expect(lastEvent(setEvents, events[0].id).entry_fee).toBe("");
    });

    it("clears lpox_err when a part of the entry fee changes", () => {
      const events = cleanEvents();
      events[0].lpox_err = "Entry Fee ≠ LPOX";
      events[0].lineage = "1";
      const { setEvents } = renderEvents({ events });

      fireEvent.change(lineageInputs()[0], { target: { value: "12" } });

      const updated = lastEvent(setEvents, events[0].id);
      expect(updated.lineage).toBe("12");
      expect(updated.lpox_err).toBe("");
    });

    it("keeps lpox_err when added money changes, because it is not part of the entry fee", () => {
      const events = cleanEvents();
      events[0].lpox_err = "Entry Fee ≠ LPOX";
      const { setEvents } = renderEvents({ events });

      fireEvent.change(addedInputs()[0], { target: { value: "500" } });

      const updated = lastEvent(setEvents, events[0].id);
      expect(updated.added_money).toBe("500");
      expect(updated.lpox_err).toBe("Entry Fee ≠ LPOX");
    });
  });

  describe("handleBlur", () => {
    it("an empty event_name resets to 'Event <sort_order>' and clears the name error", () => {
      const events = cleanEvents();
      events[1].event_name_err = "Event Name is required";
      const { setEvents, markPendingChanges } = renderEvents({ events });

      fireEvent.blur(nameInputs()[1], {
        target: { name: "event_name", value: "" },
      });

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      const updated = lastEvent(setEvents, events[1].id);
      const expectedName = `Event ${events[1].sort_order}`;
      expect(updated.event_name).toBe(expectedName);
      expect(updated.tab_title).toBe(expectedName);
      // the old code cleared "name_err", a field that doesn't exist
      expect(updated.event_name_err).toBe("");
    });

    it("an empty team_size resets to 1 and clears its error", () => {
      const events = cleanEvents();
      events[0].team_size_err = "Team Size error";
      const { setEvents } = renderEvents({ events });

      fireEvent.blur(teamSizeInputs()[0], {
        target: { name: "team_size", value: "" },
      });

      const updated = lastEvent(setEvents, events[0].id);
      expect(updated.team_size).toBe(1);
      expect(updated.team_size_err).toBe("");
    });

    it("an empty games resets to 3 and clears its error", () => {
      const events = cleanEvents();
      events[0].games_err = "Games error";
      const { setEvents } = renderEvents({ events });

      fireEvent.blur(gamesInputs()[0], {
        target: { name: "games", value: "" },
      });

      const updated = lastEvent(setEvents, events[0].id);
      expect(updated.games).toBe(3);
      expect(updated.games_err).toBe("");
    });

    it("a money field with a value is formatted, and L+P+O+X is recalculated", () => {
      const events = cleanEvents();
      events[0].lineage_err = "Lineage error";
      const { setEvents, markPendingChanges } = renderEvents({ events });

      fireEvent.blur(lineageInputs()[0], {
        target: { name: "lineage", value: "45" },
      });

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      // EaCurrencyInput calls onValueChange on blur, then onBlur, so setEvents
      // is called twice. The last call is the one from handleBlur.
      expect(setEvents).toHaveBeenCalled();
      const updated = lastEvent(setEvents, events[0].id);
      expect(updated.lineage).toBe(formatValue2Dec("45", localConfig));
      expect(updated.lineage_err).toBe("");
      expect(updated.lpox).toBe(calcLpox(updated));
      expect(updated.lpox_valid).toBe(calcLpoxValid(updated));
    });

    it("an empty money field is stored as '', and L+P+O+X is recalculated", () => {
      const events = cleanEvents();
      const { setEvents } = renderEvents({ events });

      fireEvent.blur(otherInputs()[0], {
        target: { name: "other", value: "" },
      });

      const updated = lastEvent(setEvents, events[0].id);
      expect(updated.other).toBe("");
      expect(updated.lpox).toBe(calcLpox(updated));
    });

    it("a non-empty name, team size or games does nothing", () => {
      const { setEvents, markPendingChanges } = renderEvents();

      fireEvent.blur(nameInputs()[0], {
        target: { name: "event_name", value: "Still Here" },
      });
      fireEvent.blur(teamSizeInputs()[0], {
        target: { name: "team_size", value: "2" },
      });

      expect(setEvents).not.toHaveBeenCalled();
      expect(markPendingChanges).not.toHaveBeenCalled();
    });

    it("updates the L+P+O+X field as the parts of the entry fee are entered", async () => {
      const user = userEvent.setup();
      const events = cleanEvents();
      events[0] = {
        ...events[0],
        entry_fee: "150",
        lineage: "",
        prize_fund: "",
        other: "",
        expenses: "",
      };
      render(<StatefulEvents initialEvents={events} />);

      await enter(user, lineageInputs()[0], "45");
      await enter(user, prizeInputs()[0], "95");
      await enter(user, otherInputs()[0], "4");
      await enter(user, expensesInputs()[0], "6");

      expect(lpoxInputs()[0]).toHaveValue(
        formatValueSymbSep2Dec("150", localConfig),
      );
    });
  });

  describe("isDisabled = true", () => {
    it("hides the Create Event tab and keeps the first event active", () => {
      const events = cleanEvents();
      renderEvents({ events, isDisabled: true });

      expect(createContainer()).not.toBeInTheDocument();
      expect(screen.queryByTestId("eventAdd")).not.toBeInTheDocument();
      expect(
        screen.queryByRole("tab", { name: "Create Event" }),
      ).not.toBeInTheDocument();
      expect(getTab(events[0].tab_title)).toHaveAttribute(
        "aria-selected",
        "true",
      );
    });

    it("disables Delete, and clicking it opens no modal", async () => {
      const user = userEvent.setup();
      const { setEvents, setAcdnErr, markPendingChanges } = renderEvents({
        events: cleanEventsPlusThird(),
        isDisabled: true,
      });

      expect(deleteBtn(thirdEventId)).toBeDisabled();
      await user.click(deleteBtn(thirdEventId));

      expect(setEvents).not.toHaveBeenCalled();
      expect(setAcdnErr).not.toHaveBeenCalled();
      expect(markPendingChanges).not.toHaveBeenCalled();
      expect(screen.queryByTestId("confirm-modal")).not.toBeInTheDocument();
    });

    it.each([
      ["Event Name", nameInputs, "New Name"],
      ["Team Size", teamSizeInputs, "2"],
      ["Event Games", gamesInputs, "5"],
      ["Added $", addedInputs, "100"],
      ["Entry Fee", entryFeeInputs, "100"],
      ["Lineage", lineageInputs, "20"],
      ["Prize Fund", prizeInputs, "70"],
      ["Other", otherInputs, "5"],
      ["Expenses", expensesInputs, "5"],
    ] as const)(
      "disables every %s input, and typing does nothing",
      async (_label, getInputs, text) => {
        const user = userEvent.setup();
        const { setEvents, setSquads, markPendingChanges } = renderEvents({
          isDisabled: true,
        });

        for (const input of getInputs()) {
          expect(input).toBeDisabled();
          await user.type(input, text);
        }

        expect(setEvents).not.toHaveBeenCalled();
        expect(setSquads).not.toHaveBeenCalled();
        expect(markPendingChanges).not.toHaveBeenCalled();
      },
    );

    it("always disables the L+P+O+X field", () => {
      renderEvents(); // isDisabled is false
      lpoxInputs().forEach((input) => expect(input).toBeDisabled());
    });
  });

  describe("without the optional markPendingChanges prop", () => {
    it("types in the Create Event tab without crashing", () => {
      renderEvents({ markPendingChanges: undefined });

      fireEvent.change(createText(/event name/i), {
        target: { value: "Trios" },
      });

      expect(createText(/event name/i)).toHaveValue("Trios");
    });

    it("updates event_name without crashing", () => {
      const { setEvents } = renderEvents({ markPendingChanges: undefined });

      fireEvent.change(nameInputs()[0], { target: { value: "Updated" } });

      expect(setEvents).toHaveBeenCalled();
    });
  });

  describeIfMultiple("without markPendingChanges, multiple events", () => {
    it("adds an event without crashing", async () => {
      const user = userEvent.setup();
      const { setEvents } = renderEvents({ markPendingChanges: undefined });

      await user.click(addButton());

      expect(setEvents).toHaveBeenCalled();
    });

    it("deletes an event without crashing", async () => {
      const user = userEvent.setup();
      const { setEvents } = renderEvents({
        events: cleanEventsPlusThird(),
        markPendingChanges: undefined,
      });

      await user.click(deleteBtn(thirdEventId));
      await user.click(screen.getByRole("button", { name: "Confirm" }));

      expect(setEvents).toHaveBeenCalled();
    });
  });
});
