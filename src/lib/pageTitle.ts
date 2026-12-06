// src/lib/pageTitle.ts
//
// Page titles for the browser tab and the back button's history list.
//
// Next.js passes a title template down only through layouts that define one:
// a layout with a plain string title ("Brackets") clears the template for the
// pages below it, so they would lose the "Bowl Tmnts DB | " prefix. pageTitle()
// gives each layout its own full title AND passes the template on, so a title
// is right however deeply its layout is nested.
import type { Metadata } from "next";

export const siteTitle = "Bowl Tmnts DB";

// a page's own title replaces %s, e.g. "Bowl Tmnts DB | Pots"
export const titleTemplate = `${siteTitle} | %s`;

/**
 * The metadata title for a layout.
 *
 * @param {string} title - the page's own title, e.g. "Brackets - Payouts"
 * @returns {Metadata["title"]} - "Bowl Tmnts DB | <title>" for this page,
 *   and the template for the pages below it
 */
export const pageTitle = (title: string): Metadata["title"] => ({
  absolute: `${siteTitle} | ${title}`,
  template: titleTemplate,
});
