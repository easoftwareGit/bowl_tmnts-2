"use client";

import React, { useState } from "react";
import { useDispatch } from "react-redux";
import Alert from "react-bootstrap/Alert";
import Button from "react-bootstrap/Button";
import Col from "react-bootstrap/Col";
import Form from "react-bootstrap/Form";
import Modal from "react-bootstrap/Modal";
import Row from "react-bootstrap/Row";
import type { AppDispatch } from "@/redux/store";
import type { bowlType } from "@/lib/types/types";
import { saveBowl } from "@/redux/features/bowls/bowlsSlice";
import { blankBowl } from "@/lib/db/initVals";
import { btDbUuid } from "@/lib/uuid";
import {
  sanitizeBowl,
  validBowlName,
  validCity,
  validState,
  validUrl,
} from "@/lib/validation/bowls/validate";
import {
  maxBowlNameLemgth,
  maxCityLength,
  maxStateLength,
  maxUrlLength,
} from "@/lib/validation/constants";
import "./modal.css";

type bowlField = "bowl_name" | "city" | "state" | "url";
type bowlErrors = Partial<Record<bowlField, string>>;

const fields: {
  name: bowlField;
  label: string;
  columns: number; // width of the field: 12 is the full width of the form
  maxLength: number;
  isValid: (value: string) => boolean;
  invalidMsg: string;
}[] = [
  {
    name: "bowl_name",
    label: "Bowl Name",
    columns: 12,
    maxLength: maxBowlNameLemgth,
    isValid: validBowlName,
    invalidMsg: "Bowl Name is not valid.",
  },
  {
    name: "city",
    label: "City",
    columns: 8,
    maxLength: maxCityLength,
    isValid: validCity,
    invalidMsg: "City is not valid.",
  },
  {
    name: "state",
    label: "State",
    columns: 4,
    maxLength: maxStateLength,
    isValid: validState,
    invalidMsg: "State is not valid.",
  },
  {
    name: "url",
    label: "Web Page",
    columns: 12,
    maxLength: maxUrlLength,
    isValid: (value) => /^https?:\/\//i.test(value) && validUrl(value),
    invalidMsg: "Enter the full address, like https://www.mybowl.com",
  },
];

/**
 * checks all fields
 *
 * @param {bowlType} bowl - bowl to check
 * @returns {bowlErrors} - error message for each invalid field; {} if all valid
 */
const getErrors = (bowl: bowlType): bowlErrors => {
  const errors: bowlErrors = {};
  fields.forEach(({ name, label, isValid, invalidMsg }) => {
    const value = bowl[name].trim();
    if (!value) {
      errors[name] = `${label} is required.`;
    } else if (!isValid(value)) {
      errors[name] = invalidMsg;
    }
  });
  return errors;
};

interface BowlModalProps {
  show: boolean;
  bowl: bowlType | null; // bowl to edit, or null to add a new bowl
  onSaved: (bowl: bowlType) => void;
  onCancel: () => void;
}

/**
 * The form inside the modal. The modal only renders it while open, so it
 * starts over with new state each time.
 * 
 * <Omit<BowlModalProps, "show"> represents the props for the form inside the 
 * modal, excluding the "show" prop which is controlled by the modal itself.
 */
const BowlModalForm: React.FC<Omit<BowlModalProps, "show">> = ({
  bowl,
  onSaved,
  onCancel,
}) => {
  const dispatch = useDispatch<AppDispatch>();

  const [title] = useState(bowl ? "Edit Bowl" : "Add Bowl");
  const [formData, setFormData] = useState<bowlType>(
    () => bowl ?? { ...blankBowl, id: btDbUuid("bwl") } 
  );
  const [errors, setErrors] = useState<bowlErrors>({});
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setSaveError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // don't also submit a form that this modal was opened from
    e.stopPropagation();

    const foundErrors = getErrors(formData);
    setErrors(foundErrors);
    if (Object.keys(foundErrors).length > 0) return;

    setSaving(true);
    try {
      const saved = await dispatch(saveBowl(sanitizeBowl(formData))).unwrap();
      onSaved(saved);
    } catch (err) {
      // the server's message, such as "A bowl with this name... already exists."
      const message = (err as { message?: string })?.message;
      setSaveError(message || "The bowl could not be saved.");
      setSaving(false);
    }
  };

  return (
    <Form noValidate onSubmit={handleSubmit}>
      <Modal.Header closeButton={!saving}>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {saveError && <Alert variant="danger">{saveError}</Alert>}
        <Row className="g-3">
          {fields.map(({ name, label, columns, maxLength }, i) => (
            <Form.Group
              key={name}
              as={Col}
              xs={columns}
              controlId={`bowl_${name}`}
            >
              <Form.Label>{label}</Form.Label>
              <Form.Control
                type="text"
                name={name}
                value={formData[name]}
                maxLength={maxLength}
                autoFocus={i === 0}
                disabled={saving}
                isInvalid={!!errors[name]}
                aria-invalid={!!errors[name]}
                aria-describedby={
                  errors[name] ? `bowl_${name}_error` : undefined
                }
                onChange={handleChange}
              />
              <Form.Control.Feedback type="invalid" id={`bowl_${name}_error`}>
                {errors[name]}
              </Form.Control.Feedback>
            </Form.Group>
          ))}
        </Row>
      </Modal.Body>
      <Modal.Footer>
        <Button
          type="submit"
          className="me-2"
          variant="success"
          disabled={saving}
        >
          {saving ? "Saving..." : "Save"}
        </Button>
        <Button variant="danger" disabled={saving} onClick={onCancel}>
          Cancel
        </Button>
      </Modal.Footer>
    </Form>
  );
};

/**
 * Modal to add or edit one bowl. Saves the bowl to the database.
 */
const BowlModal: React.FC<BowlModalProps> = ({
  show,
  bowl,
  onSaved,
  onCancel,
}) => (
  <Modal
    show={show}
    onHide={onCancel}
    backdrop="static" // a click outside the modal doesn't lose what was typed
    data-testid="modalBowl"
    aria-label="Bowl"
  >
    <BowlModalForm bowl={bowl} onSaved={onSaved} onCancel={onCancel} />
  </Modal>
);

export default BowlModal;
