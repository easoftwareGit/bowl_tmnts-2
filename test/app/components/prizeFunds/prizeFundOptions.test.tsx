// test/app/components/prizeFunds/prizeFundOptions.test.tsx
// tests for src/components/prizeFunds/prizeFundOptions.tsx

import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import PrizeFundOptions from "@/components/prizeFunds/prizeFundOptions";
import { getBrktOrElimName, getPotShortName } from "@/lib/getName";
import type { tmntFullType } from "@/lib/types/types";
import { SquadStage } from "@prisma/client";
import {
  mockTmntFullData,
  tmntId,
  divId1,
  divId2,
  potId1,
  potId2,
  potId3,
  potId4,
  potId5,
  elimId1,
  elimId2,
  elimId3,
  elimId4,
} from "../../../mocks/tmnts/tmntFullData/mockTmntFullData";

const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

const NOT_ENABLED = "Prize Funds not enabled yet.";

type renderOptions = {
  show?: boolean;
  fullTmntData?: tmntFullType;
};

const renderComponent = (
  stage: SquadStage,
  { show = true, fullTmntData = mockTmntFullData }: renderOptions = {},
) => {
  const onClose = jest.fn();

  const element = (nextStage: SquadStage, nextShow: boolean) => (
    <PrizeFundOptions
      show={nextShow}
      fullTmntData={fullTmntData}
      stage={nextStage}
      onClose={onClose}
    />
  );

  const { rerender, unmount } = render(element(stage, show));

  return {
    onClose,
    unmount,
    // render the same popup again with another stage or show value
    update: (nextStage: SquadStage, nextShow = true) => {
      rerender(element(nextStage, nextShow));
    },
  };
};

const getSelect = () => screen.getByRole("combobox");
const selectPrizeFund = (id: string) => {
  fireEvent.change(getSelect(), { target: { value: id } });
};
const clickEdit = () => {
  fireEvent.click(screen.getByRole("button", { name: "Edit" }));
};

