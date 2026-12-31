// test/app/(private)/user/tmnts/userTmntsForm.test.tsx
// tests for src/app/(private)/user/tmnts/userTmntsForm.tsx
import React from "react";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { SquadStage } from "@prisma/client";
import UserTmntsForm from "@/app/(private)/user/tmnts/userTmntsForm";
import { delConfTitle } from "@/components/modal/confirmModal";
import { deleteUserTmnt } from "@/redux/features/userTmnts/userTmntsSlice";
import type { userTmntsListType } from "@/lib/types/types";

type mockGridRowType = {
  id: string;
  tmnt_name: string;
  start_date: Date;
  bowl_name: string;
};
type mockToolbarItemType = { id?: string; text?: string; tooltipText?: string };
type mockGridPropsType = {
  dataSource: mockGridRowType[];
  toolbar: mockToolbarItemType[];
  toolbarClick: (args: { item: mockToolbarItemType }) => void;
  recordDoubleClick: (args: { rowData: mockGridRowType }) => void;
  allowFiltering?: boolean;
  allowSorting?: boolean;
  filterSettings?: { type: string };
  editSettings?: unknown;
  children: React.ReactNode;
};
type mockColumnType = {
  field: string;
  headerText?: string;
  type?: string;
  format?: string;
  isPrimaryKey?: boolean;
  visible?: boolean;
};

// the props of the last render of the mocked grid
let mockGridProps: mockGridPropsType;
let mockColumns: Record<string, mockColumnType> = {};
let mockServices: unknown[] = [];

jest.mock("@/lib/syncfusion-license", () => ({}));

jest.mock("@/lib/syncfusionTools", () => ({ sfRowHeight: 30 }));

// Simple stand-in for the Syncfusion grid: toolbar buttons, and a list with one
// item per row. Clicking a row selects it, like the real grid
jest.mock("@syncfusion/ej2-react-grids", () => {
  const { forwardRef, useImperativeHandle, useRef } =
    jest.requireActual<typeof import("react")>("react");

  const GridComponent = forwardRef<unknown, mockGridPropsType>(
    function MockGrid(props, ref) {
      const selected = useRef<mockGridRowType[]>([]);
      useImperativeHandle(ref, () => ({
        getSelectedRecords: () => selected.current,
      }));
      mockGridProps = props;
      return (
        <div data-testid="grid">
          {props.toolbar.map((item) => (
            <button
              key={item.id}
              title={item.tooltipText}
              onClick={() => props.toolbarClick({ item })}
            >
              {item.text}
            </button>
          ))}
          <ul>
            {props.dataSource.map((row) => (
              <li
                key={row.id}
                onClick={() => {
                  selected.current = [row];
                }}
                onDoubleClick={() => props.recordDoubleClick({ rowData: row })}
              >
                {row.tmnt_name}
              </li>
            ))}
          </ul>
          {props.children}
        </div>
      );
    },
  );

  return {
    GridComponent,
    ColumnsDirective: ({ children }: { children: React.ReactNode }) => (
      <>{children}</>
    ),
    ColumnDirective: (props: mockColumnType) => {
      mockColumns[props.field] = props;
      return null;
    },
    Inject: ({ services }: { services: unknown[] }) => {
      mockServices = services;
      return null;
    },
    Filter: "Filter",
    Resize: "Resize",
    Sort: "Sort",
    Toolbar: "Toolbar",
  };
});

jest.mock("react-redux", () => ({
  useDispatch: jest.fn(),
}));

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
}));

jest.mock("@/redux/features/userTmnts/userTmntsSlice", () => ({
  deleteUserTmnt: jest.fn((id: string) => ({
    type: "deleteUserTmnt",
    payload: id,
  })),
}));

jest.mock("@/components/modal/waitModal", () => ({
  __esModule: true,
  default: ({ show, message }: { show: boolean; message: string }) =>
    show ? <div data-testid="waitModal">{message}</div> : null,
}));

jest.mock("@/components/modal/confirmModal", () => ({
  __esModule: true,
  delConfTitle: "Confirm Delete",
  default: ({
    show,
    title,
    message,
    onConfirm,
    onCancel,
  }: {
    show: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
  }) =>
    show ? (
      <div data-testid="confirmModal">
        <h2>{title}</h2>
        <p>{message}</p>
        <button onClick={onConfirm}>Yes</button>
        <button onClick={onCancel}>No</button>
      </div>
    ) : null,
}));

