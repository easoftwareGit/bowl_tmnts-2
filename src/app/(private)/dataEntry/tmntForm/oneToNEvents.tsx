import React, { useState, ChangeEvent } from "react";
import type { eventType, AcdnErrType, squadType } from "@/lib/types/types";
import { initEvent } from "@/lib/db/initVals";
import { Tabs, Tab, OverlayTrigger, Tooltip } from "react-bootstrap";
import ConfirmModal, { delConfTitle } from "@/components/modal/confirmModal";
import ErrorModalMsg, { cannotDeleteTitle } from "@/components/modal/errorModal";
import { initModalObj } from "@/components/modal/modalObjType";
import { formatValue2Dec } from "@/lib/currency/formatValue";
import {
  objErrClassName,
  acdnErrClassName,
  getAcdnErrMsg,
  noAcdnErr,
  isDuplicateEventName,
} from "./errors";
import {
  maxEventLength,
  minGames,
  maxGames,
  minTeamSize,
  maxTeamSize,
  zeroAmount,
  maxMoney,
} from "@/lib/validation/constants";
import EaCurrencyInput, { minMoneyText, maxMoneyText } from "@/components/currency/eaCurrencyInput";
import { localConfig, currRexEx } from "@/lib/currency/const";
import { btDbUuid } from "@/lib/uuid";
import { calcLpox, calcLpoxValid } from "@/lib/db/helpers";
import clsx from "clsx";
import styles from "./tmntForm.module.css";

interface ChildProps {
  events: eventType[];
  setEvents: (events: eventType[]) => void;
  squads: squadType[],
  setSquads: (squads: squadType[]) => void;
  setAcdnErr: (objAcdnErr: AcdnErrType) => void;
  isDisabled: boolean;
  markPendingChanges?: (pending: boolean) => void;
}

