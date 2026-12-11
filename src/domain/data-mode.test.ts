import { describe, expect, test } from "bun:test";
import { otherMode, parseDataMode } from "./data-mode";

describe("data mode", () => {
  test("only an explicit test cookie turns test mode on", () => {
    expect(parseDataMode("test")).toBe("test");
    expect(parseDataMode("live")).toBe("live");
    expect(parseDataMode(undefined)).toBe("live");
    expect(parseDataMode("TEST")).toBe("live");
  });

  test("the toggle flips between the two modes", () => {
    expect(otherMode("live")).toBe("test");
    expect(otherMode("test")).toBe("live");
  });
});
