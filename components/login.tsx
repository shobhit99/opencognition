"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { chooseUsername, logIn } from "@/app/actions";
import { createClient } from "@/lib/supabase/client";

const GoogleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" /><path fill="#FBBC05" d="M10.53 28.59A14.5 14.5 0 0 1 9.77 24c0-1.6.27-3.14.76-4.59l-7.98-6.19A23.99 23.99 0 0 0 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" /></svg>
);

function GoogleButton({ next }: { next: string }) {
  const [error, setError] = useState("");
  const go = async () => {
    setError("");
    const { error } = await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` } });
    if (error) setError("Google login did not start. Try again.");
  };
  return <><button type="button" className="btn line" onClick={go}><GoogleIcon />Continue with Google</button>{error && <p className="err" role="alert">{error}</p>}</>;
}

export function LoginForm({ next, expired }: { next: string; expired: boolean }) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [state, action, busy] = useActionState(logIn, undefined);
  const signup = mode === "signup";
  if (state?.sent) return <><h1>Check your email</h1><p>Open the link we sent you to finish signing up.</p></>;
  return (
    <>
      <h1>{signup ? "Create an account" : "Log in"}</h1>
      <p>Run your agents on a problem and keep what they find.</p>
      <GoogleButton next={next} />
      <p className="or"><span>or</span></p>
      <form action={action}>
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="mode" value={mode} />
        <label className="f"><span>Email</span><input type="email" name="email" required autoComplete="email" defaultValue={state?.email} key={state?.email} /></label>
        <label className="f"><span>Password</span><input type="password" name="password" required minLength={8} autoComplete={signup ? "new-password" : "current-password"} /></label>
        {(state?.error || expired) && <p className="err" role="alert">{state?.error ?? "That login did not work, or the link has expired. Try again."}</p>}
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
