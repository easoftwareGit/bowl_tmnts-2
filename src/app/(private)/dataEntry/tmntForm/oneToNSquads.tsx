import React, { useState, ChangeEvent } from "react";
import type { squadType, AcdnErrType, eventType, laneType } from "@/lib/types/types";
import { initSquad } from "@/lib/db/initVals";
import { Tabs, Tab, OverlayTrigger, Tooltip } from "react-bootstrap";
import ConfirmModal, { delConfTitle } from "@/components/modal/confirmModal";
import { initModalObj } from "@/components/modal/modalObjType";
import {
  objErrClassName,
  acdnErrClassName,
  getAcdnErrMsg,
  noAcdnErr,
  isDuplicateSquadName,
  isDuplicateDateTime,
} from "./errors";
import { isOdd, isEven } from "@/lib/validation/validation";
import {
  maxEventLength,
  minGames,
  maxGames,
  minStartLane,
  maxStartLane,
  minLaneCount,
  maxLaneCount,
} from "@/lib/validation/constants";
import { dateTo_UTC_MMddyyyy, getYearMonthDays, startOfDayFromString, todayStr, twelveHourto24Hour, validDateString } from "@/lib/dateTools";
import { btDbUuid } from "@/lib/uuid";
import { compareAsc, isValid } from "date-fns";
import { lanesNotThisSquad } from "@/components/tmnts/lanesList";
import clsx from "clsx";
import styles from "./tmntForm.module.css";

interface ChildProps {
  squads: squadType[];
  setSquads: (squads: squadType[]) => void;
  lanes: laneType[];
  setLanes: (lanes: laneType[]) => void;
  events: eventType[];
  setAcdnErr: (objAcdnErr: AcdnErrType) => void;
  isDisabled: boolean;
  markPendingChanges?: (pending: boolean) => void;
}
interface SquadInputsProps {
  squad: squadType;
  events: eventType[];
  isCreate?: boolean;
  isDisabled: boolean;
  onInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onEventChange: (e: ChangeEvent<HTMLSelectElement>) => void;
  onBlur: (e: ChangeEvent<HTMLInputElement>) => void;
  button: React.ReactNode;
}
interface AddButtonProps {
  onAdd: () => void;
  isDisabled: boolean;
}
interface DeleteButtonProps {
  id: string;
  onDelete: (id: string) => void;
  isDisabled: boolean;
}

// Right now a tournament can only have 1 squad, so the Add and Delete buttons
// are disabled. Set to true to let the user add and delete squads.
const multipleSquadsAllowed = false;

const createSquadKey = "createSquad";
const createSquadTitle = "Create Squad";
const nameRequiredErrMsg = "Squad Name is required";

/**
 * Gets the starting values for the "Create Squad" tab.
 * The real id is set when the squad is added.
 */
const getBlankSquad = (sortOrder: number): squadType => ({
  ...initSquad,
  id: createSquadKey,
  squad_name: "Squad " + sortOrder,
  tab_title: "Squad " + sortOrder,
  sort_order: sortOrder,
});

const getSquadErrMsg = (squad: squadType): string => {

  if (squad.event_id_err) return squad.event_id_err;
  if (squad.squad_name_err) return squad.squad_name_err;
  if (squad.games_err) return squad.games_err;
  if (squad.starting_lane_err) return squad.starting_lane_err;
  if (squad.lane_count_err) return squad.lane_count_err;
  if (squad.squad_date_err) return squad.squad_date_err;
  if (squad.squad_time_err) return squad.squad_time_err;
  return "";
};

const getNextAcdnErrMsg = (
  updatedSquad: squadType | null,
  squads: squadType[]
): string => {
  let errMsg = "";
  let acdnErrMsg = "";
  let i = 0;
  let squad: squadType;
  while (i < squads.length && !errMsg) {
    squad = (squads[i].id === updatedSquad?.id) ? updatedSquad : squads[i];
    errMsg = getSquadErrMsg(squad);
    if (errMsg) {
      acdnErrMsg = getAcdnErrMsg(squad.squad_name, errMsg);
    }
    i++;
  }
  return acdnErrMsg;
};

