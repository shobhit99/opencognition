import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/** The signed-in person, once per request. username is null until they choose one. */
export const getMe = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return null;
  const { data: profile } = await supabase.from("profiles").select("username").eq("id", data.claims.sub).maybeSingle();
  return { id: data.claims.sub, username: (profile?.username as string | undefined) ?? null };
});

/** Only paths on this site, so a login link cannot send people elsewhere. */
export const safePath = (p: unknown) => (typeof p === "string" && /^\/(?![/\\])[\w\-./?=&%]*$/.test(p) ? p : "/problems");
