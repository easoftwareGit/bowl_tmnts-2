// test/app/components/modal/waitModal.test.tsx
// tests src/components/modal/waitModal.tsx
import React, { act } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import WaitModal from "@/components/modal/waitModal";

describe("WaitModal", () => {
  it("renders a visible dialog when show is true", () => {
    render(<WaitModal show={true} message="Loading..." />);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeVisible();
    expect(dialog).toContainElement(screen.getByTestId("modalWait"));
  });

  it("renders nothing when show is false", () => {
    render(<WaitModal show={false} message="Loading..." />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByTestId("modalWait")).not.toBeInTheDocument();
  });

  it("shows the message inside a status region", () => {
    render(<WaitModal show={true} message="Saving tournament..." />);

    expect(screen.getByRole("status")).toHaveTextContent("Saving tournament...");
  });

  it("labels the dialog with the message", () => {
    render(<WaitModal show={true} message="Saving tournament..." />);

    expect(
      screen.getByRole("dialog", { name: "Saving tournament..." })
    ).toBeInTheDocument();
  });

  it("appears when show changes from false to true", () => {
    const { rerender } = render(<WaitModal show={false} message="Loading..." />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    rerender(<WaitModal show={true} message="Loading..." />);
    expect(screen.getByRole("dialog")).toBeVisible();
  });

  it("closes when show changes from true to false", async () => {
    const { rerender } = render(<WaitModal show={true} message="Loading..." />);
    expect(screen.getByRole("dialog")).toBeVisible();

    rerender(<WaitModal show={false} message="Loading..." />);

    // react-bootstrap removes the dialog after its fade-out transition
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    );
  });

  it("cannot be dismissed by clicking outside or pressing Escape", async () => {
    const user = userEvent.setup();
    render(<WaitModal show={true} message="Loading..." />);

    // Clicking the dialog container itself (outside the body content) is a backdrop click
    await user.click(screen.getByRole("dialog"));
    expect(screen.getByRole("dialog")).toBeVisible();

    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBeVisible();
  });

  describe("hydration (page rendered on the server, then in the browser)", () => {
    // The server has no document.body, so it renders nothing for the modal:
    // the server HTML for WaitModal is empty. The browser's first render
    // must match that, or React reports "Hydration failed".
    let container: HTMLDivElement;
    let root: Root | undefined;

    beforeEach(() => {
      container = document.createElement("div");
      document.body.appendChild(container);
      root = undefined;
    });

    afterEach(async () => {
      await act(async () => {
        root?.unmount();
      });
      container.remove();
    });

    const hydrate = async (show: boolean, onRecoverableError: jest.Mock) => {
      await act(async () => {
        root = hydrateRoot(
          container,
          <WaitModal show={show} message="Loading..." />,
          { onRecoverableError },
        );
      });
    };

    it("hydrates without a mismatch when show is true on the first render", async () => {
      const onRecoverableError = jest.fn();

      await hydrate(true, onRecoverableError);

      expect(onRecoverableError).not.toHaveBeenCalled();
    });

    it("shows the modal once hydration is done", async () => {
      const onRecoverableError = jest.fn();

      await hydrate(true, onRecoverableError);

      expect(screen.getByRole("dialog", { name: "Loading..." })).toBeVisible();
      expect(screen.getByRole("status")).toHaveTextContent("Loading...");
    });

    it("hydrates without a mismatch, and shows nothing, when show is false", async () => {
      const onRecoverableError = jest.fn();

      await hydrate(false, onRecoverableError);

      expect(onRecoverableError).not.toHaveBeenCalled();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });
});
