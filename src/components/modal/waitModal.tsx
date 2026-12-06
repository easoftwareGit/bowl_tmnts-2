"use client";

import React, { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";
import Spinner from "react-bootstrap/Spinner";

interface WaitModalProps {
  show: boolean;
  message: string;
}

const WaitModal: React.FC<WaitModalProps> = ({ show, message }) => {
  // The modal renders into document.body, which the server does not have.
  // Showing it only after the first client render keeps the server HTML
  // and the browser's first render the same, so hydration does not fail.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <Modal
      show={mounted && show}
      backdrop="static"
      keyboard={false}
      data-testid="modalWait"
      aria-label={message}
    >
      <Modal.Body>
        <div
          className="d-flex justify-content-center align-items-center gap-2"
          role="status"
        >
          <span>{message}</span>
          <Spinner animation="border" variant="primary" aria-hidden="true" />
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default WaitModal;