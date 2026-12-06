// test/app/providers.test.tsx
// tests src/app/providers.tsx
import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

// ---------- mocks ----------

// Capture the props Providers passes to SessionProvider.
// The wrapper defers the lookup, so mockSessionProvider is initialized by the time it's called.
const mockSessionProvider = jest.fn(
  ({ children }: { children?: React.ReactNode; session?: unknown }) => (
    <div data-testid="SessionProviderMock">{children}</div>
  )
);

jest.mock("next-auth/react", () => ({
  __esModule: true,
  SessionProvider: (props: { children?: React.ReactNode; session?: unknown }) =>
    mockSessionProvider(props),
}));

// Import AFTER mocks
import { Providers } from "@/app/providers";
import type { Session } from "next-auth";

const mockSession = {
  user: {
    id: "usr_00000000000000000000000000000001",
    email: "adam@example.com",
    name: "Adam Smith",
    first_name: "Adam",
    last_name: "Smith",
    role: "DIRECTOR",
  },
  expires: "2099-01-01T00:00:00.000Z",
} as Session;

// the props of the first SessionProvider render
const firstSessionProviderProps = () => {
  const call = mockSessionProvider.mock.calls[0];
  if (!call) throw new Error("SessionProvider was not rendered");
  return call[0];
};

describe("Providers (src/app/providers.tsx)", () => {
  beforeEach(() => {
    mockSessionProvider.mockClear();
  });

  it("renders its children", () => {
    render(
      <Providers session={mockSession}>
        <div data-testid="ChildContent">Hello</div>
      </Providers>
    );
    expect(screen.getByTestId("ChildContent")).toHaveTextContent("Hello");
  });

  it("wraps children in SessionProvider", () => {
    render(
      <Providers session={mockSession}>
        <div data-testid="ChildContent">Hello</div>
      </Providers>
    );
    expect(mockSessionProvider).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("SessionProviderMock")).toContainElement(
      screen.getByTestId("ChildContent")
    );
  });

  it("passes the session from the server to SessionProvider", () => {
    // with the session passed in, useSession() knows the user on the first
    // render, so the navbar shows the name instead of a loading placeholder
    render(
      <Providers session={mockSession}>
        <div>Hello</div>
      </Providers>
    );
    expect(firstSessionProviderProps().session).toBe(mockSession);
  });

  it("passes null to SessionProvider when no one is logged in", () => {
    // null (not undefined) tells SessionProvider "logged out", so the navbar
    // shows Log In right away instead of a loading placeholder
    render(
      <Providers session={null}>
        <div data-testid="ChildContent">Hello</div>
      </Providers>
    );
    expect(firstSessionProviderProps()).toHaveProperty("session", null);
    expect(screen.getByTestId("ChildContent")).toHaveTextContent("Hello");
  });

  it("renders multiple children in order", () => {
    render(
      <Providers session={mockSession}>
        <div data-testid="First">First</div>
        <div data-testid="Second">Second</div>
      </Providers>
    );
    const wrapper = screen.getByTestId("SessionProviderMock");
    expect(wrapper).toContainElement(screen.getByTestId("First"));
    expect(wrapper).toContainElement(screen.getByTestId("Second"));

    const texts = screen
      .getAllByText(/^(First|Second)$/)
      .map((el) => el.textContent);
    expect(texts).toEqual(["First", "Second"]);
  });
});
