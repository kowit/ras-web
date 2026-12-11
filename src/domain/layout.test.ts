import { describe, expect, test } from "bun:test";
import { parseProjectLayout } from "./layout";

describe("parseProjectLayout", () => {
  test("list only when the cookie says so; grid otherwise", () => {
    expect(parseProjectLayout("list")).toBe("list");
    expect(parseProjectLayout("grid")).toBe("grid");
    expect(parseProjectLayout(undefined)).toBe("grid");
    expect(parseProjectLayout("LIST")).toBe("grid");
  });
});