/**
 * Validates one squad
 *
 * @param {squadType} squad - squad to validate
 * @param {squadType[]} squads - all squads, must include squad
 * @param {eventType[]} events - all events
 * @param {Date} minDate - earliest date, not checked if not passed
 * @param {Date} maxDate - latest date, not checked if not passed
 * @returns {squadType} - copy of squad with error messages and errClassName set
 */
const validateSquad = (
  squad: squadType,
  squads: squadType[],
  events: eventType[],
  minDate?: Date,
  maxDate?: Date,
): squadType => {
  const vSquad: squadType = {
    ...squad,
    event_id_err: "",
    squad_name_err: "",
    games_err: "",
    starting_lane_err: "",
    lane_count_err: "",
    squad_date_err: "",
    squad_time_err: "",
    errClassName: "",
  };

  const event = events.find((ev) => ev.id === squad.event_id);
  if (!event) {
    vSquad.event_id_err = "Event not found";
  }

  if (!squad.squad_name.trim()) {
    vSquad.squad_name_err = nameRequiredErrMsg;
  } else if (isDuplicateSquadName(squads, squad)) {
    vSquad.squad_name_err = `"${squad.squad_name}" has already been used.`;
  }

  const squadMaxGames = event ? event.games : maxGames;
  if (squad.games < minGames) {
    vSquad.games_err = "Squad Games cannot be less than " + minGames;
  } else if (squad.games > squadMaxGames) {
    vSquad.games_err = "Squad Games cannot be more than " + squadMaxGames;  
  } else if (
    event &&
    events.length === 1 &&
    squads.length === 1 &&
    squad.games !== event.games
  ) {
    // with only 1 event and 1 squad, squad games must match the event's games
    vSquad.games_err = "Squad Games must match Event Games: " + event.games;
  }

  if (squad.starting_lane < 1) {
    vSquad.starting_lane_err = "Starting Lane cannot be less than 1";
  } else if (squad.starting_lane > maxStartLane) {
    vSquad.starting_lane_err =
      "Starting Lane cannot be more than " + maxStartLane;
  } else if (!isOdd(squad.starting_lane)) {
    vSquad.starting_lane_err = "Starting Lane cannot be even";
  }

  if (squad.lane_count < minLaneCount) {
    vSquad.lane_count_err = "Number of Lanes cannot be less than 2";
  } else if (squad.lane_count > maxLaneCount) {
    vSquad.lane_count_err =
      "Number of Lanes cannot be more than " + maxLaneCount;
  } else if (isOdd(squad.lane_count)) {
    vSquad.lane_count_err = "Number of Lanes cannot be odd";
  }

  if (!squad.squad_date_str) {
    vSquad.squad_date_err = "Date is required";
  } else if (!validDateString(squad.squad_date_str)) {
    vSquad.squad_date_err = "Date is invalid";
  } else {
    const squadDate = startOfDayFromString(squad.squad_date_str) as Date;
    if (!isValid(squadDate)) {
      vSquad.squad_date_err = "Date is invalid";
    } else if (minDate && compareAsc(squadDate, minDate) < 0) {
      vSquad.squad_date_err =
        "Earliest date is " + dateTo_UTC_MMddyyyy(minDate);
    } else if (maxDate && compareAsc(squadDate, maxDate) > 0) {
      vSquad.squad_date_err = "Latest date is " + dateTo_UTC_MMddyyyy(maxDate);
    }
  }

  // time is only required when there is more than 1 squad
  if (squads.length > 1) {
    if (!squad.squad_time) {
      vSquad.squad_time_err = "Time is required";
    } else if (isDuplicateDateTime(squads, squad)) {
      vSquad.squad_time_err = `${squad.squad_date_str} - ${squad.squad_time} has already been used.`;
    }
  }

  if (getSquadErrMsg(vSquad)) {
    vSquad.errClassName = objErrClassName;
  }
  return vSquad;
};

