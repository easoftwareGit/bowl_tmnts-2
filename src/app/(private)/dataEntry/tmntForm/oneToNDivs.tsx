import React, { useState, ChangeEvent } from "react";
import type {
  divType,
  AcdnErrType,
  potType,
  brktType,
  elimType,
  HdcpForTypes,  
} from "@/lib/types/types";
import { defaultHdcpFrom, initDiv } from "@/lib/db/initVals";
import { Tabs, Tab, OverlayTrigger, Tooltip } from "react-bootstrap";
import ConfirmModal, { delConfTitle } from "@/components/modal/confirmModal";
import ErrorModalMsg, {
  cannotDeleteTitle,
} from "@/components/modal/errorModal";
import { initModalObj } from "@/components/modal/modalObjType";
import {
  objErrClassName,
  acdnErrClassName,
  getAcdnErrMsg,
  noAcdnErr,
  isDuplicateDivName,
} from "./errors";
import {
  maxEventLength,
  minHdcpPer,
  maxHdcpPer,
  minHdcpFrom,
  maxHdcpFrom,
} from "@/lib/validation/constants";
import { EaPercentInput } from "@/components/currency/eaCurrencyInput";
import { formatValuePercent2Dec } from "@/lib/currency/formatValue";
import { btDbUuid } from "@/lib/uuid";
import clsx from "clsx";
import styles from "./tmntForm.module.css";

interface ChildProps {
  divs: divType[];
  setDivs: (divs: divType[]) => void;
  pots: potType[];
  brkts: brktType[];
  elims: elimType[];
  setAcdnErr: (objAcdnErr: AcdnErrType) => void;
  isDisabled: boolean;
  markPendingChanges?: (pending: boolean) => void;
}
interface AddButtonProps {
  onAdd: () => void;
}
interface DeleteButtonProps {
  id: string;
  onDelete: (id: string) => void;
  isDisabled: boolean;
}

const createDivKey = "createDiv";
const createDivTitle = "Create Division";

/**
 * Gets the starting values for the "Create Division" tab.
 * The real id is set when the division is added.
 */
const getBlankDiv = (tmntId: string, sortOrder: number): divType => ({
  ...initDiv,
  id: createDivKey,
  tmnt_id: tmntId,
  div_name: "Division " + sortOrder,
  tab_title: "Division " + sortOrder,
  sort_order: sortOrder,
});

const getDivErrMsg = (div: divType): string => {
  if (div.div_name_err) return div.div_name_err;
  if (div.hdcp_per_err) return div.hdcp_per_err;
  if (div.hdcp_from_err) return div.hdcp_from_err;
  return "";
};

const getNextAcdnErrMsg = (
  updatedDiv: divType | null,
  divs: divType[],
): string => {
  let errMsg = "";
  let acdnErrMsg = "";
  let i = 0;
  let div: divType;
  while (i < divs.length && !errMsg) {
    if (divs[i].id === updatedDiv?.id) {
      div = updatedDiv;
    } else {
      div = divs[i];
    }
    errMsg = getDivErrMsg(div);
    if (errMsg) {
      acdnErrMsg = getAcdnErrMsg(div.div_name, errMsg);
    }
    i++;
  }
  return acdnErrMsg;
};

/**
 * Validates one division
 *
 * @param {divType} div - division to validate
 * @param {divType[]} divs - all divisions, must include div
 * @returns {divType} - copy of div with error messages and errClassName set
 */
const validateDiv = (div: divType, divs: divType[]): divType => {
  const vDiv: divType = {
    ...div,
    div_name_err: "",
    hdcp_per_err: "",
    hdcp_from_err: "",
    errClassName: "",
  };

  if (!div.div_name.trim()) {
    vDiv.div_name_err = "Div Name is required";
  } else if (isDuplicateDivName(divs, div)) {
    vDiv.div_name_err = `"${div.div_name}" has already been used.`;
  }

  const hdcpPer = Number(div.hdcp_per);
  if (hdcpPer < minHdcpPer) {
    vDiv.hdcp_per_err =
      "Hdcp % cannot be less than " + formatValuePercent2Dec(minHdcpPer);
  } else if (hdcpPer > maxHdcpPer) {
    vDiv.hdcp_per_err =
      "Hdcp % cannot be more than " + formatValuePercent2Dec(maxHdcpPer);
  }

  const hdcpFrom = Number(div.hdcp_from);
  if (hdcpFrom < minHdcpFrom) {
    vDiv.hdcp_from_err = "Hdcp From cannot be less than " + minHdcpFrom;
  } else if (hdcpFrom > maxHdcpFrom) {
    vDiv.hdcp_from_err = "Hdcp From cannot be more than " + maxHdcpFrom;
  }

  if (getDivErrMsg(vDiv)) {
    vDiv.errClassName = objErrClassName;
  }
  return vDiv;
};

