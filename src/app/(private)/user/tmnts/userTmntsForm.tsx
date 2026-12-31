"use client";

import "@/lib/syncfusion-license";

import React, { useMemo, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import type { AppDispatch } from "@/redux/store";
import type { userTmntsListType } from "@/lib/types/types";
import {
  ColumnDirective,
  ColumnsDirective,
  Filter,
  GridComponent,
  Inject,
  Resize,
  Sort,
  Toolbar,
  type FilterSettingsModel,
  type RecordDoubleClickEventArgs,
} from "@syncfusion/ej2-react-grids";
import type { ClickEventArgs, ItemModel } from "@syncfusion/ej2-navigations";
import { sfRowHeight } from "@/lib/syncfusionTools";
import { SquadStage } from "@prisma/client";
import { yyyyMMdd_To_MMddyyyy } from "@/lib/dateTools";
import ConfirmModal, { delConfTitle } from "@/components/modal/confirmModal";
import ErrorModalMsg from "@/components/modal/errorModal";
import WaitModal from "@/components/modal/waitModal";
import { deleteUserTmnt } from "@/redux/features/userTmnts/userTmntsSlice";

const TOOLBAR_IDS = {
  ADD: "tmnt_add",
  EDIT: "tmnt_edit",
  RUN: "run",
  DELETE: "tmnt_delete",
} as const;

// The grid only shows the tournaments. Adding, editing and running open other
// pages and deleting uses a custom modal, so these are custom buttons, not the
// grid's built in ones.
const toolbarOptions: ItemModel[] = [
  {
    text: "Add",
    tooltipText: "Add a tournament",
    id: TOOLBAR_IDS.ADD,
    prefixIcon: "e-icons e-add",
  },
  {
    text: "Edit",
    tooltipText: "Edit the selected tournament",
    id: TOOLBAR_IDS.EDIT,
    prefixIcon: "e-icons e-edit",
  },
  {
    text: "Run",
    tooltipText: "Run the selected tournament",
    id: TOOLBAR_IDS.RUN,
    prefixIcon: "e-icons e-activities",    
  },
  {
    text: "Delete",
    tooltipText: "Delete the selected tournament",
    id: TOOLBAR_IDS.DELETE,
    prefixIcon: "e-icons e-delete",
  },
];

const filterSettings: FilterSettingsModel = { type: "Excel" };

type tmntGridRow = {
  id: string;
  tmnt_name: string;
  start_date: Date;
  bowl_name: string;
};

/**
 * converts a "yyyy-MM-dd" string to a local date, so the grid can sort and
 * filter it as a date. new Date("yyyy-MM-dd") is UTC, which can show as the
 * day before
 *
 * @param {string} dateStr - date in "yyyy-MM-dd" format
 * @returns {Date} - local date
 */
const toLocalDate = (dateStr: string): Date => {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
};

interface ChildProps {
  rows: userTmntsListType[];  
}

const UserTmntsForm: React.FC<ChildProps> = ({ rows }) => {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const gridRef = useRef<GridComponent | null>(null);

  /*********
   * State *
   *********/

  const [tmntToDelete, setTmntToDelete] = useState<userTmntsListType | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState({ title: "", message: "" });

  /****************
   * Grid Helpers *
   ****************/

  // the grid needs its own copy, because redux state is read-only
  const gridData = useMemo<tmntGridRow[]>(
    () =>
      rows.map((row) => ({
        id: row.id,
        tmnt_name: row.tmnt_name,
        start_date: toLocalDate(row.start_date_str),
        bowl_name: row.bowl.bowl_name,
      })),
    [rows],
  );

  const openEditPage = (tmntId: string) => {
    router.push(`/dataEntry/${tmntId}/editTmnt`);
  };

  const openRunPage = (tmntId: string) => {
    router.push(`/dataEntry/${tmntId}/runTmnt`);
  };

  /************
   * Handlers *
   ************/

  const handleToolbarClick = (args: ClickEventArgs) => {
    const id = args.item.id;
    if (id === TOOLBAR_IDS.ADD) {
      router.push("/dataEntry/newTmnt");
      return;
    }
    if (
      id !== TOOLBAR_IDS.EDIT &&
      id !== TOOLBAR_IDS.RUN &&
      id !== TOOLBAR_IDS.DELETE
    )
      return;

    const selected = gridRef.current?.getSelectedRecords()[0] as
      | tmntGridRow
      | undefined;
    if (!selected) {
      setErrorMsg({
        title: "No Tournament Selected",
        message: "Click on a tournament in the list to select it.",
      });
    } else if (id === TOOLBAR_IDS.EDIT) {
      openEditPage(selected.id);
    } else if (id === TOOLBAR_IDS.RUN) {
      openRunPage(selected.id);
    } else {
      setTmntToDelete(rows.find((row) => row.id === selected.id) ?? null);
    }
  };

  const handleDoubleClick = (args: RecordDoubleClickEventArgs) => {
    const { id } = args.rowData as tmntGridRow;
    const stage = rows.find((row) => row.id === id)?.stage;
    if (stage === SquadStage.DEFINE) {
      openEditPage(id);
    } else {
      openRunPage(id);
    }
  };

  const handleDelete = async () => {
    if (!tmntToDelete) return;
    const { id } = tmntToDelete;
    setTmntToDelete(null);
    setDeleting(true);
    try {
      await dispatch(deleteUserTmnt(id)).unwrap();
    } catch (err) {
      const message = (err as { message?: string })?.message;
      setErrorMsg({
        title: "Cannot Delete Tournament",
        message: message || "The tournament could not be deleted.",
      });
    } finally {
      setDeleting(false);
    }
  };

  const deleteMessage = tmntToDelete
    ? "Are you sure you want to delete the tournament?\n" +
      `Name: ${tmntToDelete.tmnt_name}\n` +
      `Start Date: ${yyyyMMdd_To_MMddyyyy(tmntToDelete.start_date_str)}\n` +
      `Center: ${tmntToDelete.bowl.bowl_name}\n` +
      `Location: ${tmntToDelete.bowl.city}, ${tmntToDelete.bowl.state}`
    : "";

  /**********
   * Render *
   **********/

  return (
    <>
      <WaitModal show={deleting} message="Deleting..." />
      <ConfirmModal
        show={tmntToDelete !== null}
        title={delConfTitle}
        message={deleteMessage}
        onConfirm={handleDelete}
        onCancel={() => setTmntToDelete(null)}
      />
      <ErrorModalMsg
        show={errorMsg.message !== ""}
        title={errorMsg.title}
        message={errorMsg.message}
        onCancel={() => setErrorMsg({ title: "", message: "" })}
      />

      <GridComponent
        id="userTmntsGrid"
        ref={gridRef}
        dataSource={gridData}
        allowFiltering={true}
        allowResizing={true}
        allowSorting={true}
        filterSettings={filterSettings}
        gridLines="Both"
        height="450"
        recordDoubleClick={handleDoubleClick}
        rowHeight={sfRowHeight}
        toolbar={toolbarOptions}
        toolbarClick={handleToolbarClick}
      >
        <ColumnsDirective>
          <ColumnDirective field="id" isPrimaryKey={true} visible={false} />
          <ColumnDirective
            field="tmnt_name"
            headerText="Tournament"
            width="300"
          />
          <ColumnDirective
            field="start_date"
            headerText="Start Date"
            type="date"
            format="MM/dd/yyyy"
            width="140"
          />
          <ColumnDirective field="bowl_name" headerText="Center" width="300" />
        </ColumnsDirective>
        <Inject services={[Filter, Resize, Sort, Toolbar]} />
      </GridComponent>
    </>
  );
};

export default UserTmntsForm;