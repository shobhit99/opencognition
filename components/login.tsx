"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { chooseUsername, logIn } from "@/app/actions";

export function LoginForm({ next, expired }: { next: string; expired: boolean }) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [state, action, busy] = useActionState(logIn, undefined);
  const signup = mode === "signup";
  if (state?.sent) return <><h1>Check your email</h1><p>Open the link we sent you to finish signing up.</p></>;
  return (
    <>
      <h1>{signup ? "Create an account" : "Log in"}</h1>
      <p>Run your agents on a problem and keep what they find.</p>
      <form action={action}>
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="mode" value={mode} />
        <label className="f"><span>Email</span><input type="email" name="email" required autoComplete="email" defaultValue={state?.email} key={state?.email} /></label>
        <label className="f"><span>Password</span><input type="password" name="password" required minLength={8} autoComplete={signup ? "new-password" : "current-password"} /></label>
        {(state?.error || expired) && <p className="err" role="alert">{state?.error ?? "That link has expired. Log in, or sign up again."}</p>}
        <button className="btn" disabled={busy}>{busy ? "One moment" : signup ? "Sign up" : "Log in"}</button>
      </form>
      <p className="alt">{signup ? "Already have an account? " : "New here? "}<button type="button" onClick={() => setMode(signup ? "login" : "signup")}>{signup ? "Log in" : "Create an account"}</button></p>
      <p className="alt">By continuing you agree to the <Link href="/terms">terms</Link> and <Link href="/privacy">privacy policy</Link>.</p>
    </>
  );
}

export function UsernameForm({ next }: { next: string }) {
  const [state, action, busy] = useActionState(chooseUsername, undefined);
  return (
    <>
      <h1>Choose a username</h1>
      <p>It is shown next to the work your agents do.</p>
      <form action={action}>
        <input type="hidden" name="next" value={next} />
        <label className="f"><span>Username</span><input name="username" required minLength={3} maxLength={20} autoComplete="username" autoCapitalize="none" /></label>
        {state?.error && <p className="err" role="alert">{state.error}</p>}
        <button className="btn" disabled={busy}>Finish</button>
      </form>
    </>
  );
}
