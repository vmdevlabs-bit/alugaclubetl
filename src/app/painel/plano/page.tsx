import { Check } from "lucide-react";
import { redirect } from "next/navigation";

import { cn } from "cn";
import { getPlanoDoDono } from "@/db/queries/pagamentos";
import { listarEspacosDoDono } from "@/db/queries/espacos";
import { getUsuarioAtual } from "@/lib/auth";
import { dataCampoGrande, formatarDataPtBr, hojeCampoGrande } from "@/lib/datas";
import { diasDeAtraso, planoEfetivo, precoDoPlano } from "@/lib/planos";

import { PlanoAcoes } from "./plano-acoes";

// Agenda por dia (chácara/rancho/clube/salão) e por horário (campo) são o
// mesmo recurso do Plus/Pro por baixo — só o texto muda pra refletir o que
// o dono realmente ganha, sem prometer calendário de dia inteiro pra quem
// reserva por hora.
function planos(temCampo: boolean) {
  return [
    {
      id: "basico" as const,
      nome: "Básico",
      recursos: ["Publica seu espaço no site", "Recebe o interesse direto no WhatsApp", "1 publicação"],
    },
    {
      id: "plus" as const,
      nome: "Plus",
      maisPopular: true,
      recursos: [
        "Tudo do Básico",
        temCampo ? "Agenda por horário" : "Agenda de reservas",
        "Controle financeiro das reservas",
        "2 publicações",
      ],
    },
    {
      id: "pro" as const,
      nome: "Pro",
      recursos: ["Tudo do Plus", "Inventário do espaço", "5 publicações"],
    },
  ];
}

export default async function PlanoPage() {
  const usuario = await getUsuarioAtual();
  if (!usuario) redirect("/login?next=/painel/plano");

  const [{ assinatura, pagamentos }, espacosDoDono] = await Promise.all([
    getPlanoDoDono(usuario.id),
    listarEspacosDoDono(usuario.id),
  ]);
  const temCampo = espacosDoDono.some((e) => e.tipo === "campo_society");
  const PLANOS = planos(temCampo);
  const hoje = hojeCampoGrande();
  // null (nunca assinou nada) é diferente de "Básico" — não marca nenhum card
  // como atual nesse caso, mesmo o Básico sendo o fallback de planoEfetivo.
  const planoAtual = assinatura ? planoEfetivo(assinatura, hoje) : null;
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

      <div className="grid gap-6 pt-3 sm:grid-cols-3">
        {PLANOS.map((p) => {
          const ehAtual = p.id === planoAtual;
          const destacado = ehAtual || p.maisPopular;
          const valor = precoDoPlano(p.id);
          return (
            <div
              key={p.id}
              className={cn(
                "relative flex min-w-0 flex-col gap-5 rounded-xl border p-6",
                destacado ? "border-primary shadow-sm" : "border-border",
              )}
            >
              {(p.maisPopular || ehAtual) && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-semibold whitespace-nowrap text-primary-foreground">
                  {ehAtual ? "Plano atual" : "Mais popular"}
                </span>
              )}

              <div className="space-y-1">
                <p className="font-medium">{p.nome}</p>
                <p className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold tracking-tight">R$ {valor}</span>
                  <span className="text-sm text-muted-foreground">/mês</span>
                </p>
              </div>

              <ul className="flex-1 space-y-2 text-sm">
                {p.recursos.map((recurso) => (
                  <li key={recurso} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span className="text-muted-foreground">{recurso}</span>
                  </li>
                ))}
              </ul>

              <PlanoAcoes
                planoEscolhido={p.id}
                textoAssinar={ehAtual ? "Pagar mensalidade" : `Assinar o ${p.nome}`}
                mostrarCancelar={ehAtual && p.id !== "basico" && !!assinante}
                destacado={!!destacado}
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
