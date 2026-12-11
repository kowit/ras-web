/** The current app's messages for a password change (ConstructionProject `account`). */
export const CURRENT_PASSWORD_INCORRECT = "Current password is incorrect.";
export const NEW_PASSWORD_REQUIRED = "New password is required.";
export const PASSWORD_UPDATED = "Password updated.";

export type PasswordChange = { currentPassword: string; newPassword: string };

export type PasswordChangeResult = { ok: true } | { ok: false; error: string };

/** What a password change needs from the auth service. */
export type PasswordChangePorts = {
  /** Whether the current password is the signed-in user's password. */
  checkCurrent: (currentPassword: string) => Promise<boolean>;
  /** Sets the new password; resolves to an error message, or null when it worked. */
  update: (newPassword: string) => Promise<string | null>;
};

/**
 * Changes the password in the current app's order: the current password must
 * be right first, then a new password is required, and only then is it saved.
 */
export const runPasswordChange = async (
  { currentPassword, newPassword }: PasswordChange,
  { checkCurrent, update }: PasswordChangePorts,
): Promise<PasswordChangeResult> => {
  if (currentPassword === "" || !(await checkCurrent(currentPassword)))
    return { ok: false, error: CURRENT_PASSWORD_INCORRECT };
  if (newPassword === "") return { ok: false, error: NEW_PASSWORD_REQUIRED };
  const error = await update(newPassword);
  return error === null ? { ok: true } : { ok: false, error };
};
