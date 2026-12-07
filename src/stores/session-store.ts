import { create } from "zustand";
import { persist } from "zustand/middleware";
import { savedInBrowser } from "@/lib/persist";

type SessionState = {
  username: string | null;
  email: string;
  emailNotice: string | null;
  passwordNotice: string | null;
  signIn: (username: string) => void;
  signOut: () => void;
  saveEmail: (email: string) => void;
  changePassword: () => void;
};

const SIGNED_OUT = {
  username: null,
  email: "",
  emailNotice: null,
  passwordNotice: null,
};

/** Who is signed in. The shell accepts any username: there is no API yet. */
export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      ...SIGNED_OUT,
      signIn: (username) => set({ ...SIGNED_OUT, username: username.trim() }),
      signOut: () => set(SIGNED_OUT),
      saveEmail: (email) => set({ email, emailNotice: "Account updated." }),
      changePassword: () => set({ passwordNotice: "Password updated." }),
    }),
    savedInBrowser("session", ({ username, email }) => ({ username, email })),
  ),
);
