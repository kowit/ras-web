"use client";

import { submitForm } from "@/lib/forms";
import { useAppStore } from "@/stores/app-store-provider";

export const useAccountProfile = () => ({
  email: useAppStore((state) => state.email),
});

export const useProfileForm = () => {
  const email = useAppStore((state) => state.email);
  const notice = useAppStore((state) => state.emailNotice);
  const changeEmail = useAppStore((state) => state.changeEmail);
  return {
    email,
    notice,
    submit: submitForm((form) =>
      changeEmail(String(form.get("email") ?? "").trim()),
    ),
  };
};

export const useSecurityForm = () => {
  const changePassword = useAppStore((state) => state.changePassword);
  return {
    notice: useAppStore((state) => state.passwordNotice),
    error: useAppStore((state) => state.passwordError),
    /** Like the current app: the fields keep what was typed after an error and clear after a change. */
    submit: submitForm(
      (form) =>
        changePassword({
          currentPassword: String(form.get("currentPassword") ?? ""),
          newPassword: String(form.get("newPassword") ?? ""),
        }),
      { clearOnSuccess: true },
    ),
  };
};
