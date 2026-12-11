import { describe, expect, mock, test } from "bun:test";
import {
  CURRENT_PASSWORD_INCORRECT,
  NEW_PASSWORD_REQUIRED,
  type PasswordChangePorts,
  runPasswordChange,
} from "./account";

const ports = (currentOk: boolean, updateError: string | null = null) => {
  const update = mock(async (_: string) => updateError);
  const checkCurrent = mock(async (_: string) => currentOk);
  return { checkCurrent, update } satisfies PasswordChangePorts;
};

describe("runPasswordChange", () => {
  test("a wrong current password is rejected and nothing is saved", async () => {
    const p = ports(false);
    expect(
      await runPasswordChange(
        { currentPassword: "old", newPassword: "new" },
        p,
      ),
    ).toEqual({ ok: false, error: CURRENT_PASSWORD_INCORRECT });
    expect(p.checkCurrent).toHaveBeenCalledWith("old");
    expect(p.update).not.toHaveBeenCalled();
  });

  test("an empty current password is rejected without asking the service", async () => {
    const p = ports(true);
    expect(
      await runPasswordChange({ currentPassword: "", newPassword: "new" }, p),
    ).toEqual({ ok: false, error: CURRENT_PASSWORD_INCORRECT });
    expect(p.checkCurrent).not.toHaveBeenCalled();
    expect(p.update).not.toHaveBeenCalled();
  });

  test("the current password is checked before the new one is required", async () => {
    expect(
      await runPasswordChange(
        { currentPassword: "old", newPassword: "" },
        ports(false),
      ),
    ).toEqual({ ok: false, error: CURRENT_PASSWORD_INCORRECT });
    const p = ports(true);
    expect(
      await runPasswordChange({ currentPassword: "old", newPassword: "" }, p),
    ).toEqual({ ok: false, error: NEW_PASSWORD_REQUIRED });
    expect(p.update).not.toHaveBeenCalled();
  });

  test("the right current password saves the new one", async () => {
    const p = ports(true);
    expect(
      await runPasswordChange(
        { currentPassword: "old", newPassword: "new" },
        p,
      ),
    ).toEqual({ ok: true });
    expect(p.update).toHaveBeenCalledWith("new");
  });

  test("the service's own refusal is passed on", async () => {
    expect(
      await runPasswordChange(
        { currentPassword: "old", newPassword: "x" },
        ports(true, "Password should be at least 6 characters."),
      ),
    ).toEqual({
      ok: false,
      error: "Password should be at least 6 characters.",
    });
  });
});
