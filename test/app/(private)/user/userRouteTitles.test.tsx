// test/app/user/userRouteTitles.test.tsx
// tests the titles of the pages under src/app/(private)/user
//
// acctInfo is a server page, so it exports its own metadata. tmnts is a
// client page, which cannot export metadata, so a small server layout next to
// it sets the title. Both use pageTitle().
//
// Other title tests:
//   test/app/mainRouteTitles.test.tsx               (top level pages)
//   test/app/results/tmnts/routeTitles.test.tsx     (results pages)
//   test/app/dataEntry/dataEntryRouteTitles.test.tsx (data entry pages)
import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import type { Metadata } from "next";
import { pageTitle } from "@/lib/pageTitle";

// Reading a page's metadata loads the whole page module and its imports,
// including the account forms. next-auth ships as ES modules Jest does not
// transform, and next/server needs the browser's Request class, which jsdom
// does not have, so either would stop the test file from loading. The tests
// only read metadata, so stub them out.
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
  useSession: jest.fn(() => ({ data: null, status: "unauthenticated", update: jest.fn() })),
  SessionProvider: ({ children }: { children: React.ReactNode }) => children,
}));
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

import { metadata as acctInfoMetadata } from "@/app/(private)/user/acctInfo/page";
import UserTmntsLayout, {
  metadata as userTmntsMetadata,
} from "@/app/(private)/user/tmnts/layout";

// [route under user, metadata, title, text in the tab and history list]
const routes: [string, Metadata, string, string][] = [
  ["acctInfo", acctInfoMetadata, "Account Information", "Bowl Tmnts DB | Account Information"],
  ["tmnts", userTmntsMetadata, "User Tournaments", "Bowl Tmnts DB | User Tournaments"],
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

describe("user route titles", () => {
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

  it("the user tournaments layout renders its page unchanged", () => {
    render(<>{UserTmntsLayout({ children: <div data-testid="page">Page</div> })}</>);
    expect(screen.getByTestId("page")).toHaveTextContent("Page");
  });
});