interface EventInputsProps {
  event: eventType;
  isCreate?: boolean;
  isDisabled: boolean;
  onInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onAmountChange: (name: string) => (value: string | undefined) => void;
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

// Right now a tournament can only have 1 event, so the Add and Delete buttons
// are disabled. Set to true to let the user add and delete events.
const multipleEventsAllowed = false;

const createEventKey = "createEvent";
const createEventTitle = "Create Event";

const amountFields = [
  "entry_fee",
  "lineage",
  "prize_fund",
  "other",
  "expenses",
  "added_money",
];

/**
 * Gets the starting values for the "Create Event" tab.
 * The real id is set when the event is added.
 */
const getBlankEvent = (tmntId: string, sortOrder: number): eventType => ({
  ...initEvent,
  id: createEventKey,
  tmnt_id: tmntId,
  sort_order: sortOrder,
  event_name: "Event " + sortOrder,
  tab_title: "Event " + sortOrder,
});

const getEventErrMsg = (event: eventType): string => {
  if (event.event_name_err) return event.event_name_err;
  if (event.team_size_err) return event.team_size_err;
  if (event.games_err) return event.games_err;
  if (event.added_money_err) return event.added_money_err;
  if (event.entry_fee_err) return event.entry_fee_err;
  if (event.lineage_err) return event.lineage_err;
  if (event.prize_fund_err) return event.prize_fund_err;
  if (event.other_err) return event.other_err;
  if (event.expenses_err) return event.expenses_err;
  if (event.lpox_err) return event.lpox_err;
  return "";
};

const getNextAcdnErrMsg = (
  updatedEvent: eventType | null,
  events: eventType[]
): string => {
  let errMsg = "";
  let acdnErrMsg = "";
  let i = 0;
  let event: eventType;
  while (i < events.length && !errMsg) {
    event = (events[i].id === updatedEvent?.id) ? updatedEvent : events[i];
    errMsg = getEventErrMsg(event);
    if (errMsg) {
      acdnErrMsg = getAcdnErrMsg(event.event_name, errMsg);
    }
    i++;
  }
  return acdnErrMsg;
};

const getAmountErrMsg = (label: string, amount: number): string => {
  if (Number.isNaN(amount)) return "Invalid " + label;
  if (amount < zeroAmount) return `${label} cannot be less than ${minMoneyText}`;
  if (amount > maxMoney) return `${label} cannot be more than ${maxMoneyText}`;
  return "";
};

/**
 * Validates one event
 *
 * @param {eventType} event - event to validate
 * @param {eventType[]} events - all events, must include event
 * @returns {eventType} - copy of event with error messages and errClassName set
 */
const validateEvent = (event: eventType, events: eventType[]): eventType => {
  const entryFee = Number(event.entry_fee);
  const lpox = Number(event.lpox);

  const vEvent: eventType = {
    ...event,
    event_name_err: "",
    team_size_err: "",
    games_err: "",
    added_money_err: getAmountErrMsg("Added $", Number(event.added_money)),
    entry_fee_err: getAmountErrMsg("Entry Fee", entryFee),
    lineage_err: getAmountErrMsg("Lineage", Number(event.lineage)),
    prize_fund_err: getAmountErrMsg("Prize Fund", Number(event.prize_fund)),
    other_err: getAmountErrMsg("Other", Number(event.other)),
    expenses_err: getAmountErrMsg("Expenses", Number(event.expenses)),
    lpox_err: "",
    errClassName: "",
  };

  if (!event.event_name.trim()) {
    vEvent.event_name_err = "Event Name is required";
  } else if (isDuplicateEventName(events, event)) {
    vEvent.event_name_err = `"${event.event_name}" has already been used.`;
  }

  if (event.team_size < minTeamSize) {
    vEvent.team_size_err = "Team Size cannot be less than " + minTeamSize;
  } else if (event.team_size > maxTeamSize) {
    vEvent.team_size_err = "Team Size cannot be more than " + maxTeamSize;
  }

  if (event.games < minGames) {
    vEvent.games_err = "Event Games cannot be less than " + minGames;
  } else if (event.games > maxGames) {
    vEvent.games_err = "Event Games cannot be more than " + maxGames;
  }

  // only compare the entry fee and LPOX when all of the amounts are valid
  const feesAreValid =
    !vEvent.entry_fee_err &&
    !vEvent.lineage_err &&
    !vEvent.prize_fund_err &&
    !vEvent.other_err &&
    !vEvent.expenses_err;
  if (Number.isNaN(lpox)) {
    vEvent.lpox_err = "Invalid LPOX";
  } else if (feesAreValid && entryFee !== lpox) {
    vEvent.lpox_err = "Entry Fee ≠ LPOX";
  }

  if (getEventErrMsg(vEvent)) {
    vEvent.errClassName = objErrClassName;
  }
  return vEvent;
};

export const validateEvents = (
  events: eventType[],
  setEvents: (events: eventType[]) => void,
  setAcdnErr: (objAcdnErr: AcdnErrType) => void,
): boolean => {
  const validatedEvents = events.map((event) => validateEvent(event, events));
  setEvents(validatedEvents);

  // the accordion shows the first error found
  const firstErrEvent = validatedEvents.find(
    (event) => getEventErrMsg(event) !== "",
  );
  if (!firstErrEvent) {
    setAcdnErr(noAcdnErr);
    return true;
  }
  const errName = firstErrEvent.event_name.trim()
    ? firstErrEvent.event_name
    : "Events";
  setAcdnErr({
    errClassName: acdnErrClassName,
    message: getAcdnErrMsg(errName, getEventErrMsg(firstErrEvent)),
  });
  return false;
};

// The next 4 functions update one event. They are used for both the
// "Create Event" tab and the existing event tabs.

/**
 * Updates event when user types in a text or number input
 */
const updateInput = (
  event: eventType,
  name: string,
  value: string,
): eventType => {
  if (name === "event_name") {
    return { ...event, event_name: value, tab_title: value, event_name_err: "" };
  }
  const numValue = Number(value);
  if (name === "team_size" && Number.isInteger(numValue)) {
    return { ...event, team_size: numValue, team_size_err: "" };
  }
  if (name === "games" && Number.isInteger(numValue)) {
    return { ...event, games: numValue, games_err: "" };
  }
  return event;
};

/**
 * Updates event when user types in an amount input
 */
const updateAmount = (
  event: eventType,
  name: string,
  value: string | undefined,
): eventType => {
  let rawValue = value === undefined ? "undefined" : value;
  rawValue = rawValue || " ";
  if (Number.isNaN(Number(rawValue))) {
    rawValue = "";
  }
  const updatedEvent: eventType = {
    ...event,
    [name]: rawValue,
    [name + "_err"]: "",
  };
  // if losing focus, rawValue will equal the event's value, user is not
  // editing. Only clear the lpox error if user is editing part of the entry fee
  if (
    name !== "added_money" &&
    Number(event[name as keyof eventType]) !== Number(rawValue)
  ) {
    updatedEvent.lpox_err = "";
  }
  return updatedEvent;
};

/**
 * Update LPOX value in event
 *
 * @param {eventType} event - event to update
 * @param {string} name - name of field
 * @param {string} value - value of field
 * @return {eventType} - updated event
 */
const updateLPOX = (event: eventType, name: string, value: string): eventType => {
  const nameErr = name + "_err";
  const valNoSymb = value.replace(currRexEx, '')
  let formattedValue = (value) ? formatValue2Dec(valNoSymb, localConfig) : '';

  if (formattedValue === 'NaN') {
    formattedValue = ''
  }
  const temp_event = {
    ...event,
    [name]: formattedValue,
    [nameErr]: '',
  }
  const lpoxStr = calcLpox(temp_event);
  temp_event.lpox = lpoxStr;
  const lpoxValid = calcLpoxValid(temp_event);
  return {
    ...temp_event,
    lpox: lpoxStr,
    lpox_valid: lpoxValid
  }
}

/**
 * Updates event when user leaves an input: formats amounts, updates LPOX and
 * replaces blank values with their defaults
 */
const updateOnBlur = (
  event: eventType,
  name: string,
  value: string,
): eventType => {
  if (amountFields.includes(name)) {
    return updateLPOX(event, name, value);
  }
  if (value.trim()) return event;

  if (name === "event_name") {
    return {
      ...event,
      event_name: "Event " + event.sort_order,
      tab_title: "Event " + event.sort_order,
      event_name_err: "",
    };
  } else if (name === "team_size") {
    return { ...event, team_size: 1, team_size_err: "" };
  } else if (name === "games") {
    return { ...event, games: 3, games_err: "" };
  }
  return event;
};

const renderTeamSizeToolTip = (props: any) => (
  <Tooltip id="button-tooltip" {...props}>
    Singles = 1, Doubles = 2...
  </Tooltip>
);
const renderAddedToolTip = (props: any) => (
  <Tooltip id="button-tooltip" {...props}>
    Total Prize Fund = Added $ + (Entry Prize Fund * Number of Entries)
  </Tooltip>
);
const renderLpoxToolTip = (props: any) => (
  <Tooltip id="button-tooltip" {...props}>
    Lineage + Prize Fund + Other + eXpenses must equal Entry Fee
  </Tooltip>
);

const AddButton: React.FC<AddButtonProps> = ({ onAdd, isDisabled }) => (
  <div className="col-sm-2 d-flex justify-content-center align-items-start">
    <button
      type="button"      
      className={"btn btn-success mx-3"}
      id="eventAdd"
      data-testid="eventAdd"
      onClick={onAdd}
      disabled={isDisabled}
    >
      Add Event
    </button>
  </div>
);

const DeleteButton: React.FC<DeleteButtonProps> = ({
  id,
  onDelete,
  isDisabled,
}) => (
  <div className="col-sm-2 d-flex justify-content-center align-items-start">
    <button
      type="button"
      className={"btn btn-danger mx-3"}
      id={"eventDel" + id}
      data-testid={"eventDel" + id}
      onClick={() => onDelete(id)}
      disabled={isDisabled}
    >
      Delete Event
    </button>
  </div>
);

/**
 * The two rows of inputs for one event. Used by the "Create Event" tab and by
 * each existing event tab. The Add or Delete button is at the end of row 1.
 */
const EventInputs: React.FC<EventInputsProps> = ({
  event,
  isCreate = false,
  isDisabled,
  onInputChange,
  onAmountChange,
  onBlur,
  button,
}) => {
  const dangerId = isCreate ? "dangerCreate" : "danger";

  return (
    <>
      <div className="row g-3 mb-3">
        <div className="col-sm-4">
          <label
            htmlFor={`inputEventName${event.id}`}
            className="form-label"
          >
            Event Name
          </label>
          <input
            type="text"
            name="event_name"
            className={`form-control ${event.event_name_err && "is-invalid"}`}
            id={`inputEventName${event.id}`}
            value={event.event_name}
            maxLength={maxEventLength}
            onChange={onInputChange}
            onBlur={onBlur}
            disabled={isDisabled}
          />
          <div
            className="text-danger"
            data-testid={`${dangerId}EventName`}
          >
            {event.event_name_err}
          </div>
        </div>
        <div className="col-sm-2">
          <label
            htmlFor={`inputTeamSize${event.id}`}
            className="form-label text-nowrap"
          >
            Team Size&nbsp;
            <>
              <OverlayTrigger
                placement="right"
                delay={{ show: 250, hide: 1000 }}
                overlay={renderTeamSizeToolTip}
              >
                <span className="popup-help">&nbsp;?&nbsp;</span>
              </OverlayTrigger>
            </>
          </label>
          <input
            type="number"
            step={1}
            className={`form-control ${event.team_size_err && "is-invalid"}`}
            id={`inputTeamSize${event.id}`}
            name="team_size"
            value={event.team_size}
            onChange={onInputChange}
            onBlur={onBlur}
            disabled={isDisabled}
          />
          <div
            className="text-danger"
            data-testid={`${dangerId}TeamSize`}
          >
            {event.team_size_err}
          </div>
        </div>
        <div className="col-sm-2">
          <label
            htmlFor={`inputEventGames${event.id}`}
            className="form-label text-nowrap"
          >
            Event Games
          </label>
          <input
            type="number"
            step={1}
            className={`form-control ${event.games_err && "is-invalid"}`}
            id={`inputEventGames${event.id}`}
            name="games"
            value={event.games}
            onChange={onInputChange}
            onBlur={onBlur}
            disabled={isDisabled}
          />
          <div
            className="text-danger"
            data-testid={`${dangerId}EventGames`}
          >
            {event.games_err}
          </div>
        </div>
        <div className="col-sm-2">
          <label
            htmlFor={`inputEventAddedMoney${event.id}`}
            className="form-label text-nowrap"
          >
            Added $&nbsp;
            <>
              <OverlayTrigger
                placement="right"
                delay={{ show: 250, hide: 1000 }}
                overlay={renderAddedToolTip}
              >
                <span className="popup-help">&nbsp;?&nbsp;</span>
              </OverlayTrigger>
            </>
          </label>
          <EaCurrencyInput
            id={`inputEventAddedMoney${event.id}`}
            name="added_money"
            className={`form-control ${event.added_money_err && "is-invalid"}`}
            value={event.added_money}
            onValueChange={onAmountChange("added_money")}
            disabled={isDisabled}
          />
          <div
            className="text-danger"
            data-testid={`${dangerId}EventAddedMoney`}
          >
            {event.added_money_err}
          </div>
        </div>
        {button}
      </div>
      {/* all 6 fee inputs stay on one row */}
      <div className="row g-3">
        <div className="col-sm-2">
          <label
            htmlFor={`inputEventEntryFee${event.id}`}
            className="form-label text-nowrap"
          >
            Entry Fee
          </label>
          <EaCurrencyInput
            id={`inputEventEntryFee${event.id}`}
            name="entry_fee"
            className={`form-control ${event.entry_fee_err && "is-invalid"}`}
            value={event.entry_fee}
            onValueChange={onAmountChange("entry_fee")}
            onBlur={onBlur}
            disabled={isDisabled}
          />
          <div
            className="text-danger"
            data-testid={`${dangerId}EventEntryFee`}
          >
            {event.entry_fee_err}
          </div>
        </div>
        <div className="col-sm-2">
          <label
            htmlFor={`inputEventLineage${event.id}`}
            className="form-label text-nowrap"
          >
            Lineage
          </label>
          <EaCurrencyInput
            id={`inputEventLineage${event.id}`}
            name="lineage"
            className={`form-control ${event.lineage_err && "is-invalid"}`}
            value={event.lineage}
            onValueChange={onAmountChange("lineage")}
            onBlur={onBlur}
            disabled={isDisabled}
          />
          <div
            className="text-danger"
            data-testid={`${dangerId}EventLineage`}
          >
            {event.lineage_err}
          </div>
        </div>
        <div className="col-sm-2">
          <label
            htmlFor={`inputEventPrizeFund${event.id}`}
            className="form-label text-nowrap"
          >
            Prize Fund
          </label>
          <EaCurrencyInput
            id={`inputEventPrizeFund${event.id}`}
            name="prize_fund"
            className={`form-control ${event.prize_fund_err && "is-invalid"}`}
            value={event.prize_fund}
            onValueChange={onAmountChange("prize_fund")}
            onBlur={onBlur}
            disabled={isDisabled}
          />
          <div
            className="text-danger"
            data-testid={`${dangerId}EventPrizeFund`}
          >
            {event.prize_fund_err}
          </div>
        </div>
        <div className="col-sm-2">
          <label
            htmlFor={`inputEventOther${event.id}`}
            className="form-label text-nowrap"
          >
            Other
          </label>
          <EaCurrencyInput
            id={`inputEventOther${event.id}`}
            name="other"
            className={`form-control ${event.other_err && "is-invalid"}`}
            value={event.other}
            onValueChange={onAmountChange("other")}
            onBlur={onBlur}
            disabled={isDisabled}
          />
          <div
            className="text-danger"
            data-testid={`${dangerId}EventOther`}
          >
            {event.other_err}
          </div>
        </div>
        <div className="col-sm-2">
          <label
            htmlFor={`inputEventExpenses${event.id}`}
            className="form-label text-nowrap"
          >
            Expenses
          </label>
          <EaCurrencyInput
            id={`inputEventExpenses${event.id}`}
            name="expenses"
            className={`form-control ${event.expenses_err && "is-invalid"}`}
            value={event.expenses}
            onValueChange={onAmountChange("expenses")}
            onBlur={onBlur}
            disabled={isDisabled}
          />
          <div
            className="text-danger"
            data-testid={`${dangerId}EventExpenses`}
          >
            {event.expenses_err}
          </div>
        </div>
        <div className="col-sm-2">
          <label
            htmlFor={`inputEventLPOX${event.id}`}
            className="form-label text-nowrap"
          >
            L+P+O+X&nbsp;
            <>
              <OverlayTrigger
                placement="right"
                delay={{ show: 250, hide: 1000 }}
                overlay={renderLpoxToolTip}
              >
                <span className="popup-help">&nbsp;?&nbsp;</span>
              </OverlayTrigger>
            </>
          </label>
          <EaCurrencyInput
            id={`inputEventLPOX${event.id}`}
            name="lpox"
            className={`form-control ${event.lpox_valid}`}
            value={event.lpox}
            disabled
          />
          <div
            className="text-danger"
            data-testid={`${dangerId}EventLpox`}
          >
            {event.lpox_err}
          </div>
        </div>
      </div>
    </>
  );
};

const OneToNEvents: React.FC<ChildProps> = ({
  events,
  setEvents,
  squads,
  setSquads,
  setAcdnErr,
  isDisabled,
  markPendingChanges,
}) => {
  // focus the first event, NOT the "Create Event" tab
  const defaultTabKey = events[0].id;
  const tmntId = events[0].tmnt_id; // save parent id for all events

  const [confModalObj, setConfModalObj] = useState(initModalObj);
  const [errModalObj, setErrModalObj] = useState(initModalObj);
  const [tabKey, setTabKey] = useState(defaultTabKey);
  const [createEvent, setCreateEvent] = useState<eventType>(() =>
    getBlankEvent(tmntId, events[events.length - 1].sort_order + 1),
  );

  const handleAdd = () => {
    if (!multipleEventsAllowed) return;
    markPendingChanges?.(true);

    const vEvent = validateEvent(createEvent, [...events, createEvent]);
    if (getEventErrMsg(vEvent)) {
      setCreateEvent(vEvent); // show the errors in the create tab
      return;
    }
    setEvents([...events, { ...vEvent, id: btDbUuid("evt") }]);
    // reset the create tab for the next new event
    setCreateEvent(getBlankEvent(tmntId, createEvent.sort_order + 1));
  };

  /**
   *  runs when user confirmed delete - does the actual deletion
   */
  const confirmedDelete = () => {
    markPendingChanges?.(true);

    const idToDel = confModalObj.id;
    setConfModalObj(initModalObj); // reset modal object (hides modal)

    // filter out deleted event
    const updatedData = events.filter((event) => event.id !== idToDel);
    setEvents(updatedData);

    // deleted event might have an acdn error, get next acdn error
    const acdnErrMsg = getNextAcdnErrMsg(null, updatedData);
    if (acdnErrMsg) {
      setAcdnErr({
        errClassName: acdnErrClassName,
        message: acdnErrMsg
      })
    } else {
      setAcdnErr(noAcdnErr)
    }

    // refocus 1st remaining event (the deleted event might have been the 1st)
    setTabKey(updatedData[0].id);
  };

  const canceledDelete = () => {
    setConfModalObj(initModalObj); // reset modal object (hides modal)
  };

  const canceledModalErr = () => {
    setErrModalObj(initModalObj); // reset modal object (hides modal)
  };

  /**
   * checks if event has squads
   *
   * @param {eventType} eventToDel - event to check
   * @return {boolean} - true if event has squads
   */
  const eventHasSquads = (eventToDel: eventType): boolean => {
    return squads.some((squad) => squad.event_id === eventToDel.id);
  }

  const handleDelete = (id: string) => {
    if (!multipleEventsAllowed) return;

    const eventToDel = events.find((event) => event.id === id);
    // if did not find event OR only 1 event (must have at least 1 event)
    if (!eventToDel || events.length === 1) return;

    const toDelName = eventToDel.event_name;
    if (eventHasSquads(eventToDel)) {
      setErrModalObj({
        show: true,
        title: cannotDeleteTitle,
        message: `Cannot delete Event: ${toDelName}. It has a Squad.`,
        id: id,
      });
    } else {
      setConfModalObj({
        show: true,
        title: delConfTitle,
        message: `Do you want to delete Event: ${toDelName}?`,
        id: id,
      }); // deletion done in confirmedDelete
    }
  };

  // handlers for the "Create Event" tab
  const updateCreateEvent = (updatedEvent: eventType) => {
    // nothing in the create tab can be saved if user can't add the event
    if (multipleEventsAllowed) {
      markPendingChanges?.(true);
    }
    setCreateEvent(updatedEvent);
  };

  const handleCreateEventInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    updateCreateEvent(updateInput(createEvent, name, value));
  };

