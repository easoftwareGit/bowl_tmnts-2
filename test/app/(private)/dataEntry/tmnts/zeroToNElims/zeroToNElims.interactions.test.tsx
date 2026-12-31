// test/app/(private)/dataEntry/tmnts/zeroToNElims/zeroToNElims.interactions.test.tsx
// tests for src/app/(private)/dataEntry/tmntForm/zeroToNElims.tsx
// (validateElims and validateElim are tested in zeroToNElims.validate.test.tsx)
import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { cloneDeep } from "lodash";
import ZeroToNElims from "@/app/(private)/dataEntry/tmntForm/zeroToNElims";
import type { divType, elimType } from "@/lib/types/types";
import {
  divId1,
  mockTmntFullData,
} from "../../../../../mocks/tmnts/tmntFullData/mockTmntFullData";
import { maxMoney, minFee } from "@/lib/validation/constants";
import {
  maxMoneyText,
  minFeeText,
} from "@/components/currency/eaCurrencyInput";
import { getBrktOrElimName } from "@/lib/getName";
import {
  acdnErrClassName,
  getAcdnErrMsg,
  noAcdnErr,
  objErrClassName,
} from "@/app/(private)/dataEntry/tmntForm/errors";

type Props = React.ComponentProps<typeof ZeroToNElims>;
type User = ReturnType<typeof userEvent.setup>;

// ---------------------------------------------------------------------------
// data and expected messages
// ---------------------------------------------------------------------------

const divs = mockTmntFullData.divs;
const squadGames = mockTmntFullData.squads[0].games;
const scratchName = divs.find((d) => d.id === divId1)!.div_name;

const divRequiredMsg = "Division is required";
const feeLowMsg = "Fee cannot be less than " + minFeeText;
const feeHighMsg = "Fee cannot be more than " + maxMoneyText;
const startLowMsg = "Start cannot be less than 1";
const startHighMsg = "Start cannot be more than " + squadGames;
const gamesLowMsg = "Games cannot be less than 1";
const gamesHighMsg = "Games cannot be more than " + squadGames;
const endsAfterMsg = "Eliminator ends after last game";
const duplicateMsg = "Eliminator - Division, Start & Games already exists";

/** fresh copy of the mock elims with all errors cleared */
const cleanElims = (): elimType[] =>
  cloneDeep(mockTmntFullData.elims).map((e) => ({
    ...e,
    div_err: "",
    start_err: "",
    fee_err: "",
    games_err: "",
    errClassName: "",
  }));

const elimName = (elim: elimType) => getBrktOrElimName(elim, divs);

const acdnErr = (objName: string, errMsg: string) => ({
  errClassName: acdnErrClassName,
  message: getAcdnErrMsg(objName, errMsg),
});

/** a start and games no mock elim uses */
const freeSlot = { start: "2", games: "3" };

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

/** renders ZeroToNElims with mock setters; any prop can be overridden */
const renderElims = (overrides: Partial<Props> = {}) => {
  const setElims = jest.fn();
  const setAcdnErr = jest.fn();
  const setShowingModal = jest.fn();
  const markPendingChanges = jest.fn();
  const props: Props = {
    elims: cleanElims(),
    setElims,
    divs: cloneDeep(divs),
    squads: cloneDeep(mockTmntFullData.squads),
    setAcdnErr,
    setShowingModal,
    isDisabled: false,
    markPendingChanges,
    ...overrides,
  };
  const { rerender } = render(<ZeroToNElims {...props} />);
  /** re-renders with new divs, like adding or deleting one in the divisions accordion */
  const changeDivs = (newDivs: divType[]) =>
    rerender(<ZeroToNElims {...props} divs={newDivs} />);
  return {
    props,
    setElims,
    setAcdnErr,
    setShowingModal,
    markPendingChanges,
    changeDivs,
  };
};

