// test/app/(private)/dataEntry/tmnts/oneToNDivs/oneToNDivs.render.test.tsx
// tests for src/app/(private)/dataEntry/tmntForm/oneToNDivs.tsx
// (rendering only - clicks, typing and deletes are in oneToNDivs.interactions.test.tsx)
import React, { act } from "react";
import {
  render,
  screen,
  waitForElementToBeRemoved,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { cloneDeep } from "lodash";
import OneToNDivs from "@/app/(private)/dataEntry/tmntForm/oneToNDivs";
import {
  mockDivs,
  mockPots,
  mockBrkts,
  mockElims,
} from "../../../../../mocks/tmnts/twoDivs/mockDivs";
import { defaultHdcpFrom, initDiv } from "@/lib/db/initVals";
import { maxEventLength } from "@/lib/validation/constants";
import type { divType } from "@/lib/types/types";

type Props = React.ComponentProps<typeof OneToNDivs>;

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

/** renders OneToNDivs with a fresh copy of mockDivs; any prop can be overridden */
const renderDivs = (overrides: Partial<Props> = {}) => {
  const props: Props = {
    divs: cloneDeep(mockDivs),
    setDivs: jest.fn(),
    pots: mockPots,
    brkts: mockBrkts,
    elims: mockElims,
    setAcdnErr: jest.fn(),
    isDisabled: false,
    markPendingChanges: jest.fn(),
    ...overrides,
  };
  render(<OneToNDivs {...props} />);
  return props;
};

/** mockDivs with errors set on the 2nd division */
const divsWithErrors = (): divType[] => {
  const divs = cloneDeep(mockDivs);
  divs[1].div_name_err = "test div name error";
  divs[1].hdcp_per_err = "test hdcp error";
  divs[1].hdcp_from_err = "test hdcp from error";
  divs[1].errClassName = "test-err-class";
  return divs;
};

/** mockDivs plus a 3rd division */
const threeDivs = (): divType[] => {
  const divs = cloneDeep(mockDivs);
  return [
    ...divs,
    {
      ...initDiv,
      id: "div_3",
      sort_order: 3,
      div_name: "50+",
      tab_title: "50+",
      tmnt_id: divs[0].tmnt_id,
    },
  ];
};

/** the "Create Division" tab's container, null when isDisabled */
const createContainer = () => screen.queryByTestId("createDivContainer");

/** leaves out the "Create Division" tab, so index 0 is the first division */
const divTabsOnly = <T extends HTMLElement>(elements: HTMLElement[]) =>
  elements.filter((el) => !createContainer()?.contains(el)) as T[];

// inputs and labels in the existing division tabs
const nameInputs = () =>
  divTabsOnly<HTMLInputElement>(
    screen.getAllByRole("textbox", { name: /div name/i }),
  );
const hdcpPerInputs = () =>
  divTabsOnly<HTMLInputElement>(
    screen.getAllByRole("textbox", { name: /hdcp %/i }),
  );
const hdcpFromInputs = () =>
  divTabsOnly<HTMLInputElement>(
    screen.getAllByRole("spinbutton", { name: /hdcp from/i }),
  );
const hdcpLabels = () =>
  divTabsOnly<HTMLLabelElement>(
    screen.getAllByText(/hdcp %/i, { selector: "label" }),
  );

// inputs and label in the "Create Division" tab
const inCreate = () => within(screen.getByTestId("createDivContainer"));
const createName = () => inCreate().getByRole("textbox", { name: /div name/i });
const createHdcpPer = () =>
  inCreate().getByRole("textbox", { name: /hdcp %/i }) as HTMLInputElement;
const createHdcpFrom = () =>
  inCreate().getByRole("spinbutton", { name: /hdcp from/i });
const createHdcpLabel = () =>
  inCreate().getByText(/hdcp %/i, { selector: "label" });

const getTab = (name: string) => screen.getByRole("tab", { name });

// ---------------------------------------------------------------------------

describe("OneToNDivs - render", () => {
  describe("tabs", () => {
    it("renders the Create Division tab, then one tab per division titled with tab_title", () => {
      renderDivs();

      const titles = screen.getAllByRole("tab").map((tab) => tab.textContent);
      expect(titles).toEqual([
        "Create Division",
        ...mockDivs.map((div) => div.tab_title),
      ]);
    });

    it("makes the first division's tab active, not the Create Division tab", () => {
      renderDivs();

      expect(getTab(mockDivs[0].tab_title)).toHaveAttribute(
        "aria-selected",
        "true",
      );
      expect(getTab("Create Division")).toHaveAttribute(
        "aria-selected",
        "false",
      );
      expect(getTab(mockDivs[1].tab_title)).toHaveAttribute(
        "aria-selected",
        "false",
      );
    });

    it.each(["Create Division", mockDivs[1].tab_title])(
      "selecting the %s tab makes it active",
      async (title) => {
        const user = userEvent.setup();
        renderDivs();

        await user.click(getTab(title));

        expect(getTab(title)).toHaveAttribute("aria-selected", "true");
        expect(getTab(mockDivs[0].tab_title)).toHaveAttribute(
          "aria-selected",
          "false",
        );
      },
    );

    it("adds the division's errClassName to its tab", () => {
      renderDivs({ divs: divsWithErrors() });

      expect(getTab(mockDivs[1].tab_title)).toHaveClass("test-err-class");
      expect(getTab(mockDivs[0].tab_title)).not.toHaveClass("test-err-class");
      expect(getTab("Create Division")).not.toHaveClass("test-err-class");
    });
  });

  describe("Create Division tab", () => {
    it("renders the next division number as the div name", () => {
      renderDivs();

      const nextSort = mockDivs[mockDivs.length - 1].sort_order + 1;
      expect(createName()).toHaveValue(`Division ${nextSort}`);
      expect(createName()).toBeEnabled();
      expect(createName()).toHaveAttribute("maxLength", String(maxEventLength));
    });

    it("renders the hdcp values from initDiv", () => {
      // the 3rd division also uses the hdcp values from initDiv
      renderDivs({ divs: threeDivs() });

      expect(createHdcpPer()).toHaveValue(hdcpPerInputs()[2].value);
      expect(createHdcpPer()).toBeEnabled();
      expect(createHdcpFrom()).toHaveValue(initDiv.hdcp_from);
    });

    it("renders an enabled, green Add Division button and no Delete button", () => {
      renderDivs();

      const addBtn = inCreate().getByRole("button", { name: "Add Division" });
      expect(addBtn).toBeEnabled();
      expect(addBtn).toHaveClass("btn-success");
      expect(
        inCreate().queryByRole("button", { name: /delete/i }),
      ).not.toBeInTheDocument();
    });

    it("renders no errors, even when an existing division has errors", () => {
      renderDivs({ divs: divsWithErrors() });

      for (const testId of [
        "dangerCreateDivName",
        "dangerCreateDivHdcp",
        "dangerCreateDivHdcpFrom",
      ]) {
        expect(screen.getByTestId(testId)).toBeEmptyDOMElement();
      }
      for (const input of [createName(), createHdcpPer(), createHdcpFrom()]) {
        expect(input).not.toHaveClass("is-invalid");
      }
    });
  });

  describe("first division", () => {
    it("renders an enabled, red Delete button", () => {
      renderDivs();

      const delBtn = screen.getByTestId(`divDel${mockDivs[0].id}`);
      expect(delBtn).toHaveTextContent("Delete Division");
      expect(delBtn).toBeEnabled();
      expect(delBtn).toHaveClass("btn-danger");
    });

    it("renders the div name", () => {
      renderDivs();

      const input = nameInputs()[0];
      expect(input).toHaveValue(mockDivs[0].div_name);
      expect(input).toBeEnabled();
      expect(input).not.toHaveClass("is-invalid");
    });

    it("renders the hdcp % as a formatted percent", () => {
      renderDivs();

      const input = hdcpPerInputs()[0];
      expect(input).toHaveValue("0.00%");
      expect(input).toBeEnabled();
      expect(input).not.toHaveClass("is-invalid");
    });

    it("renders hdcp from disabled, because hdcp % is 0", () => {
      renderDivs();

      const input = hdcpFromInputs()[0];
      expect(input).toHaveValue(defaultHdcpFrom);
      expect(input).toBeDisabled();
      expect(input).not.toHaveClass("is-invalid");
    });
  });

  describe("second division", () => {
    it("renders an enabled, red Delete button", () => {
      renderDivs();

      const delBtn = screen.getByTestId(`divDel${mockDivs[1].id}`);
      expect(delBtn).toHaveTextContent("Delete Division");
      expect(delBtn).toBeEnabled();
      expect(delBtn).toHaveClass("btn-danger");
    });

    it("renders the div name, hdcp % and hdcp from values", () => {
      renderDivs();

      expect(nameInputs()[1]).toHaveValue(mockDivs[1].div_name);
      expect(hdcpPerInputs()[1]).toHaveValue("100.00%");
      expect(hdcpFromInputs()[1]).toHaveValue(mockDivs[1].hdcp_from);
    });

    it("renders hdcp from enabled, because hdcp % is not 0", () => {
      renderDivs();
      expect(hdcpFromInputs()[1]).toBeEnabled();
    });
  });

  describe("labels and inputs", () => {
    it("renders a Div Name, Hdcp % and Hdcp From label for the create tab and each division", () => {
      renderDivs();

      const numTabs = mockDivs.length + 1; // + 1 for the Create Division tab
      expect(screen.getAllByText("Div Name")).toHaveLength(numTabs);
      expect([createHdcpLabel(), ...hdcpLabels()]).toHaveLength(numTabs);
      expect(screen.getAllByText("Hdcp From")).toHaveLength(numTabs);
    });

    it("renders the Hdcp % label text, then a space, then the ? help icon", () => {
      renderDivs();

      for (const label of [createHdcpLabel(), ...hdcpLabels()]) {
        expect(label.textContent ?? "").toMatch(/^Hdcp %\s+\?/);
        const helpSpan = within(label).getByText("?", { selector: "span" });
        expect(helpSpan).toHaveClass("popup-help");
      }
    });

    it("limits the div name length to maxEventLength", () => {
      renderDivs();
      nameInputs().forEach((input) =>
        expect(input).toHaveAttribute("maxLength", String(maxEventLength)),
      );
    });

    it("renders empty error messages when there are no errors", () => {
      renderDivs();

      for (const testId of ["dangerDivName", "dangerHdcp", "dangerHdcpFrom"]) {
        const errors = screen.getAllByTestId(testId);
        expect(errors).toHaveLength(mockDivs.length);
        errors.forEach((err) => expect(err).toBeEmptyDOMElement());
      }
    });

    it("renders no modal", () => {
      renderDivs();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  describe("division with errors", () => {
    it("marks each input on that division as invalid", () => {
      renderDivs({ divs: divsWithErrors() });

      expect(nameInputs()[1]).toHaveClass("is-invalid");
      expect(hdcpPerInputs()[1]).toHaveClass("is-invalid");
      expect(hdcpFromInputs()[1]).toHaveClass("is-invalid");
    });

    it("shows each error message under its input", () => {
      renderDivs({ divs: divsWithErrors() });

      expect(screen.getAllByTestId("dangerDivName")[1]).toHaveTextContent(
        "test div name error",
      );
      expect(screen.getAllByTestId("dangerHdcp")[1]).toHaveTextContent(
        "test hdcp error",
      );
      expect(screen.getAllByTestId("dangerHdcpFrom")[1]).toHaveTextContent(
        "test hdcp from error",
      );
    });

    it("does not mark the other division as invalid", () => {
      renderDivs({ divs: divsWithErrors() });

      expect(nameInputs()[0]).not.toHaveClass("is-invalid");
      expect(hdcpPerInputs()[0]).not.toHaveClass("is-invalid");
      expect(hdcpFromInputs()[0]).not.toHaveClass("is-invalid");
      expect(screen.getAllByTestId("dangerDivName")[0]).toBeEmptyDOMElement();
    });
  });

  describe("number of divisions", () => {
    it("one division: renders 2 tabs, one Add button and no Delete button", () => {
      renderDivs({ divs: cloneDeep(mockDivs).slice(0, 1) });

      expect(screen.getAllByRole("tab")).toHaveLength(2);
      expect(
        screen.getAllByRole("button", { name: /add division/i }),
      ).toHaveLength(1);
      expect(
        screen.queryByRole("button", { name: /delete division/i }),
      ).not.toBeInTheDocument();
    });

    it("three divisions: renders 4 tabs, one Add button and 3 Delete buttons", () => {
      const divs = threeDivs();
      renderDivs({ divs });

      expect(screen.getAllByRole("tab")).toHaveLength(4);
      expect(
        screen.getAllByRole("button", { name: /add division/i }),
      ).toHaveLength(1);
      expect(
        screen.getAllByRole("button", { name: /delete division/i }),
      ).toHaveLength(3);
      for (const div of divs) {
        expect(screen.getByTestId(`divDel${div.id}`)).toBeInTheDocument();
      }
    });
  });

  describe("isDisabled = true", () => {
    it("does not render the Create Division tab", () => {
      renderDivs({ isDisabled: true });

      const titles = screen.getAllByRole("tab").map((tab) => tab.textContent);
      expect(titles).toEqual(mockDivs.map((div) => div.tab_title));
      expect(createContainer()).not.toBeInTheDocument();
      expect(screen.queryByTestId("divAdd")).not.toBeInTheDocument();
    });

    it("disables every input and Delete button, and uses dark button styles", () => {
      const divs = cloneDeep(mockDivs);
      renderDivs({ divs, isDisabled: true });

      for (const div of divs) {
        const delBtn = screen.getByTestId(`divDel${div.id}`);
        expect(delBtn).toBeDisabled();
        expect(delBtn).toHaveClass("btn-danger");        
      }

      [...nameInputs(), ...hdcpPerInputs(), ...hdcpFromInputs()].forEach(
        (input) => expect(input).toBeDisabled(),
      );
    });

    it("still renders the values", () => {
      renderDivs({ isDisabled: true });

      expect(nameInputs()[0]).toHaveValue(mockDivs[0].div_name);
      expect(nameInputs()[1]).toHaveValue(mockDivs[1].div_name);
      expect(hdcpPerInputs()[1]).toHaveValue("100.00%");
    });
  });

  describe("Hdcp % help tooltip", () => {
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
      ["Create Division", createHdcpLabel],
      ["first division", () => hdcpLabels()[0]],
    ])("%s tab: only shows the tooltip while the help icon is hovered", async (_tab, getLabel) => {
      const hdcpLineRegex = /Enter Hdcp %/i;
      const zeroLineRegex = /Enter 0 for scratch/;
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      renderDivs();

      // before hover - no tooltip
      expect(screen.queryByText(hdcpLineRegex)).not.toBeInTheDocument();
      expect(screen.queryByText(zeroLineRegex)).not.toBeInTheDocument();

      const helpSpan = within(getLabel()).getByText("?", {
        selector: "span",
      });

      // hover - tooltip shows after the 250ms show delay
      await user.hover(helpSpan);
      act(() => {
        jest.advanceTimersByTime(300);
      });
      expect(await screen.findByText(hdcpLineRegex)).toBeInTheDocument();
      expect(await screen.findByText(zeroLineRegex)).toBeInTheDocument();

      // unhover - tooltip goes away after the 1000ms hide delay
      await user.unhover(helpSpan);
      act(() => {
        jest.advanceTimersByTime(1000);
      });
      await waitForElementToBeRemoved(() => screen.queryByText(hdcpLineRegex));
    });
  });
});