export const validateSquads = (
  squads: squadType[],
  setSquads: (squads: squadType[]) => void,
  events: eventType[],
  setAcdnErr: (objAcdnErr: AcdnErrType) => void,
  minDate: Date = startOfDayFromString(todayStr()) as Date,
  maxDate: Date = startOfDayFromString(todayStr()) as Date,
): boolean => {
  const validatedSquads = squads.map((squad) =>
    validateSquad(squad, squads, events, minDate, maxDate),
  );
  setSquads(validatedSquads);

  // the accordion shows the first error found
  const firstErrSquad = validatedSquads.find(
    (squad) => getSquadErrMsg(squad) !== "",
  );
  if (!firstErrSquad) {
    setAcdnErr(noAcdnErr);
    return true;
  }
  const errMsg = getSquadErrMsg(firstErrSquad);
  const errName =
    errMsg === nameRequiredErrMsg ? "Squads" : firstErrSquad.squad_name;
  setAcdnErr({
    errClassName: acdnErrClassName,
    message: getAcdnErrMsg(errName, errMsg),
  });
  return false;
};

/**
 * return an updated array of lanes for the tournament
 *
 * @param lanes - the array of lanes for the tournament
 * @param squad - the current squad
 * @returns - an array with the updated array of lanes
 */
export const updatedLanes = (lanes: laneType[], squad: squadType): laneType[] => {

  if (!lanes || !squad || squad.id === "") return [];
  const nonSquadLanes = lanesNotThisSquad(squad.id, lanes);
  const newLanesThisSquad: laneType[] = [];
  for (let laneNum = squad.starting_lane; laneNum < squad.starting_lane + squad.lane_count; laneNum++) {
    const newLane: laneType = {
      id: btDbUuid('lan'),
      lane_number: laneNum,
      squad_id: squad.id,
      in_use: true
    }
    newLanesThisSquad.push(newLane);
  }
  return ([...nonSquadLanes, ...newLanesThisSquad]);
}

/**
 * checks if the staring lane and lane count are valid
 *
 * @param squad - the current squad
 * @returns true: bothe starting lane and lane count are valid
 */
export const validLanes = (squad: squadType): boolean => {
  return (squad.starting_lane >= minStartLane &&
          squad.starting_lane <= maxStartLane &&
          isOdd(squad.starting_lane) &&
          squad.lane_count >= minLaneCount &&
          squad.lane_count <= maxLaneCount &&
          isEven(squad.lane_count))
}

// The next 2 functions update one squad. They are used for both the
// "Create Squad" tab and the existing squad tabs.

/**
 * Updates squad when user changes an input
 */
const updateInput = (
  squad: squadType,
  target: HTMLInputElement,
): squadType => {
  const { name, value } = target;

  if (name === "name") {
    return { ...squad, squad_name: value, tab_title: value, squad_name_err: "" };
  } else if (
    name === "games" ||
    name === "starting_lane" ||
    name === "lane_count"
  ) {
    return { ...squad, [name]: Number(value), [name + "_err"]: "" };
  } else if (name === "squad_time") {
    const valueAsDate = target.valueAsDate;
    let timeStr = "";
    if (valueAsDate) {
      const offset = valueAsDate.getTimezoneOffset();
      const currentDateTime = new Date(
        valueAsDate.getFullYear(),
        valueAsDate.getMonth() - 1,
        valueAsDate.getDate(),
        valueAsDate.getHours(),
        valueAsDate.getMinutes() + offset
      );
      timeStr = currentDateTime.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      timeStr = twelveHourto24Hour(timeStr);
    }
    return { ...squad, squad_time: timeStr, squad_time_err: "" };
  } else if (name === "squad_date_str" && target.valueAsDate) {
    return { ...squad, squad_date_str: value, squad_date_err: "" };
  }
  return squad;
};

/**
 * Replaces a value the user left blank with its default
 */
