// test/app/(private)/dataEntry/tmnts/oneToNDivs/oneToNDivs.interactions.test.tsx
// test for src/app/(private)/dataEntry/tmntForm/oneToNDivs.tsx
import React from "react";
import {
  fireEvent,
  render,
  screen,
  waitFor,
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
import { initDiv, defaultHdcpFrom } from "@/lib/db/initVals";
import {
  acdnErrClassName,
  getAcdnErrMsg,
  noAcdnErr,
  objErrClassName,
} from "@/app/(private)/dataEntry/tmntForm/errors";
import { formatValuePercent2Dec } from "@/lib/currency/formatValue";
import {
  maxHdcpFrom,
  maxHdcpPer,
  minHdcpFrom,
} from "@/lib/validation/constants";
import type { divType } from "@/lib/types/types";

type Props = React.ComponentProps<typeof OneToNDivs>;

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

const validHdcpFrom = Math.floor((minHdcpFrom + maxHdcpFrom) / 2);

/** fresh copy of mockDivs with all errors cleared */
const cleanDivs = (): divType[] =>
  cloneDeep(mockDivs).map((d) => ({
    ...d,
    div_name_err: "",
    hdcp_per_err: "",
    hdcp_from_err: "",
    errClassName: "",
  }));

/** cleanDivs plus a 3rd division ("50+") that has nothing linked to it */
const thirdDivId = "div_3";
const cleanDivsPlusThird = (): divType[] => {
  const divs = cleanDivs();
  return [
    ...divs,
    {
      ...initDiv,
      id: thirdDivId,
      sort_order: 3,
      div_name: "50+",
      tab_title: "50+",
      tmnt_id: divs[0].tmnt_id,
    },
  ];
};

/** renders OneToNDivs with mock setters; any prop can be overridden */
const renderDivs = (overrides: Partial<Props> = {}) => {
  const setDivs = jest.fn();
  const setAcdnErr = jest.fn();
  const markPendingChanges = jest.fn();
  const props: Props = {
    divs: cleanDivs(),
    setDivs,
    pots: [],
    brkts: [],
    elims: [],
    setAcdnErr,
    isDisabled: false,
    markPendingChanges,
    ...overrides,
  };
  render(<OneToNDivs {...props} />);
  return { props, setDivs, setAcdnErr, markPendingChanges };
};

/** wraps OneToNDivs in real state, so setDivs re-renders the component */
const StatefulDivs: React.FC<{
  initialDivs: divType[];
  markPendingChanges?: jest.Mock;
}> = ({ initialDivs, markPendingChanges }) => {
  const [divs, setDivs] = React.useState(initialDivs);
  return (
    <OneToNDivs
      divs={divs}
      setDivs={setDivs}
      pots={[]}
      brkts={[]}
      elims={[]}
      setAcdnErr={jest.fn()}
      isDisabled={false}
      markPendingChanges={markPendingChanges}
    />
  );
};

/** the divs array from the last setDivs call */
const lastDivs = (setDivs: jest.Mock): divType[] =>
  setDivs.mock.calls[setDivs.mock.calls.length - 1][0];

/** one div from the last setDivs call */
const lastDiv = (setDivs: jest.Mock, id: string): divType => {
  const div = lastDivs(setDivs).find((d) => d.id === id);
  if (!div) throw new Error(`div ${id} not in last setDivs call`);
  return div;
};

/** the value from the last setAcdnErr call */
const lastAcdnErr = (setAcdnErr: jest.Mock) =>
  setAcdnErr.mock.calls[setAcdnErr.mock.calls.length - 1][0];

/** the "Create Division" tab's container, null when isDisabled */
const createContainer = () => screen.queryByTestId("createDivContainer");

/** leaves out the "Create Division" inputs, so index 0 is the first division */
const divTabsOnly = (inputs: HTMLElement[]) =>
  inputs.filter(
    (input) => !createContainer()?.contains(input),
  ) as HTMLInputElement[];

// inputs in the existing division tabs
const nameInputs = () =>
  divTabsOnly(screen.getAllByRole("textbox", { name: /div name/i }));
const hdcpPerInputs = () =>
  divTabsOnly(screen.getAllByRole("textbox", { name: /hdcp %/i }));
const hdcpFromInputs = () =>
  divTabsOnly(screen.getAllByRole("spinbutton", { name: /hdcp from/i }));

// inputs and button in the "Create Division" tab
const inCreate = () => within(screen.getByTestId("createDivContainer"));
const createName = () =>
  inCreate().getByRole("textbox", { name: /div name/i }) as HTMLInputElement;
const createHdcpPer = () =>
  inCreate().getByRole("textbox", { name: /hdcp %/i }) as HTMLInputElement;
const createHdcpFrom = () =>
  inCreate().getByRole("spinbutton", {
    name: /hdcp from/i,
  }) as HTMLInputElement;
const addButton = () =>
  inCreate().getByRole("button", { name: "Add Division" });

const getTab = (name: string) => screen.getByRole("tab", { name });

/** clicks Delete for a division, then Yes in the confirm modal */
const deleteAndConfirm = async (
  user: ReturnType<typeof userEvent.setup>,
  divId: string,
) => {
  await user.click(screen.getByTestId(`divDel${divId}`));
  const dialog = await screen.findByRole("dialog");
  await user.click(within(dialog).getByRole("button", { name: /yes/i }));
};

// ---------------------------------------------------------------------------

describe("OneToNDivs - interactions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("add division", () => {
    it("passes the divs plus one new division with correct defaults to setDivs", async () => {
      const user = userEvent.setup();
      const startingDivs = cleanDivs();
      const { setDivs, setAcdnErr, markPendingChanges } = renderDivs({
        divs: startingDivs,
      });

      await user.click(addButton());

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      expect(setDivs).toHaveBeenCalledTimes(1);

      const updatedDivs = lastDivs(setDivs);
      expect(updatedDivs).toHaveLength(startingDivs.length + 1);
      // existing divs are passed through unchanged
      expect(updatedDivs.slice(0, startingDivs.length)).toEqual(startingDivs);

      const prevLast = startingDivs[startingDivs.length - 1];
      const newDiv = updatedDivs[updatedDivs.length - 1];
      const expectedName = `Division ${prevLast.sort_order + 1}`;

      expect(newDiv).toEqual({
        ...initDiv,
        id: newDiv.id,
        tmnt_id: startingDivs[0].tmnt_id,
        div_name: expectedName,
        tab_title: expectedName,
        sort_order: prevLast.sort_order + 1,
      });
      expect(newDiv.id).toMatch(/^div_/);
      expect(startingDivs.some((d) => d.id === newDiv.id)).toBe(false);

      // errors in the create tab are never shown in the accordion
      expect(setAcdnErr).not.toHaveBeenCalled();
    });

    it("appends a new tab and keeps the Create Division tab active", async () => {
      const user = userEvent.setup();
      const markPendingChanges = jest.fn();
      render(
        <StatefulDivs
          initialDivs={cleanDivs()}
          markPendingChanges={markPendingChanges}
        />,
      );
      // Create Division + 2 divisions
      expect(screen.getAllByRole("tab")).toHaveLength(3);

      await user.click(getTab("Create Division"));
      expect(getTab("Create Division")).toHaveAttribute(
        "aria-selected",
        "true",
      );
      await user.click(addButton());

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      const tabs = screen.getAllByRole("tab");
      expect(tabs).toHaveLength(4);
      expect(tabs[0]).toHaveTextContent("Create Division");
      expect(tabs[0]).toHaveAttribute("aria-selected", "true");
      expect(tabs[3]).toHaveAttribute("aria-selected", "false");
    });

    it("numbers each new division one higher than the last", async () => {
      const user = userEvent.setup();
      const startingDivs = cleanDivs();
      const lastSort = startingDivs[startingDivs.length - 1].sort_order;
      render(<StatefulDivs initialDivs={startingDivs} />);

      await user.click(addButton());
      await user.click(addButton());

      expect(
        screen.getByRole("tab", { name: `Division ${lastSort + 1}` }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("tab", { name: `Division ${lastSort + 2}` }),
      ).toBeInTheDocument();
    });

    it("adds a division with the values the user entered", async () => {
      const user = userEvent.setup();
      const divs = cleanDivs();
      const { setDivs } = renderDivs({ divs });

      fireEvent.change(createName(), { target: { value: "Seniors" } });
      fireEvent.change(createHdcpPer(), { target: { value: "10" } });
      fireEvent.change(createHdcpFrom(), { target: { value: validHdcpFrom } });
      await user.click(addButton());

      const updatedDivs = lastDivs(setDivs);
      expect(updatedDivs).toHaveLength(divs.length + 1);
      expect(updatedDivs[updatedDivs.length - 1]).toMatchObject({
        div_name: "Seniors",
        tab_title: "Seniors",
        hdcp_per: 0.1, // 10% => 0.10
        hdcp_from: validHdcpFrom,
        tmnt_id: divs[0].tmnt_id,
        div_name_err: "",
        hdcp_per_err: "",
        hdcp_from_err: "",
        errClassName: "",
      });
    });

    it("resets the Create Division tab after a division is added", async () => {
      const user = userEvent.setup();
      const startingDivs = cleanDivs();
      const lastSort = startingDivs[startingDivs.length - 1].sort_order;
      render(<StatefulDivs initialDivs={startingDivs} />);
      const startingHdcpPer = createHdcpPer().value;

      expect(createName()).toHaveValue(`Division ${lastSort + 1}`);
      fireEvent.change(createName(), { target: { value: "Seniors" } });
      fireEvent.change(createHdcpPer(), { target: { value: "10" } });
      fireEvent.change(createHdcpFrom(), { target: { value: validHdcpFrom } });
      await user.click(addButton());

      expect(getTab("Seniors")).toBeInTheDocument();
      expect(createName()).toHaveValue(`Division ${lastSort + 2}`);
      expect(createHdcpPer()).toHaveValue(startingHdcpPer);
      expect(createHdcpFrom()).toHaveValue(initDiv.hdcp_from);
    });
  });

  describe("Create Division tab - editing", () => {
    it("typing only changes the create tab, and marks pending changes", () => {
      const { setDivs, setAcdnErr, markPendingChanges } = renderDivs();

      fireEvent.change(createName(), { target: { value: "Seniors" } });

      expect(createName()).toHaveValue("Seniors");
      expect(getTab("Create Division")).toBeInTheDocument(); // title is fixed
      expect(markPendingChanges).toHaveBeenCalledWith(true);
      expect(setDivs).not.toHaveBeenCalled();
      expect(setAcdnErr).not.toHaveBeenCalled();
    });

    it("disables Hdcp From when Hdcp % is 0 and enables it otherwise", () => {
      renderDivs();

      fireEvent.change(createHdcpPer(), { target: { value: "0" } });
      expect(createHdcpFrom()).toBeDisabled();

      fireEvent.change(createHdcpPer(), { target: { value: "10" } });
      expect(createHdcpFrom()).toBeEnabled();
    });

    it("setting Hdcp % to 0 resets an out-of-range Hdcp From to the default and clears its error", async () => {
      const user = userEvent.setup();
      renderDivs();

      fireEvent.change(createHdcpPer(), { target: { value: "10" } });
      fireEvent.change(createHdcpFrom(), {
        target: { value: maxHdcpFrom + 10 },
      });
      await user.click(addButton());
      expect(screen.getByTestId("dangerCreateDivHdcpFrom")).not.toBeEmptyDOMElement();

      fireEvent.change(createHdcpPer(), { target: { value: "0" } });

      expect(createHdcpFrom()).toHaveValue(defaultHdcpFrom);
      expect(screen.getByTestId("dangerCreateDivHdcpFrom")).toBeEmptyDOMElement();
    });

    it("leaving inputs blank fills in their defaults", async () => {
      const user = userEvent.setup();
      const divs = cleanDivs();
      const nextSort = divs[divs.length - 1].sort_order + 1;
      const { setDivs } = renderDivs({ divs });

      fireEvent.change(createName(), { target: { value: "Seniors" } });
      fireEvent.blur(createName(), {
        target: { name: "div_name", value: "" },
      });

      fireEvent.change(createHdcpPer(), { target: { value: "10" } });
      fireEvent.blur(createHdcpFrom(), {
        target: { name: "hdcp_from", value: "" },
      });

      fireEvent.blur(createHdcpPer(), {
        target: { name: "hdcp_per_str", value: "" },
      });
      await user.click(addButton());

      expect(lastDivs(setDivs)[divs.length]).toMatchObject({
        div_name: `Division ${nextSort}`,
        tab_title: `Division ${nextSort}`,
        hdcp_per: 0,
        hdcp_per_str: "0.00",
        hdcp_from: 0,
      });
    });
  });

  describe("Create Division tab - validation", () => {
    /** the entered value, and the error expected after clicking Add */
    const invalidValues: [string, () => void, string, string][] = [
      [
        "a name with only spaces",
        () => fireEvent.change(createName(), { target: { value: "   " } }),
        "dangerCreateDivName",
        "Div Name is required",
      ],
      [
        "a name that is already used",
        () =>
          fireEvent.change(createName(), {
            target: { value: mockDivs[0].div_name },
          }),
        "dangerCreateDivName",
        `"${mockDivs[0].div_name}" has already been used.`,
      ],
      [
        "a Hdcp % that is too high",
        () =>
          fireEvent.change(createHdcpPer(), {
            target: { value: String(Math.ceil(maxHdcpPer * 100) + 10) },
          }),
        "dangerCreateDivHdcp",
        "Hdcp % cannot be more than " + formatValuePercent2Dec(maxHdcpPer),
      ],
      [
        "a Hdcp From that is too low",
        () =>
          fireEvent.change(createHdcpFrom(), {
            target: { value: minHdcpFrom - 10 },
          }),
        "dangerCreateDivHdcpFrom",
        "Hdcp From cannot be less than " + minHdcpFrom,
      ],
      [
        "a Hdcp From that is too high",
        () =>
          fireEvent.change(createHdcpFrom(), {
            target: { value: maxHdcpFrom + 10 },
          }),
        "dangerCreateDivHdcpFrom",
        "Hdcp From cannot be more than " + maxHdcpFrom,
      ],
    ];

    it.each(invalidValues)(
      "%s shows an error in the create tab and does not add the division",
      async (_label, enterValue, dangerId, errMsg) => {
        const user = userEvent.setup();
        const { setDivs, setAcdnErr } = renderDivs();
        // make sure Hdcp From is enabled
        fireEvent.change(createHdcpPer(), { target: { value: "10" } });

        enterValue();
        await user.click(addButton());

        expect(screen.getByTestId(dangerId)).toHaveTextContent(errMsg);
        expect(setDivs).not.toHaveBeenCalled();
        expect(setAcdnErr).not.toHaveBeenCalled();
      },
    );

    it("fixing the value clears the error, and the division can be added", async () => {
      const user = userEvent.setup();
      const divs = cleanDivs();
      const { setDivs } = renderDivs({ divs });

      fireEvent.change(createName(), { target: { value: divs[0].div_name } });
      await user.click(addButton());
      expect(createName()).toHaveClass("is-invalid");

      fireEvent.change(createName(), { target: { value: "Seniors" } });
      expect(createName()).not.toHaveClass("is-invalid");
      expect(screen.getByTestId("dangerCreateDivName")).toBeEmptyDOMElement();

      await user.click(addButton());
      expect(setDivs).toHaveBeenCalledTimes(1);
      expect(lastDivs(setDivs)[divs.length]).toMatchObject({
        div_name: "Seniors",
        div_name_err: "",
        errClassName: "",
      });
    });
  });

  describe("delete division", () => {
    it("does not show a Delete button when there is only one division", () => {
      const divs = cleanDivs().slice(0, 1);
      renderDivs({ divs });

      expect(screen.queryByTestId(`divDel${divs[0].id}`)).not.toBeInTheDocument();
    });

    it("shows a Delete button for every division when there is more than one", () => {
      const divs = cleanDivs();
      renderDivs({ divs });

      for (const div of divs) {
        expect(screen.getByTestId(`divDel${div.id}`)).toBeEnabled();
      }
    });

    it("can delete the first division, then focuses the next one and hides its Delete button", async () => {
      const user = userEvent.setup();
      const divs = cleanDivs();
      render(<StatefulDivs initialDivs={divs} />);

      await deleteAndConfirm(user, divs[0].id);

      expect(
        screen.queryByRole("tab", { name: divs[0].tab_title }),
      ).not.toBeInTheDocument();
      expect(getTab(divs[1].tab_title)).toHaveAttribute(
        "aria-selected",
        "true",
      );
      // only 1 division left, so it can't be deleted
      expect(screen.queryByTestId(`divDel${divs[1].id}`)).not.toBeInTheDocument();
    });

    it("asks to confirm, then removes the division and clears the accordion error", async () => {
      const user = userEvent.setup();
      const divs = cleanDivsPlusThird();
      const { setDivs, setAcdnErr, markPendingChanges } = renderDivs({ divs });

      await user.click(screen.getByTestId(`divDel${thirdDivId}`));

      const dialog = await screen.findByRole("dialog");
      expect(
        within(dialog).getByText("Do you want to delete Division: 50+?"),
      ).toBeInTheDocument();
      // nothing happens until the user confirms
      expect(setDivs).not.toHaveBeenCalled();

      await user.click(within(dialog).getByRole("button", { name: /yes/i }));

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      expect(setDivs).toHaveBeenCalledTimes(1);
      const updatedDivs = lastDivs(setDivs);
      expect(updatedDivs).toEqual(divs.filter((d) => d.id !== thirdDivId));
      expect(lastAcdnErr(setAcdnErr)).toEqual(noAcdnErr);
      await waitFor(() =>
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
      );
    });

    it("after a delete, sets the accordion error to the next division that still has an error", async () => {
      const user = userEvent.setup();
      const divs = cleanDivsPlusThird();
      divs[1].hdcp_per_err = "Hdcp % error";
      const { setAcdnErr } = renderDivs({ divs });

      await deleteAndConfirm(user, thirdDivId);

      expect(lastAcdnErr(setAcdnErr)).toEqual({
        errClassName: acdnErrClassName,
        message: getAcdnErrMsg(divs[1].div_name, "Hdcp % error"),
      });
    });

    it("after a delete, makes the first division's tab active", async () => {
      const user = userEvent.setup();
      const divs = cleanDivsPlusThird();
      render(<StatefulDivs initialDivs={divs} />);

      await user.click(getTab("50+"));
      expect(getTab("50+")).toHaveAttribute("aria-selected", "true");

      await deleteAndConfirm(user, thirdDivId);

      // Create Division + 2 divisions
      expect(screen.getAllByRole("tab")).toHaveLength(3);
      expect(getTab(divs[0].tab_title)).toHaveAttribute(
        "aria-selected",
        "true",
      );
    });

    it("does not delete when the user cancels", async () => {
      const user = userEvent.setup();
      const { setDivs, setAcdnErr, markPendingChanges } = renderDivs({
        divs: cleanDivsPlusThird(),
      });

      await user.click(screen.getByTestId(`divDel${thirdDivId}`));
      const dialog = await screen.findByRole("dialog");
      await user.click(within(dialog).getByRole("button", { name: /no/i }));

      expect(setDivs).not.toHaveBeenCalled();
      expect(setAcdnErr).not.toHaveBeenCalled();
      expect(markPendingChanges).not.toHaveBeenCalled();
      await waitFor(() =>
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
      );
    });

    const blockers: [string, string, (divId: string) => Partial<Props>][] = [
      ["Pot", "a Pot", (divId) => ({ pots: [{ ...mockPots[0], div_id: divId }] })],
      [
        "Bracket",
        "a Bracket",
        (divId) => ({ brkts: [{ ...mockBrkts[0], div_id: divId }] }),
      ],
      [
        "Eliminator",
        "an Eliminator",
        (divId) => ({ elims: [{ ...mockElims[0], div_id: divId }] }),
      ],
    ];

    // the first division follows the same rules as the others
    const blockerCases = blockers.flatMap(([label, phrase, makeProps]) => [
      { label, phrase, makeProps, which: "first", index: 0 },
      { label, phrase, makeProps, which: "second", index: 1 },
    ]);

    it.each(blockerCases)(
      "shows an error and does not delete when the $which division has: $label",
      async ({ phrase, makeProps, index }) => {
        const user = userEvent.setup();
        const divs = cleanDivs();
        const target = divs[index];
        const { setDivs, markPendingChanges } = renderDivs({
          divs,
          ...makeProps(target.id),
        });

        await user.click(screen.getByTestId(`divDel${target.id}`));

        const dialog = await screen.findByRole("dialog");
        expect(
          within(dialog).getByText(
            `Cannot delete Division: ${target.div_name}. It has ${phrase}.`,
          ),
        ).toBeInTheDocument();
        // the error modal has no Yes button, so it is not the confirm modal
        expect(
          within(dialog).queryByRole("button", { name: /yes/i }),
        ).not.toBeInTheDocument();

        await user.click(within(dialog).getByRole("button", { name: /close/i }));

        expect(setDivs).not.toHaveBeenCalled();
        expect(markPendingChanges).not.toHaveBeenCalled();
        await waitFor(() =>
          expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
        );
      },
    );
  });

  describe("editing fields", () => {
    it("updating div_name sets the tab title and clears the name error and accordion error", () => {
      const divs = cleanDivs();
      divs[1].div_name_err = "Div Name is required";
      divs[1].errClassName = objErrClassName;
      const { setDivs, setAcdnErr, markPendingChanges } = renderDivs({ divs });

      fireEvent.change(nameInputs()[1], {
        target: { value: "New Division Name" },
      });

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      const updated = lastDiv(setDivs, divs[1].id);
      expect(updated.div_name).toBe("New Division Name");
      expect(updated.tab_title).toBe("New Division Name");
      expect(updated.div_name_err).toBe("");
      expect(updated.errClassName).toBe("");
      expect(lastAcdnErr(setAcdnErr)).toEqual(noAcdnErr);
    });

    it("only changes the edited division", () => {
      const divs = cleanDivs();
      const { setDivs } = renderDivs({ divs });

      fireEvent.change(nameInputs()[1], { target: { value: "Changed" } });

      expect(lastDivs(setDivs)[0]).toBe(divs[0]);
    });

    it("keeps other errors on the edited division and leaves it marked as an error", () => {
      const divs = cleanDivs();
      divs[1].hdcp_from_err = "Hdcp From error";
      divs[1].errClassName = objErrClassName;
      const { setDivs, setAcdnErr } = renderDivs({ divs });

      fireEvent.change(nameInputs()[1], { target: { value: "Changed" } });

      const updated = lastDiv(setDivs, divs[1].id);
      expect(updated.hdcp_from_err).toBe("Hdcp From error");
      expect(updated.errClassName).toBe(objErrClassName);
      expect(lastAcdnErr(setAcdnErr)).toEqual({
        errClassName: acdnErrClassName,
        message: getAcdnErrMsg("Changed", "Hdcp From error"),
      });
    });

    it("sets the accordion error to another division's error when the edited one is fixed", () => {
      const divs = cleanDivs();
      divs[0].hdcp_per_err = "Hdcp % error";
      divs[1].div_name_err = "Div Name is required";
      const { setAcdnErr } = renderDivs({ divs });

      fireEvent.change(nameInputs()[1], { target: { value: "Fixed" } });

      expect(lastAcdnErr(setAcdnErr)).toEqual({
        errClassName: acdnErrClassName,
        message: getAcdnErrMsg(divs[0].div_name, "Hdcp % error"),
      });
    });

    it("editing hdcp_from from invalid to valid clears its error and the accordion error", () => {
      const divs = cleanDivs();
      divs[1].hdcp_from = minHdcpFrom - 10;
      divs[1].hdcp_from_err = "Hdcp From cannot be less than something";
      divs[1].errClassName = objErrClassName;
      const { setDivs, setAcdnErr, markPendingChanges } = renderDivs({ divs });

      fireEvent.change(hdcpFromInputs()[1], {
        target: { value: validHdcpFrom },
      });

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      const updated = lastDiv(setDivs, divs[1].id);
      expect(updated.hdcp_from).toBe(validHdcpFrom);
      expect(updated.hdcp_from_err).toBe("");
      expect(updated.errClassName).toBe("");
      expect(lastAcdnErr(setAcdnErr)).toEqual(noAcdnErr);
    });

    it("editing Hdcp % to a valid percent updates hdcp_per and clears its error", () => {
      const divs = cleanDivs();
      divs[1].hdcp_per_err = "Hdcp % cannot be more than X";
      divs[1].errClassName = objErrClassName;
      const { setDivs, setAcdnErr, markPendingChanges } = renderDivs({ divs });

      fireEvent.change(hdcpPerInputs()[1], { target: { value: "10" } });

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      const updated = lastDiv(setDivs, divs[1].id);
      expect(updated.hdcp_per).toBe(0.1); // 10% => 0.10
      expect(updated.hdcp_per_str).toBe("10");
      expect(updated.hdcp_per_err).toBe("");
      expect(updated.errClassName).toBe("");
      expect(lastAcdnErr(setAcdnErr)).toEqual(noAcdnErr);
    });

    it("setting Hdcp % to 0 resets an out-of-range Hdcp From to the default and clears its error", () => {
      const divs = cleanDivs();
      divs[1].hdcp_per = 0.5;
      divs[1].hdcp_from = maxHdcpFrom + 10;
      divs[1].hdcp_from_err = "Hdcp From cannot be more than something";
      divs[1].errClassName = objErrClassName;
      const { setDivs, setAcdnErr } = renderDivs({ divs });

      fireEvent.change(hdcpPerInputs()[1], { target: { value: "0" } });

      const updated = lastDiv(setDivs, divs[1].id);
      expect(updated.hdcp_per).toBe(0);
      expect(updated.hdcp_per_str).toBe("0");
      expect(updated.hdcp_from).toBe(defaultHdcpFrom);
      expect(updated.hdcp_from_err).toBe("");
      expect(updated.errClassName).toBe("");
      expect(lastAcdnErr(setAcdnErr)).toEqual(noAcdnErr);
    });

    it("setting Hdcp % to 0 keeps an in-range Hdcp From", () => {
      const divs = cleanDivs();
      divs[1].hdcp_per = 0.5;
      divs[1].hdcp_from = validHdcpFrom;
      const { setDivs } = renderDivs({ divs });

      fireEvent.change(hdcpPerInputs()[1], { target: { value: "0" } });

      expect(lastDiv(setDivs, divs[1].id).hdcp_from).toBe(validHdcpFrom);
    });

    it("disables Hdcp From when Hdcp % is 0 and enables it otherwise", () => {
      const divs = cleanDivs();
      divs[0].hdcp_per = 0;
      divs[1].hdcp_per = 0.5;
      renderDivs({ divs });

      expect(hdcpFromInputs()[0]).toBeDisabled();
      expect(hdcpFromInputs()[1]).toBeEnabled();
    });
  });

  describe("handleBlur defaults", () => {
    it("an empty div_name resets to 'Division <sort_order>' and clears the name error", () => {
      const divs = cleanDivs();
      divs[1].div_name_err = "Div Name is required";
      const { setDivs, setAcdnErr, markPendingChanges } = renderDivs({ divs });

      fireEvent.blur(nameInputs()[1], {
        target: { name: "div_name", value: "" },
      });

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      const updated = lastDiv(setDivs, divs[1].id);
      const expectedName = `Division ${divs[1].sort_order}`;
      expect(updated.div_name).toBe(expectedName);
      expect(updated.tab_title).toBe(expectedName);
      // the old code cleared "name_err", a field that doesn't exist
      expect(updated.div_name_err).toBe("");
      expect(setAcdnErr).not.toHaveBeenCalled();
    });

    it("an empty Hdcp % resets to 0 / '0.00' and clears its error", () => {
      const divs = cleanDivs();
      divs[1].hdcp_per = 0.5;
      divs[1].hdcp_per_str = "50.00";
      divs[1].hdcp_per_err = "Some hdcp % error";
      const { setDivs, markPendingChanges } = renderDivs({ divs });

      fireEvent.blur(hdcpPerInputs()[1], {
        target: { name: "hdcp_per_str", value: "" },
      });

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      const updated = lastDiv(setDivs, divs[1].id);
      expect(updated.hdcp_per).toBe(0);
      expect(updated.hdcp_per_str).toBe("0.00");
      expect(updated.hdcp_per_err).toBe("");
    });

    it("an empty Hdcp From resets to 0 and clears its error", () => {
      const divs = cleanDivs();
      divs[1].hdcp_per = 0.5;
      divs[1].hdcp_from = maxHdcpFrom + 10;
      divs[1].hdcp_from_err = "Hdcp From cannot be more than something";
      const { setDivs, markPendingChanges } = renderDivs({ divs });

      fireEvent.blur(hdcpFromInputs()[1], {
        target: { name: "hdcp_from", value: "" },
      });

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      const updated = lastDiv(setDivs, divs[1].id);
      expect(updated.hdcp_from).toBe(0);
      expect(updated.hdcp_from_err).toBe("");
    });

    it("a non-empty value does nothing", () => {
      const { setDivs, markPendingChanges } = renderDivs();

      fireEvent.blur(nameInputs()[1], {
        target: { name: "div_name", value: "Still Here" },
      });

      expect(setDivs).not.toHaveBeenCalled();
      expect(markPendingChanges).not.toHaveBeenCalled();
    });
  });

  describe("isDisabled = true", () => {
    it("hides the Create Division tab and keeps the first division active", () => {
      const divs = cleanDivs();
      renderDivs({ divs, isDisabled: true });

      expect(createContainer()).not.toBeInTheDocument();
      expect(
        screen.queryByRole("tab", { name: "Create Division" }),
      ).not.toBeInTheDocument();
      expect(screen.queryByTestId("divAdd")).not.toBeInTheDocument();
      expect(screen.getAllByRole("tab")).toHaveLength(divs.length);
      expect(getTab(divs[0].tab_title)).toHaveAttribute(
        "aria-selected",
        "true",
      );
    });

    it("disables Delete, and clicking it opens no modal", async () => {
      const user = userEvent.setup();
      const { setDivs, setAcdnErr, markPendingChanges } = renderDivs({
        divs: cleanDivsPlusThird(),
        isDisabled: true,
      });

      const delBtn = screen.getByTestId(`divDel${thirdDivId}`);
      expect(delBtn).toBeDisabled();
      await user.click(delBtn);

      expect(setDivs).not.toHaveBeenCalled();
      expect(setAcdnErr).not.toHaveBeenCalled();
      expect(markPendingChanges).not.toHaveBeenCalled();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it.each([
      ["Div Name", nameInputs, "Some New Name"],
      ["Hdcp %", hdcpPerInputs, "10"],
      ["Hdcp From", hdcpFromInputs, "220"],
    ] as const)(
      "disables every %s input, and typing does nothing",
      async (_label, getInputs, text) => {
        const user = userEvent.setup();
        const divs = cleanDivs().map((d) => ({ ...d, hdcp_per: 0.5 }));
        const { setDivs, setAcdnErr, markPendingChanges } = renderDivs({
          divs,
          isDisabled: true,
        });

        for (const input of getInputs()) {
          expect(input).toBeDisabled();
          await user.type(input, text);
        }

        expect(setDivs).not.toHaveBeenCalled();
        expect(setAcdnErr).not.toHaveBeenCalled();
        expect(markPendingChanges).not.toHaveBeenCalled();
      },
    );
  });

  describe("without the optional markPendingChanges prop", () => {
    it("adds a division without crashing", async () => {
      const user = userEvent.setup();
      const { setDivs } = renderDivs({ markPendingChanges: undefined });

      await user.click(addButton());

      expect(setDivs).toHaveBeenCalled();
    });

    it("types in the Create Division tab without crashing", () => {
      renderDivs({ markPendingChanges: undefined });

      fireEvent.change(createName(), { target: { value: "Seniors" } });

      expect(createName()).toHaveValue("Seniors");
    });

    it("updates div_name without crashing", () => {
      const { setDivs } = renderDivs({ markPendingChanges: undefined });

      fireEvent.change(nameInputs()[0], { target: { value: "Updated Div" } });

      expect(setDivs).toHaveBeenCalled();
    });

    it("deletes a division without crashing", async () => {
      const user = userEvent.setup();
      const { setDivs } = renderDivs({
        divs: cleanDivsPlusThird(),
        markPendingChanges: undefined,
      });

      await deleteAndConfirm(user, thirdDivId);

      expect(setDivs).toHaveBeenCalled();
    });
  });
});
