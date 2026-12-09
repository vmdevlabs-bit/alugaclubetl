import type { EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

function caminhoSeguro(valorNext: string | null, request: NextRequest) {
  if (!valorNext) return "/painel";
  try {
    // next pode vir como caminho ("/painel") ou URL completa (template {{ .RedirectTo }}).
    const url = new URL(valorNext, request.url);
    if (url.origin !== request.nextUrl.origin) return "/painel";
    return url.pathname || "/painel";
  } catch {
    return "/painel";
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const next = caminhoSeguro(searchParams.get("next"), request);

  const redirectTo = request.nextUrl.clone();
  redirectTo.pathname = next;
  redirectTo.search = "";

  const supabase = await createClient();

  // O template de e-mail padrão do Supabase usa `?code=` (fluxo PKCE); um template
  // customizado pode usar `?token_hash=&type=` — aceitamos os dois formatos.
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(redirectTo);
    }
  } else if (token_hash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash });
    if (!error) {
      return NextResponse.redirect(redirectTo);
    }
  }

  redirectTo.pathname = "/login";
  redirectTo.searchParams.set("erro", "link-invalido");
  return NextResponse.redirect(redirectTo);
}
