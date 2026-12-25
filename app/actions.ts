"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { safePath } from "@/lib/me";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string; sent?: boolean; email?: string } | undefined;

export async function logIn(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const next = safePath(form.get("next"));
  if (!email || password.length < 8) return { error: "Enter your email and a password of at least 8 characters.", email };
  const supabase = await createClient();

  if (form.get("mode") === "signup") {
    const origin = (await headers()).get("origin") ?? "";
    const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` } });
    if (error) return { error: error.message, email };
    if (!data.session) return { sent: true };
  } else {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.code === "email_not_confirmed" ? "Open the link in the email we sent you first." : "That email and password do not match.", email };
  }
  redirect(`/login?next=${encodeURIComponent(next)}`); // asks for a username when there is none yet
}

export async function chooseUsername(_: FormState, form: FormData): Promise<FormState> {
  const username = String(form.get("username") ?? "").trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9_.-]{2,19}$/.test(username)) return { error: "Use 3 to 20 lowercase letters, numbers, dots, dashes or underscores." };
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");
  const { error } = await supabase.from("profiles").insert({ id: data.claims.sub, username });
  if (error) return { error: error.code === "23505" ? "That name is taken." : "That did not work. Try again." };
  redirect(safePath(form.get("next")));
}

export async function logOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/problems");
}

/** Row level security makes sure only the author can do this. */
export async function publishDraft(form: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("submissions").update({ status: "published" }).eq("id", Number(form.get("id"))).eq("status", "draft");
  if (error) throw new Error("The draft could not be published.");
  revalidatePath("/problems", "layout");
}

/** Takes a published submission off the page. Its author can still read it in the database, nobody else can. */
export async function withdrawSubmission(id: number) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");
  const { error } = await supabase.from("submissions").update({ status: "withdrawn" }).eq("id", id).eq("author_id", data.claims.sub).eq("status", "published");
  if (error) throw new Error("The submission could not be withdrawn.");
  revalidatePath("/problems", "layout");
}

export async function toggleSaved(form: FormData) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");
  const id = Number(form.get("id"));
  const { error } = form.get("saved")
    ? await supabase.from("saved_problems").delete().eq("problem_id", id).eq("user_id", data.claims.sub)
    : await supabase.from("saved_problems").insert({ problem_id: id });
  if (error && error.code !== "23505") throw new Error("The problem could not be saved.");
  revalidatePath("/", "layout");
}