/** wraps ZeroToNElims in real state, so setElims re-renders it */
const StatefulElims: React.FC<{
  initialElims: elimType[];
  divsToUse?: typeof divs;
}> = ({ initialElims, divsToUse = divs }) => {
  const [elims, setElims] = React.useState(initialElims);
  return (
    <ZeroToNElims
      elims={elims}
      setElims={setElims}
      divs={divsToUse}
      squads={mockTmntFullData.squads}
      setAcdnErr={jest.fn()}
      setShowingModal={jest.fn()}
      isDisabled={false}
    />
  );
};

const lastArg = <T,>(fn: jest.Mock): T =>
  fn.mock.calls[fn.mock.calls.length - 1][0];

const createPanel = () =>
  screen.getByRole("tabpanel", { name: /create eliminator/i });
const panelFor = (elim: elimType) =>
  screen.getByRole("tabpanel", { name: elimName(elim) });

const createFee = () => within(createPanel()).getByLabelText(/^fee$/i);
const createStart = () => within(createPanel()).getByLabelText(/^start$/i);
const createGames = () => within(createPanel()).getByLabelText(/^games$/i);
const addBtn = () =>
  within(createPanel()).getByRole("button", { name: /add eliminator/i });

const divErr = () => screen.getByTestId("dangerElimDivRadio");
const feeErr = () => screen.getByTestId("dangerCreateElimFee");
const startErr = () => screen.getByTestId("dangerCreateElimStart");
const gamesErr = () => screen.getByTestId("dangerCreateElimGames");

/** fills in the Create Eliminator form; leave a field out to skip it */
const fillCreate = async (
  user: User,
  {
    divName,
    fee,
    start,
    games,
  }: { divName?: string; fee?: string; start?: string; games?: string },
) => {
  if (divName) {
    await user.click(within(createPanel()).getByRole("radio", { name: divName }));
  }
  const fields: [() => HTMLElement, string | undefined][] = [
    [createFee, fee],
    [createStart, start],
    [createGames, games],
  ];
  for (const [getInput, value] of fields) {
    if (value === undefined) continue;
    await user.clear(getInput());
    if (value) await user.type(getInput(), value);
  }
};

/** clicks Delete for an elim, then Yes in the confirm dialog */
const deleteAndConfirm = async (user: User, elim: elimType) => {
  await user.click(
    within(panelFor(elim)).getByRole("button", { name: /delete eliminator/i }),
  );
  const dialog = await screen.findByRole("dialog");
  await user.click(within(dialog).getByRole("button", { name: /yes/i }));
};

const editFee = (elim: elimType, value: string) =>
  fireEvent.change(within(panelFor(elim)).getByLabelText(/^fee$/i), {
    target: { value },
  });

// ---------------------------------------------------------------------------

