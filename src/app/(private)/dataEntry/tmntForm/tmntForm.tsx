"use client";
import React, { ChangeEvent, FocusEvent, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { Accordion, AccordionItem } from "react-bootstrap";
import type {  
  bowlType,
  tmntFormDataType,  
  tmntFullType,
} from "@/lib/types/types";
import { tmntFormParent, ioDataError } from "@/lib/enums/enums";
import ErrorModalMsg, { cannotSaveTitle } from "@/components/modal/errorModal";
import { initModalObj } from "@/components/modal/modalObjType";
import { maxTmntNameLength } from "@/lib/validation/constants";
import { startOfDayFromString, validDateString } from "@/lib/dateTools";
import { noAcdnErr } from "@/app/(private)/dataEntry/tmntForm/errors";
import OneToNEvents, { validateEvents } from "./oneToNEvents";
import OneToNDivs, { validateDivs } from "./oneToNDivs";
import OneToNSquads, { validateSquads } from "./oneToNSquads";
import OneToNLanes from "./oneToNLanes";
import ZeroToNPots, { validatePots } from "./zeroToNPots";
import ZeroToNBrackets, { validateBrkts } from "./zeroToNBrkts";
import ZeroToNElims, { validateElims } from "./zeroToNElims";
import { compareAsc } from "date-fns";
import ConfirmModal from "@/components/modal/confirmModal";
import BowlModal from "@/components/modal/bowlModal";
import { useRouter } from "next/navigation";
import {
  saveTmntFullData,
  getTmntDataSaveStatus,
} from "@/redux/features/tmntFullData/tmntFullDataSlice";
import WaitModal from "@/components/modal/waitModal";
import styles from "./tmntForm.module.css";
import { postInitialStageForSquad } from "@/lib/db/stages/dbStages";
import { SquadStage } from "@prisma/client";
import { selectAllBowls } from "@/redux/features/bowls/bowlsSlice";

interface FormProps {
  tmntProps: tmntFormDataType;
  markPendingChanges?: (pending: boolean) => void;
}

const TmntDataForm: React.FC<FormProps> = ({ tmntProps,  markPendingChanges }) => {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const tmntSaveStatus = useSelector(getTmntDataSaveStatus);

  const tmntFullData = tmntProps.tmntFullData;
  const squadStage = tmntProps.stage;
  const parentForm = tmntProps.parentForm;

  const newTmnt = tmntFullData.tmnt.tmnt_name === "";
  const cancelAction = newTmnt ? "entering new" : "editing";
  const cancelTitle = newTmnt ? "New" : "Editing";
  
  const isRunForm = (parentForm === tmntFormParent.RUN);
  const isDisabled = isRunForm ? true : squadStage !== SquadStage.DEFINE;
  const showSaveAndCancel = !isRunForm;  
  const showCantEdit = isRunForm
    ? false
    : (parentForm === tmntFormParent.EDIT && squadStage !== SquadStage.DEFINE);
  
  const bowls = useSelector(selectAllBowls);

  const [modalObj, setModalObj] = useState(initModalObj);
  const [errModalObj, setErrModalObj] = useState(initModalObj);
  const [showingModal, setShowingModal] = useState(false);
  const [showBowlModal, setShowBowlModal] = useState(false);

  const [tmnt, setTmnt] = useState(tmntFullData.tmnt);
  const [events, setEvents] = useState(tmntFullData.events);
  const [divs, setDivs] = useState(tmntFullData.divs);
  const [squads, setSquads] = useState(tmntFullData.squads);
  const [lanes, setLanes] = useState(tmntFullData.lanes);
  const [pots, setPots] = useState(tmntFullData.pots);
  const [brkts, setBrkts] = useState(tmntFullData.brkts);
  const [elims, setElims] = useState(tmntFullData.elims);

  const [eventAcdnErr, setEventAcdnErr] = useState(noAcdnErr);
  const [divAcdnErr, setDivAcdnErr] = useState(noAcdnErr);
  const [squadAcdnErr, setSquadAcdnErr] = useState(noAcdnErr);
  const [potAcdnErr, setPotAcdnErr] = useState(noAcdnErr);
  const [brktAcdnErr, setBrktAcdnErr] = useState(noAcdnErr);
  const [elimAcdnErr, setElimAcdnErr] = useState(noAcdnErr);

  // after a save reaches the database, closing the modal returns to the list
  const [goToListOnClose, setGoToListOnClose] = useState(false);
  // blocks a 2nd save while one is running, or after one has succeeded
  const savingRef = useRef(false);

  const bowlOptions = bowls.map((bowl) => (
    <option key={bowl.id} value={bowl.id}>
      {bowl.bowl_name} - {bowl.city}, {bowl.state}
    </option>
  ));

  const canceledModalErr = () => {
    setErrModalObj(initModalObj); // reset modal object (hides modal)
    if (goToListOnClose) {
      router.push("/user/tmnts"); // back to list of tournaments
    }
  };

  const handleBowlSelectChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const { value } = e.target;

    markPendingChanges?.(true);
    
    setTmnt({
      ...tmnt,
      bowl_id: value,
      bowl_id_err: "",
    });
  };

  // BowlModal has already saved the new bowl to the database and to redux, so
  // it is in the dropdown list. Select it for this tournament.
  const handleBowlAdded = (bowl: bowlType) => {
    setShowBowlModal(false);

    markPendingChanges?.(true);

    setTmnt((prev) => ({
      ...prev,
      bowl_id: bowl.id,
      bowl_id_err: "",
    }));
  };

  const handleMax300Change = (e: ChangeEvent<HTMLInputElement>) => {
    const { checked } = e.target;

    markPendingChanges?.(true);

    setTmnt({
      ...tmnt,
      max_score_300: checked,
    });
  };
  
  /**
   * move any squad date that is missing or outside start..end to the start date
   *
   * @param {string} startStr - start date string
   * @param {string} endStr - end date string
   */
  const fitSquadDates = (startStr: string, endStr: string) => {
    const startDate = startOfDayFromString(startStr) as Date;
    const endDate = startOfDayFromString(endStr) as Date;
    setSquads((prev) =>
      prev.map((squad) => {
        if (!squad.squad_date_str || !validDateString(squad.squad_date_str)) {
          return { ...squad, squad_date_str: startStr };
        }
        const squadDate = startOfDayFromString(squad.squad_date_str) as Date;
        if (
          compareAsc(startDate, squadDate) > 0 ||
          compareAsc(endDate, squadDate) < 0
        ) {
          return { ...squad, squad_date_str: startStr };
        }
        return squad;
      }),
    );
  };

  const handleStartDateBlur = (e: FocusEvent<HTMLInputElement>) => {
    const startStr = e.target.value;
    if (!validDateString(startStr) || !validDateString(tmnt.end_date_str)) return;

    const startDate = startOfDayFromString(startStr) as Date;
    const endDate = startOfDayFromString(tmnt.end_date_str) as Date;
    if (compareAsc(startDate, endDate) <= 0) return; // already in order

    // start is after end: move end up to start
    setTmnt((prev) => ({
      ...prev,
      end_date_str: startStr,
      start_date_err: "",
      end_date_err: "",
    }));
    fitSquadDates(startStr, startStr);
  };

  const handleEndDateBlur = (e: FocusEvent<HTMLInputElement>) => {
    const endStr = e.target.value;
    if (!validDateString(endStr) || !validDateString(tmnt.start_date_str)) return;

    const startDate = startOfDayFromString(tmnt.start_date_str) as Date;
    const endDate = startOfDayFromString(endStr) as Date;
    if (compareAsc(endDate, startDate) >= 0) return; // already in order

    // end is before start: move start back to end
    setTmnt((prev) => ({
      ...prev,
      start_date_str: endStr,
      start_date_err: "",
      end_date_err: "",
    }));
    fitSquadDates(endStr, endStr);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const nameErr = name + "_err";

    markPendingChanges?.(true);

    if (name === "tmnt_name" || name === "bowl_id") {
      setTmnt((prev) => ({
        ...prev,
        [name]: value,
        [nameErr]: "",
      }));
    } else if (name === "start_date" || name === "end_date") {
      if (!e.target.valueAsDate) return;

      // the start and end dates after this change
      const newStartStr = name === "start_date" ? value : tmnt.start_date_str;
      const newEndStr = name === "end_date" ? value : tmnt.end_date_str;

      if (name === "start_date") {
        setTmnt((prev) => ({
          ...prev,
          start_date_str: value,
          start_date_err: "",
        }));
      } else {
        setTmnt((prev) => ({
          ...prev,
          end_date_str: value,
          end_date_err: "",
        }));
      }

      // keep squad dates inside the range when the range is in order.
      // if start is after end, the onBlur handlers fix the range and
      // then fit the squad dates.
      if (validDateString(newStartStr) && validDateString(newEndStr)) {
        const startDate = startOfDayFromString(newStartStr) as Date;
        const endDate = startOfDayFromString(newEndStr) as Date;
        if (compareAsc(startDate, endDate) <= 0) {
          fitSquadDates(newStartStr, newEndStr);
        }
      }
    }
  };

  const validateTmntInfo = (): boolean => {
    let isTmntInfoValid = true;

    let nameErr = "";
    let bowlErr = "";
    let startErr = "";
    let endErr = "";

    if (!tmnt.tmnt_name.trim()) {
      nameErr = "Tournament Name is required";
      isTmntInfoValid = false;
    }
    if (!tmnt.bowl_id) {
      bowlErr = "Bowl Name is required";
      isTmntInfoValid = false;
    }
    if (!tmnt.start_date_str) {
      startErr = "Start date is required";
      isTmntInfoValid = false;
    }
    if (!tmnt.end_date_str) {
      endErr = "End date is required";
      isTmntInfoValid = false;
    }
    if (!startErr && !endErr) {
      const startDate = startOfDayFromString(tmnt.start_date_str) as Date;
      const endDate = startOfDayFromString(tmnt.end_date_str) as Date;
      if (compareAsc(startDate, endDate) > 0) {
        endErr = "End date cannot be before start date";
        isTmntInfoValid = false;
      }
    }
    if (nameErr || bowlErr || startErr || endErr) {
      setTmnt({
        ...tmnt,
        tmnt_name_err: nameErr,
        bowl_id_err: bowlErr,
        start_date_err: startErr,
        end_date_err: endErr,
      });
    }

    return isTmntInfoValid;
  };

  const validateTmnt = (): boolean => {
    let isTmntValid = true;
    if (!validateTmntInfo()) {
      isTmntValid = false;
    }
    if (!validateEvents(events, setEvents, setEventAcdnErr)) {
      isTmntValid = false;
    }
    if (!validateDivs(divs, setDivs, setDivAcdnErr)) {
      isTmntValid = false;
    }
    const startDate = startOfDayFromString(tmnt.start_date_str) as Date;
    const endDate = startOfDayFromString(tmnt.end_date_str) as Date;
    if (
      !validateSquads(
        squads,
        setSquads,
        events,
        setSquadAcdnErr,
        startDate,
        endDate,
      )
    ) {
      isTmntValid = false;
    }
    // no validate lanes. user cannot create errors
    if (!validatePots(pots, setPots, divs, setPotAcdnErr)) {
      isTmntValid = false;
    }
    // right now only 1 squad is allowed, so just grab games the first one
    if (
      !validateBrkts(brkts, setBrkts, divs, squads[0].games, setBrktAcdnErr)
    ) {
      isTmntValid = false;
    }
    // right now only 1 squad is allowed, so just grab games the first one
    if (
      !validateElims(elims, setElims, divs, squads[0].games, setElimAcdnErr)
    ) {
      isTmntValid = false;
    }
    return isTmntValid;
  };

  const getLanesTabTitle = (): string => {
    let lanesTitle = "";
    squads.forEach((squad) => {
      if (lanesTitle === "") {
        lanesTitle = squad.lane_count + "";
      } else {
        lanesTitle = lanesTitle + ", " + squad.lane_count;
      }
    });
    return lanesTitle;
  };

  const save = async () => {
    const tmntFullDataToSave = {
      ...tmntFullData,
      tmnt,
      events,
      divs,
      squads,
      lanes,
      pots,
      brkts,
      elims,
    };

    let saved = false;
    try {
      // 1) Save the tournament
      const savedTmnt: tmntFullType = await dispatch(
        saveTmntFullData(tmntFullDataToSave),
      ).unwrap();
      saved = true;
      markPendingChanges?.(false);

      // 2) Only create initial stage rows when making a NEW tournament
      if (newTmnt) {
        try {
          // Use squads from the *saved* object (they now have DB ids)
          await Promise.all(
            savedTmnt.squads.map((squad) => postInitialStageForSquad(squad.id)),
          );
        } catch {
          // the tournament IS saved; staying here and saving again would
          // create a second copy, so return to the list on close
          setGoToListOnClose(true);
          setErrModalObj({
            show: true,
            title: cannotSaveTitle,
            message: "Tournament saved, but squad stage could not be initialized.",
            id: initModalObj.id,
          });
          return;
        }
      }

      // 3) show success modal
      setGoToListOnClose(true);
      setErrModalObj({
        show: true,
        title: "Tournament Saved",
        message: `Tournament: ${tmnt.tmnt_name} saved.`,
        id: initModalObj.id,
      });
    } catch (err: unknown) {
      const errorType = (err as { errorType?: ioDataError } | null | undefined)
        ?.errorType;
      const msgMap = {
        [ioDataError.TMNT]: `Cannot save Tournament "${tmnt.tmnt_name}".`,
        [ioDataError.EVENTS]: `Cannot save Events.`,
        [ioDataError.DIVS]: `Cannot save Divisions.`,
        [ioDataError.SQUADS]: `Cannot save Squads.`,
        [ioDataError.LANES]: `Cannot save Lanes.`,
        [ioDataError.POTS]: `Cannot save Pots.`,
        [ioDataError.BRKTS]: `Cannot save Brackets.`,
        [ioDataError.ELIMS]: `Cannot save Eliminators.`,
      };
      const errMsg =
        msgMap[errorType as keyof typeof msgMap] ||
        "Unknown error saving Tournament.";
      setErrModalObj({
        show: true,
        title: cannotSaveTitle,
        message: errMsg,
        id: initModalObj.id,
      });
    } finally {
      // nothing saved: let the user fix things and try again.
      // once saved, stay locked so it can't be saved twice.
      if (!saved) savingRef.current = false;
    }
  };
  
  const confirmedCancel = () => {
    setShowingModal(false);
    setModalObj(initModalObj); // reset modal object (hides modal)
    router.push("/user/tmnts"); // back to list of tournaments
  };

  const canceledCancel = () => {
    setShowingModal(false);
    setModalObj(initModalObj); // reset modal object (hides modal)
  };

  const handleCancel = (e: React.FormEvent) => {
    e.preventDefault();
    if (isDisabled) {
      router.push("/user/tmnts"); // back to list of tournaments
      return;
    }
    setShowingModal(true);
    setModalObj({
      show: true,
      title: `Cancel ${cancelTitle} Tournament`,
      message: `Do you want to cancel ${cancelAction} tournament?`,
      id: "0",
    }); // cancel done in confirmedCancel
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (showingModal || savingRef.current) return;
    // only save when the Save button itself was used
    if (document.activeElement && document.activeElement.id !== "saveButton") {
      return;
    }
    if (validateTmnt()) {
      savingRef.current = true;
      save();
    }
  };

  return (
    <>
      <ConfirmModal
        show={modalObj.show}
        title={modalObj.title}
        message={modalObj.message}
        onConfirm={confirmedCancel}
        onCancel={canceledCancel}
      />
      <ErrorModalMsg
        show={errModalObj.show}
        title={errModalObj.title}
        message={errModalObj.message}
        onCancel={canceledModalErr}
      />
      <WaitModal
        show={tmntSaveStatus === "saving" && !errModalObj.show}
        message="Saving..."
      />
      {/* outside of <form>, because BowlModal has its own form */}
      <BowlModal
        show={showBowlModal}
        bowl={null}
        onSaved={handleBowlAdded}
        onCancel={() => setShowBowlModal(false)}
      />
      <form>
        {showCantEdit && (
          <div className="row g-3 mb-3">
            <div className="col-md-12">
              <label className="form-label">
                Tournament has entries. Cannot be edited.
              </label>
            </div>
          </div>
        )}
        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <label htmlFor="inputTmntName" className="form-label">
              Tournament Name
            </label>
            <input
              type="text"
              className={`form-control ${tmnt.tmnt_name_err && "is-invalid"}`}
              id="inputTmntName"
              name="tmnt_name"
              value={tmnt.tmnt_name}
              maxLength={maxTmntNameLength}
              onChange={handleInputChange}
              disabled={isDisabled}
            />
            <div className="text-danger" data-testid="dangerTmntName">
              {tmnt.tmnt_name_err}
            </div>
          </div>
          <div className="col-md-6">
            <label htmlFor="inputBowlName" className="form-label">
              Bowl Name
            </label>
            <div className="input-group">
              <select
                id="inputBowlName"
                data-testid="inputBowlName"
                name="bowl_id"
                className={`form-select ${tmnt.bowl_id_err && "is-invalid"}`}
                onChange={handleBowlSelectChange}
                value={tmnt.bowl_id === "" ? "Choose..." : tmnt.bowl_id}
                disabled={isDisabled}
              >
                <option disabled>Choose...</option>
                {bowlOptions}
              </select>
              {!isDisabled && (
                <button
                  type="button"
                  className="btn btn-outline-primary"
                  id="addBowlButton"
                  onClick={() => setShowBowlModal(true)}
                >
                  Add Bowl
                </button>
              )}
            </div>
            <div className="text-danger" data-testid="dangerBowlName">
              {tmnt.bowl_id_err}
            </div>
          </div>
        </div>
        <div className="row g-3 mb-3">
          <div className="col-md-3">
            <label htmlFor="inputStartDate" className="form-label">
              Start Date
            </label>
            <input
              type="date"
              className={`form-control ${tmnt.start_date_err && "is-invalid"}`}
              id="inputStartDate"
              name="start_date"
              data-testid="inputStartDate"
              value={tmnt.start_date_str}
              onBlur={handleStartDateBlur}
              onChange={handleInputChange}
              disabled={isDisabled}
            />
            <div className="text-danger" data-testid="dangerStartDate">
              {tmnt.start_date_err}
            </div>
          </div>
          <div className="col-md-3">
            <label htmlFor="inputEndDate" className="form-label">
              End Date
            </label>
            <input
              type="date"
              className={`form-control ${tmnt.end_date_err && "is-invalid"}`}
              id="inputEndDate"
              name="end_date"
              data-testid="inputEndDate"
              value={tmnt.end_date_str}
              onBlur={handleEndDateBlur}
              onChange={handleInputChange}
              disabled={isDisabled}
            />
            <div className="text-danger" data-testid="dangerEndDate">
              {tmnt.end_date_err}
            </div>
          </div>
          {showSaveAndCancel ? (
            <div className="col-md-6 d-flex justify-content-center align-items-center">
              <button
                className="btn btn-success me-2"
                onClick={handleSave}
                id="saveButton"
                disabled={isDisabled}
              >
                Save Tournament
              </button>
              <button
                className="btn btn-danger"
                onClick={handleCancel}
                id="cancelButton"
              >
                Cancel
              </button>
            </div>
          ) : null}
        </div>
        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <input
              type="checkbox"
              name="max300CheckBox"
              id="max300CheckBox"
              data-testid="max300CheckBox"
              className="form-check-input"
              checked={tmnt.max_score_300}
              onChange={handleMax300Change}
              disabled={isDisabled}
            />
            <label htmlFor="max300CheckBox" className="form-check-label">
              &nbsp;&nbsp;Maximum score with Handicap 300
            </label>
          </div>
        </div>
        <Accordion>
          <AccordionItem eventKey="events">
            <Accordion.Header
              className={eventAcdnErr.errClassName}
              data-testid="eventsAcdnHeader"
            >
              Events - {events.length}
              {eventAcdnErr.message}
            </Accordion.Header>
            <Accordion.Body data-testid="eventAcdn">
              <OneToNEvents
                events={events}
                setEvents={setEvents}
                squads={squads}
                setSquads={setSquads}
                setAcdnErr={setEventAcdnErr}
                isDisabled={isDisabled}
                markPendingChanges={markPendingChanges}
              />
            </Accordion.Body>
          </AccordionItem>
        </Accordion>
        <Accordion>
          <AccordionItem eventKey="divs">
            <Accordion.Header
              className={divAcdnErr.errClassName}
              data-testid="divsAcdnHeader"
            >
              Divisions - {divs.length}
              {divAcdnErr.message}
            </Accordion.Header>
            <Accordion.Body>
              <OneToNDivs
                divs={divs}
                setDivs={setDivs}
                pots={pots}
                brkts={brkts}
                elims={elims}
                setAcdnErr={setDivAcdnErr}
                isDisabled={isDisabled}
                markPendingChanges={markPendingChanges}
              />
            </Accordion.Body>
          </AccordionItem>
        </Accordion>
        <Accordion>
          <AccordionItem eventKey="squads">
            <Accordion.Header
              className={squadAcdnErr.errClassName}
              data-testid="squadsAcdnHeader"
            >
              Squads - {squads.length}
              {squadAcdnErr.message}
            </Accordion.Header>
            <Accordion.Body>
              <OneToNSquads
                squads={squads}
                setSquads={setSquads}
                lanes={lanes}
                setLanes={setLanes}
                events={events}
                setAcdnErr={setSquadAcdnErr}
                isDisabled={isDisabled}
                markPendingChanges={markPendingChanges}
              />
            </Accordion.Body>
          </AccordionItem>
        </Accordion>
        <Accordion>
          <AccordionItem eventKey="lanes">
            {/* <no errors in Lanes */}
            <Accordion.Header>Lanes - {getLanesTabTitle()}</Accordion.Header>
            <Accordion.Body className={styles.lanesAccordionBody}>
              <OneToNLanes
                lanes={lanes}
                setLanes={setLanes}
                squads={squads}
                isDisabled={isDisabled}
                markPendingChanges={markPendingChanges}
              />
            </Accordion.Body>
          </AccordionItem>
        </Accordion>
        <Accordion>
          <AccordionItem eventKey="pots">
            <Accordion.Header
              className={potAcdnErr.errClassName}
              data-testid="potsAcdnHeader"
            >
              Pots - {pots.length}
              {potAcdnErr.message}
            </Accordion.Header>
            <Accordion.Body>
              <ZeroToNPots
                pots={pots}
                setPots={setPots}
                divs={divs}
                squads={squads}
                setAcdnErr={setPotAcdnErr}
                setShowingModal={setShowingModal}
                isDisabled={isDisabled}
                markPendingChanges={markPendingChanges}
              />
            </Accordion.Body>
          </AccordionItem>
        </Accordion>
        <Accordion>
          <AccordionItem eventKey="brkts">
            <Accordion.Header
              className={brktAcdnErr.errClassName}
              data-testid="brktsAcdnHeader"
            >
              Brackets - {brkts.length}
              {brktAcdnErr.message}
            </Accordion.Header>
            <Accordion.Body>
              <ZeroToNBrackets
                brkts={brkts}
                setBrkts={setBrkts}
                divs={divs}
                squads={squads}
                setAcdnErr={setBrktAcdnErr}
                setShowingModal={setShowingModal}
                isDisabled={isDisabled}
                markPendingChanges={markPendingChanges}
              />
            </Accordion.Body>
          </AccordionItem>
        </Accordion>
        <Accordion>
          <AccordionItem eventKey="elims">
            <Accordion.Header
              className={elimAcdnErr.errClassName}
              data-testid="elimsAcdnHeader"
            >
              Eliminators - {elims.length}
              {elimAcdnErr.message}
            </Accordion.Header>
            <Accordion.Body>
              <ZeroToNElims
                elims={elims}
                setElims={setElims}
                divs={divs}
                squads={squads}
                setAcdnErr={setElimAcdnErr}
                setShowingModal={setShowingModal}
                isDisabled={isDisabled}
                markPendingChanges={markPendingChanges}
              />
            </Accordion.Body>
          </AccordionItem>
        </Accordion>
      </form>
    </>
  );
};

export default TmntDataForm;
