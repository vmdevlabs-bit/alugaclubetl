import { redirect } from "next/navigation";

import { getPlanoDoDono } from "@/db/queries/pagamentos";
import { getUsuarioAtual } from "@/lib/auth";
import { dataCampoGrande, diferencaEmDias, formatarDataPtBr, hojeCampoGrande } from "@/lib/datas";
import {
  COBRANCAS_PROMO,
  diasDeAtraso,
  precoProximaCobranca,
  temAcessoCompleto,
} from "@/lib/planos";

import { PlanoAcoes } from "./plano-acoes";

export default async function PlanoPage() {
  const usuario = await getUsuarioAtual();
  if (!usuario) redirect("/login?next=/painel/plano");

  const { assinatura, pagamentos } = await getPlanoDoDono(usuario.id);
  const hoje = hojeCampoGrande();
  const acessoAtivo = temAcessoCompleto(assinatura, hoje);
  const atraso = diasDeAtraso(assinatura?.proximaCobranca, hoje);
  const assinante = assinatura?.plano === "completo" && assinatura?.status === "ativa";
  const cancelado = assinatura?.status === "cancelada";
  const diasParaTrocaDePreco = assinatura?.proximaCobranca
    ? diferencaEmDias(hoje, assinatura.proximaCobranca)
    : null;

  const textoAssinar = assinante ? "Pagar mensalidade" : "Assinar o Completo";

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Meu plano</h1>

      {assinante && atraso > 0 && acessoAtivo && (
        <p className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Pagamento em atraso há {atraso} dia(s). Com 7 dias de atraso o plano volta para o Básico.
        </p>
      )}
      {assinante && !acessoAtivo && (
        <p className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-900">
          Plano voltou para o Básico por atraso no pagamento. A agenda ficou só para leitura.
        </p>
      )}
      {assinante &&
        acessoAtivo &&
        (assinatura?.cobrancasPagas ?? 0) === COBRANCAS_PROMO &&
        assinatura?.proximaCobranca &&
        diasParaTrocaDePreco !== null &&
        diasParaTrocaDePreco >= 0 &&
        diasParaTrocaDePreco <= 15 && (
          <p className="rounded-md border border-blue-300 bg-blue-50 p-3 text-sm text-blue-900">
            Sua próxima cobrança ({formatarDataPtBr(assinatura.proximaCobranca)}) já será de R${" "}
            {precoProximaCobranca(COBRANCAS_PROMO)} — a promoção dos 6 primeiros meses acaba.
          </p>
        )}
      {cancelado && acessoAtivo && assinatura?.proximaCobranca && (
        <p className="rounded-md border border-slate-300 bg-slate-50 p-3 text-sm text-slate-700">
          Assinatura cancelada — o acesso ao Completo continua até{" "}
          {formatarDataPtBr(assinatura.proximaCobranca)}.
        </p>
      )}

      <div className="rounded-lg border p-4">
        <p>
          <strong>Plano atual:</strong> {acessoAtivo ? "Completo" : "Básico"}
        </p>
        {assinante && acessoAtivo && (
          <>
            <p>
              <strong>Valor mensal:</strong> R$ {precoProximaCobranca(assinatura?.cobrancasPagas ?? 0)}
            </p>
            {assinatura?.proximaCobranca && (
              <p>
                <strong>Próxima cobrança:</strong> {formatarDataPtBr(assinatura.proximaCobranca)}
              </p>
            )}
          </>
        )}
        <p className="mt-2 text-sm text-muted-foreground">
          Diferencial de todo plano: nossa equipe divulga espaços nas redes sociais do Aluga Clube, sem custo —
          veja em{" "}
          <a href="/painel/impulsos" className="underline">
            Impulsos
          </a>{" "}
          quando isso acontecer.
        </p>
      </div>

      <PlanoAcoes textoAssinar={textoAssinar} mostrarCancelar={assinante} />

      <div>
        <h2 className="font-medium">Histórico de pagamentos</h2>
        {pagamentos.length === 0 ? (
          <p className="text-muted-foreground">Nenhum pagamento ainda.</p>
        ) : (
          <div className="space-y-2 pt-2">
            {pagamentos.map((p) => (
              <div key={p.id} className="rounded-lg border p-3 text-sm">
                R$ {p.valor} ·{" "}
                {p.pago
                  ? `pago em ${p.pagoEm ? formatarDataPtBr(dataCampoGrande(p.pagoEm)) : ""}`
                  : "aguardando confirmação"}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
