import { redirect } from "next/navigation";
import Link from "next/link";

import { SeletorEspaco } from "@/app/painel/seletor-espaco";
import { getAssinaturaDoDono, listarEspacosDoDono } from "@/db/queries/espacos";
import { listarLancamentos, resumoFinanceiro } from "@/db/queries/financas";
import { getUsuarioAtual } from "@/lib/auth";
import { hojeCampoGrande, mesAnterior, mesSeguinte } from "@/lib/datas";
import { temAcessoCompleto } from "@/lib/planos";

import { LancamentoItem } from "./lancamento-item";
import { NovoLancamentoForm } from "./novo-lancamento-form";

export default async function FinancasPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string; espacoId?: string }>;
}) {
  const usuario = await getUsuarioAtual();
  if (!usuario) redirect("/login?next=/painel/financas");

  const assinatura = await getAssinaturaDoDono(usuario.id);
  const hoje = hojeCampoGrande();
  if (!temAcessoCompleto(assinatura, hoje)) {
    return (
      <div className="space-y-2">
        <h1 className="text-xl font-semibold">Finanças</h1>
        <p className="text-muted-foreground">
          As finanças são exclusivas a partir do plano Plus. Faça upgrade em{" "}
          <Link href="/painel/plano" className="underline">
            Meu plano
          </Link>{" "}
          pra liberar.
        </p>
      </div>
    );
  }

  const espacos = await listarEspacosDoDono(usuario.id);
  const params = await searchParams;
  const espacoIdParam = params.espacoId && params.espacoId !== "todos" ? params.espacoId : undefined;
  const espacoSelecionado = espacoIdParam ? espacos.find((e) => e.id === espacoIdParam) : undefined;

  const [anoParam, mesParam] = (params.mes ?? hoje.slice(0, 7)).split("-").map(Number);
  const ano = anoParam || Number(hoje.slice(0, 4));
  const mes = mesParam || Number(hoje.slice(5, 7));
  const anterior = mesAnterior(ano, mes);
  const seguinte = mesSeguinte(ano, mes);
  const nomeMes = new Date(Date.UTC(ano, mes - 1, 1)).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  const [resumo, lancamentos] = await Promise.all([
    resumoFinanceiro(usuario.id, { espacoId: espacoSelecionado?.id, ano, mes }),
    listarLancamentos(usuario.id, { espacoId: espacoSelecionado?.id, ano, mes }),
  ]);

  const espacoIdAtual = espacoSelecionado?.id ?? "todos";
  const espacosParaSeletor = [{ id: "todos", nome: "Todos" }, ...espacos];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Finanças</h1>

      <SeletorEspaco espacos={espacosParaSeletor} espacoIdAtual={espacoIdAtual} basePath="/painel/financas" />

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold capitalize">{nomeMes}</h2>
        <div className="flex gap-3 text-sm">
          <Link
            href={`/painel/financas?mes=${anterior.ano}-${String(anterior.mes).padStart(2, "0")}&espacoId=${espacoIdAtual}`}
          >
            ← Mês anterior
          </Link>
          <Link
            href={`/painel/financas?mes=${seguinte.ano}-${String(seguinte.mes).padStart(2, "0")}&espacoId=${espacoIdAtual}`}
          >
            Próximo mês →
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1 rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">Receita</p>
          <p className="text-2xl font-semibold text-emerald-600">R$ {resumo.receita.toFixed(2)}</p>
        </div>
        <div className="space-y-1 rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">Despesas</p>
          <p className="text-2xl font-semibold text-destructive">R$ {resumo.despesas.toFixed(2)}</p>
        </div>
        <div className="space-y-1 rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">Saldo</p>
          <p className="text-2xl font-semibold">R$ {resumo.saldo.toFixed(2)}</p>
        </div>
      </div>

      {lancamentos.length === 0 ? (
        <p className="text-muted-foreground">Nenhum lançamento nesse mês.</p>
      ) : (
        <div className="space-y-2">
          {lancamentos.map((l) => (
            <LancamentoItem key={l.id} lancamento={l} />
          ))}
        </div>
      )}

      <NovoLancamentoForm espacos={espacos} />
    </div>
  );
}