jest.mock("@/components/modal/errorModal", () => ({
  __esModule: true,
  default: ({
    show,
    title,
    message,
    onCancel,
  }: {
    show: boolean;
    title: string;
    message: string;
    onCancel: () => void;
  }) =>
    show ? (
      <div data-testid="errorModal">
        <h2>{title}</h2>
        <p>{message}</p>
        <button onClick={onCancel}>OK</button>
      </div>
    ) : null,
}));

const goldPin: userTmntsListType = {
  id: "tmt_1",
  user_id: "usr_1",
  tmnt_name: "Gold Pin",
  start_date_str: "2026-08-19",
  bowl: {
    bowl_name: "Earl Anthony's Dublin Bowl",
    city: "Dublin",
    state: "CA",
    url: "https://www.earlanthonysdublinbowl.com",
  },
  stage: SquadStage.DEFINE,
};
const masters: userTmntsListType = {
  id: "tmt_2",
  user_id: "usr_1",
  tmnt_name: "Masters",
  start_date_str: "2024-01-05",
  bowl: {
    bowl_name: "Yosemite Lanes",
    city: "Modesto",
    state: "CA",
    url: "http://yosemitelanes.com",
  },
  stage: SquadStage.SCORES,
};
const mockRows = [goldPin, masters];

const mockPush = jest.fn();
const mockUnwrap = jest.fn();
const mockDispatch = jest.fn();

const row = (name: string) => screen.getByText(name);
const selectRow = (name: string) => fireEvent.click(row(name));
const clickButton = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

// selects a tournament, clicks Delete, and clicks Yes in the confirm modal
const deleteRow = (name: string) => {
  selectRow(name);
  clickButton("Delete");
  clickButton("Yes");
};

