import { headers } from "next/headers";

// Origin só vem preenchido em requisições cross-origin/POST — uma navegação
// GET normal não manda esse cabeçalho, então ele não serve aqui. Host é
// obrigatório em toda requisição HTTP e reflete o domínio de verdade.
export async function origemAtual() {
  const h = await headers();
  const host = h.get("host");
  if (!host) return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const protocolo = host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https";
  return `${protocolo}://${host}`;
}
