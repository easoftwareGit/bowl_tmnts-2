// test/lib/pageTitle.test.ts
// tests src/lib/pageTitle.ts
import { pageTitle, siteTitle, titleTemplate } from "@/lib/pageTitle";

describe("pageTitle", () => {
  it("names the site Bowl Tmnts DB", () => {
    expect(siteTitle).toBe("Bowl Tmnts DB");
  });

  it("uses 'Bowl Tmnts DB | %s' as the template", () => {
    expect(titleTemplate).toBe("Bowl Tmnts DB | %s");
  });

  it("gives the page its full title", () => {
    expect(pageTitle("Brackets - One Bracket")).toEqual(
      expect.objectContaining({ absolute: "Bowl Tmnts DB | Brackets - One Bracket" })
    );
  });

  it("passes the template on to the pages below it", () => {
    // without this, a nested layout's title would lose the prefix
    expect(pageTitle("Brackets")).toEqual(
      expect.objectContaining({ template: "Bowl Tmnts DB | %s" })
    );
  });

  it("returns exactly the absolute title and the template", () => {
    expect(pageTitle("Pots")).toEqual({
      absolute: "Bowl Tmnts DB | Pots",
      template: "Bowl Tmnts DB | %s",
    });
  });
});