describe("UserTmntsForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockColumns = {};
    mockServices = [];
    mockUnwrap.mockReset();
    mockUnwrap.mockResolvedValue(undefined);
    mockDispatch.mockReturnValue({ unwrap: mockUnwrap });
    (useDispatch as unknown as jest.Mock).mockReturnValue(mockDispatch);
    (useRouter as jest.Mock).mockReturnValue({ push: mockPush });
  });

  describe("grid", () => {
    it("passes the tournaments to the grid, with start dates as local dates", () => {
      render(<UserTmntsForm rows={mockRows} />);

      expect(mockGridProps.dataSource).toEqual([
        {
          id: "tmt_1",
          tmnt_name: "Gold Pin",
          start_date: new Date(2026, 7, 19), // month is 0 based
          bowl_name: "Earl Anthony's Dublin Bowl",
        },
        {
          id: "tmt_2",
          tmnt_name: "Masters",
          start_date: new Date(2024, 0, 5),
          bowl_name: "Yosemite Lanes",
        },
      ]);
    });

    it("shows no rows when there are no tournaments", () => {
      render(<UserTmntsForm rows={[]} />);

      expect(screen.getByTestId("grid")).toBeInTheDocument();
      expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    });

    it("removes a row when its tournament is removed", () => {
      const { rerender } = render(<UserTmntsForm rows={mockRows} />);
      rerender(<UserTmntsForm rows={[masters]} />);

      expect(screen.queryByText("Gold Pin")).not.toBeInTheDocument();
      expect(row("Masters")).toBeInTheDocument();
    });

    it("can be sorted and filtered, but not edited", () => {
      render(<UserTmntsForm rows={mockRows} />);

      expect(mockGridProps.allowSorting).toBe(true);
      expect(mockGridProps.allowFiltering).toBe(true);
      expect(mockGridProps.filterSettings).toEqual({ type: "Excel" });
      expect(mockGridProps.editSettings).toBeUndefined();
      // sorting, filtering and the toolbar only work if they are injected
      expect(mockServices).toEqual(
        expect.arrayContaining(["Filter", "Sort", "Toolbar"]),
      );
      expect(mockServices).not.toContain("Edit");
    });

    it("shows the tournament, start date and center columns, and hides the id", () => {
      render(<UserTmntsForm rows={mockRows} />);

      expect(Object.keys(mockColumns)).toEqual([
        "id",
        "tmnt_name",
        "start_date",
        "bowl_name",
      ]);
      expect(mockColumns.id).toMatchObject({
        isPrimaryKey: true,
        visible: false,
      });
      expect(mockColumns.tmnt_name.headerText).toBe("Tournament");
      expect(mockColumns.start_date).toMatchObject({
        headerText: "Start Date",
        type: "date",
        format: "MM/dd/yyyy",
      });
      expect(mockColumns.bowl_name.headerText).toBe("Center");
    });

    it("does not show any modals at first", () => {
      render(<UserTmntsForm rows={mockRows} />);

      expect(screen.queryByTestId("waitModal")).not.toBeInTheDocument();
      expect(screen.queryByTestId("confirmModal")).not.toBeInTheDocument();
      expect(screen.queryByTestId("errorModal")).not.toBeInTheDocument();
    });
  });

  describe("toolbar", () => {
    it("shows the Add, Edit, Run and Delete buttons, in that order", () => {
      render(<UserTmntsForm rows={mockRows} />);

      expect(mockGridProps.toolbar.map((item) => item.text)).toEqual([
        "Add",
        "Edit",
        "Run",
        "Delete",
      ]);
      expect(screen.getByRole("button", { name: "Run" })).toHaveAttribute(
        "title",
        "Run the selected tournament",
      );
    });

    it("Add opens the new tournament page without a selected row", () => {
      render(<UserTmntsForm rows={mockRows} />);
      clickButton("Add");

      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith("/dataEntry/newTmnt");
      expect(screen.queryByTestId("errorModal")).not.toBeInTheDocument();
    });

    it.each(["Edit", "Run", "Delete"])(
      "%s shows an error when no row is selected",
      (button) => {
        render(<UserTmntsForm rows={mockRows} />);
        clickButton(button);

        const errorModal = within(screen.getByTestId("errorModal"));
        expect(
          errorModal.getByRole("heading", { name: "No Tournament Selected" }),
        ).toBeInTheDocument();
        expect(
          errorModal.getByText(
            "Click on a tournament in the list to select it.",
          ),
        ).toBeInTheDocument();
        expect(mockPush).not.toHaveBeenCalled();
        expect(screen.queryByTestId("confirmModal")).not.toBeInTheDocument();
      },
    );

    it("closes the error when OK is clicked", () => {
      render(<UserTmntsForm rows={mockRows} />);
      clickButton("Edit");
      clickButton("OK");

      expect(screen.queryByTestId("errorModal")).not.toBeInTheDocument();
    });

    // the stage only matters for a double click
    it.each(["Gold Pin", "Masters"])(
      "Edit opens the edit page for the selected tournament: %s",
      (name) => {
        render(<UserTmntsForm rows={mockRows} />);
        selectRow(name);
        clickButton("Edit");

        const id = mockRows.find((tmnt) => tmnt.tmnt_name === name)?.id;
        expect(mockPush).toHaveBeenCalledTimes(1);
        expect(mockPush).toHaveBeenCalledWith(`/dataEntry/${id}/editTmnt`);
      },
    );

    it.each(["Gold Pin", "Masters"])(
      "Run opens the run page for the selected tournament: %s",
      (name) => {
        render(<UserTmntsForm rows={mockRows} />);
        selectRow(name);
        clickButton("Run");

        const id = mockRows.find((tmnt) => tmnt.tmnt_name === name)?.id;
        expect(mockPush).toHaveBeenCalledTimes(1);
        expect(mockPush).toHaveBeenCalledWith(`/dataEntry/${id}/runTmnt`);
      },
    );

    it("ignores any other toolbar item", () => {
      render(<UserTmntsForm rows={mockRows} />);
      act(() => mockGridProps.toolbarClick({ item: { id: "other" } }));

      expect(mockPush).not.toHaveBeenCalled();
      expect(screen.queryByTestId("errorModal")).not.toBeInTheDocument();
    });
  });

  describe("double click", () => {
    it("opens the edit page when the stage is DEFINE", () => {
      render(<UserTmntsForm rows={mockRows} />);
      fireEvent.doubleClick(row("Gold Pin"));

      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith("/dataEntry/tmt_1/editTmnt");
    });

    // every other stage, including any added to SquadStage later
    it.each(
      Object.values(SquadStage).filter((stage) => stage !== SquadStage.DEFINE),
    )("opens the run page when the stage is %s", (stage) => {
      render(<UserTmntsForm rows={[goldPin, { ...masters, stage }]} />);
      fireEvent.doubleClick(row("Masters"));

      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith("/dataEntry/tmt_2/runTmnt");
    });

    it("uses the row that was double clicked, not the selected row", () => {
      render(<UserTmntsForm rows={mockRows} />);
      selectRow("Gold Pin");
      fireEvent.doubleClick(row("Masters"));

      expect(mockPush).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith("/dataEntry/tmt_2/runTmnt");
    });
  });

  describe("delete", () => {
    it("asks to confirm, with the details of the selected tournament", () => {
      render(<UserTmntsForm rows={mockRows} />);
      selectRow("Masters");
      clickButton("Delete");

      const confirmModal = screen.getByTestId("confirmModal");
      expect(
        within(confirmModal).getByRole("heading", { name: delConfTitle }),
      ).toBeInTheDocument();
      // toHaveTextContent changes each new line to a space
      expect(confirmModal).toHaveTextContent(
        "Are you sure you want to delete the tournament? " +
          "Name: Masters " +
          "Start Date: 01/05/2024 " +
          "Center: Yosemite Lanes " +
          "Location: Modesto, CA",
      );
      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("does not delete when No is clicked", () => {
      render(<UserTmntsForm rows={mockRows} />);
      selectRow("Masters");
      clickButton("Delete");
      clickButton("No");

      expect(screen.queryByTestId("confirmModal")).not.toBeInTheDocument();
      expect(deleteUserTmnt).not.toHaveBeenCalled();
      expect(mockDispatch).not.toHaveBeenCalled();
    });

    it("deletes the selected tournament when Yes is clicked", async () => {
      render(<UserTmntsForm rows={mockRows} />);
      deleteRow("Masters");

      await waitFor(() =>
        expect(screen.queryByTestId("waitModal")).not.toBeInTheDocument(),
      );
      expect(deleteUserTmnt).toHaveBeenCalledTimes(1);
      expect(deleteUserTmnt).toHaveBeenCalledWith("tmt_2");
      expect(mockDispatch).toHaveBeenCalledTimes(1);
      expect(mockDispatch).toHaveBeenCalledWith({
        type: "deleteUserTmnt",
        payload: "tmt_2",
      });
      expect(screen.queryByTestId("confirmModal")).not.toBeInTheDocument();
      expect(screen.queryByTestId("errorModal")).not.toBeInTheDocument();
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("shows the wait modal only while deleting", async () => {
      let finishDelete!: () => void;
      mockUnwrap.mockReturnValue(
        new Promise<void>((resolve) => {
          finishDelete = resolve;
        }),
      );
      render(<UserTmntsForm rows={mockRows} />);
      deleteRow("Masters");

      expect(screen.getByTestId("waitModal")).toHaveTextContent("Deleting...");
      expect(screen.queryByTestId("confirmModal")).not.toBeInTheDocument();

      finishDelete();
      await waitFor(() =>
        expect(screen.queryByTestId("waitModal")).not.toBeInTheDocument(),
      );
    });

    it("shows the error and keeps the grid when the delete fails", async () => {
      const errMsg = "deleteTmnt failed: Request failed with status code 403";
      mockUnwrap.mockRejectedValue({ message: errMsg });
      render(<UserTmntsForm rows={mockRows} />);
      deleteRow("Masters");

      expect(await screen.findByText(errMsg)).toBeInTheDocument();
      expect(
        screen.getByRole("heading", { name: "Cannot Delete Tournament" }),
      ).toBeInTheDocument();
      expect(screen.queryByTestId("waitModal")).not.toBeInTheDocument();
      expect(row("Masters")).toBeInTheDocument();
    });

    it.each([
      { desc: "has no message", err: {} },
      { desc: "is undefined", err: undefined },
    ])("shows a default error when the error $desc", async ({ err }) => {
      mockUnwrap.mockRejectedValue(err);
      render(<UserTmntsForm rows={mockRows} />);
      deleteRow("Masters");

      expect(
        await screen.findByText("The tournament could not be deleted."),
      ).toBeInTheDocument();
    });
  });
});
