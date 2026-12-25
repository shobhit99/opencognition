import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { safePath } from "@/lib/me";
import { createClient } from "@/lib/supabase/server";

// The link in the sign-up email and Google's reply land here.
// Redirects stay relative: behind the host's proxy, request.url holds an internal address.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = safePath(request.nextUrl.searchParams.get("next"));
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) redirect(`/login?next=${encodeURIComponent(next)}`);
  }
  redirect("/login?expired=1");
}
