// test/app/(private)/dataEntry/tmnts/oneToNEvents/oneToNEvents.render.test.tsx
// tests for src/app/(private)/dataEntry/tmntForm/oneToNEvents.tsx
// (rendering only - clicks, typing and deletes are in oneToNEvents.interactions.test.tsx)
import React, { act } from "react";
import {
  render,
  screen,
  waitForElementToBeRemoved,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { cloneDeep } from "lodash";
import OneToNEvents from "@/app/(private)/dataEntry/tmntForm/oneToNEvents";
import { mockEvents } from "../../../../../mocks/tmnts/singlesAndDoubles/mockEvents";
import { mockSquads } from "../../../../../mocks/tmnts/singlesAndDoubles/mockSquads";
import { localConfig } from "@/lib/currency/const";
import { formatValueSymbSep2Dec } from "@/lib/currency/formatValue";
import { initEvent } from "@/lib/db/initVals";
import { maxEventLength } from "@/lib/validation/constants";
import type { eventType, validTypeStrings } from "@/lib/types/types";

type Props = React.ComponentProps<typeof OneToNEvents>;

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

/** renders OneToNEvents with a fresh copy of mockEvents; any prop can be overridden */
const renderEvents = (overrides: Partial<Props> = {}) => {
  const props: Props = {
    events: cloneDeep(mockEvents),
    setEvents: jest.fn(),
    squads: cloneDeep(mockSquads),
    setSquads: jest.fn(),
    setAcdnErr: jest.fn(),
    isDisabled: false,
    markPendingChanges: jest.fn(),
    ...overrides,
  };
  render(<OneToNEvents {...props} />);
  return props;
};

/** mockEvents with every error set on the 2nd event */
const eventsWithErrors = (): eventType[] => {
  const events = cloneDeep(mockEvents);
  events[1] = {
    ...events[1],
    event_name_err: "test event name error",
    team_size_err: "test team size error",
    games_err: "test games error",
    added_money_err: "test added money error",
    entry_fee_err: "test entry fee error",
    lineage_err: "test lineage error",
    prize_fund_err: "test prize fund error",
    other_err: "test other error",
    expenses_err: "test expenses error",
    lpox_err: "test lpox error",
    lpox_valid: "is-invalid",
    errClassName: "test-err-class",
  };
  return events;
};

/** mockEvents plus a 3rd event; lpox_valid can be set */
const thirdEventId = "evt_3";
const threeEvents = (lpoxValid: validTypeStrings = ""): eventType[] => {
  const events = cloneDeep(mockEvents);
  return [
    ...events,
    {
      ...initEvent,
      id: thirdEventId,
      tmnt_id: events[0].tmnt_id,
      sort_order: 3,
      event_name: "Trios",
      tab_title: "Trios",
      lpox_valid: lpoxValid,
    },
  ];
};

const money = (value: string) => formatValueSymbSep2Dec(value, localConfig);

/** the "Create Event" tab's container, null when isDisabled */
const createContainer = () => screen.queryByTestId("createEventContainer");

/** leaves out the "Create Event" tab, so index 0 is the first event */
const eventTabsOnly = <T extends HTMLElement>(elements: HTMLElement[]) =>
  elements.filter((el) => !createContainer()?.contains(el)) as T[];

// inputs in the existing event tabs
const textboxes = (name: RegExp) =>
  eventTabsOnly<HTMLInputElement>(screen.getAllByRole("textbox", { name }));
const spinbuttons = (name: RegExp) =>
  eventTabsOnly<HTMLInputElement>(screen.getAllByRole("spinbutton", { name }));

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

/** every editable field: label text, its inputs, its error test id and error field */
const editableFields = [
  ["Event Name", nameInputs, "dangerEventName", "event_name_err"],
  ["Team Size", teamSizeInputs, "dangerTeamSize", "team_size_err"],
  ["Event Games", gamesInputs, "dangerEventGames", "games_err"],
  ["Added $", addedInputs, "dangerEventAddedMoney", "added_money_err"],
  ["Entry Fee", entryFeeInputs, "dangerEventEntryFee", "entry_fee_err"],
  ["Lineage", lineageInputs, "dangerEventLineage", "lineage_err"],
  ["Prize Fund", prizeInputs, "dangerEventPrizeFund", "prize_fund_err"],
  ["Other", otherInputs, "dangerEventOther", "other_err"],
  ["Expenses", expensesInputs, "dangerEventExpenses", "expenses_err"],
] as const;

/** money fields: label text, its inputs, and the event field it shows */
const moneyFields = [
  ["Added $", addedInputs, "added_money"],
  ["Entry Fee", entryFeeInputs, "entry_fee"],
  ["Lineage", lineageInputs, "lineage"],
  ["Prize Fund", prizeInputs, "prize_fund"],
  ["Other", otherInputs, "other"],
  ["Expenses", expensesInputs, "expenses"],
  ["L+P+O+X", lpoxInputs, "lpox"],
] as const;

/** labels with a ? help icon: label text, label regex, tooltip text */
const helpLabels = [
  ["Team Size", /^Team Size\s+\?/, /Singles = 1, Doubles = 2\.\.\./],
  [
    "Added $",
    /^Added \$\s+\?/,
    /Total Prize Fund = Added \$ \+ \(Entry Prize Fund \* Number of Entries\)/,
  ],
  [
    "L+P+O+X",
    /^L\+P\+O\+X\s+\?/,
    /Lineage \+ Prize Fund \+ Other \+ eXpenses must equal Entry Fee/,
  ],
] as const;

/** every label starting with text, including the one in the create tab */
const allLabelsFor = (text: string) =>
  screen.getAllByText((_c, el) =>
    el?.tagName === "LABEL" && (el.textContent ?? "").startsWith(text),
  ) as HTMLLabelElement[];

// the "Create Event" tab
const inCreate = () => within(screen.getByTestId("createEventContainer"));
const createInput = (label: string) =>
  inCreate().getByLabelText(label, { exact: false }) as HTMLInputElement;

const getTab = (name: string) => screen.getByRole("tab", { name });

// ---------------------------------------------------------------------------

describe("OneToNEvents - render", () => {
  describe("tabs", () => {
    it("renders the Create Event tab, then one tab per event titled with tab_title", () => {
      renderEvents();

      const titles = screen.getAllByRole("tab").map((tab) => tab.textContent);
      expect(titles).toEqual([
        "Create Event",
        ...mockEvents.map((event) => event.tab_title),
      ]);
    });

    it("makes the first event's tab active, not the Create Event tab", () => {
      renderEvents();

      expect(getTab(mockEvents[0].tab_title)).toHaveAttribute(
        "aria-selected",
        "true",
      );
      expect(getTab("Create Event")).toHaveAttribute("aria-selected", "false");
      expect(getTab(mockEvents[1].tab_title)).toHaveAttribute(
        "aria-selected",
        "false",
      );
    });

    it.each(["Create Event", mockEvents[1].tab_title])(
      "selecting the %s tab makes it active",
      async (title) => {
        const user = userEvent.setup();
        renderEvents();

        await user.click(getTab(title));

        expect(getTab(title)).toHaveAttribute("aria-selected", "true");
        expect(getTab(mockEvents[0].tab_title)).toHaveAttribute(
          "aria-selected",
          "false",
        );
      },
    );

    it("adds the event's errClassName to its tab", () => {
      renderEvents({ events: eventsWithErrors() });

      expect(getTab(mockEvents[1].tab_title)).toHaveClass("test-err-class");
      expect(getTab(mockEvents[0].tab_title)).not.toHaveClass("test-err-class");
      expect(getTab("Create Event")).not.toHaveClass("test-err-class");
    });
  });

  describe("Create Event tab", () => {
    it("renders the next event number as the event name", () => {
      renderEvents();

      const nextSort = mockEvents[mockEvents.length - 1].sort_order + 1;
      expect(createInput("Event Name")).toHaveValue(`Event ${nextSort}`);
      expect(createInput("Event Name")).toHaveAttribute(
        "maxLength",
        String(maxEventLength),
      );
    });

    it("renders the team size and games from initEvent", () => {
      renderEvents();

      expect(createInput("Team Size")).toHaveValue(initEvent.team_size);
      expect(createInput("Event Games")).toHaveValue(initEvent.games);
    });

    it.each(moneyFields)("renders %s from initEvent", (label, getInputs) => {
      // the 3rd event also uses the money values from initEvent
      renderEvents({ events: threeEvents() });

      expect(createInput(label)).toHaveValue(getInputs()[2].value);
    });

    it.each(editableFields)(
      "renders %s enabled and without an error, even when an existing event has errors",
      (label, _getInputs, testId) => {
        renderEvents({ events: eventsWithErrors() });

        expect(createInput(label)).toBeEnabled();
        expect(createInput(label)).not.toHaveClass("is-invalid");
        // "dangerEventName" is "dangerCreateEventName" in the create tab
        const createTestId = testId.replace("danger", "dangerCreate");
        expect(screen.getByTestId(createTestId)).toBeEmptyDOMElement();
      },
    );

    it("renders L+P+O+X disabled and without an error", () => {
      renderEvents({ events: eventsWithErrors() });

      expect(createInput("L+P+O+X")).toBeDisabled();
      expect(screen.getByTestId("dangerCreateEventLpox")).toBeEmptyDOMElement();
    });
  });

  describe("Add and Delete", () => {
    // Right now only 1 event is allowed, so both buttons are disabled. When
    // multipleEventsAllowed is set to true in oneToNEvents.tsx, change
    // toBeDisabled to toBeEnabled in the next 2 tests.
    it("renders one green Add button, in the Create Event tab, disabled", () => {
      renderEvents();

      const addBtns = screen.getAllByRole("button", { name: "Add Event" });
      expect(addBtns).toHaveLength(1);
      expect(createContainer()).toContainElement(addBtns[0]);
      expect(addBtns[0]).toHaveClass("btn-success");
      expect(addBtns[0]).toBeDisabled();
    });

    it("renders a red Delete button on every event, disabled", () => {
      renderEvents();

      for (const event of mockEvents) {
        const delBtn = screen.getByTestId(`eventDel${event.id}`);
        expect(delBtn).toHaveTextContent("Delete Event");
        expect(delBtn).toHaveClass("btn-danger");
        expect(delBtn).toBeDisabled();
      }
    });

    it("does not render a Delete button in the Create Event tab", () => {
      renderEvents();

      expect(
        inCreate().queryByRole("button", { name: /delete/i }),
      ).not.toBeInTheDocument();
    });

    it("with 3 events, renders 4 tabs and 3 Delete buttons with their own ids", () => {
      const events = threeEvents();
      renderEvents({ events });

      expect(screen.getAllByRole("tab")).toHaveLength(4);
      const ids = screen
        .getAllByRole("button", { name: "Delete Event" })
        .map((btn) => btn.id);
      expect(ids).toEqual(events.map((event) => `eventDel${event.id}`));
    });

    it("renders no modal", () => {
      renderEvents();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  describe("labels", () => {
    it.each(editableFields.map(([label]) => label))(
      "renders a %s label for the create tab and each event",
      (label) => {
        renderEvents();
        expect(allLabelsFor(label)).toHaveLength(mockEvents.length + 1);
      },
    );

    it("renders an L+P+O+X label for the create tab and each event", () => {
      renderEvents();
      expect(allLabelsFor("L+P+O+X")).toHaveLength(mockEvents.length + 1);
    });

    it.each(helpLabels)(
      "renders the %s label text, then a space, then a ? help icon",
      (label, labelRegex) => {
        renderEvents();

        for (const labelEl of allLabelsFor(label)) {
          expect(labelEl.textContent ?? "").toMatch(labelRegex);
          const helpSpan = within(labelEl).getByText("?", { selector: "span" });
          expect(helpSpan).toHaveClass("popup-help");
          // one or more spaces, then '?', then one or more spaces
          expect(helpSpan.textContent ?? "").toMatch(/^\s+\?\s+$/);
        }
      },
    );
  });

  describe("values", () => {
    it("renders the event name, team size and games for each event", () => {
      renderEvents();

      mockEvents.forEach((event, i) => {
        expect(nameInputs()[i]).toHaveValue(event.event_name);
        expect(teamSizeInputs()[i]).toHaveValue(event.team_size);
        expect(gamesInputs()[i]).toHaveValue(event.games);
      });
    });

    it.each(moneyFields)(
      "renders %s as formatted money for each event",
      (_label, getInputs, field) => {
        renderEvents();

        mockEvents.forEach((event, i) =>
          expect(getInputs()[i]).toHaveValue(money(event[field])),
        );
      },
    );

    it("limits the event name length to maxEventLength", () => {
      renderEvents();
      nameInputs().forEach((input) =>
        expect(input).toHaveAttribute("maxLength", String(maxEventLength)),
      );
    });
  });

  describe("no errors", () => {
    it.each(editableFields)(
      "renders %s without is-invalid and with an empty error message",
      (_label, getInputs, testId) => {
        renderEvents();

        getInputs().forEach((input) => expect(input).not.toHaveClass("is-invalid"));
        const errors = screen.getAllByTestId(testId);
        expect(errors).toHaveLength(mockEvents.length);
        errors.forEach((err) => expect(err).toBeEmptyDOMElement());
      },
    );

    it("renders an empty L+P+O+X error message", () => {
      renderEvents();
      screen
        .getAllByTestId("dangerEventLpox")
        .forEach((err) => expect(err).toBeEmptyDOMElement());
    });
  });

  describe("event with errors", () => {
    it.each(editableFields)(
      "marks %s as invalid and shows its error message",
      (_label, getInputs, testId, errField) => {
        const events = eventsWithErrors();
        renderEvents({ events });

        expect(getInputs()[1]).toHaveClass("is-invalid");
        expect(screen.getAllByTestId(testId)[1]).toHaveTextContent(
          events[1][errField],
        );
        // the event without errors is not marked
        expect(getInputs()[0]).not.toHaveClass("is-invalid");
        expect(screen.getAllByTestId(testId)[0]).toBeEmptyDOMElement();
      },
    );

    it("shows the L+P+O+X error message", () => {
      renderEvents({ events: eventsWithErrors() });

      expect(screen.getAllByTestId("dangerEventLpox")[1]).toHaveTextContent(
        "test lpox error",
      );
    });
  });

  describe("L+P+O+X field", () => {
    it("is always disabled", () => {
      renderEvents();
      lpoxInputs().forEach((input) => expect(input).toBeDisabled());
    });

    it.each(["is-valid", "is-invalid"] as const)(
      "adds lpox_valid '%s' as a class",
      (lpoxValid) => {
        renderEvents({ events: threeEvents(lpoxValid) });
        expect(lpoxInputs()[2]).toHaveClass(lpoxValid);
      },
    );

    it("adds neither class when lpox_valid is blank", () => {
      renderEvents({ events: threeEvents("") });

      expect(lpoxInputs()[2]).not.toHaveClass("is-valid");
      expect(lpoxInputs()[2]).not.toHaveClass("is-invalid");
    });
  });

  describe("isDisabled = true", () => {
    it("does not render the Create Event tab", () => {
      renderEvents({ isDisabled: true });

      const titles = screen.getAllByRole("tab").map((tab) => tab.textContent);
      expect(titles).toEqual(mockEvents.map((event) => event.tab_title));
      expect(createContainer()).not.toBeInTheDocument();
      expect(screen.queryByTestId("eventAdd")).not.toBeInTheDocument();
    });

    it("disables Delete on every event, and keeps it red", () => {
      renderEvents({ isDisabled: true });

      for (const event of mockEvents) {
        const delBtn = screen.getByTestId(`eventDel${event.id}`);
        expect(delBtn).toBeDisabled();
        expect(delBtn).toHaveClass("btn-danger");
      }
    });

    it.each(editableFields)("disables every %s input", (_label, getInputs) => {
      renderEvents({ isDisabled: true });
      getInputs().forEach((input) => expect(input).toBeDisabled());
    });

    it("still renders the values", () => {
      renderEvents({ isDisabled: true });

      expect(nameInputs()[0]).toHaveValue(mockEvents[0].event_name);
      expect(entryFeeInputs()[1]).toHaveValue(money(mockEvents[1].entry_fee));
    });
  });

  describe("help tooltips", () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });
    afterEach(() => {
      act(() => {
        jest.runOnlyPendingTimers();
      });
      jest.useRealTimers();
    });

    /** each tooltip, in the create tab and in the first event's tab */
    const tooltipCases = helpLabels.flatMap(([label, , tooltipRegex]) => [
      { tab: "Create Event", index: 0, label, tooltipRegex },
      { tab: "first event", index: 1, label, tooltipRegex },
    ]);

    it.each(tooltipCases)(
      "$tab tab: only shows the $label tooltip while its help icon is hovered",
      async ({ index, label, tooltipRegex }) => {
        const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
        renderEvents();

        // before hover - no tooltip
        expect(screen.queryByText(tooltipRegex)).not.toBeInTheDocument();

        const helpSpan = within(allLabelsFor(label)[index]).getByText("?", {
          selector: "span",
        });

        // hover - tooltip shows after the 250ms show delay
        await user.hover(helpSpan);
        act(() => {
          jest.advanceTimersByTime(300);
        });
        expect(await screen.findByText(tooltipRegex)).toBeInTheDocument();

        // unhover - tooltip goes away after the 1000ms hide delay
        await user.unhover(helpSpan);
        act(() => {
          jest.advanceTimersByTime(1000);
        });
        await waitForElementToBeRemoved(() => screen.queryByText(tooltipRegex));
      },
    );
  });
});
