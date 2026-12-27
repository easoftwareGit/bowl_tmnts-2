/**
 * @jest-environment node
 */
// test/app/(private)/reports/getStandingsUrl.test.tsx
// tests for src/app/(private)/reports/getStandingsUrl.ts
//
// node has no window, so each test can set the current url itself.
// jsdom does not allow window.location to be changed.
import { getStandingsUrl } from "@/app/(private)/reports/getStandingsUrl";

const LIVE_SITE_URL = "https://bowl-tmnts-2.onrender.com";
const tmntId = "tmt_0123456789abcdef0123456789abcdef";
const standingsPath = `/results/tmnt/${tmntId}/standings`;

/** makes window.location act as if the browser is on this url */
const setCurrentUrl = (url: string) => {
  Object.defineProperty(globalThis, "window", {
    value: { location: new URL(url) },
    configurable: true,
  });
};

describe("getStandingsUrl", () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, "window");
  });

  describe("on a deployed site", () => {
    it("uses the live site when on the live site", () => {
      setCurrentUrl(`${LIVE_SITE_URL}/reports/${tmntId}`);

      expect(getStandingsUrl(tmntId)).toBe(`${LIVE_SITE_URL}${standingsPath}`);
    });

    it("uses the current site when it is on another domain", () => {
      setCurrentUrl(`https://www.example.com/reports/${tmntId}`);

      expect(getStandingsUrl(tmntId)).toBe(
        `https://www.example.com${standingsPath}`,
      );
    });

    it("drops the path, query string and hash of the current url", () => {
      setCurrentUrl("https://www.example.com/reports/other?tab=1#top");

      expect(getStandingsUrl(tmntId)).toBe(
        `https://www.example.com${standingsPath}`,
      );
    });

    it("keeps the port of the current url", () => {
      setCurrentUrl(`http://192.168.1.20:3000/reports/${tmntId}`);

      expect(getStandingsUrl(tmntId)).toBe(
        `http://192.168.1.20:3000${standingsPath}`,
      );
    });
  });

  describe("when the current url would not work on a phone", () => {
    it.each(["http://localhost:3000", "http://localhost"])(
      "uses the live site on %s",
      (localUrl) => {
        setCurrentUrl(`${localUrl}/reports/${tmntId}`);

        expect(getStandingsUrl(tmntId)).toBe(
          `${LIVE_SITE_URL}${standingsPath}`,
        );
      },
    );

    it("uses the live site on the server, where there is no window", () => {
      expect(typeof window).toBe("undefined");
      expect(getStandingsUrl(tmntId)).toBe(`${LIVE_SITE_URL}${standingsPath}`);
    });
  });

  it("puts the tournament id in the url", () => {
    expect(getStandingsUrl("tmt_1")).toBe(
      `${LIVE_SITE_URL}/results/tmnt/tmt_1/standings`,
    );
    expect(getStandingsUrl("tmt_2")).toBe(
      `${LIVE_SITE_URL}/results/tmnt/tmt_2/standings`,
    );
  });
});