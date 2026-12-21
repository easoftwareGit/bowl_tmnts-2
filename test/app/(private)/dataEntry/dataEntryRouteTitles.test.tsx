// test/app/dataEntry/dataEntryRouteTitles.test.tsx
// tests the title layouts under src/app/(private)/dataEntry
//
// The tests only import the layouts, not the pages. The only mock needed is
// PrizeFundIdLayout, which the div, elim and pot prize fund layouts use.
//
// Other title tests:
//   test/app/mainRouteTitles.test.tsx           (top level pages)
//   test/app/results/tmnts/routeTitles.test.tsx (results pages)
import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import type { Metadata } from "next";
import { pageTitle } from "@/lib/pageTitle";

import EditPlayersLayout, {
  metadata as editPlayersMetadata,
} from "@/app/(private)/dataEntry/[tmntId]/editPlayers/layout";
import EditTmntLayout, {
  metadata as editTmntMetadata,
} from "@/app/(private)/dataEntry/[tmntId]/editTmnt/layout";
import DivPrizeFundLayout, {
  metadata as divPrizeFundMetadata,
} from "@/app/(private)/dataEntry/[tmntId]/prizeFund/div/[divId]/layout";
import ElimPrizeFundLayout, {
  metadata as elimPrizeFundMetadata,
} from "@/app/(private)/dataEntry/[tmntId]/prizeFund/elim/[elimId]/layout";
import PotPrizeFundLayout, {
  metadata as potPrizeFundMetadata,
} from "@/app/(private)/dataEntry/[tmntId]/prizeFund/pot/[potId]/layout";
import RunTmntLayout, {
  metadata as runTmntMetadata,
} from "@/app/(private)/dataEntry/[tmntId]/runTmnt/layout";
import ScoresLayout, {
  metadata as scoresMetadata,
} from "@/app/(private)/dataEntry/[tmntId]/scores/[squadId]/layout";
import NewTmntLayout, {
  metadata as newTmntMetadata,
} from "@/app/(private)/dataEntry/newTmnt/layout";

// The div, elim and pot layouts wrap their page in PrizeFundIdLayout, which
// uses useRouter() and useParams(). Those need a running Next.js app, so it is
// replaced here with a component that only renders its children.
jest.mock(
  "@/app/(private)/dataEntry/[tmntId]/prizeFund/prizeFundIdLayout",
  () => ({
    __esModule: true,
    default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  })
);

type TitleLayout = (props: { children: React.ReactNode }) => React.ReactNode;

// [route under dataEntry, layout, metadata, title, text in the tab and history list]
const routes: [string, TitleLayout, Metadata, string, string][] = [
  ["[tmntId]/editPlayers", EditPlayersLayout, editPlayersMetadata, "Edit Players", "Bowl Tmnts DB | Edit Players"],
  ["[tmntId]/editTmnt", EditTmntLayout, editTmntMetadata, "Edit Tournament", "Bowl Tmnts DB | Edit Tournament"],
  ["[tmntId]/prizeFund/div", DivPrizeFundLayout, divPrizeFundMetadata, "Division Prize Fund", "Bowl Tmnts DB | Division Prize Fund"],
  ["[tmntId]/prizeFund/elim", ElimPrizeFundLayout, elimPrizeFundMetadata, "Eliminator Prize Fund", "Bowl Tmnts DB | Eliminator Prize Fund"],
  ["[tmntId]/prizeFund/pot", PotPrizeFundLayout, potPrizeFundMetadata, "Pot Prize Fund", "Bowl Tmnts DB | Pot Prize Fund"],
  ["[tmntId]/runTmnt", RunTmntLayout, runTmntMetadata, "Run Tournament", "Bowl Tmnts DB | Run Tournament"],
  ["[tmntId]/scores/[squadId]", ScoresLayout, scoresMetadata, "Scores", "Bowl Tmnts DB | Scores"],
  ["newTmnt", NewTmntLayout, newTmntMetadata, "New Tournament", "Bowl Tmnts DB | New Tournament"],
];

// the text a layout's title shows in the tab and history list
const shownTitle = (metadata: Metadata): string => {
  const title = metadata.title;
  if (title == null || typeof title === "string" || !("absolute" in title)) {
    throw new Error("the layout's title is not built with pageTitle()");
  }
  return title.absolute;
};

// the template a layout passes on to the pages below it
const templateFor = (metadata: Metadata): string | null | undefined => {
  const title = metadata.title;
  if (title == null || typeof title === "string" || !("template" in title)) {
    return undefined;
  }
  return title.template;
};

describe("data entry route titles", () => {
  it.each(routes)("%s has its own title", (_route, _layout, metadata, title) => {
    expect(metadata.title).toEqual(pageTitle(title));
  });

  it.each(routes)(
    "%s shows the expected text in the tab and history list",
    (_route, _layout, metadata, _title, shown) => {
      expect(shownTitle(metadata)).toBe(shown);
    }
  );

  // a plain string title would clear the template, and the pages below the
  // layout would lose the "Bowl Tmnts DB | " prefix
  it.each(routes)(
    "%s passes the title template on to the pages below it",
    (_route, _layout, metadata) => {
      expect(templateFor(metadata)).toBe("Bowl Tmnts DB | %s");
    }
  );

  it("gives every route a different title", () => {
    const titles = routes.map(([, , metadata]) => shownTitle(metadata));
    expect(new Set(titles).size).toBe(routes.length);
  });

  it.each(routes)("%s layout renders its page unchanged", (_route, Layout) => {
    render(<>{Layout({ children: <div data-testid="page">Page</div> })}</>);
    expect(screen.getByTestId("page")).toHaveTextContent("Page");
  });
});
