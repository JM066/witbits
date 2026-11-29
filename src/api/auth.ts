import type { AuthError, Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import type { AuthApi, AuthUser } from "./types";

const MESSAGES: Record<string, string> = {
  invalid_credentials: "Wrong email or password.",
  email_not_confirmed: "Confirm your email before logging in.",
  email_exists: "An account with this email already exists. Log in instead.",
  otp_expired: "That code is wrong or has expired.",
  weak_password: "Choose a stronger password.",
};

function toError(action: string, error: AuthError) {
  const known = MESSAGES[error.code ?? ""];
  if (known) return new Error(known, { cause: error });

  // Server-side failures (e.g. the email provider refusing to send) come back
  // as a 500 with a message like "{}", which means nothing to the user.
  if (!error.status || error.status >= 500 || /^\W*$/.test(error.message)) {
    console.error(error);
    return new Error(`Couldn't ${action} right now. Please try again later.`, {
      cause: error,
    });
  }

  return new Error(`Failed to ${action}: ${error.message}`, { cause: error });
}

async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw toError("read session", error);
  return data.session;
}

function toUser(session: Session | null): AuthUser | null {
  if (!session) return null;
  return {
    id: session.user.id,
    email: session.user.email || null,
    isAnonymous: session.user.is_anonymous ?? false,
  };
}

export const authApi: AuthApi = {
  async getCurrentUser() {
    return toUser(await getSession());
  },

  onAuthChange(callback) {
    const { data } = supabase.auth.onAuthStateChange((_event, session) =>
      callback(toUser(session)),
    );
    return () => data.subscription.unsubscribe();
  },

  async signIn(email, password) {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw toError("log in", error);
  },

  async startSignUp(email) {
    const session = await getSession();
    if (session && !session.user.is_anonymous) {
      throw new Error(
        "You're already logged in. Log out to create a new account.",
      );
    }
    if (!session) {
      const { error } = await supabase.auth.signInAnonymously();
      if (error) throw toError("sign up", error);
    }

    const { error } = await supabase.auth.updateUser({ email });
    if (error) throw toError("sign up", error);
  },

  // Supabase only accepts a password once the email is verified. The code is
  // single-use, so a retry after a failed password step skips verification.
  async completeSignUp(email, code, password) {
    const session = await getSession();
    const verified =
      session?.user.email === email && !session.user.is_anonymous;

    if (!verified) {
      const { error } = await supabase.auth.verifyOtp({
        email,
        token: code,
        type: "email_change",
      });
      if (error) throw toError("verify code", error);
    }

    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw toError("set password", error);
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw toError("log out", error);
  },
};
