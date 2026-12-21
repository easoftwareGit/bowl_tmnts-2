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
import { maxGames } from "@/lib/validation/constants";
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

const textboxes = (name: RegExp) =>
  screen.getAllByRole("textbox", { name }) as HTMLInputElement[];
const spinbuttons = (name: RegExp) =>
  screen.getAllByRole("spinbutton", { name }) as HTMLInputElement[];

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

// ---------------------------------------------------------------------------

describe("OneToNEvents - interactions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("add event", () => {
    it("passes the events plus one new event with correct defaults to setEvents", async () => {
      const user = userEvent.setup();
      const startingEvents = cleanEvents();
      const { setEvents, setAcdnErr, markPendingChanges } = renderEvents({
        events: startingEvents,
      });

      await user.click(screen.getByRole("button", { name: /add/i }));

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

    it("appends a new tab and keeps the first tab active", async () => {
      const user = userEvent.setup();
      render(<StatefulEvents initialEvents={cleanEvents()} />);

      expect(screen.getAllByRole("tab")).toHaveLength(2);
      await user.click(screen.getByRole("button", { name: /add/i }));

      const tabs = screen.getAllByRole("tab");
      expect(tabs).toHaveLength(3);
      expect(tabs[0]).toHaveAttribute("aria-selected", "true");
      expect(tabs[2]).toHaveAttribute("aria-selected", "false");
    });

    it("numbers each new event one higher than the last", async () => {
      const user = userEvent.setup();
      const startingEvents = cleanEvents();
      const lastSort = startingEvents[startingEvents.length - 1].sort_order;
      render(<StatefulEvents initialEvents={startingEvents} />);

      const addBtn = () => screen.getByRole("button", { name: /add/i });
      await user.click(addBtn());
      await user.click(addBtn());

      expect(
        screen.getByRole("tab", { name: `Event ${lastSort + 1}` }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("tab", { name: `Event ${lastSort + 2}` }),
      ).toBeInTheDocument();
    });
  });

  describe("delete event", () => {
    it("does not show a Delete button for the first event", () => {
      const events = cleanEvents();
      renderEvents({ events });

      expect(screen.queryByTestId(`eventDel${events[0].id}`)).not.toBeInTheDocument();
      expect(deleteBtn(events[1].id)).toBeInTheDocument();
    });

    it("gives each Delete button its own id", () => {
      const events = cleanEventsPlusThird();
      renderEvents({ events });

      const ids = screen
        .getAllByRole("button", { name: /delete event/i })
        .map((btn) => btn.id);
      expect(ids).toEqual([`eventDel${events[1].id}`, `eventDel${thirdEventId}`]);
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

    it("after a delete, makes the first tab active", async () => {
      const user = userEvent.setup();
      render(<StatefulEvents initialEvents={cleanEventsPlusThird()} />);

      await user.click(screen.getByRole("tab", { name: "Trios" }));
      await user.click(deleteBtn(thirdEventId));
      await user.click(screen.getByRole("button", { name: "Confirm" }));

      const tabs = screen.getAllByRole("tab");
      expect(tabs).toHaveLength(2);
      expect(tabs[0]).toHaveAttribute("aria-selected", "true");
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

    it("shows an error and does not delete when the event has a squad", async () => {
      const user = userEvent.setup();
      const events = cleanEvents();
      const squads = [{ ...cloneDeep(mockSquads[0]), event_id: events[1].id }];
      const { setEvents, markPendingChanges } = renderEvents({ events, squads });

      await user.click(deleteBtn(events[1].id));

      const modal = screen.getByTestId("error-modal");
      expect(within(modal).getByText("Cannot Delete")).toBeInTheDocument();
      expect(
        within(modal).getByText(
          `Cannot delete Event: ${events[1].event_name}. It has a Squad.`,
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

      const enter = async (input: HTMLInputElement, value: string) => {
        await user.clear(input);
        await user.type(input, value);
        await user.tab(); // blur recalculates L+P+O+X
      };
      await enter(lineageInputs()[0], "45");
      await enter(prizeInputs()[0], "95");
      await enter(otherInputs()[0], "4");
      await enter(expensesInputs()[0], "6");

      expect(lpoxInputs()[0]).toHaveValue(
        formatValueSymbSep2Dec("150", localConfig),
      );
    });
  });

  describe("isDisabled = true", () => {
    it("disables Add and Delete, and clicking them does nothing", async () => {
      const user = userEvent.setup();
      const events = cleanEvents();
      const { setEvents, setAcdnErr, markPendingChanges } = renderEvents({
        events,
        isDisabled: true,
      });

      const addBtn = screen.getByRole("button", { name: /add/i });
      const delBtn = deleteBtn(events[1].id);
      expect(addBtn).toBeDisabled();
      expect(delBtn).toBeDisabled();

      await user.click(addBtn);
      await user.click(delBtn);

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
      renderEvents();
      lpoxInputs().forEach((input) => expect(input).toBeDisabled());
    });
  });

  describe("without the optional markPendingChanges prop", () => {
    it("adds an event without crashing", async () => {
      const user = userEvent.setup();
      const { setEvents } = renderEvents({ markPendingChanges: undefined });

      await user.click(screen.getByRole("button", { name: /add/i }));

      expect(setEvents).toHaveBeenCalled();
    });

    it("updates event_name without crashing", () => {
      const { setEvents } = renderEvents({ markPendingChanges: undefined });

      fireEvent.change(nameInputs()[0], { target: { value: "Updated" } });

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

