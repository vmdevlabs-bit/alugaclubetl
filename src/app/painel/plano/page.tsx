import { redirect } from "next/navigation";

import { getPlanoDoDono } from "@/db/queries/pagamentos";
import { getUsuarioAtual } from "@/lib/auth";
import { dataCampoGrande, formatarDataPtBr, hojeCampoGrande } from "@/lib/datas";
import { diasDeAtraso, LIMITE_PUBLICACOES, planoEfetivo, precoDoPlano } from "@/lib/planos";

import { PlanoAcoes } from "./plano-acoes";

const PLANOS = [
  {
    id: "basico" as const,
    nome: "Básico",
    descricao: "Publica seu espaço e recebe o interesse direto no WhatsApp.",
  },
  {
    id: "plus" as const,
    nome: "Plus",
    descricao: "Tudo do Básico + agenda, controle financeiro das reservas e até 2 publicações.",
  },
  {
    id: "pro" as const,
    nome: "Pro",
    descricao: "Tudo do Plus + inventário do espaço e até 5 publicações.",
  },
];

export default async function PlanoPage() {
  const usuario = await getUsuarioAtual();
  if (!usuario) redirect("/login?next=/painel/plano");

  const { assinatura, pagamentos } = await getPlanoDoDono(usuario.id);
  const hoje = hojeCampoGrande();
  const planoAtual = planoEfetivo(assinatura, hoje);
  const atraso = diasDeAtraso(assinatura?.proximaCobranca, hoje);
  const assinante = assinatura?.plano && assinatura.plano !== "basico" && assinatura?.status === "ativa";
  const cancelado = assinatura?.status === "cancelada";

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Meu plano</h1>

      {assinante && atraso > 0 && planoAtual !== "basico" && (
        <p className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Pagamento em atraso há {atraso} dia(s). Com 7 dias de atraso o plano volta para o Básico.
        </p>
      )}
      {assinante && planoAtual === "basico" && (
        <p className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-900">
          Plano voltou para o Básico por atraso no pagamento. Agenda e financeiro ficaram indisponíveis.
        </p>
      )}
      {cancelado && planoAtual !== "basico" && assinatura?.proximaCobranca && (
        <p className="rounded-md border border-slate-300 bg-slate-50 p-3 text-sm text-slate-700">
          Assinatura cancelada — o acesso ao {assinatura.plano === "pro" ? "Pro" : "Plus"} continua até{" "}
          {formatarDataPtBr(assinatura.proximaCobranca)}.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {PLANOS.map((p) => {
          const ehAtual = p.id === planoAtual;
          const valor = precoDoPlano(p.id);
          return (
            <div key={p.id} className={`space-y-3 rounded-lg border p-4 ${ehAtual ? "border-primary" : ""}`}>
              <div>
                <p className="font-medium">
                  {p.nome} {ehAtual && <span className="text-xs text-primary">(plano atual)</span>}
                </p>
                <p className="text-lg font-semibold">R$ {valor}/mês</p>
                <p className="text-sm text-muted-foreground">{p.descricao}</p>
                <p className="text-xs text-muted-foreground">Até {LIMITE_PUBLICACOES[p.id]} publicação(ões).</p>
              </div>
              <PlanoAcoes
                planoEscolhido={p.id}
                textoAssinar={ehAtual ? "Pagar mensalidade" : `Assinar o ${p.nome}`}
                mostrarCancelar={ehAtual && p.id !== "basico" && !!assinante}
              />
            </div>
          );
        })}
      </div>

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
