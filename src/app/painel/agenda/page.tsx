import Link from "next/link";
import { redirect } from "next/navigation";

import { resolverEspacoAtivo } from "@/db/queries/espacos";
import { listarReservasDoMes } from "@/db/queries/reservas";
import { SeletorEspaco } from "@/app/painel/seletor-espaco";
import { getUsuarioAtual } from "@/lib/auth";
import { hojeCampoGrande, mesAnterior, mesSeguinte } from "@/lib/datas";

import { CalendarioGrid } from "./calendario-grid";
import { DiaDetalhe } from "./dia-detalhe";

export default async function AgendaPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string; data?: string; espacoId?: string }>;
}) {
  const usuario = await getUsuarioAtual();
  if (!usuario) redirect("/login?next=/painel/agenda");

  const params = await searchParams;
  const { espacos, selecionado } = await resolverEspacoAtivo(usuario.id, params.espacoId);

  if (!selecionado) {
    return (
      <div className="space-y-2">
        <h1 className="text-xl font-semibold">Agenda</h1>
        <p className="text-muted-foreground">Você ainda não cadastrou um espaço.</p>
      </div>
    );
  }

  const hoje = hojeCampoGrande();
  const [anoParam, mesParam] = (params.mes ?? hoje.slice(0, 7)).split("-").map(Number);
  const ano = anoParam || Number(hoje.slice(0, 4));
  const mes = mesParam || Number(hoje.slice(5, 7));

  const { reservas, podeEditar } = await listarReservasDoMes(usuario.id, selecionado.id, ano, mes);

  if (!podeEditar && reservas.length === 0) {
    return (
      <div className="space-y-2">
        <h1 className="text-xl font-semibold">Agenda</h1>
        <p className="text-muted-foreground">
          A agenda é exclusiva a partir do plano Plus. Faça upgrade em &ldquo;Meu plano&rdquo; pra liberar.
        </p>
      </div>
    );
  }

  const anterior = mesAnterior(ano, mes);
  const seguinte = mesSeguinte(ano, mes);
  const nomeMes = new Date(Date.UTC(ano, mes - 1, 1)).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  const reservasDoDia = params.data ? reservas.filter((r) => r.data === params.data) : [];

  return (
    <div className="space-y-4">
      <SeletorEspaco espacos={espacos} espacoIdAtual={selecionado.id} basePath="/painel/agenda" />

      {!podeEditar && (
        <p className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Seu plano não está ativo no momento — a agenda abaixo é só para leitura. Reative em
          &ldquo;Meu plano&rdquo; para voltar a editar.
        </p>
      )}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold capitalize">{nomeMes}</h1>
        <div className="flex gap-3 text-sm">
          <Link
            href={`/painel/agenda?mes=${anterior.ano}-${String(anterior.mes).padStart(2, "0")}&espacoId=${selecionado.id}`}
          >
            ← Mês anterior
          </Link>
          <Link
            href={`/painel/agenda?mes=${seguinte.ano}-${String(seguinte.mes).padStart(2, "0")}&espacoId=${selecionado.id}`}
          >
            Próximo mês →
          </Link>
        </div>
      </div>

      <CalendarioGrid
        ano={ano}
        mes={mes}
        espacoId={selecionado.id}
        reservas={reservas}
        dataSelecionada={params.data}
      />

      {params.data && (
        <DiaDetalhe
          data={params.data}
          espacoId={selecionado.id}
          reservas={reservasDoDia}
          podeEditar={podeEditar}
          ehCampo={selecionado.tipo === "campo_society"}
        />
      )}
    </div>
  );
}
