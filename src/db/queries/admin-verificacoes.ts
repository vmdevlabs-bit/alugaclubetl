import { and, asc, eq } from "drizzle-orm";

import { withDb } from "@/db";
import { espacos, historico, pagamentos, perfis } from "@/db/schema";
import { dataCampoGrande, hojeCampoGrande } from "@/lib/datas";
import { verificacaoPendenteDeAgendamento } from "@/lib/verificacao";

export async function listarVerificacoesPendentes() {
  return withDb(async (db) => {
    const linhas = await db
      .select({
        pagamentoId: pagamentos.id,
        pagoEm: pagamentos.pagoEm,
        espacoId: espacos.id,
        espacoNome: espacos.nome,
        whatsapp: espacos.whatsapp,
        verificadoEm: espacos.verificadoEm,
        donoNome: perfis.nome,
      })
      .from(pagamentos)
      .innerJoin(espacos, eq(espacos.id, pagamentos.referenciaId))
      .innerJoin(perfis, eq(perfis.id, pagamentos.donoId))
      .where(and(eq(pagamentos.tipo, "verificacao"), eq(pagamentos.pago, true)))
      .orderBy(asc(pagamentos.pagoEm));

    // Só os pagamentos ainda não "aplicados": sem isso, uma verificação feita
    // uma vez fica aparecendo pra sempre na fila do admin.
    return linhas.filter((l) => verificacaoPendenteDeAgendamento(l.verificadoEm, dataCampoGrande(l.pagoEm!)));
  });
}

export async function marcarComoVerificado(espacoId: string) {
  return withDb(async (db) => {
    const [espaco] = await db
      .update(espacos)
      .set({ verificadoEm: hojeCampoGrande(), atualizadoEm: new Date() })
      .where(eq(espacos.id, espacoId))
      .returning();
    if (!espaco) throw new Error("Espaço não encontrado.");

    await db.insert(historico).values({ espacoId, donoId: espaco.donoId, evento: "espaco_verificado" });
    return espaco;
  });
}