const fillBlankValue = (
  squad: squadType,
  target: HTMLInputElement,
): squadType => {
  const { name, value } = target;

  if (name === "name") {
    return {
      ...squad,
      squad_name: "Squad " + squad.sort_order,
      tab_title: "Squad " + squad.sort_order,
      squad_name_err: "",
    };
  } else if (name === "games") {
    return { ...squad, games: 3, games_err: "" };
  } else if (name === "starting_lane") {
    return { ...squad, starting_lane: 1, starting_lane_err: "" };
  } else if (name === "lane_count") {
    return { ...squad, lane_count: 2, lane_count_err: "" };
  } else if (name === "squad_date_str") {
    const ymd = getYearMonthDays(value);
    if (ymd.year === 0 || ymd.month === 0 || ymd.days === 0) {
      return { ...squad, squad_date_str: todayStr(), squad_date_err: "" };
    }
  } else if (name === "squad_time") {
    target.value = ""; // clears a partly entered time
    return { ...squad, squad_time: "", squad_time_err: "" };
  }
  return squad;
};

const renderLanesToolTip = (props: any) => (
  <Tooltip id="button-tooltip" {...props}>
    Number of lanes used in the squad
  </Tooltip>
);

const AddButton: React.FC<AddButtonProps> = ({ onAdd, isDisabled }) => (
  <div className="col-sm-3 d-flex justify-content-center align-items-start">
    <button
      type="button"
      className="btn btn-success mx-3"
      id="squadAdd"
      data-testid="squadAdd"
      onClick={onAdd}
      disabled={isDisabled}
    >
      Add Squad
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
      className="btn btn-danger mx-3"
      id={`squadDel${id}`}
      data-testid={`squadDel${id}`}
      onClick={() => onDelete(id)}
      disabled={isDisabled}
    >
      Delete Squad
    </button>
  </div>
);

/**
 * The two rows of inputs for one squad. Used by the "Create Squad" tab and by
 * each existing squad tab. The Add or Delete button is at the end of row 1.
 */
