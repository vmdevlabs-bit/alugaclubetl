import { createClient } from "@/lib/supabase/server";

export async function getUsuarioAtual() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) return null;
  return { id: claims.sub as string, email: (claims.email as string | undefined) ?? "" };
}
