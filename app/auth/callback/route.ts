import { NextResponse, type NextRequest } from "next/server";
import { safePath } from "@/lib/me";
import { createClient } from "@/lib/supabase/server";

// The link in the sign-up email lands here.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = safePath(request.nextUrl.searchParams.get("next"));
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(next)}`, request.url));
  }
  return NextResponse.redirect(new URL("/login?expired=1", request.url));
}
