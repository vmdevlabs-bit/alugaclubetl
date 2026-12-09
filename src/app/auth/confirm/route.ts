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
  const oauthError = searchParams.get("error");
  const next = caminhoSeguro(searchParams.get("next"), request);

  const redirectTo = request.nextUrl.clone();
  redirectTo.pathname = next;
  redirectTo.search = "";

  // O usuário cancelou no consentimento do provedor (ex.: Google): nunca chega
  // a existir `code`, só o erro.
  if (oauthError) {
    redirectTo.pathname = "/login";
    redirectTo.searchParams.set(
      "erro",
      oauthError === "access_denied" ? "login-cancelado" : "link-invalido",
    );
    return NextResponse.redirect(redirectTo);
  }

  const supabase = await createClient();

  // E-mail (token_hash&type) e OAuth/PKCE (code) chegam nessa mesma rota.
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