  const handleCreateEventAmountChange =
    (name: string) =>
    (value: string | undefined): void => {
      updateCreateEvent(updateAmount(createEvent, name, value));
    };

  const handleCreateEventBlur = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (amountFields.includes(name) || !value.trim()) {
      updateCreateEvent(updateOnBlur(createEvent, name, value));
    }
  };

  // handlers for the existing event tabs

  /**
   * Puts the edited event into events, and updates the error class names
   */
  const saveEditedEvent = (updatedEvent: eventType) => {
    const acdnErrMsg = getNextAcdnErrMsg(updatedEvent, events);
    if (acdnErrMsg) {
      setAcdnErr({
        errClassName: acdnErrClassName,
        message: acdnErrMsg,
      });
    } else {
      setAcdnErr(noAcdnErr);
    }
    const errClassName = getEventErrMsg(updatedEvent) ? objErrClassName : "";
    setEvents(
      events.map((event) =>
        event.id === updatedEvent.id ? { ...updatedEvent, errClassName } : event,
      ),
    );
  };

  const handleInputChange =
    (event: eventType) => (e: ChangeEvent<HTMLInputElement>) => {
      markPendingChanges?.(true);

      const { name, value } = e.target;
      const updatedEvent = updateInput(event, name, value);
      saveEditedEvent(updatedEvent);

      // squads with the same # of games as the event get the new # of games
      if (
        name === "games" &&
        Number.isInteger(Number(value)) &&
        updatedEvent.games >= minGames &&
        updatedEvent.games <= maxGames
      ) {
        setSquads(
          squads.map((squad) =>
            squad.event_id === event.id &&
            (squad.games === event.games || event.games === 0)
              ? { ...squad, games: updatedEvent.games }
              : squad,
          ),
        );
      }
    };

  const handleAmountValueChange =
    (event: eventType) =>
    (name: string) =>
    (value: string | undefined): void => {
      markPendingChanges?.(true);
      saveEditedEvent(updateAmount(event, name, value));
    };

  const handleBlur =
    (event: eventType) => (e: ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      if (amountFields.includes(name) || !value.trim()) {
        markPendingChanges?.(true);
        const updatedEvent = updateOnBlur(event, name, value);
        setEvents(events.map((ev) => (ev.id === event.id ? updatedEvent : ev)));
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
        id="event-tabs"
        className="mb-2"
        variant="pills"
        activeKey={tabKey}
        onSelect={handleTabSelect}
      >
        {!isDisabled ? (
          <Tab
            key={createEventKey}
            eventKey={createEventKey}
            title={createEventTitle}
          >
            <div
              data-testid="createEventContainer"
              className={clsx("px-3", "rounded-3", "pb-3", styles.createBackground)}
              style={{ marginLeft: "-1rem", marginRight: "-1rem" }}
            >
              <EventInputs
                event={createEvent}
                isCreate
                isDisabled={isDisabled}
                onInputChange={handleCreateEventInputChange}
                onAmountChange={handleCreateEventAmountChange}
                onBlur={handleCreateEventBlur}
                button={
                  <AddButton
                    onAdd={handleAdd}
                    isDisabled={isDisabled || !multipleEventsAllowed}
                  />
                }
              />
            </div>
          </Tab>
        ) : null}
        {events.map((event) => (
          <Tab
            key={event.id}
            eventKey={`${event.id}`}
            title={event.tab_title}
            tabClassName={`${event.errClassName}`}
          >
            <EventInputs
              event={event}
              isDisabled={isDisabled}
              onInputChange={handleInputChange(event)}
              onAmountChange={handleAmountValueChange(event)}
              onBlur={handleBlur(event)}
              button={
                <DeleteButton
                  id={event.id}
                  onDelete={handleDelete}
                  isDisabled={
                    isDisabled || !multipleEventsAllowed || events.length === 1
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

export default OneToNEvents;
