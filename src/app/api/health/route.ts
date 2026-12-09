import { withDb } from "@/db";
import { configuracoes } from "@/db/schema";

export async function GET() {
  const linhas = await withDb((db) => db.select().from(configuracoes));
  return Response.json({ ok: true, configuracoes: linhas });
}
