// test/app/results/tmnts/routeTitles.test.tsx
// tests the title layouts under src/app/results/tmnt/[tmntId]/
//
// Each route's page is a client component, which cannot export metadata, so a
// small server layout next to it sets the title. The root layout's template
// ("Bowl Tmnts DB | %s") turns each title into the text shown in the browser
// tab and in the back button's history list.
import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import type { Metadata } from "next";
import { pageTitle } from "@/lib/pageTitle";

import { metadata as rootMetadata } from "@/app/layout";
import SelectTmntLayout, {
  metadata as selectMetadata
} from "@/app/results/layout";
import TmntResultsHomeLayout, {
  metadata as homeMetadata,
} from "@/app/results/tmnt/[tmntId]/home/layout";
import ContactDirectorLayout, {
  metadata as contactMetadata,
} from "@/app/results/tmnt/[tmntId]/contact/layout";
import PlayersLayout, {
  metadata as playersMetadata,
} from "@/app/results/tmnt/[tmntId]/players/layout";
import StandingsLayout, {
  metadata as standingsMetadata,
} from "@/app/results/tmnt/[tmntId]/standings/layout";
import StandingsPlayerLayout, {
  metadata as standingsPlayerMetadata,
} from "@/app/results/tmnt/[tmntId]/standings/div/[divId]/player/[playerId]/layout";
import BracketsLayout, {
  metadata as bracketsMetadata,
} from "@/app/results/tmnt/[tmntId]/brackets/layout";
import BracketsPayoutsLayout, {
  metadata as payoutsMetadata,
} from "@/app/results/tmnt/[tmntId]/brackets/payouts/layout";
import BracketsPlayerLayout, {
  metadata as bracketsPlayerMetadata,
} from "@/app/results/tmnt/[tmntId]/brackets/player/[playerId]/layout";
import OneBracketLayout, {
  metadata as oneBracketMetadata,
} from "@/app/results/tmnt/[tmntId]/brackets/oneBrkt/[oneBrktId]/layout";
import PotsLayout, {
  metadata as potsMetadata,
} from "@/app/results/tmnt/[tmntId]/pots/layout";
import ElimsLayout, {
  metadata as elimsMetadata,
} from "@/app/results/tmnt/[tmntId]/elims/layout";

// the root layout imports these; they are not needed to read its metadata
jest.mock("next/font/google", () => ({
  Inter: () => ({ className: "inter-mock-class" }),
}));
jest.mock("@/auth", () => ({ __esModule: true, auth: jest.fn() }));
jest.mock("@/app/providers", () => ({ __esModule: true, Providers: jest.fn() }));
jest.mock("@/redux/provider", () => ({ __esModule: true, ReduxProvider: jest.fn() }));
jest.mock("@/components/navBar/eaNavbar", () => ({ __esModule: true, default: jest.fn() }));
jest.mock("@/components/bootstrap", () => ({ __esModule: true, Container: jest.fn() }));

type TitleLayout = (props: { children: React.ReactNode }) => React.ReactNode;

// [route, layout, metadata, title, text in the tab and history list]
const routes: [string, TitleLayout, Metadata, string, string][] = [
  ["select", SelectTmntLayout, selectMetadata, "Select tournament for results", "Bowl Tmnts DB | Select tournament for results"],
  ["home", TmntResultsHomeLayout, homeMetadata, "Results - Home", "Bowl Tmnts DB | Results - Home"],
  ["contact", ContactDirectorLayout, contactMetadata, "Contact Director", "Bowl Tmnts DB | Contact Director"],
  ["players", PlayersLayout, playersMetadata, "Players", "Bowl Tmnts DB | Players"],
  ["standings", StandingsLayout, standingsMetadata, "Standings", "Bowl Tmnts DB | Standings"],
  ["standings/div/player", StandingsPlayerLayout, standingsPlayerMetadata, "Standings - Player", "Bowl Tmnts DB | Standings - Player"],
  ["brackets", BracketsLayout, bracketsMetadata, "Brackets", "Bowl Tmnts DB | Brackets"],
  ["brackets/payouts", BracketsPayoutsLayout, payoutsMetadata, "Brackets - Payouts", "Bowl Tmnts DB | Brackets - Payouts"],
  ["brackets/player", BracketsPlayerLayout, bracketsPlayerMetadata, "Brackets - Player", "Bowl Tmnts DB | Brackets - Player"],
  ["brackets/oneBrkt", OneBracketLayout, oneBracketMetadata, "Brackets - One Bracket", "Bowl Tmnts DB | Brackets - One Bracket"],
  ["pots", PotsLayout, potsMetadata, "Pots", "Bowl Tmnts DB | Pots"],
  ["elims", ElimsLayout, elimsMetadata, "Elims", "Bowl Tmnts DB | Elims"],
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

describe("results route titles", () => {
  it("the root layout titles pages as 'Bowl Tmnts DB | <title>'", () => {
    expect(rootMetadata.title).toEqual({
      default: "Bowl Tmnts DB",
      template: "Bowl Tmnts DB | %s",
    });
  });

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
  it.each(routes)("%s passes the title template on to the pages below it", (_route, _layout, metadata) => {
    expect(templateFor(metadata)).toBe("Bowl Tmnts DB | %s");
  });

  it("gives every route a different title", () => {
    const titles = routes.map(([, , metadata]) => shownTitle(metadata));
    expect(new Set(titles).size).toBe(routes.length);
  });

  it.each(routes)("%s layout renders its page unchanged", (_route, Layout) => {
    render(<>{Layout({ children: <div data-testid="page">Page</div> })}</>);
    expect(screen.getByTestId("page")).toHaveTextContent("Page");
  });
});