export const validateDivs = (
  divs: divType[],
  setDivs: (divs: divType[]) => void,
  setAcdnErr: (objAcdnErr: AcdnErrType) => void,
): boolean => {
  const validatedDivs = divs.map((div) => validateDiv(div, divs));
  setDivs(validatedDivs);

  // the accordion shows the first error found
  const firstErrDiv = validatedDivs.find((div) => getDivErrMsg(div) !== "");
  if (!firstErrDiv) {
    setAcdnErr(noAcdnErr);
    return true;
  }
  const errName = firstErrDiv.div_name.trim()
    ? firstErrDiv.div_name
    : "Divisions";
  setAcdnErr({
    errClassName: acdnErrClassName,
    message: getAcdnErrMsg(errName, getDivErrMsg(firstErrDiv)),
  });
  return false;
};

/**
 * Updates the hdcp % values in a division (used for new and existing divs)
 */
const updateHdcpPer = (div: divType, value: string | undefined): divType => {
  let rawValue = value === undefined ? "undefined" : value;
  rawValue = rawValue || " ";
  // if user types fast, % might not be at end of string
  rawValue = rawValue.replace("%", "");
  if (rawValue && Number.isNaN(Number(rawValue))) {
    rawValue = "";
  }
  const hdcpPerNum = Number(rawValue) / 100;
  const updatedDiv: divType = {
    ...div,
    hdcp_per_str: rawValue,
    hdcp_per: hdcpPerNum,
    hdcp_per_err: "",
  };
  // need to clear hdcp_from_err because if hdcp is 0,
  // hdcp_from input is disabled, so user can't clear error
  if (
    hdcpPerNum === 0 &&
    (div.hdcp_from < minHdcpFrom || div.hdcp_from > maxHdcpFrom)
  ) {
    updatedDiv.hdcp_from = defaultHdcpFrom;
    updatedDiv.hdcp_from_err = "";
  }
  return updatedDiv;
};

/**
 * Replaces a value the user left blank with its default
 * (used for new and existing divs)
 */
const fillBlankValue = (div: divType, name: string): divType => {
  if (name === "div_name") {
    return {
      ...div,
      div_name: "Division " + div.sort_order,
      tab_title: "Division " + div.sort_order,
      div_name_err: "",
    };
  } else if (name === "hdcp_per_str") {
    return {
      ...div,
      hdcp_per: 0,
      hdcp_per_str: "0.00",
      hdcp_per_err: "",
    };
  } else if (name === "hdcp_from") {
    return {
      ...div,
      hdcp_from: 0,
      hdcp_from_err: "",
    };
  } else if (name.startsWith("divHdcpRadio")) {
    return {
      ...div,
      hdcp_for: "Game",
    };
  }
  return div;
};

// AddButton and DeleteButton are outside of OneToNDivs so they are
// not re-created each time OneToNDivs renders
const AddButton: React.FC<AddButtonProps> = ({ onAdd }) => (
  <div className="col-sm-3 d-flex justify-content-center align-items-start">
    <button
      type="button"
      className="btn btn-success mx-3"
      id="divAdd"
      data-testid="divAdd"
      onClick={onAdd}
    >
      Add Division
    </button>
  </div>
);

const DeleteButton: React.FC<DeleteButtonProps> = ({
  id,
  onDelete,
  isDisabled,
}) => (
  <div className="col-sm-3 d-flex justify-content-center align-items-start">
    <button
      type="button"
      // className={`btn ${isDisabled ? "btn-dark" : "btn-danger"} mx-3`}
      className="btn btn-danger mx-3"
      id={`divDel${id}`}
      data-testid={`divDel${id}`}
      onClick={() => onDelete(id)}
      disabled={isDisabled}
    >
      Delete Division
    </button>
  </div>
);

