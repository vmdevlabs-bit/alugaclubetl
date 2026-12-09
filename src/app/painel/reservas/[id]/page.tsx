import { notFound, redirect } from "next/navigation";

import { getReserva } from "@/db/queries/reservas";
import { getUsuarioAtual } from "@/lib/auth";

import { ReservaForm } from "./reserva-form";

export default async function ReservaPage({ params }: { params: Promise<{ id: string }> }) {
  const usuario = await getUsuarioAtual();
  if (!usuario) redirect("/login?next=/painel/reservas");

  const { id } = await params;
  const reserva = await getReserva(usuario.id, id);
  if (!reserva) notFound();

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Reserva</h1>
      <ReservaForm reserva={reserva} />
    </div>
  );
}
