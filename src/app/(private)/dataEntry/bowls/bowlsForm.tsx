"use client";

import "@/lib/syncfusion-license";

import React, { useMemo, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/redux/store";
import type { bowlType } from "@/lib/types/types";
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
  type SortSettingsModel,
} from "@syncfusion/ej2-react-grids";
import type { ClickEventArgs, ItemModel } from "@syncfusion/ej2-navigations";
import { sfRowHeight } from "@/lib/syncfusionTools";
import BowlModal from "@/components/modal/bowlModal";
import ConfirmModal, { delConfTitle } from "@/components/modal/confirmModal";
import ErrorModalMsg from "@/components/modal/errorModal";
import WaitModal from "@/components/modal/waitModal";
import { removeBowl } from "@/redux/features/bowls/bowlsSlice";
import { createBowlColumns } from "./sfBowlColumns";

const TOOLBAR_IDS = {
  ADD: "bowl_add",
  EDIT: "bowl_edit",
  DELETE: "bowl_delete",
} as const;

// The grid only shows the bowls. Adding, editing and deleting use custom
// modals, so these are custom buttons, not the grid's built in ones.
const toolbarOptions: ItemModel[] = [
  {
    text: "Add",
    tooltipText: "Add a bowl",
    id: TOOLBAR_IDS.ADD,
    prefixIcon: "e-icons e-add",
  },
  {
    text: "Edit",
    tooltipText: "Edit the selected bowl",
    id: TOOLBAR_IDS.EDIT,
    prefixIcon: "e-icons e-edit",
  },
  {
    text: "Delete",
    tooltipText: "Delete the selected bowl",
    id: TOOLBAR_IDS.DELETE,
    prefixIcon: "e-icons e-delete",
  },
];

const filterSettings: FilterSettingsModel = { type: "Excel" };
const sortSettings: SortSettingsModel = {
  columns: [{ field: "bowl_name", direction: "Ascending" }],
};

interface ChildProps {
  rows: bowlType[];
}

const BowlsForm: React.FC<ChildProps> = ({ rows }) => {
  const dispatch = useDispatch<AppDispatch>();
  const gridRef = useRef<GridComponent | null>(null);

  /*********
   * State *
   *********/

  const [showBowlModal, setShowBowlModal] = useState(false);
  const [bowlToEdit, setBowlToEdit] = useState<bowlType | null>(null); // null: add
  const [bowlToDelete, setBowlToDelete] = useState<bowlType | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState({ title: "", message: "" });

  /****************
   * Grid Helpers *
   ****************/

  // the grid needs its own copy, because redux state is read-only
  const gridData = useMemo(() => rows.map((row) => ({ ...row })), [rows]);
  const bowlColumns = useMemo(() => createBowlColumns(), []);

  const openBowlModal = (bowl: bowlType | null) => {
    setBowlToEdit(bowl);
    setShowBowlModal(true);
  };

  /************
   * Handlers *
   ************/

  const handleToolbarClick = (args: ClickEventArgs) => {
    const id = args.item.id;
    if (id === TOOLBAR_IDS.ADD) {
      openBowlModal(null);
      return;
    }
    if (id !== TOOLBAR_IDS.EDIT && id !== TOOLBAR_IDS.DELETE) return;

    const selected = gridRef.current?.getSelectedRecords()[0] as
      | bowlType
      | undefined;
    if (!selected) {
      setErrorMsg({
        title: "No Bowl Selected",
        message: "Click on a bowl in the list to select it.",
      });
    } else if (id === TOOLBAR_IDS.EDIT) {
      openBowlModal(selected);
    } else {
      setBowlToDelete(selected);
    }
  };

  const handleDoubleClick = (args: RecordDoubleClickEventArgs) => {
    // single-clicking or double-clicking a web page link only opens the web page
    if (args.target?.closest("a")) return;
    openBowlModal(args.rowData as bowlType);
  };

  const handleDelete = async () => {
    if (!bowlToDelete) return;
    const { id } = bowlToDelete;
    setBowlToDelete(null);
    setDeleting(true);
    try {
      await dispatch(removeBowl(id)).unwrap();
    } catch (err) {
      // the server's message, such as "This bowl is used by 3 tournaments..."
      const message = (err as { message?: string })?.message;
      setErrorMsg({
        title: "Cannot Delete Bowl",
        message: message || "The bowl could not be deleted.",
      });
    } finally {
      setDeleting(false);
    }
  };

  /**********
   * Render *
   **********/

  return (
    <>
      <WaitModal show={deleting} message="Deleting..." />
      <BowlModal
        show={showBowlModal}
        bowl={bowlToEdit}
        onSaved={() => setShowBowlModal(false)}
        onCancel={() => setShowBowlModal(false)}
      />
      <ConfirmModal
        show={bowlToDelete !== null}
        title={delConfTitle}
        message={`Do you want to delete ${bowlToDelete?.bowl_name ?? "this bowl"}?`}
        onConfirm={handleDelete}
        onCancel={() => setBowlToDelete(null)}
      />
      <ErrorModalMsg
        show={errorMsg.message !== ""}
        title={errorMsg.title}
        message={errorMsg.message}
        onCancel={() => setErrorMsg({ title: "", message: "" })}
      />

      <GridComponent
        id="bowlsGrid"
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
        sortSettings={sortSettings}
        toolbar={toolbarOptions}
        toolbarClick={handleToolbarClick}
      >
        <ColumnsDirective>
          {bowlColumns.map((col) => (
            <ColumnDirective key={col.field} {...col} />
          ))}
        </ColumnsDirective>
        <Inject services={[Filter, Resize, Sort, Toolbar]} />
      </GridComponent>
    </>
  );
};

export default BowlsForm;
