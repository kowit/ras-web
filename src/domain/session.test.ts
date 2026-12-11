import { describe, expect, test } from "bun:test";
import { authRedirect } from "./session";

describe("authRedirect", () => {
  test("visitors on workspace pages go to Login and come back", () => {
    expect(authRedirect("/projects", null, false)).toBe(
      "/login?next=%2Fprojects",
    );
    expect(authRedirect("/projects/abc", null, false)).toBe(
      "/login?next=%2Fprojects%2Fabc",
    );
    expect(authRedirect("/account", null, false)).toBe(
      "/login?next=%2Faccount",
    );
  });

  test("visitors may see the landing, Login and Register", () => {
    for (const path of ["/", "/login", "/register"]) {
      expect(authRedirect(path, null, false)).toBeNull();
    }
  });

  test("signed-in users skip the visitor pages", () => {
    expect(authRedirect("/", null, true)).toBe("/projects");
    expect(authRedirect("/register", null, true)).toBe("/projects");
    expect(authRedirect("/login", null, true)).toBe("/projects");
    expect(authRedirect("/login", "/account", true)).toBe("/account");
    expect(authRedirect("/login", "//evil.example", true)).toBe("/projects");
  });

  test("signed-in users reach workspace pages, and look-alike paths are not guarded", () => {
    expect(authRedirect("/projects", null, true)).toBeNull();
    expect(authRedirect("/projectsx", null, false)).toBeNull();
  });
});
