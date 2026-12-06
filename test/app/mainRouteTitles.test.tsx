// test/app/mainRouteTitles.test.tsx
// tests the titles of the top level pages in src/app
// (contact, hello, upcoming, login, register)
//
// Contact, hello, login and register are server pages, so each exports its
// own metadata. Upcoming is a client page, which cannot export metadata, so a
// small server layout next to it sets the title. All of them use pageTitle().
//
// The home page, src/app/page.tsx, sets no title: it shows the root layout's
// default title, "Bowl Tmnts DB" (tested in mainLayout.test.tsx).
//
// The results pages' titles are tested in
// test/app/results/tmnts/routeTitles.test.tsx.
import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import type { Metadata } from "next";
import { pageTitle } from "@/lib/pageTitle";

// Reading a page's metadata loads the whole page module and its imports.
// next-auth ships as ES modules Jest does not transform, so any page that
// imports @/auth (hello does) or next-auth/react would stop the test file
// from loading. The tests only read metadata, so stub them out.
jest.mock("@/auth", () => ({
  __esModule: true,
  auth: jest.fn(),
  signIn: jest.fn(),
  signOut: jest.fn(),
  handlers: {},
}));
jest.mock("next-auth/react", () => ({
  __esModule: true,
  signIn: jest.fn(),
  signOut: jest.fn(),
  useSession: jest.fn(() => ({ data: null, status: "unauthenticated" })),
  SessionProvider: ({ children }: { children: React.ReactNode }) => children,
}));
// next/server builds NextRequest on the browser's Request class as soon as it
// loads, and jsdom has no Request, so a page that imports next/server
// (register does) would also stop the test file from loading.
jest.mock("next/server", () => ({
  __esModule: true,
  connection: jest.fn(async () => undefined),
  after: jest.fn(),
  NextResponse: {
    json: jest.fn(),
    redirect: jest.fn(),
    rewrite: jest.fn(),
    next: jest.fn(),
  },
}));

import { metadata as contactMetadata } from "@/app/contact/page";
import { metadata as helloMetadata } from "@/app/hello/page";
import { metadata as loginMetadata } from "@/app/(auth)/login/page";
import { metadata as registerMetadata } from "@/app/(auth)/register/page";
import UpcomingLayout, {
  metadata as upcomingMetadata,
} from "@/app/upcoming/layout";

// [route, metadata, title, text in the tab and history list]
const routes: [string, Metadata, string, string][] = [
  ["contact", contactMetadata, "Contact", "Bowl Tmnts DB | Contact"],
  ["hello", helloMetadata, "Hello", "Bowl Tmnts DB | Hello"],
  ["upcoming", upcomingMetadata, "Upcoming", "Bowl Tmnts DB | Upcoming"],
  ["(auth)/login", loginMetadata, "Login", "Bowl Tmnts DB | Login"],
  ["(auth)/register", registerMetadata, "Register", "Bowl Tmnts DB | Register"],
];

// the text a title shows in the tab and history list
const shownTitle = (metadata: Metadata): string => {
  const title = metadata.title;
  if (title == null || typeof title === "string" || !("absolute" in title)) {
    throw new Error("the title is not built with pageTitle()");
  }
  return title.absolute;
};

// the template passed on to any pages below this one
const templateFor = (metadata: Metadata): string | null | undefined => {
  const title = metadata.title;
  if (title == null || typeof title === "string" || !("template" in title)) {
    return undefined;
  }
  return title.template;
};

describe("top level route titles", () => {
  it.each(routes)("%s has its own title", (_route, metadata, title) => {
    expect(metadata.title).toEqual(pageTitle(title));
  });

  it.each(routes)(
    "%s shows the expected text in the tab and history list",
    (_route, metadata, _title, shown) => {
      expect(shownTitle(metadata)).toBe(shown);
    }
  );

  // a plain string title would clear the template, and any page added below
  // would lose the "Bowl Tmnts DB | " prefix
  it.each(routes)(
    "%s passes the title template on to any pages below it",
    (_route, metadata) => {
      expect(templateFor(metadata)).toBe("Bowl Tmnts DB | %s");
    }
  );

  it("gives every route a different title", () => {
    const titles = routes.map(([, metadata]) => shownTitle(metadata));
    expect(new Set(titles).size).toBe(routes.length);
  });

  it("the upcoming layout renders its page unchanged", () => {
    render(<>{UpcomingLayout({ children: <div data-testid="page">Page</div> })}</>);
    expect(screen.getByTestId("page")).toHaveTextContent("Page");
  });
});