describe("ZeroToNElims - interactions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("add an eliminator", () => {
    it("passes the elims plus the new elim to setElims when every field is valid", async () => {
      const user = userEvent.setup();
      const elims = cleanElims();
      const { setElims, markPendingChanges, props } = renderElims({ elims });

      await fillCreate(user, { divName: scratchName, fee: "5", ...freeSlot });
      await user.click(addBtn());

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      expect(setElims).toHaveBeenCalledTimes(1);

      const updated = lastArg<elimType[]>(setElims);
      expect(updated).toHaveLength(elims.length + 1);
      expect(updated.slice(0, elims.length)).toEqual(elims);

      const newElim = updated[updated.length - 1];
      expect(newElim.id).toMatch(/^elm_/);
      expect(newElim.div_id).toBe(divId1);
      expect(newElim.squad_id).toBe(props.squads[0].id);
      expect(newElim.start).toBe(2);
      expect(newElim.games).toBe(3);
      expect(Number(newElim.fee)).toBe(5);
      expect(newElim.div_err).toBe("");
      expect(newElim.fee_err).toBe("");
      expect(newElim.start_err).toBe("");
      expect(newElim.games_err).toBe("");
    });

    it("gives the first new elim the next sort_order after the existing elims", async () => {
      const user = userEvent.setup();
      const elims = cleanElims();
      const { setElims } = renderElims({ elims });

      await fillCreate(user, { divName: scratchName, fee: "5", ...freeSlot });
      await user.click(addBtn());

      const updated = lastArg<elimType[]>(setElims);
      // before the fix this was initElim's sort_order, the same as an existing elim
      expect(updated[updated.length - 1].sort_order).toBe(
        elims[elims.length - 1].sort_order + 1,
      );
    });

    it("gives the first elim sort_order 1 when there are none yet", async () => {
      const user = userEvent.setup();
      const { setElims } = renderElims({ elims: [] });

      await fillCreate(user, { divName: scratchName, fee: "5", start: "1", games: "3" });
      await user.click(addBtn());

      expect(lastArg<elimType[]>(setElims)[0].sort_order).toBe(1);
    });

    it("adds a tab for each new elim and keeps the Create Eliminator tab active", async () => {
      const user = userEvent.setup();
      render(<StatefulElims initialElims={[]} />);

      await fillCreate(user, { divName: scratchName, fee: "5", start: "1", games: "3" });
      await user.click(addBtn());
      await fillCreate(user, { start: "2" });
      await user.click(addBtn());

      const tabs = screen.getAllByRole("tab");
      expect(tabs).toHaveLength(3); // Create + 2 elims
      expect(tabs[0]).toHaveTextContent("Create Eliminator");
      expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    });

    it("keeps the create form's values after adding, so adding again shows the duplicate error", async () => {
      const user = userEvent.setup();
      render(<StatefulElims initialElims={[]} />);

      await fillCreate(user, { divName: scratchName, fee: "5", start: "1", games: "3" });
      await user.click(addBtn());
      await user.click(addBtn());

      expect(startErr()).toHaveTextContent(duplicateMsg);
      expect(screen.getAllByRole("tab")).toHaveLength(2);
    });

    it("allows the same division and start with a different number of games", async () => {
      const user = userEvent.setup();
      render(<StatefulElims initialElims={[]} />);

      await fillCreate(user, { divName: scratchName, fee: "5", start: "1", games: "3" });
      await user.click(addBtn());
      await fillCreate(user, { games: "4" });
      await user.click(addBtn());

      expect(startErr()).toBeEmptyDOMElement();
      expect(screen.getAllByRole("tab")).toHaveLength(3);
    });
  });

  describe("create form errors", () => {
    const valid = { divName: scratchName, fee: "5", start: "1", games: "3" };

    it.each([
      ["no division", { ...valid, divName: undefined }, "div", divRequiredMsg],
      ["a fee below the minimum", { ...valid, fee: (minFee - 0.01).toFixed(2) }, "fee", feeLowMsg],
      ["a fee above the maximum", { ...valid, fee: String(maxMoney + 1) }, "fee", feeHighMsg],
      ["a start below 1", { ...valid, start: "0" }, "start", startLowMsg],
      [
        "a start after the last game",
        { ...valid, start: String(squadGames + 1) },
        "start",
        startHighMsg,
      ],
      ["games below 1", { ...valid, games: "0" }, "games", gamesLowMsg],
      [
        "more games than the squad has",
        { ...valid, games: String(squadGames + 1) },
        "games",
        gamesHighMsg,
      ],
      [
        "games that run past the last game",
        { ...valid, start: String(squadGames - 1), games: "3" },
        "start",
        endsAfterMsg,
      ],
    ] as const)(
      "with %s, shows only that error and adds nothing",
      async (_label, fields, errField, msg) => {
        const user = userEvent.setup();
        const { setElims, markPendingChanges } = renderElims({ elims: [] });

        await fillCreate(user, fields);
        await user.click(addBtn());

        expect(markPendingChanges).toHaveBeenCalledWith(true);
        const errs = { div: divErr(), fee: feeErr(), start: startErr(), games: gamesErr() };
        expect(errs[errField]).toHaveTextContent(msg);
        (Object.keys(errs) as (keyof typeof errs)[])
          .filter((key) => key !== errField)
          .forEach((key) => expect(errs[key]).toBeEmptyDOMElement());
        expect(setElims).not.toHaveBeenCalled();
      },
    );

    it("shows every error at once when nothing is valid", async () => {
      const user = userEvent.setup();
      const { setElims } = renderElims({ elims: [] });

      await fillCreate(user, { start: "0", games: "0" });
      await user.click(addBtn());

      expect(divErr()).toHaveTextContent(divRequiredMsg);
      expect(feeErr()).toHaveTextContent(feeLowMsg);
      expect(startErr()).toHaveTextContent(startLowMsg);
      expect(gamesErr()).toHaveTextContent(gamesLowMsg);
      expect(setElims).not.toHaveBeenCalled();
    });

    it("shows the start error, not 'ends after last game', when the start itself is too high", async () => {
      const user = userEvent.setup();
      renderElims({ elims: [] });

      await fillCreate(user, { ...valid, start: String(squadGames + 1) });
      await user.click(addBtn());

      // before the fix, "ends after last game" always replaced this message
      expect(startErr()).toHaveTextContent(startHighMsg);
    });

    it("shows the duplicate error for the same division, start and games as an existing elim", async () => {
      const user = userEvent.setup();
      const elims = cleanElims();
      const existing = elims[0];
      const { setElims } = renderElims({ elims });

      await fillCreate(user, {
        divName: divs.find((d) => d.id === existing.div_id)!.div_name,
        fee: "5",
        start: String(existing.start),
        games: String(existing.games),
      });
      await user.click(addBtn());

      expect(startErr()).toHaveTextContent(duplicateMsg);
      expect(setElims).not.toHaveBeenCalled();
    });

    it("clears each error as its field is changed", async () => {
      const user = userEvent.setup();
      renderElims({ elims: [] });

      await fillCreate(user, { start: "0", games: "0" });
      await user.click(addBtn());

      await fillCreate(user, { divName: scratchName });
      expect(divErr()).toBeEmptyDOMElement();
      await fillCreate(user, { fee: "5" });
      expect(feeErr()).toBeEmptyDOMElement();
      await fillCreate(user, { start: "1" });
      expect(startErr()).toBeEmptyDOMElement();
      await fillCreate(user, { games: "3" });
      expect(gamesErr()).toBeEmptyDOMElement();
    });

    it("changing games clears an 'ends after last game' error", async () => {
      const user = userEvent.setup();
      renderElims({ elims: [] });

      await fillCreate(user, { ...valid, start: String(squadGames - 1), games: "3" });
      await user.click(addBtn());
      expect(startErr()).toHaveTextContent(endsAfterMsg);

      // the error is shown on Start, but fewer games fixes it
      await fillCreate(user, { games: "2" });

      expect(startErr()).toBeEmptyDOMElement();
    });

    it("picking a division keeps a real start error", async () => {
      const user = userEvent.setup();
      renderElims({ elims: [] });

      await fillCreate(user, { fee: "5", start: "0", games: "3" });
      await user.click(addBtn());
      expect(startErr()).toHaveTextContent(startLowMsg);

      await fillCreate(user, { divName: scratchName });

      // before the fix, "=" instead of "===" cleared every start error here
      expect(startErr()).toHaveTextContent(startLowMsg);
    });

    it("picking a division clears a duplicate error", async () => {
      const user = userEvent.setup();
      const elims = cleanElims();
      const existing = elims[0];
      const otherDiv = divs.find((d) => d.id !== existing.div_id);
      // this test needs a 2nd division in the mock data
      expect(otherDiv).toBeDefined();
      renderElims({ elims });

      await fillCreate(user, {
        divName: divs.find((d) => d.id === existing.div_id)!.div_name,
        fee: "5",
        start: String(existing.start),
        games: String(existing.games),
      });
      await user.click(addBtn());
      expect(startErr()).toHaveTextContent(duplicateMsg);

      await fillCreate(user, { divName: otherDiv!.div_name });
      expect(startErr()).toBeEmptyDOMElement();
    });
  });

  describe("with only one division", () => {
    const oneDiv = () => [cloneDeep(divs.find((d) => d.id === divId1)!)];

    it("picks the only division for the user, so Add works without clicking it", async () => {
      const user = userEvent.setup();
      const { setElims } = renderElims({ elims: [], divs: oneDiv() });

      expect(
        within(createPanel()).getByRole("radio", { name: scratchName }),
      ).toBeChecked();

      await fillCreate(user, { fee: "5", start: "1", games: "3" });
      await user.click(addBtn());

      expect(divErr()).toBeEmptyDOMElement();
      expect(lastArg<elimType[]>(setElims)[0].div_id).toBe(divId1);
    });

    it("does not pick a division when there is more than one", () => {
      renderElims({ elims: [] });

      within(createPanel())
        .getAllByRole("radio")
        .forEach((radio) => expect(radio).not.toBeChecked());
    });

    it("clears a duplicate error when the start or games is changed", async () => {
      const user = userEvent.setup();
      render(<StatefulElims initialElims={[]} divsToUse={oneDiv()} />);

      await fillCreate(user, { fee: "5", start: "1", games: "3" });
      await user.click(addBtn());
      await user.click(addBtn());
      expect(startErr()).toHaveTextContent(duplicateMsg);

      // with one division, changing the start or games is the only way to fix it
      await fillCreate(user, { start: "2" });
      expect(startErr()).toBeEmptyDOMElement();

      await user.click(addBtn());
      expect(screen.getAllByRole("tab")).toHaveLength(3); // Create + 2 elims
    });
  });

  describe("when a division is deleted", () => {
    const scratchDiv = divs.find((d) => d.id === divId1)!;
    const otherDiv = divs.find((d) => d.id !== divId1)!;
    const validFields = { fee: "5", start: "1", games: "3" };

    const createRadio = (div: divType) =>
      within(createPanel()).getByRole("radio", { name: div.div_name });

    it("does not add an elim for the picked division after it is deleted", async () => {
      const user = userEvent.setup();
      const { setElims, changeDivs } = renderElims({
        elims: [],
        divs: [scratchDiv, otherDiv],
      });

      await fillCreate(user, { divName: otherDiv.div_name, ...validFields });
      changeDivs([scratchDiv]);
      await user.click(addBtn());

      // before the fix, this added an elim with the deleted division's id
      expect(setElims).not.toHaveBeenCalled();
      expect(divErr()).toHaveTextContent(divRequiredMsg);
      expect(createRadio(scratchDiv)).not.toBeChecked();
    });

    it("does not add an elim for the only division, picked for the user, after it is deleted", async () => {
      const user = userEvent.setup();
      const { setElims, changeDivs } = renderElims({
        elims: [],
        divs: [scratchDiv],
      });
      expect(createRadio(scratchDiv)).toBeChecked();

      // the user adds a 2nd division, then deletes the first one
      changeDivs([scratchDiv, otherDiv]);
      changeDivs([otherDiv]);
      await fillCreate(user, validFields); // no division click
      await user.click(addBtn());

      expect(setElims).not.toHaveBeenCalled();
      expect(divErr()).toHaveTextContent(divRequiredMsg);
    });

    it("picking a division that still exists clears the error, and the elim can be added", async () => {
      const user = userEvent.setup();
      const { setElims, changeDivs } = renderElims({
        elims: [],
        divs: [scratchDiv],
      });

      await fillCreate(user, validFields);
      changeDivs([otherDiv]);
      await user.click(addBtn());
      expect(divErr()).toHaveTextContent(divRequiredMsg);

      await fillCreate(user, { divName: otherDiv.div_name });
      expect(divErr()).toBeEmptyDOMElement();
      await user.click(addBtn());

      expect(setElims).toHaveBeenCalledTimes(1);
      const [newElim] = lastArg<elimType[]>(setElims);
      expect(newElim.div_id).toBe(otherDiv.id);
      expect(newElim.div_err).toBe("");
      // the other fields were kept
      expect(Number(newElim.fee)).toBe(5);
      expect(newElim.start).toBe(1);
      expect(newElim.games).toBe(3);
    });

    it("deleting a division that is not picked does not stop the add", async () => {
      const user = userEvent.setup();
      const { setElims, changeDivs } = renderElims({
        elims: [],
        divs: [scratchDiv, otherDiv],
      });

      await fillCreate(user, { divName: scratchName, ...validFields });
      changeDivs([scratchDiv]);
      await user.click(addBtn());

      expect(divErr()).toBeEmptyDOMElement();
      expect(lastArg<elimType[]>(setElims)[0].div_id).toBe(divId1);
    });
  });

  describe("delete an eliminator", () => {
    it("asks to confirm with the elim's name, then removes it", async () => {
      const user = userEvent.setup();
      const elims = cleanElims();
      const target = elims[1];
      const { setElims, setShowingModal, markPendingChanges } = renderElims({
        elims,
      });

      await user.click(
        within(panelFor(target)).getByRole("button", { name: /delete eliminator/i }),
      );

      expect(setShowingModal).toHaveBeenCalledWith(true);
      const dialog = await screen.findByRole("dialog");
      expect(
        within(dialog).getByText(`Do you want to delete Eliminator: ${elimName(target)}?`),
      ).toBeInTheDocument();

      await user.click(within(dialog).getByRole("button", { name: /yes/i }));

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      expect(setShowingModal).toHaveBeenLastCalledWith(false);
      expect(lastArg(setElims)).toEqual(elims.filter((e) => e.id !== target.id));
      await waitFor(() =>
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
      );
    });

    it("clears the accordion error when the deleted elim had the only error", async () => {
      const user = userEvent.setup();
      const elims = cleanElims();
      elims[1].fee_err = "Fee error";
      elims[1].errClassName = objErrClassName;
      const { setAcdnErr } = renderElims({ elims });

      await deleteAndConfirm(user, elims[1]);

      // before the fix, delete never touched the accordion error
      expect(lastArg(setAcdnErr)).toEqual(noAcdnErr);
    });

    it("sets the accordion error to the next elim that still has an error", async () => {
      const user = userEvent.setup();
      const elims = cleanElims();
      elims[0].fee_err = "Fee error";
      const { setAcdnErr } = renderElims({ elims });

      await deleteAndConfirm(user, elims[1]);

      expect(lastArg(setAcdnErr)).toEqual(acdnErr(elimName(elims[0]), "Fee error"));
    });

    it("makes the Create Eliminator tab active after a delete", async () => {
      const user = userEvent.setup();
      const elims = cleanElims();
      render(<StatefulElims initialElims={elims} />);

      await user.click(screen.getByRole("tab", { name: elimName(elims[1]) }));
      await deleteAndConfirm(user, elims[1]);

      const tabs = screen.getAllByRole("tab");
      expect(tabs).toHaveLength(elims.length); // Create + (elims.length - 1) left
      expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    });

    it("does not delete when the user clicks No", async () => {
      const user = userEvent.setup();
      const elims = cleanElims();
      const { setElims, setAcdnErr, setShowingModal, markPendingChanges } =
        renderElims({ elims });

      await user.click(
        within(panelFor(elims[1])).getByRole("button", { name: /delete eliminator/i }),
      );
      const dialog = await screen.findByRole("dialog");
      await user.click(within(dialog).getByRole("button", { name: /no/i }));

      expect(setShowingModal).toHaveBeenLastCalledWith(false);
      expect(setElims).not.toHaveBeenCalled();
      expect(setAcdnErr).not.toHaveBeenCalled();
      expect(markPendingChanges).not.toHaveBeenCalled();
    });
  });

  describe("edit an existing eliminator's fee", () => {
    it("typing clears its fee error and red tab, and the accordion error", () => {
      const elims = cleanElims();
      elims[0].fee_err = feeLowMsg;
      elims[0].errClassName = objErrClassName;
      const { setElims, setAcdnErr, markPendingChanges } = renderElims({ elims });

      editFee(elims[0], "10");

      expect(markPendingChanges).toHaveBeenCalledWith(true);
      const edited = lastArg<elimType[]>(setElims).find((e) => e.id === elims[0].id)!;
      expect(edited.fee).toBe("10");
      expect(edited.fee_err).toBe("");
      expect(edited.errClassName).toBe("");
      expect(lastArg(setAcdnErr)).toEqual(noAcdnErr);
    });

    it("only changes the edited elim", () => {
      const elims = cleanElims();
      const { setElims } = renderElims({ elims });

      editFee(elims[1], "7");

      expect(lastArg<elimType[]>(setElims)[0]).toBe(elims[0]);
    });

    it("keeps the elim's other errors and its red tab", () => {
      const elims = cleanElims();
      elims[1].start_err = "Start error";
      elims[1].errClassName = objErrClassName;
      const { setElims, setAcdnErr } = renderElims({ elims });

      editFee(elims[1], "7");

      const edited = lastArg<elimType[]>(setElims).find((e) => e.id === elims[1].id)!;
      expect(edited.start_err).toBe("Start error");
      expect(edited.errClassName).toBe(objErrClassName);
      expect(lastArg(setAcdnErr)).toEqual(acdnErr(elimName(elims[1]), "Start error"));
    });

    it("keeps the red tab and accordion error when the elim's only other error is on games", () => {
      const elims = cleanElims();
      elims[1].games_err = "Games error";
      elims[1].errClassName = objErrClassName;
      const { setElims, setAcdnErr } = renderElims({ elims });

      editFee(elims[1], "7");

      // before the fix, getElimErrMsg ignored games_err, so both were cleared
      const edited = lastArg<elimType[]>(setElims).find((e) => e.id === elims[1].id)!;
      expect(edited.errClassName).toBe(objErrClassName);
      expect(lastArg(setAcdnErr)).toEqual(acdnErr(elimName(elims[1]), "Games error"));
    });

    it("sets the accordion error to another elim's error when the edited one is fixed", () => {
      const elims = cleanElims();
      elims[0].start_err = "Start error";
      elims[1].fee_err = feeLowMsg;
      const { setAcdnErr } = renderElims({ elims });

      editFee(elims[1], "7");

      expect(lastArg(setAcdnErr)).toEqual(acdnErr(elimName(elims[0]), "Start error"));
    });
  });

  describe("isDisabled = true", () => {
    it("hides the Create Eliminator tab and makes the first elim's tab active", () => {
      const elims = cleanElims();
      renderElims({ elims, isDisabled: true });

      expect(
        screen.queryByRole("tab", { name: /create eliminator/i }),
      ).not.toBeInTheDocument();
      const tabs = screen.getAllByRole("tab");
      expect(tabs).toHaveLength(elims.length);
      expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    });

    it("disables every fee and Delete button, and typing or clicking does nothing", async () => {
      const user = userEvent.setup();
      const elims = cleanElims();
      const { setElims, setShowingModal, markPendingChanges } = renderElims({
        elims,
        isDisabled: true,
      });

      for (const elim of elims) {
        const panel = panelFor(elim);
        const fee = within(panel).getByLabelText(/^fee$/i);
        const del = within(panel).getByRole("button", { name: /delete eliminator/i });
        expect(fee).toBeDisabled();
        expect(del).toBeDisabled();
        expect(del).toHaveClass("btn btn-danger mx-3");
        await user.type(fee, "9");
        await user.click(del);
      }

      expect(setElims).not.toHaveBeenCalled();
      expect(setShowingModal).not.toHaveBeenCalled();
      expect(markPendingChanges).not.toHaveBeenCalled();
    });
  });

  describe("without the optional markPendingChanges prop", () => {
    it("adds an elim without crashing", async () => {
      const user = userEvent.setup();
      const { setElims } = renderElims({ elims: [], markPendingChanges: undefined });

      await fillCreate(user, { divName: scratchName, fee: "5", start: "1", games: "3" });
      await user.click(addBtn());

      expect(setElims).toHaveBeenCalledTimes(1);
    });

    it("updates an existing elim's fee without crashing", () => {
      const elims = cleanElims();
      const { setElims } = renderElims({ elims, markPendingChanges: undefined });

      editFee(elims[0], "10");

      expect(setElims).toHaveBeenCalled();
    });

    it("deletes an elim without crashing", async () => {
      const user = userEvent.setup();
      const elims = cleanElims();
      const { setElims } = renderElims({ elims, markPendingChanges: undefined });

      await deleteAndConfirm(user, elims[1]);

      expect(setElims).toHaveBeenCalled();
    });
  });
});
