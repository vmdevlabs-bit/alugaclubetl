import Link from "next/link";
import { redirect } from "next/navigation";

import { listarReservasDoDono } from "@/db/queries/reservas";
import { getUsuarioAtual } from "@/lib/auth";
import { formatarDataPtBr } from "@/lib/datas";

const ROTULO_STATUS: Record<string, string> = {
  pre_reserva: "Pré-reserva",
  confirmada: "Confirmada",
  bloqueada: "Bloqueada",
  concluida: "Concluída",
  cancelada: "Cancelada",
};

export default async function ReservasPage() {
  const usuario = await getUsuarioAtual();
  if (!usuario) redirect("/login?next=/painel/reservas");

  const { reservas, podeEditar } = await listarReservasDoDono(usuario.id);

  if (!podeEditar && reservas.length === 0) {
    return (
      <div className="space-y-2">
        <h1 className="text-xl font-semibold">Reservas</h1>
        <p className="text-muted-foreground">Esse recurso é exclusivo do plano Completo.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Reservas</h1>
      {!podeEditar && (
        <p className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Só leitura: seu plano Completo não está ativo no momento.
        </p>
      )}
      {reservas.length === 0 ? (
        <p className="text-muted-foreground">Nenhuma reserva ainda.</p>
      ) : (
        <div className="space-y-2">
          {reservas.map((r) => (
            <Link
              key={r.id}
              href={`/painel/reservas/${r.id}`}
              className="block rounded-lg border p-3 hover:bg-muted"
            >
              <p className="font-medium">
                {formatarDataPtBr(r.data)} · {ROTULO_STATUS[r.status] ?? r.status}
              </p>
              {r.clienteNome && (
                <p className="text-sm text-muted-foreground">
                  {r.clienteNome} · {r.pessoas ?? "?"} pessoas
                </p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