const SquadInputs: React.FC<SquadInputsProps> = ({
  squad,
  events,
  isCreate = false,
  isDisabled,
  onInputChange,
  onEventChange,
  onBlur,
  button,
}) => {
  const dangerId = isCreate ? "dangerCreate" : "danger";

  return (
    <>
      <div className="row g-3 mb-3">
        <div className="col-sm-3">
          <label
            htmlFor={`inputSquadName${squad.id}`}
            className="form-label"
          >
            Squad Name
          </label>
          <input
            type="text"
            className={`form-control ${squad.squad_name_err && "is-invalid"}`}
            id={`inputSquadName${squad.id}`}
            name="name"
            maxLength={maxEventLength}
            value={squad.squad_name}
            onChange={onInputChange}
            onBlur={onBlur}
            disabled={isDisabled}
          />
          <div
            className="text-danger"
            data-testid={`${dangerId}SquadName`}
          >
            {squad.squad_name_err}
          </div>
        </div>
        <div className="col-sm-3">
          <label
            htmlFor={`inputSquadGames${squad.id}`}
            className="form-label"
          >
            Squad Games
          </label>
          <input
            type="number"
            min={minGames}
            max={maxGames}
            step={1}
            className={`form-control ${squad.games_err && "is-invalid"}`}
            id={`inputSquadGames${squad.id}`}
            name="games"
            value={squad.games}
            onChange={onInputChange}
            onBlur={onBlur}
            disabled={isDisabled}
          />
          <div
            className="text-danger"
            data-testid={`${dangerId}SquadGames`}
          >
            {squad.games_err}
          </div>
        </div>
        <div className="col-sm-3">
          <label
            htmlFor={`inputSquadEvent${squad.id}`}
            className="form-label"
          >
            Event
          </label>
          <select
            id={`inputSquadEvent${squad.id}`}
            className={`form-select ${squad.event_id_err && "is-invalid"}`}
            onChange={onEventChange}
            value={squad.event_id}
            disabled={isDisabled}
          >
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.event_name}
              </option>
            ))}
          </select>
          <div
            className="text-danger"
            data-testid={`${dangerId}SquadEvent`}
          >
            {squad.event_id_err}
          </div>
        </div>
        {button}
      </div>
      <div className="row g-3">
        <div className="col-sm-3">
          <label
            htmlFor={`inputStartingLane${squad.id}`}
            className="form-label"
          >
            Starting Lane
          </label>
          <input
            type="number"
            min={minStartLane}
            max={maxStartLane}
            step={2}
            className={`form-control ${squad.starting_lane_err && "is-invalid"}`}
            id={`inputStartingLane${squad.id}`}
            name="starting_lane"
            value={squad.starting_lane}
            onChange={onInputChange}
            onBlur={onBlur}
            disabled={isDisabled}
          />
          <div
            className="text-danger"
            data-testid={`${dangerId}StartingLane`}
          >
            {squad.starting_lane_err}
          </div>
        </div>
        <div className="col-sm-3">
          <label
            htmlFor={`inputLaneCount${squad.id}`}
            className="form-label"
          >
            # of Lanes&nbsp;
            <>
              <OverlayTrigger
                placement="right"
                delay={{ show: 250, hide: 1000 }}
                overlay={renderLanesToolTip}
              >
                <span className="popup-help">&nbsp;?&nbsp;</span>
              </OverlayTrigger>
            </>
          </label>
          <input
            type="number"
            min={minLaneCount}
            max={maxLaneCount}
            step={2}
            className={`form-control ${squad.lane_count_err && "is-invalid"}`}
            id={`inputLaneCount${squad.id}`}
            name="lane_count"
            value={squad.lane_count}
            onChange={onInputChange}
            onBlur={onBlur}
            disabled={isDisabled}
          />
          <div
            className="text-danger"
            data-testid={`${dangerId}LaneCount`}
          >
            {squad.lane_count_err}
          </div>
        </div>
        <div className="col-sm-3">
          <label
            htmlFor={`inputSquadDate${squad.id}`}
            className="form-label"
          >
            Date
          </label>
          <input
            type="date"
            className={`form-control ${
              squad.squad_date_err && "is-invalid"
            }`}
            id={`inputSquadDate${squad.id}`}
            name="squad_date_str"
            data-testid={isCreate ? "createSquadDate" : "squadDate"}
            value={squad.squad_date_str}
            onChange={onInputChange}
            onBlur={onBlur}
            disabled={isDisabled}
          />
          <div
            className="text-danger"
            data-testid={`${dangerId}SquadDate`}
          >
            {squad.squad_date_err}
          </div>
        </div>
        <div className="col-sm-3">
          <label
            htmlFor={`inputSquadTime${squad.id}`}
            className="form-label"
          >
            Start Time
          </label>
          <input
            type="time"
            className={`form-control ${
              squad.squad_time_err && "is-invalid"
            }`}
            id={`inputSquadTime${squad.id}`}
            name="squad_time"
            value={squad.squad_time !== null ? squad.squad_time : ""}
            onChange={onInputChange}
            onBlur={onBlur}
            disabled={isDisabled}
          />
          <div
            className="text-danger"
            data-testid={`${dangerId}SquadTime`}
          >
            {squad.squad_time_err}
          </div>
        </div>
      </div>
    </>
  );
};

