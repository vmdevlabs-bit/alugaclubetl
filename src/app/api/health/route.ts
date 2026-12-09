import { db } from "@/db";
import { configuracoes } from "@/db/schema";

export async function GET() {
  const linhas = await db.select().from(configuracoes);
  return Response.json({ ok: true, configuracoes: linhas });
}