const OneToNDivs: React.FC<ChildProps> = ({
  divs,
  setDivs,
  pots,
  brkts,
  elims,
  setAcdnErr,
  isDisabled,
  markPendingChanges,
}) => {
  // focus the first division, NOT the "Create Division" tab
  const defaultTabKey = divs[0].id;
  const tmntId = divs[0].tmnt_id; // index 0 always has tmnt_id

  const [confModalObj, setConfModalObj] = useState(initModalObj);
  const [errModalObj, setErrModalObj] = useState(initModalObj);
  const [tabKey, setTabKey] = useState(defaultTabKey);
  const [createDiv, setCreateDiv] = useState<divType>(() =>
    getBlankDiv(tmntId, divs[divs.length - 1].sort_order + 1),
  );

  const handleAdd = () => {
    markPendingChanges?.(true);

    const vDiv = validateDiv(createDiv, [...divs, createDiv]);
    if (getDivErrMsg(vDiv)) {
      setCreateDiv(vDiv); // show the errors in the create tab
      return;
    }
    setDivs([...divs, { ...vDiv, id: btDbUuid("div") }]);
    // reset the create tab for the next new division
    setCreateDiv(getBlankDiv(tmntId, createDiv.sort_order + 1));
  };

  /**
   *  runs when user confirmed delete - does the actual deletion
   */
  const confirmedDelete = () => {
    markPendingChanges?.(true);

    const idToDel = confModalObj.id;
    setConfModalObj(initModalObj); // reset modal object (hides modal)

    // filter out deleted div
    const updatedData = divs.filter((div) => div.id !== idToDel);
    setDivs(updatedData);

    // deleted div might have an acdn error, get next acdn error
    const acdnErrMsg = getNextAcdnErrMsg(null, updatedData);
    if (acdnErrMsg) {
      setAcdnErr({
        errClassName: acdnErrClassName,
        message: acdnErrMsg,
      });
    } else {
      setAcdnErr(noAcdnErr);
    }
    // refocus 1st remaining div (the deleted div might have been the 1st)
    setTabKey(updatedData[0].id);
  };

  const canceledDelete = () => {
    setConfModalObj(initModalObj); // reset modal object (hides modal)
  };

  const canceledModalErr = () => {
    setErrModalObj(initModalObj); // reset modal object (hides modal)
  };

  const divHasPots = (divToDel: divType): boolean => {
    return pots.some((pot) => pot.div_id === divToDel.id);
  };
  const divHasBrkts = (divToDel: divType): boolean => {
    return brkts.some((brkt) => brkt.div_id === divToDel.id);
  };
  const divHasElims = (divToDel: divType): boolean => {
    return elims.some((elim) => elim.div_id === divToDel.id);
  };

  const handleDelete = (id: string) => {
    const divToDel = divs.find((div) => div.id === id);
    // if did not find div OR only 1 div (must have at least 1 division)
    if (!divToDel || divs.length <= 1) return;

    const toDelName = divToDel.div_name;
    if (divHasPots(divToDel)) {
      setErrModalObj({
        show: true,
        title: cannotDeleteTitle,
        message: `Cannot delete Division: ${toDelName}. It has a Pot.`,
        id: id,
      });
    } else if (divHasBrkts(divToDel)) {
      setErrModalObj({
        show: true,
        title: cannotDeleteTitle,
        message: `Cannot delete Division: ${toDelName}. It has a Bracket.`,
        id: id,
      });
    } else if (divHasElims(divToDel)) {
      setErrModalObj({
        show: true,
        title: cannotDeleteTitle,
        message: `Cannot delete Division: ${toDelName}. It has an Eliminator.`,
        id: id,
      });
    } else {
      setConfModalObj({
        show: true,
        title: delConfTitle,
        message: `Do you want to delete Division: ${toDelName}?`,
        id: id,
      }); // deletion done in confirmedDelete
    }
  };

  // handlers for the "Create Division" tab
  const handleCreateDivPercentValueChange = (
    value: string | undefined,
  ): void => {
    markPendingChanges?.(true);
    setCreateDiv(updateHdcpPer(createDiv, value));
  };

  const handleCreateDivInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    markPendingChanges?.(true);
    const { name, value } = e.target;
    if (name === "div_name") {
      setCreateDiv({
        ...createDiv,
        div_name: value,
        tab_title: value,
        div_name_err: "",
      });
    } else {
      // hdcp_from
      setCreateDiv({
        ...createDiv,
        hdcp_from: Number(value),
        hdcp_from_err: "",
      });
    }
  };

  const handleCreateDivBlur = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (value === "") {
      markPendingChanges?.(true);
      setCreateDiv(fillBlankValue(createDiv, name));
    }
  };

  // handlers for the existing division tabs
  const handlePercentValueChange =
    (id: string) =>
    (value: string | undefined): void => {
      markPendingChanges?.(true);
      setDivs(
        divs.map((div) => {
          if (div.id === id) {
            const updatedDiv = updateHdcpPer(div, value);
            const acdnErrMsg = getNextAcdnErrMsg(updatedDiv, divs);
            if (acdnErrMsg) {
              setAcdnErr({
                errClassName: acdnErrClassName,
                message: acdnErrMsg,
              });
            } else {
              setAcdnErr(noAcdnErr);
            }
            const errMsg = getDivErrMsg(updatedDiv);
            if (errMsg) {
              return {
                ...updatedDiv,
                errClassName: objErrClassName,
              };
            } else {
              return {
                ...updatedDiv,
                errClassName: "",
              };
            }
          }
          return div;
        }),
      );
    };

  const handleInputChange =
    (id: string) => (e: ChangeEvent<HTMLInputElement>) => {
      markPendingChanges?.(true);
      const { name, value, checked } = e.target;      

      setDivs(
        divs.map((div) => {
          if (div.id === id) {
            let updatedDiv: divType;
            // set tabTitle changing name property value
            if (name === "div_name") {
              updatedDiv = {
                ...div,
                div_name: value,
                tab_title: value,
                div_name_err: "",
              };
            } else if (name === "item.int_hdcp") {
              updatedDiv = {
                ...div,
                int_hdcp: checked,
              };
            } else if (name.startsWith("divHdcpRadio")) {
              const hdcpFor: HdcpForTypes =
                value === "Game" ? "Game" : "Series";
              updatedDiv = {
                ...div,
                hdcp_for: hdcpFor,
              };
            } else {
              // hdcp_from
              const hdcpFromNum = Number(value);
              updatedDiv = {
                ...div,
                hdcp_from: hdcpFromNum,
                hdcp_from_err: "",
              };
            }
            const acdnErrMsg = getNextAcdnErrMsg(updatedDiv, divs);
            if (acdnErrMsg) {
              setAcdnErr({
                errClassName: acdnErrClassName,
                message: acdnErrMsg,
              });
            } else {
              setAcdnErr(noAcdnErr);
            }
            const errMsg = getDivErrMsg(updatedDiv);
            if (errMsg) {
              return {
                ...updatedDiv,
                errClassName: objErrClassName,
              };
            } else {
              return {
                ...updatedDiv,
                errClassName: "",
              };
            }
          } else {
            return div;
          }
        }),
      );
    };

  const handleBlur = (id: string) => (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    if (value === "") {
      markPendingChanges?.(true);
      setDivs(
        divs.map((div) => (div.id === id ? fillBlankValue(div, name) : div)),
      );
    }
  };

  const handleTabSelect = (key: string | null) => {
    if (key) {
      setTabKey(key);
    }
  };

  const renderHdcpToolTip = (props: any) => (
    <Tooltip id="button-tooltip" {...props}>
      Enter Hdcp %<br />
      Enter 0 for scratch
    </Tooltip>
  );

  return (
    <>
      <ConfirmModal
        show={confModalObj.show}
        title={confModalObj.title}
        message={confModalObj.message}
        onConfirm={confirmedDelete}
        onCancel={canceledDelete}
      />
      <ErrorModalMsg
        show={errModalObj.show}
        title={errModalObj.title}
        message={errModalObj.message}
        onCancel={canceledModalErr}
      />
      <Tabs
        defaultActiveKey={defaultTabKey}
        id="div-tabs"
        className="mb-2"
        variant="pills"
        activeKey={tabKey}
        onSelect={handleTabSelect}
      >
        {!isDisabled ? (
          <Tab key={createDivKey} eventKey={createDivKey} title={createDivTitle}>
            <div
              data-testid="createDivContainer"
              className={clsx("px-3", "rounded-3", "pb-3", styles.createBackground)}
              style={{ marginLeft: "-1rem", marginRight: "-1rem" }}
            >
              <div className="row g-3 mb-3">
                <div className="col-sm-3">
                  <label htmlFor="inputCreateDivName" className="form-label">
                    Div Name
                  </label>
                  <input
                    type="text"
                    className={`form-control ${createDiv.div_name_err && "is-invalid"}`}
                    id="inputCreateDivName"
                    name="div_name"
                    maxLength={maxEventLength}
                    value={createDiv.div_name}
                    onChange={handleCreateDivInputChange}
                    onBlur={handleCreateDivBlur}
                  />
                  <div
                    className="text-danger"
                    data-testid="dangerCreateDivName"
                  >
                    {createDiv.div_name_err}
                  </div>
                </div>
                <div className="col-sm-3">
                  <label htmlFor="inputCreateDivHdcpPer" className="form-label">
                    Hdcp %&nbsp;
                    <OverlayTrigger
                      placement="right"
                      delay={{ show: 250, hide: 1000 }}
                      overlay={renderHdcpToolTip}
                    >
                      <span className="popup-help">&nbsp;?&nbsp;</span>
                    </OverlayTrigger>
                  </label>
                  <EaPercentInput
                    id="inputCreateDivHdcpPer"
                    name="hdcp_per_str"
                    className={`form-control ${createDiv.hdcp_per_err && "is-invalid"}`}
                    value={createDiv.hdcp_per_str}
                    onValueChange={handleCreateDivPercentValueChange}
                    onBlur={handleCreateDivBlur}
                  />
                  <div className="text-danger" data-testid="dangerCreateDivHdcp">
                    {createDiv.hdcp_per_err}
                  </div>
                </div>
                <div className="col-sm-3">
                  <label
                    htmlFor="inputCreateDivHdcpFrom"
                    className="form-label"
                  >
                    Hdcp From
                  </label>
                  <input
                    type="number"
                    step={10}
                    className={`form-control ${createDiv.hdcp_from_err && "is-invalid"}`}
                    id="inputCreateDivHdcpFrom"
                    name="hdcp_from"
                    value={createDiv.hdcp_from}
                    onChange={handleCreateDivInputChange}
                    onBlur={handleCreateDivBlur}
                    disabled={createDiv.hdcp_per === 0}
                  />
                  <div
                    className="text-danger"
                    data-testid="dangerCreateDivHdcpFrom"
                  >
                    {createDiv.hdcp_from_err}
                  </div>
                </div>
                <AddButton onAdd={handleAdd} />
              </div>
            </div>
          </Tab>
        ) : null}
        {divs.map((div) => (
          <Tab
            key={div.id}
            eventKey={`${div.id}`}
            title={div.tab_title}
            tabClassName={`${div.errClassName}`}
          >
            <div className="row g-3 mb-3">
              <div className="col-sm-3">
                <label htmlFor={`inputDivName${div.id}`} className="form-label">
                  Div Name
                </label>
                <input
                  type="text"
                  className={`form-control ${div.div_name_err && "is-invalid"}`}
                  id={`inputDivName${div.id}`}
                  name="div_name"
                  maxLength={maxEventLength}
                  value={div.div_name}
                  onChange={handleInputChange(div.id)}
                  onBlur={handleBlur(div.id)}
                  disabled={isDisabled}
                />
                <div className="text-danger" data-testid="dangerDivName">
                  {div.div_name_err}
                </div>
              </div>
              <div className="col-sm-3">
                <label htmlFor={`inputHdcpPer${div.id}`} className="form-label">
                  Hdcp %&nbsp;
                  <>
                    <OverlayTrigger
                      placement="right"
                      delay={{ show: 250, hide: 1000 }}
                      overlay={renderHdcpToolTip}
                    >
                      <span className="popup-help">&nbsp;?&nbsp;</span>
                    </OverlayTrigger>
                  </>
                </label>
                <EaPercentInput
                  id={`inputHdcpPer${div.id}`}
                  name="hdcp_per_str"
                  className={`form-control ${div.hdcp_per_err && "is-invalid"}`}
                  value={div.hdcp_per_str}
                  onValueChange={handlePercentValueChange(div.id)}
                  onBlur={handleBlur(div.id)}
                  disabled={isDisabled}
                />
                <div className="text-danger" data-testid="dangerHdcp">
                  {div.hdcp_per_err}
                </div>
              </div>
              <div className="col-sm-3">
                <label
                  htmlFor={`inputHdcpFrom${div.id}`}
                  className="form-label"
                >
                  Hdcp From
                </label>
                <input
                  type="number"
                  step={10}
                  className={`form-control ${div.hdcp_from_err && "is-invalid"}`}
                  id={`inputHdcpFrom${div.id}`}
                  name="hdcp_from"
                  value={div.hdcp_from}
                  onChange={handleInputChange(div.id)}
                  onBlur={handleBlur(div.id)}
                  disabled={div.hdcp_per === 0 || isDisabled}
                />
                <div className="text-danger" data-testid="dangerHdcpFrom">
                  {div.hdcp_from_err}
                </div>
              </div>
              {/* must have at least 1 division, so can't delete the only one */}
              {divs.length > 1 ? (
                <DeleteButton
                  id={div.id}
                  onDelete={handleDelete}
                  isDisabled={isDisabled}
                />
              ) : null}
            </div>
          </Tab>
        ))}
      </Tabs>
    </>
  );
};

export default OneToNDivs;
