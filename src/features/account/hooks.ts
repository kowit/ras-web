"use client";

import { useSessionStore } from "@/stores/session-store";

export const useAccountProfile = () => ({
  username: useSessionStore((state) => state.username) ?? "",
});

export const useProfileForm = () => {
  const username = useSessionStore((state) => state.username) ?? "";
  const email = useSessionStore((state) => state.email);
  const notice = useSessionStore((state) => state.emailNotice);
  const saveEmail = useSessionStore((state) => state.saveEmail);
  return {
    username,
    email,
    notice,
    submit: (form: FormData) => saveEmail(String(form.get("email") ?? "")),
  };
};

export const useSecurityForm = () => ({
  notice: useSessionStore((state) => state.passwordNotice),
  submit: useSessionStore((state) => state.changePassword),
});
