"use client";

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
    submit: (form: FormData) =>
      changeEmail(String(form.get("email") ?? "").trim()),
  };
};

export const useSecurityForm = () => {
  const changePassword = useAppStore((state) => state.changePassword);
  return {
    notice: useAppStore((state) => state.passwordNotice),
    submit: (form: FormData) =>
      changePassword(String(form.get("newPassword") ?? "")),
  };
};
