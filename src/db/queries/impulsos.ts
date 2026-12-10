import { desc, eq } from "drizzle-orm";

import { withDb } from "@/db";
import { espacos, impulsos } from "@/db/schema";

// Só leitura: quem decide divulgar um espaço é o admin (ver admin-impulsos.ts),
// o dono não pede — só acompanha o histórico.
export async function listarImpulsosDoDono(donoId: string) {
  return withDb(async (db) => {
    const [espaco] = await db.select({ id: espacos.id }).from(espacos).where(eq(espacos.donoId, donoId)).limit(1);
    if (!espaco) return [];
    return db.select().from(impulsos).where(eq(impulsos.espacoId, espaco.id)).orderBy(desc(impulsos.criadoEm));
  });
}
