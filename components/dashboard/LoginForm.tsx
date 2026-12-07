"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/lib/dashboard/actions";

/** Password (+ optional authenticator code). The check itself happens on the server. */
export default function LoginForm({ needCode, configured }: { needCode: boolean; configured: boolean }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});

  return (
    <form action={action} className="dl-form" noValidate>
      <label className="dl-field">
        <span className="label">Password</span>
        <input name="password" type="password" autoComplete="current-password" required maxLength={256} autoFocus disabled={!configured} />
      </label>
      {needCode && (
        <label className="dl-field">
          <span className="label">Authenticator code</span>
          <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} placeholder="123456" required disabled={!configured} />
        </label>
      )}
      <p className="dl-error" role="alert" aria-live="polite">{state.error ?? ""}</p>
      <button type="submit" className="btn btn-signal dl-submit" disabled={pending || !configured}>
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}
