"use client";

import {
  acceptInvite,
  AuthError,
  handleAuthCallback,
  login,
  logout,
  requestPasswordRecovery,
  signup,
  updateUser,
} from "@netlify/identity";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { OWNER_EMAIL } from "@/lib/site";

type Mode = "sign-in" | "set-password" | "signed-in";

function describe(error: unknown) {
  if (error instanceof AuthError) {
    if (error.status === 429) return "A link was sent recently. Check your inbox, or try again in 15 minutes.";
    return error.message;
  }
  return "Something went wrong. Try again.";
}

export default function AdminPanel({ signedIn }: { signedIn: boolean }) {
  const [mode, setMode] = useState<Mode>(signedIn ? "signed-in" : "sign-in");
  const [inviteToken, setInviteToken] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const handledCallback = useRef(false);

  async function run(task: () => Promise<void>) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await task();
    } catch (cause) {
      setError(describe(cause));
    } finally {
      setBusy(false);
    }
  }

  // Emailed links arrive with a one-time token in the URL hash.
  useEffect(() => {
    if (handledCallback.current || !window.location.hash) return;
    handledCallback.current = true;
    handleAuthCallback()
      .then((result) => {
        if (!result) return;
        // Always choose a new password here, including after a first confirmation:
        // it replaces any password set by someone who registered this address first.
        if (result.type === "invite") setInviteToken(result.token);
        if (["invite", "confirmation", "recovery"].includes(result.type)) setMode("set-password");
      })
      .catch(() => setError("That link has expired or was already used. Request a new one below."));
  }, []);

  function signIn(formData: FormData) {
    return run(async () => {
      try {
        await login(OWNER_EMAIL, String(formData.get("password")));
      } catch (cause) {
        if (cause instanceof AuthError && (cause.status === 400 || cause.status === 401)) {
          setError("That password didn't work. If you haven't set one yet, use the link below.");
          return;
        }
        throw cause;
      }
      window.location.href = "/posts";
    });
  }

  function sendLink() {
    return run(async () => {
      try {
        await requestPasswordRecovery(OWNER_EMAIL);
      } catch (cause) {
        if (!(cause instanceof AuthError && cause.status === 404)) throw cause;
        // First visit: create the account with a throwaway password. The emailed
        // link confirms the address and then asks for the real one.
        await signup(OWNER_EMAIL, `${crypto.randomUUID()}${crypto.randomUUID()}`);
      }
      setMessage(`Check ${OWNER_EMAIL} for a link to set your password.`);
    });
  }

  function setPassword(formData: FormData) {
    return run(async () => {
      const password = String(formData.get("new-password"));
      if (inviteToken) await acceptInvite(inviteToken, password);
      else await updateUser({ password });
      window.location.href = "/posts";
    });
  }

  const feedback = (
    <div aria-live="polite">
      {error && <p className="notice notice-error">{error}</p>}
      {message && <p className="notice">{message}</p>}
    </div>
  );

  if (mode === "signed-in") {
    return (
      <>
        <h1 className="page-title">You&apos;re signed in</h1>
        {feedback}
        <div className="actions">
          <Link className="button" href="/posts">
            Write a post
          </Link>
          <button
            className="button button-quiet"
            disabled={busy}
            onClick={() =>
              run(async () => {
                await logout();
                window.location.href = "/";
              })
            }
          >
            Sign out
          </button>
        </div>
      </>
    );
  }

  if (mode === "set-password") {
    return (
      <>
        <h1 className="page-title">Set your password</h1>
        <form
          className="form form-narrow"
          onSubmit={(event) => {
            event.preventDefault();
            void setPassword(new FormData(event.currentTarget));
          }}
        >
          <input type="hidden" name="username" autoComplete="username" value={OWNER_EMAIL} readOnly />
          <label htmlFor="new-password">New password</label>
          <input
            id="new-password"
            name="new-password"
            type="password"
            autoComplete="new-password"
            minLength={12}
            required
            aria-describedby="password-hint"
          />
          <p id="password-hint" className="hint">
            At least 12 characters.
          </p>
          {feedback}
          <div className="actions">
            <button className="button" disabled={busy}>
              {busy ? "Saving…" : "Save password"}
            </button>
          </div>
        </form>
      </>
    );
  }

  return (
    <>
      <h1 className="page-title">Owner sign-in</h1>
      <form
        className="form form-narrow"
        onSubmit={(event) => {
          event.preventDefault();
          void signIn(new FormData(event.currentTarget));
        }}
      >
        <label htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="username" value={OWNER_EMAIL} readOnly />
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
        {feedback}
        <div className="actions">
          <button className="button" disabled={busy}>
            {busy ? "One moment…" : "Sign in"}
          </button>
        </div>
        <p className="hint">First time here, or forgot your password?</p>
        <button type="button" className="text-button" disabled={busy} onClick={sendLink}>
          Email me a link to set a password
        </button>
      </form>
    </>
  );
}
