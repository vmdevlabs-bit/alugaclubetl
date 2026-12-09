import type { NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  // Site público não precisa de sessão: restringir aqui economiza CPU por
  // acesso (o plano free do Workers tem limite de 10 ms por requisição).
  matcher: ["/painel/:path*", "/admin/:path*"],
};
