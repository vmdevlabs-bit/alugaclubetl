import { notFound, redirect } from "next/navigation";

import { reservaTemLancamento } from "@/db/queries/financas";
import { getReserva } from "@/db/queries/reservas";
import { getUsuarioAtual } from "@/lib/auth";

import { ReservaForm } from "./reserva-form";

export default async function ReservaPage({ params }: { params: Promise<{ id: string }> }) {
  const usuario = await getUsuarioAtual();
  if (!usuario) redirect("/login?next=/painel/reservas");

  const { id } = await params;
  const resultado = await getReserva(usuario.id, id);
  if (!resultado) notFound();

  const temLancamento = await reservaTemLancamento(id);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Reserva</h1>
      {!resultado.podeEditar && (
        <p className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Só leitura: seu plano não está ativo no momento.
        </p>
      )}
      <ReservaForm reserva={resultado.reserva} podeEditar={resultado.podeEditar} temLancamento={temLancamento} />
    </div>
  );
}
