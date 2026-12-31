// test/app/(private)/dataEntry/tmnts/oneToNSquads/oneToNSquads.render.test.tsx
// tests for src/app/(private)/dataEntry/tmntForm/oneToNSquads.tsx
// (rendering only - clicks, typing, deletes, updatedLanes and validLanes are in
//  oneToNSquads.interactions.test.tsx)
import React, { act } from "react";
import {
  render,
  screen,
  waitForElementToBeRemoved,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { cloneDeep } from "lodash";
import OneToNSquads from "@/app/(private)/dataEntry/tmntForm/oneToNSquads";
import {
  mockLanes,
  mockSquads,
} from "../../../../../mocks/tmnts/singlesAndDoubles/mockSquads";
import { mockEvents } from "../../../../../mocks/tmnts/singlesAndDoubles/mockEvents";
import { initSquad } from "@/lib/db/initVals";
import {
  maxEventLength,
  maxGames,
  maxLaneCount,
  maxStartLane,
  minGames,
  minLaneCount,
  minStartLane,
} from "@/lib/validation/constants";
import type { squadType } from "@/lib/types/types";

type Props = React.ComponentProps<typeof OneToNSquads>;

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

/** renders OneToNSquads with fresh copies of the mocks; any prop can be overridden */
const renderSquads = (overrides: Partial<Props> = {}) => {
  const props: Props = {
    squads: cloneDeep(mockSquads),
    setSquads: jest.fn(),
    lanes: cloneDeep(mockLanes),
    setLanes: jest.fn(),
    events: cloneDeep(mockEvents),
    setAcdnErr: jest.fn(),
    isDisabled: false,
    markPendingChanges: jest.fn(),
    ...overrides,
  };
  render(<OneToNSquads {...props} />);
  return props;
};

/** mockSquads with every error set on the 2nd squad */
const squadsWithErrors = (): squadType[] => {
  const squads = cloneDeep(mockSquads);
  squads[1] = {
    ...squads[1],
    event_id_err: "test event error",
    squad_name_err: "test name error",
    games_err: "test games error",
    starting_lane_err: "test starting lane error",
    lane_count_err: "test lane count error",
    squad_date_err: "test date error",
    squad_time_err: "test time error",
    errClassName: "test-err-class",
  };
  return squads;
};

/** mockSquads plus a 3rd squad */
const thirdSquadId = "sqd_3";
const threeSquads = (): squadType[] => [
  ...cloneDeep(mockSquads),
  {
    ...initSquad,
    id: thirdSquadId,
    event_id: mockEvents[0].id,
    sort_order: 3,
    squad_name: "Trios",
    tab_title: "Trios",
  },
];

/** the "Create Squad" tab's container, null when isDisabled */
const createContainer = () => screen.queryByTestId("createSquadContainer");

/** leaves out the "Create Squad" tab, so index 0 is the first squad */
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

/** every field: label, its inputs, its error test id and error field */
const fields = [
  ["Squad Name", nameInputs, "dangerSquadName", "squad_name_err"],
  ["Squad Games", gamesInputs, "dangerSquadGames", "games_err"],
  ["Event", eventSelects, "dangerSquadEvent", "event_id_err"],
  ["Starting Lane", startLaneInputs, "dangerStartingLane", "starting_lane_err"],
  ["# of Lanes", laneCountInputs, "dangerLaneCount", "lane_count_err"],
  ["Date", dateInputs, "dangerSquadDate", "squad_date_err"],
  ["Start Time", timeInputs, "dangerSquadTime", "squad_time_err"],
] as const;

/** every label starting with text, including the one in the create tab */
const allLabelsFor = (text: string) =>
  screen.getAllByText((_c, el) =>
    el?.tagName === "LABEL" && (el.textContent ?? "").trim().startsWith(text),
  ) as HTMLLabelElement[];

// the "Create Squad" tab
const inCreate = () => within(screen.getByTestId("createSquadContainer"));
const createField = (label: string) =>
  inCreate().getByLabelText(new RegExp(`^${label}`)) as
    | HTMLInputElement
    | HTMLSelectElement;

const getTab = (name: string) => screen.getByRole("tab", { name });

// ---------------------------------------------------------------------------

describe("OneToNSquads - render", () => {
  describe("tabs", () => {
    it("renders the Create Squad tab, then one tab per squad titled with tab_title", () => {
      renderSquads();

      const titles = screen.getAllByRole("tab").map((tab) => tab.textContent);
      expect(titles).toEqual([
        "Create Squad",
        ...mockSquads.map((squad) => squad.tab_title),
      ]);
    });

    it("makes the first squad's tab active, not the Create Squad tab", () => {
      renderSquads();

      expect(getTab(mockSquads[0].tab_title)).toHaveAttribute(
        "aria-selected",
        "true",
      );
      expect(getTab("Create Squad")).toHaveAttribute("aria-selected", "false");
      expect(getTab(mockSquads[1].tab_title)).toHaveAttribute(
        "aria-selected",
        "false",
      );
    });

    it.each(["Create Squad", mockSquads[1].tab_title])(
      "selecting the %s tab makes it active",
      async (title) => {
        const user = userEvent.setup();
        renderSquads();

        await user.click(getTab(title));

        expect(getTab(title)).toHaveAttribute("aria-selected", "true");
        expect(getTab(mockSquads[0].tab_title)).toHaveAttribute(
          "aria-selected",
          "false",
        );
      },
    );

    it("adds the squad's errClassName to its tab", () => {
      renderSquads({ squads: squadsWithErrors() });

      expect(getTab(mockSquads[1].tab_title)).toHaveClass("test-err-class");
      expect(getTab(mockSquads[0].tab_title)).not.toHaveClass("test-err-class");
      expect(getTab("Create Squad")).not.toHaveClass("test-err-class");
    });

    it("with one squad, renders 2 tabs, with the squad's tab active", () => {
      renderSquads({ squads: [cloneDeep(mockSquads[0])] });

      expect(screen.getAllByRole("tab")).toHaveLength(2);
      expect(getTab("Create Squad")).toHaveAttribute("aria-selected", "false");
      expect(getTab(mockSquads[0].tab_title)).toHaveAttribute(
        "aria-selected",
        "true",
      );
    });
  });

  describe("Create Squad tab", () => {
    it("renders the next squad number as the squad name", () => {
      renderSquads();

      const nextSort = mockSquads[mockSquads.length - 1].sort_order + 1;
      expect(createField("Squad Name")).toHaveValue(`Squad ${nextSort}`);
      expect(createField("Squad Name")).toHaveAttribute(
        "maxLength",
        String(maxEventLength),
      );
    });

    it.each(fields.filter(([label]) => label !== "Squad Name"))(
      "renders the default %s",
      (label, getInputs) => {
        // the 3rd squad uses the values from initSquad and the first event,
        // which are also the defaults in the create tab
        renderSquads({ squads: threeSquads() });

        expect(createField(label).value).toBe(getInputs()[2].value);
      },
    );

    it("lists every event, by name, in the Event select", () => {
      renderSquads();

      const options = within(createField("Event")).getAllByRole("option");
      expect(options.map((o) => o.textContent)).toEqual(
        mockEvents.map((e) => e.event_name),
      );
    });

    it.each(fields)(
      "renders %s enabled and without an error, even when an existing squad has errors",
      (label, _getInputs, testId) => {
        renderSquads({ squads: squadsWithErrors() });

        expect(createField(label)).toBeEnabled();
        expect(createField(label)).not.toHaveClass("is-invalid");
        // "dangerSquadName" is "dangerCreateSquadName" in the create tab
        const createTestId = testId.replace("danger", "dangerCreate");
        expect(screen.getByTestId(createTestId)).toBeEmptyDOMElement();
      },
    );
  });

  describe("Add and Delete", () => {
    // Right now only 1 squad is allowed, so both buttons are disabled. When
    // multipleSquadsAllowed is set to true in oneToNSquads.tsx, change
    // toBeDisabled to toBeEnabled in the next 2 tests.
    it("renders one green Add button, in the Create Squad tab, disabled", () => {
      renderSquads();

      const addBtns = screen.getAllByRole("button", { name: "Add Squad" });
      expect(addBtns).toHaveLength(1);
      expect(createContainer()).toContainElement(addBtns[0]);
      expect(addBtns[0]).toHaveClass("btn-success");
      expect(addBtns[0]).toBeDisabled();
    });

    it("renders a red Delete button on every squad, disabled", () => {
      renderSquads();

      for (const squad of mockSquads) {
        const delBtn = screen.getByTestId(`squadDel${squad.id}`);
        expect(delBtn).toHaveTextContent("Delete Squad");
        expect(delBtn).toHaveClass("btn-danger");
        expect(delBtn).toBeDisabled();
      }
    });

    it("does not render a Delete button in the Create Squad tab", () => {
      renderSquads();

      expect(
        inCreate().queryByRole("button", { name: /delete/i }),
      ).not.toBeInTheDocument();
    });

    it("with one squad, disables its Delete button", () => {
      renderSquads({ squads: [cloneDeep(mockSquads[0])] });

      expect(screen.getByTestId(`squadDel${mockSquads[0].id}`)).toBeDisabled();
    });

    it("with 3 squads, renders 4 tabs and 3 Delete buttons with their own ids", () => {
      const squads = threeSquads();
      renderSquads({ squads });

      expect(screen.getAllByRole("tab")).toHaveLength(4);
      const ids = screen
        .getAllByRole("button", { name: "Delete Squad" })
        .map((btn) => btn.id);
      expect(ids).toEqual(squads.map((squad) => `squadDel${squad.id}`));
    });

    it("renders no modal", () => {
      renderSquads();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  describe("labels", () => {
    it.each(fields.map(([label]) => label))(
      "renders a %s label for the create tab and each squad",
      (label) => {
        renderSquads();
        expect(allLabelsFor(label)).toHaveLength(mockSquads.length + 1);
      },
    );

    it("renders the # of Lanes label text, then a space, then a ? help icon", () => {
      renderSquads();

      for (const label of allLabelsFor("# of Lanes")) {
        expect(label.textContent ?? "").toMatch(/^# of Lanes\s+\?/);
        const helpSpan = within(label).getByText("?", { selector: "span" });
        expect(helpSpan).toHaveClass("popup-help");
        // one or more spaces, then '?', then one or more spaces
        expect(helpSpan.textContent ?? "").toMatch(/^\s+\?\s+$/);
      }
    });
  });

  describe("values", () => {
    it("renders every field's value for each squad", () => {
      renderSquads();

      mockSquads.forEach((squad, i) => {
        expect(nameInputs()[i]).toHaveValue(squad.squad_name);
        expect(gamesInputs()[i]).toHaveValue(squad.games);
        expect(eventSelects()[i]).toHaveValue(squad.event_id);
        expect(startLaneInputs()[i]).toHaveValue(squad.starting_lane);
        expect(laneCountInputs()[i]).toHaveValue(squad.lane_count);
        expect(dateInputs()[i]).toHaveValue(squad.squad_date_str);
        expect(timeInputs()[i]).toHaveValue(squad.squad_time);
      });
    });

    it("lists every event, by name, in each Event select", () => {
      renderSquads();

      eventSelects().forEach((select) => {
        const options = within(select).getAllByRole("option") as HTMLOptionElement[];
        expect(options.map((o) => o.textContent)).toEqual(
          mockEvents.map((e) => e.event_name),
        );
        expect(options.map((o) => o.value)).toEqual(mockEvents.map((e) => e.id));
      });
    });

    it("renders a blank start time when squad_time is blank or null", () => {
      const squads = cloneDeep(mockSquads);
      squads[0].squad_time = "";
      squads[1].squad_time = null as unknown as squadType["squad_time"];
      renderSquads({ squads });

      expect(timeInputs()[0]).toHaveValue("");
      expect(timeInputs()[1]).toHaveValue("");
    });

    it("limits the squad name length to maxEventLength", () => {
      renderSquads();
      nameInputs().forEach((input) =>
        expect(input).toHaveAttribute("maxLength", String(maxEventLength)),
      );
    });

    it.each([
      ["Squad Games", gamesInputs, minGames, maxGames, 1],
      ["Starting Lane", startLaneInputs, minStartLane, maxStartLane, 2],
      ["# of Lanes", laneCountInputs, minLaneCount, maxLaneCount, 2],
    ] as const)(
      "gives %s the right min, max and step",
      (label, getInputs, min, max, step) => {
        renderSquads();
        [createField(label), ...getInputs()].forEach((input) => {
          expect(input).toHaveAttribute("min", String(min));
          expect(input).toHaveAttribute("max", String(max));
          expect(input).toHaveAttribute("step", String(step));
        });
      },
    );
  });

  describe("no errors", () => {
    it.each(fields)(
      "renders %s without is-invalid and with an empty error message",
      (_label, getInputs, testId) => {
        const squads = cloneDeep(mockSquads).map((s) => ({
          ...s,
          event_id_err: "",
          squad_name_err: "",
          games_err: "",
          starting_lane_err: "",
          lane_count_err: "",
          squad_date_err: "",
          squad_time_err: "",
        }));
        renderSquads({ squads });

        getInputs().forEach((input) => expect(input).not.toHaveClass("is-invalid"));
        const errors = screen.getAllByTestId(testId);
        expect(errors).toHaveLength(mockSquads.length);
        errors.forEach((err) => expect(err).toBeEmptyDOMElement());
      },
    );
  });

  describe("squad with errors", () => {
    it.each(fields)(
      "marks %s as invalid and shows its error message",
      (_label, getInputs, testId, errField) => {
        const squads = squadsWithErrors();
        renderSquads({ squads });

        expect(getInputs()[1]).toHaveClass("is-invalid");
        expect(screen.getAllByTestId(testId)[1]).toHaveTextContent(
          squads[1][errField],
        );
        // the squad without errors is not marked
        expect(getInputs()[0]).not.toHaveClass("is-invalid");
      },
    );
  });

  describe("isDisabled = true", () => {
    it("does not render the Create Squad tab", () => {
      renderSquads({ isDisabled: true });

      const titles = screen.getAllByRole("tab").map((tab) => tab.textContent);
      expect(titles).toEqual(mockSquads.map((squad) => squad.tab_title));
      expect(createContainer()).not.toBeInTheDocument();
      expect(screen.queryByTestId("squadAdd")).not.toBeInTheDocument();
    });

    it("disables Delete on every squad, and keeps it red", () => {
      renderSquads({ isDisabled: true });

      for (const squad of mockSquads) {
        const delBtn = screen.getByTestId(`squadDel${squad.id}`);
        expect(delBtn).toBeDisabled();
        expect(delBtn).toHaveClass("btn-danger");
      }
    });

    it.each(fields)("disables every %s input", (_label, getInputs) => {
      renderSquads({ isDisabled: true });
      getInputs().forEach((input) => expect(input).toBeDisabled());
    });

    it("still renders the values", () => {
      renderSquads({ isDisabled: true });

      expect(nameInputs()[0]).toHaveValue(mockSquads[0].squad_name);
      expect(startLaneInputs()[1]).toHaveValue(mockSquads[1].starting_lane);
    });
  });

  describe("# of Lanes help tooltip", () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });
    afterEach(() => {
      act(() => {
        jest.runOnlyPendingTimers();
      });
      jest.useRealTimers();
    });

    it.each([
      ["Create Squad", 0],
      ["first squad", 1],
    ])("%s tab: only shows the tooltip while the help icon is hovered", async (_tab, index) => {
      const tooltipRegex = /Number of lanes used in the squad/i;
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      renderSquads();

      // before hover - no tooltip
      expect(screen.queryByText(tooltipRegex)).not.toBeInTheDocument();

      const helpSpan = within(allLabelsFor("# of Lanes")[index]).getByText("?", {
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
    });
  });
});