describe("PrizeFundOptions", () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  describe("rendering", () => {
    it("does not render when show=false", () => {
      renderComponent(SquadStage.SCORES, { show: false });

      expect(screen.queryByText("Prize Funds")).not.toBeInTheDocument();
      expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("renders popup when show=true", () => {
      renderComponent(SquadStage.DEFINE);

      expect(
        screen.getByRole("heading", { name: "Prize Funds" }),
      ).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    });
  });

  describe("prize fund list", () => {
    it("lists every division, then every pot, then every elim", () => {
      renderComponent(SquadStage.SCORES);

      const values = screen
        .getAllByRole<HTMLOptionElement>("option")
        .map((option) => option.value);

      expect(values).toEqual([
        divId1,
        divId2,
        potId1,
        potId2,
        potId3,
        potId4,
        potId5,
        elimId1,
        elimId2,
        elimId3,
        elimId4,
      ]);
    });

    it("labels each division with its name", () => {
      renderComponent(SquadStage.SCORES);

      expect(
        screen.getByRole("option", { name: "Division - Scratch" }),
      ).toHaveValue(divId1);
      expect(
        screen.getByRole("option", { name: "Division - Handicap" }),
      ).toHaveValue(divId2);
    });

    it("labels each pot with its short name, and each elim with its name", () => {
      renderComponent(SquadStage.SCORES);

      const { divs, pots, elims } = mockTmntFullData;
      const labels = screen
        .getAllByRole("option")
        .slice(divs.length)
        .map((option) => option.textContent);

      expect(labels).toEqual([
        ...pots.map((pot) => `Pot - ${getPotShortName(pot, divs)}`),
        ...elims.map((elim) => `Elim - ${getBrktOrElimName(elim, divs)}`),
      ]);
    });

    it("gives every prize fund a different label", () => {
      renderComponent(SquadStage.SCORES);

      const labels = screen
        .getAllByRole("option")
        .map((option) => option.textContent);

      expect(new Set(labels).size).toBe(labels.length);
    });

    it("lists only the divisions when there are no pots or elims", () => {
      renderComponent(SquadStage.SCORES, {
        fullTmntData: { ...mockTmntFullData, pots: [], elims: [] },
      });

      expect(
        screen.getAllByRole("option").map((option) => option.textContent),
      ).toEqual(["Division - Scratch", "Division - Handicap"]);
    });

    it("selects the first division to start with", () => {
      renderComponent(SquadStage.SCORES);

      expect(getSelect()).toHaveValue(divId1);
    });

    it("shows the prize fund the user selects", () => {
      renderComponent(SquadStage.SCORES);

      selectPrizeFund(potId3);

      expect(getSelect()).toHaveValue(potId3);
    });

    it("keeps the selected prize fund when the popup is closed and opened again", () => {
      const { update } = renderComponent(SquadStage.SCORES);
      selectPrizeFund(elimId2);

      update(SquadStage.SCORES, false);
      expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
      update(SquadStage.SCORES, true);

      expect(getSelect()).toHaveValue(elimId2);
    });
  });

  describe("closing", () => {
    it("calls onClose when close button clicked", () => {
      const { onClose } = renderComponent(SquadStage.DEFINE);

      fireEvent.click(screen.getByLabelText("Close"));

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("calls onClose when Continue button clicked", () => {
      const { onClose } = renderComponent(SquadStage.DEFINE);

      fireEvent.click(screen.getByRole("button", { name: "Continue" }));

      expect(onClose).toHaveBeenCalledTimes(1);
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("calls onClose on outside click", () => {
      const { onClose } = renderComponent(SquadStage.DEFINE);

      fireEvent.mouseDown(document.body);

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("does not call onClose on a click inside the popup", () => {
      const { onClose } = renderComponent(SquadStage.SCORES);

      fireEvent.mouseDown(screen.getByText("Prize Funds"));
      fireEvent.mouseDown(getSelect());

      expect(onClose).not.toHaveBeenCalled();
    });

    it("does not call onClose on outside click when show=false", () => {
      const { onClose } = renderComponent(SquadStage.SCORES, { show: false });

      fireEvent.mouseDown(document.body);

      expect(onClose).not.toHaveBeenCalled();
    });

    // the popup's ref is empty once it is hidden, so onClose would not be called
    // even if the listener were left behind: check the listener itself
    it.each<[string, (view: ReturnType<typeof renderComponent>) => void]>([
      ["is hidden", ({ update }) => { update(SquadStage.SCORES, false); }],
      ["unmounts", ({ unmount }) => { unmount(); }],
    ])("removes its outside click listener when the popup %s", (_label, close) => {
      const addSpy = jest.spyOn(document, "addEventListener");
      const removeSpy = jest.spyOn(document, "removeEventListener");
      try {
        const view = renderComponent(SquadStage.SCORES);
        const added = addSpy.mock.calls.filter(([type]) => type === "mousedown");
        // React may add its own listeners; the popup's is the last one added
        const listener = added[added.length - 1]?.[1];
        expect(listener).toBeDefined();

        close(view);

        expect(removeSpy).toHaveBeenCalledWith("mousedown", listener);
        fireEvent.mouseDown(document.body);
        expect(view.onClose).not.toHaveBeenCalled();
      } finally {
        addSpy.mockRestore();
        removeSpy.mockRestore();
      }
    });
  });

  describe("stage logic", () => {
    it.each([SquadStage.DEFINE, SquadStage.ENTRIES])(
      "does not enable prize funds during %s",
      (stage) => {
        renderComponent(stage);

        expect(screen.getByText(NOT_ENABLED)).toBeInTheDocument();
        expect(
          screen.getByRole("button", { name: "Continue" }),
        ).toBeInTheDocument();
        // no list and no Edit button, so there is no way to navigate
        expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
        expect(screen.queryAllByRole("option")).toHaveLength(0);
        expect(
          screen.queryByRole("button", { name: "Edit" }),
        ).not.toBeInTheDocument();
      },
    );

    it.each([SquadStage.SCORES, SquadStage.FINISHED])(
      "enables prize funds during %s",
      (stage) => {
        renderComponent(stage);

        expect(getSelect()).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Edit" })).toBeEnabled();
        expect(screen.queryByText(NOT_ENABLED)).not.toBeInTheDocument();
        expect(
          screen.queryByRole("button", { name: "Continue" }),
        ).not.toBeInTheDocument();
      },
    );

    it("enables prize funds when the stage changes to SCORES", () => {
      const { update } = renderComponent(SquadStage.ENTRIES);
      expect(screen.getByText(NOT_ENABLED)).toBeInTheDocument();

      update(SquadStage.SCORES);

      expect(screen.queryByText(NOT_ENABLED)).not.toBeInTheDocument();
      expect(getSelect()).toHaveValue(divId1);
    });
  });

  describe("navigation", () => {
    it("navigates to the first division when nothing else is selected", () => {
      renderComponent(SquadStage.SCORES);

      clickEdit();

      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith(
        `/dataEntry/${tmntId}/prizeFund/div/${divId1}`,
      );
    });

    // one of each kind from the scratch and the handicap division,
    // and the Series pot.
    // elim ids start with "elm", but the url uses "elim"
    it.each([
      ["div", divId2],
      ["pot", potId1],
      ["pot", potId4],
      ["pot", potId5],
      ["elim", elimId1],
      ["elim", elimId4],
    ])("navigates to %s prize fund %s", (path, id) => {
      renderComponent(SquadStage.SCORES);

      selectPrizeFund(id);
      clickEdit();

      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith(
        `/dataEntry/${tmntId}/prizeFund/${path}/${id}`,
      );
    });

    it("navigates during FINISHED", () => {
      renderComponent(SquadStage.FINISHED);

      selectPrizeFund(potId2);
      clickEdit();

      expect(mockPush).toHaveBeenCalledWith(
        `/dataEntry/${tmntId}/prizeFund/pot/${potId2}`,
      );
    });

    it("does not navigate just because a prize fund is selected", () => {
      renderComponent(SquadStage.SCORES);

      selectPrizeFund(potId1);

      expect(mockPush).not.toHaveBeenCalled();
    });

    it("does not navigate for an id that is not a div, pot or elim id", () => {
      const fullTmntData: tmntFullType = {
        ...mockTmntFullData,
        divs: mockTmntFullData.divs.map((div) =>
          div.id === divId1 ? { ...div, id: "xyz_123" } : div,
        ),
      };
      renderComponent(SquadStage.SCORES, { fullTmntData });
      expect(getSelect()).toHaveValue("xyz_123");

      clickEdit();

      expect(mockPush).not.toHaveBeenCalled();
    });
  });
});
