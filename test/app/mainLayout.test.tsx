// test/app/mainLayout.test.tsx
// tests src/app/layout.tsx
import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

// ---------- mocks ----------

// next/font/google -> Inter() normally runs Next font loader logic.
// We just need a stable className string.
jest.mock("next/font/google", () => ({
  Inter: () => ({ className: "inter-mock-class" }),
}));

// auth() reads the session from the request cookie; the real module pulls
// in Prisma and NextAuth, so the test controls what it returns
jest.mock("@/auth", () => ({
  __esModule: true,
  auth: jest.fn(),
}));

// Providers wrapper: transparent (renders children), and shows whether it
// was given a session so the test can check what the layout passed in
jest.mock("@/app/providers", () => ({
  __esModule: true,
  Providers: jest.fn(
    ({
      children,
      session,
    }: {
      children: React.ReactNode;
      session: unknown;
    }) => (
      <div
        data-testid="ProvidersMock"
        data-has-session={String(session != null)}
      >
        {children}
      </div>
    )
  ),
}));

jest.mock("@/redux/provider", () => ({
  __esModule: true,
  ReduxProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="ReduxProviderMock">{children}</div>
  ),
}));

// Navbar: don't pull in next-auth, routing, etc. for layout test
jest.mock("@/components/navBar/eaNavbar", () => ({
  __esModule: true,
  default: () => <nav data-testid="EaNavbarMock">EaNavbar</nav>,
}));

// Bootstrap Container wrapper
jest.mock("@/components/bootstrap", () => ({
  __esModule: true,
  Container: ({
    children,
    fluid,
    className,
  }: {
    children: React.ReactNode;
    fluid?: boolean;
    className?: string;
  }) => (
    <div
      data-testid="ContainerMock"
      data-fluid={String(!!fluid)}
      className={className}
    >
      {children}
    </div>
  ),
}));

// Import AFTER mocks, so it uses the mocks, not the real components
import RootLayout, { metadata } from "@/app/layout";
import { auth } from "@/auth";
import { Providers } from "@/app/providers";
import type { Session } from "next-auth";

// auth() is overloaded (it is also middleware), so type the mock as the
// plain "get the session" call the layout makes
const mockedAuth = auth as unknown as jest.Mock<Promise<Session | null>, []>;
const mockedProviders = jest.mocked(Providers);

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

type BodyElement = React.ReactElement<{
  className?: string;
  children: React.ReactNode;
}>;
type HtmlElement = React.ReactElement<{
  lang?: string;
  "data-scroll-behavior"?: string;
  children: BodyElement;
}>;

/**
 * RootLayout is an async server component that returns
 * <html><body>...</body></html>. RTL always renders into a <div>, and <html>
 * inside <div> is invalid DOM nesting (React logs a console.error). So we
 * await it, inspect the <html>/<body> elements as React elements and only
 * mount what is inside <body>.
 */
async function renderLayout(
  children: React.ReactNode = <div data-testid="ChildContent">Hello</div>
) {
  const html = (await RootLayout({ children })) as HtmlElement;
  const { children: body } = html.props;
  const { children: bodyContent } = body.props;
  const utils = render(<>{bodyContent}</>);
  return { html, body, ...utils };
}

describe("RootLayout (src/app/layout.tsx)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedAuth.mockResolvedValue(mockSession);
  });

  it("exports expected metadata", () => {
    expect(metadata.title).toEqual({
      default: "Bowl Tmnts DB",
      template: "Bowl Tmnts DB | %s",
    });
    expect(metadata.description).toBe("Bowling Tournaments Database");
  });

  describe("session", () => {
    // RootLayout reads the session on the server so the navbar knows the user
    // on the first render. This makes every route dynamic (it reads cookies).

    it("is async, because it reads the session on the server", () => {
      const result = RootLayout({ children: <div /> });
      expect(result).toBeInstanceOf(Promise);
    });

    it("reads the session with auth() once per render", async () => {
      await renderLayout();
      expect(mockedAuth).toHaveBeenCalledTimes(1);
    });

    it("passes the logged in user's session to Providers", async () => {
      await renderLayout();
      expect(screen.getByTestId("ProvidersMock")).toHaveAttribute(
        "data-has-session",
        "true"
      );
      expect(mockedProviders.mock.lastCall?.[0].session).toBe(mockSession);
    });

    it("passes null to Providers when no one is logged in", async () => {
      mockedAuth.mockResolvedValue(null);
      await renderLayout();
      expect(screen.getByTestId("ProvidersMock")).toHaveAttribute(
        "data-has-session",
        "false"
      );
      expect(mockedProviders.mock.lastCall?.[0].session).toBeNull();
    });

    it("still renders the navbar and the page when no one is logged in", async () => {
      mockedAuth.mockResolvedValue(null);
      await renderLayout();
      expect(screen.getByTestId("EaNavbarMock")).toBeInTheDocument();
      expect(screen.getByTestId("ChildContent")).toHaveTextContent("Hello");
    });
  });

  it("sets html lang and the Inter font class on body", async () => {
    const { html, body } = await renderLayout();
    expect(html.type).toBe("html");
    expect(html.props.lang).toBe("en");
    expect(html.props["data-scroll-behavior"]).toBe("smooth");
    expect(body.type).toBe("body");
    expect(body.props.className).toBe("inter-mock-class");
  });

  it("nests Providers > ReduxProvider > (navbar + main)", async () => {
    await renderLayout();
    const providers = screen.getByTestId("ProvidersMock");
    const redux = screen.getByTestId("ReduxProviderMock");
    const navbar = screen.getByTestId("EaNavbarMock");
    const main = screen.getByRole("main");

    expect(providers).toContainElement(redux);
    expect(redux).toContainElement(navbar);
    expect(redux).toContainElement(main);
    // Navbar sits outside main
    expect(main).not.toContainElement(navbar);
  });

  it("renders a single main landmark with the expected test id", async () => {
    await renderLayout();
    const main = screen.getByRole("main");
    expect(main).toBe(screen.getByTestId("main"));
    expect(screen.getAllByRole("main")).toHaveLength(1);
  });

  it("renders children inside a fluid Container with py-3, inside main", async () => {
    await renderLayout();
    const main = screen.getByRole("main");
    const container = screen.getByTestId("ContainerMock");
    const child = screen.getByTestId("ChildContent");

    expect(main).toContainElement(container);
    expect(container).toHaveAttribute("data-fluid", "true");
    expect(container).toHaveClass("py-3");
    expect(container).toContainElement(child);
    expect(child).toHaveTextContent("Hello");
  });

  it("renders multiple children in order", async () => {
    await renderLayout(
      <>
        <div data-testid="First">First</div>
        <div data-testid="Second">Second</div>
      </>
    );
    const container = screen.getByTestId("ContainerMock");
    expect(container).toContainElement(screen.getByTestId("First"));
    expect(container).toContainElement(screen.getByTestId("Second"));

    const texts = screen
      .getAllByText(/^(First|Second)$/)
      .map((el) => el.textContent);
    expect(texts).toEqual(["First", "Second"]);
  });
});
