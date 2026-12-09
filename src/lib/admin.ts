import { notFound } from "next/navigation";

import { getUsuarioAtual } from "@/lib/auth";

function emailsAdmin(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

// Chamar em /admin/layout.tsx E de novo dentro de cada server action de admin
// (o proxy só confere que alguém está logado, não que é admin).
export async function exigirAdmin() {
  const usuario = await getUsuarioAtual();
  const admins = emailsAdmin();
  if (!usuario || !admins.includes(usuario.email.toLowerCase())) {
    notFound();
  }
  return usuario;
}