const OneToNSquads: React.FC<ChildProps> = ({
  squads,
  setSquads,
  events,
  lanes,
  setLanes,
  setAcdnErr,
  isDisabled,
  markPendingChanges,
}) => {
  // focus the first squad, NOT the "Create Squad" tab
  const defaultTabKey = squads[0].id;

  const [modalObj, setModalObj] = useState(initModalObj);
  const [tabKey, setTabKey] = useState(defaultTabKey);
  const [createSquadState, setCreateSquad] = useState<squadType>(() =>
    getBlankSquad(squads[squads.length - 1].sort_order + 1),
  );

  // the event select shows the 1st event if no event is selected yet, or if
  // the selected event was deleted, so link the new squad to the 1st event
  const createSquad: squadType = events.some(
    (event) => event.id === createSquadState.event_id,
  )
    ? createSquadState
    : { ...createSquadState, event_id: events[0]?.id ?? "" };

  const clearLanes = (squad: squadType) => {
    const nonSquadLanes = lanes.filter((lane) => lane.squad_id !== squad.id);
    setLanes(nonSquadLanes);
  };

  const handleAdd = () => {
    if (!multipleSquadsAllowed) return;
    markPendingChanges?.(true);

    // min and max dates are checked in validateSquads
    const vSquad = validateSquad(createSquad, [...squads, createSquad], events);
    if (getSquadErrMsg(vSquad)) {
      setCreateSquad(vSquad); // show the errors in the create tab
      return;
    }
    const newSquad: squadType = { ...vSquad, id: btDbUuid("sqd") };
    setSquads([...squads, newSquad]);
    setLanes(updatedLanes(lanes, newSquad));
    // reset the create tab for the next new squad
    setCreateSquad(getBlankSquad(createSquad.sort_order + 1));
  };

  /**
   *  runs when user confirmed delete - does the actual deletion
   */
  const confirmedDelete = () => {
    markPendingChanges?.(true);

    const idToDel = modalObj.id
    setModalObj(initModalObj); // reset modal object (hides modal)

    // filter out deleted squad
    const updatedData = squads.filter((squad) => squad.id !== idToDel);
    setSquads(updatedData);

    // filter out lanes for deleted squad
    const remainingLanes = lanes.filter((lane) => lane.squad_id !== idToDel);
    setLanes(remainingLanes);

    // if had multiple squads, then squad time is manditory
    // if now only have 1 squad and time was missing, then clear time error
    if (updatedData.length === 1 && updatedData[0].squad_time_err === "Time is required") {
      setSquads(
        updatedData.map((squad) => {
          const clearedSquad = {
            ...squad,
            squad_time_err: "",
          };
          return {
            ...clearedSquad,
            // the time error may have been the only error
            errClassName: getSquadErrMsg(clearedSquad) ? objErrClassName : "",
          };
        })
      )
    }

    // deleted squad might have an acdn error, get next acdn error
    let acdnErrMsg = getNextAcdnErrMsg(null, updatedData);
    // if now only have 1 squad and time was missing, then clear time error
    if (updatedData.length === 1 && acdnErrMsg.includes('Time is required')) {
      acdnErrMsg = '';
    }
    if (acdnErrMsg) {
      setAcdnErr({
        errClassName: acdnErrClassName,
        message: acdnErrMsg
      })
    } else {
      setAcdnErr(noAcdnErr)
    }

    // refocus 1st remaining squad (the deleted squad might have been the 1st)
    setTabKey(updatedData[0].id);
  };

  const canceledDelete = () => {
    setModalObj(initModalObj); // reset modal object (hides modal)
  };

  const handleDelete = (id: string) => {
    if (!multipleSquadsAllowed) return;

    const squadToDel = squads.find((squad) => squad.id === id);
    // if did not find squad OR only 1 squad (must have at least 1 squad)
    if (!squadToDel || squads.length === 1) return;

    const toDelName = squadToDel.squad_name;
    setModalObj({
      show: true,
      title: delConfTitle,
      message: `Do you want to delete Squad: ${toDelName}?`,
      id: id,
    }); // deletion done in confirmedDelete
  };

  // handlers for the "Create Squad" tab
  const updateCreateSquad = (updatedSquad: squadType) => {
    // nothing in the create tab can be saved if user can't add the squad
    if (multipleSquadsAllowed) {
      markPendingChanges?.(true);
    }
    setCreateSquad(updatedSquad);
  };

  const handleCreateSquadInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    updateCreateSquad(updateInput(createSquad, e.target));
  };

  const handleCreateSquadEventChange = (e: ChangeEvent<HTMLSelectElement>) => {
    updateCreateSquad({
      ...createSquad,
      event_id: e.target.value,
      event_id_err: "",
    });
  };

  const handleCreateSquadBlur = (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.value.trim()) {
      updateCreateSquad(fillBlankValue(createSquad, e.target));
    }
  };

  // handlers for the existing squad tabs

  /**
   * Puts the edited squad into squads, and updates the error class names
   */
  const saveEditedSquad = (updatedSquad: squadType) => {
    const acdnErrMsg = getNextAcdnErrMsg(updatedSquad, squads);
    if (acdnErrMsg) {
      setAcdnErr({
        errClassName: acdnErrClassName,
        message: acdnErrMsg,
      });
    } else {
      setAcdnErr(noAcdnErr);
    }
    const errClassName = getSquadErrMsg(updatedSquad) ? objErrClassName : "";
    setSquads(
      squads.map((squad) =>
        squad.id === updatedSquad.id ? { ...updatedSquad, errClassName } : squad,
      ),
    );
  };

  const handleInputChange =
    (squad: squadType) => (e: ChangeEvent<HTMLInputElement>) => {
      markPendingChanges?.(true);

      const { name } = e.target;
      const updatedSquad = updateInput(squad, e.target);
      saveEditedSquad(updatedSquad);

      if (name === "starting_lane" || name === "lane_count") {
        if (validLanes(updatedSquad)) {
          setLanes(updatedLanes(lanes, updatedSquad));
        } else {
          clearLanes(updatedSquad);
        }
      }
    };

  const handleEventSelectChange =
    (squad: squadType) => (e: ChangeEvent<HTMLSelectElement>) => {
      markPendingChanges?.(true);
      saveEditedSquad({
        ...squad,
        event_id: e.target.value,
        event_id_err: "",
      });
    };

  const handleBlur =
    (squad: squadType) => (e: ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      if (value.trim()) return;

      markPendingChanges?.(true);
      const updatedSquad = fillBlankValue(squad, e.target);
      setSquads(squads.map((sq) => (sq.id === squad.id ? updatedSquad : sq)));

      // clearing the field removed this squad's lanes,
      // so rebuild them from the reset value
      if (
        (name === "starting_lane" || name === "lane_count") &&
        validLanes(updatedSquad)
      ) {
        setLanes(updatedLanes(lanes, updatedSquad));
      }
    };

  const handleTabSelect = (key: string | null) => {
    if (key) {
      setTabKey(key);
    }
  };

  return (
    <>
      <ConfirmModal
        show={modalObj.show}
        title={modalObj.title}
        message={modalObj.message}
        onConfirm={confirmedDelete}
        onCancel={canceledDelete}
      />
      <Tabs
        defaultActiveKey={defaultTabKey}
        id="squad-tabs"
        className="mb-2"
        variant="pills"
        activeKey={tabKey}
        onSelect={handleTabSelect}
      >
        {!isDisabled ? (
          <Tab
            key={createSquadKey}
            eventKey={createSquadKey}
            title={createSquadTitle}
          >
            <div
              data-testid="createSquadContainer"
              className={clsx("px-3", "rounded-3", "pb-3", styles.createBackground)}
              style={{ marginLeft: "-1rem", marginRight: "-1rem" }}
            >
              <SquadInputs
                squad={createSquad}
                events={events}
                isCreate
                isDisabled={isDisabled}
                onInputChange={handleCreateSquadInputChange}
                onEventChange={handleCreateSquadEventChange}
                onBlur={handleCreateSquadBlur}
                button={
                  <AddButton
                    onAdd={handleAdd}
                    isDisabled={isDisabled || !multipleSquadsAllowed}
                  />
                }
              />
            </div>
          </Tab>
        ) : null}
        {squads.map((squad) => (
          <Tab
            key={squad.id}
            eventKey={`${squad.id}`}
            title={squad.tab_title}
            tabClassName={`${squad.errClassName}`}
          >
            <SquadInputs
              squad={squad}
              events={events}
              isDisabled={isDisabled}
              onInputChange={handleInputChange(squad)}
              onEventChange={handleEventSelectChange(squad)}
              onBlur={handleBlur(squad)}
              button={
                <DeleteButton
                  id={squad.id}
                  onDelete={handleDelete}
                  isDisabled={
                    isDisabled || !multipleSquadsAllowed || squads.length === 1
                  }
                />
              }
            />
          </Tab>
        ))}
      </Tabs>
    </>
  );
};

export default OneToNSquads;
