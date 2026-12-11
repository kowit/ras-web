import { PASSWORD_UPDATED, type PasswordChange } from "@/domain/account";
import * as account from "@/lib/supabase/account";
import { changePasswordAction } from "@/lib/supabase/account-actions";
import { addSampleProjectsAction } from "@/lib/supabase/review-actions";
import type { Slice } from "./types";

export type SessionSlice = {
  userId: string | null;
  /** The signed-in user's email address, which is also how they log in. */
  email: string;
  emailNotice: string | null;
  passwordNotice: string | null;
  /** Why the last password change was refused, as the current app words it. */
  passwordError: string | null;
  /** Each resolves to whether it worked. */
  signIn: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  changeEmail: (email: string) => Promise<void>;
  /** Resolves to whether the password was changed. */
  changePassword: (change: PasswordChange) => Promise<boolean>;
  /** Follows the Supabase session: loads the account when someone signs in. */
  followSession: (userId: string | null) => Promise<void>;
};

export const SIGNED_OUT = {
  userId: null,
  email: "",
  emailNotice: null,
  passwordNotice: null,
  passwordError: null,
};

/** Who is signed in, backed by Supabase Auth and public.users. */
export const createSessionSlice: Slice<SessionSlice> = (set, get) => {
  /** The account being loaded, so two triggers for one sign-in load it once. */
  let entering: { userId: string; done: Promise<void> } | null = null;

  const load = async (userId: string) => {
    const [user] = await Promise.all([
      account.fetchUser(userId),
      get().loadProjects(),
    ]);
    set({ ...SIGNED_OUT, userId, email: user?.email ?? "" });
  };

  const enter = (userId: string): Promise<void> => {
    if (get().userId === userId) return Promise.resolve();
    if (entering?.userId !== userId) {
      const done = load(userId).finally(() => {
        if (entering?.done === done) entering = null;
      });
      entering = { userId, done };
    }
    return entering.done;
  };

  const leave = () => {
    entering = null;
    get().clearProjects();
    set(SIGNED_OUT);
  };

  return {
    ...SIGNED_OUT,
    signIn: async (email, password) => {
      const userId = await account.signIn(email, password);
      if (userId) await enter(userId);
      return userId !== null;
    },
    register: async (email, password) => {
      const userId = await account.signUp(email, password);
      if (!userId) return false;
      const samples = await addSampleProjectsAction();
      if (!samples.ok) console.error("Could not add the sample projects");
      // Load again even if the sign-in event loaded first, before the samples were in.
      await get().loadProjects();
      await enter(userId);
      return true;
    },
    signOut: async () => {
      await account.signOut();
      leave();
    },
    changeEmail: async (email) => {
      if (email !== "" && (await account.changeEmail(email)))
        set({ emailNotice: "Account updated." });
    },
    changePassword: async (change) => {
      set({ passwordNotice: null, passwordError: null });
      const result = await changePasswordAction(change);
      set(
        result.ok
          ? { passwordNotice: PASSWORD_UPDATED }
          : { passwordError: result.error },
      );
      return result.ok;
    },
    followSession: async (userId) => {
      if (userId) await enter(userId);
      else if (get().userId !== null) leave();
    },
  };
};
