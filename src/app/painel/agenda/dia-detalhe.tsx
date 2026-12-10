"use client";

import { useActionState, useTransition } from "react";

import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { formatarDataPtBr } from "@/lib/datas";

import { bloquearDataAction, cancelarReservaAction } from "./actions";

type Reserva = {
  id: string;
  status: string;
  clienteNome: string | null;
  clienteTelefone: string | null;
  pessoas: number | null;
  tipoEvento: string | null;
  valor: string | null;
  sinal: string | null;
  saldo: string | null;
  observacoes: string | null;
};

const ROTULO_STATUS: Record<string, string> = {
  pre_reserva: "Pré-reserva",
  confirmada: "Confirmada",
  bloqueada: "Bloqueada (uso próprio/manutenção)",
  concluida: "Concluída",
  cancelada: "Cancelada",
};

export function DiaDetalhe({
  data,
  espacoId,
  reserva,
  podeEditar,
}: {
  data: string;
  espacoId: string;
  reserva: Reserva | null;
  podeEditar: boolean;
}) {
  const [state, formAction, pending] = useActionState(bloquearDataAction, undefined);
  const [cancelando, startTransition] = useTransition();

  if (state?.sucesso) {
    return <p className="rounded-lg border p-4">Data bloqueada.</p>;
  }

  if (reserva) {
    return (
      <div className="space-y-2 rounded-lg border p-4">
        <h2 className="font-medium">{formatarDataPtBr(data)}</h2>
        <p className="text-sm">Situação: {ROTULO_STATUS[reserva.status] ?? reserva.status}</p>
        {reserva.clienteNome && (
          <p className="text-sm text-muted-foreground">
            {reserva.clienteNome} · {reserva.clienteTelefone} · {reserva.pessoas} pessoas
            {reserva.tipoEvento ? ` · ${reserva.tipoEvento}` : ""}
          </p>
        )}
        {(reserva.valor || reserva.sinal) && (
          <p className="text-sm text-muted-foreground">
            Valor: R$ {reserva.valor ?? "0"} · Sinal: R$ {reserva.sinal ?? "0"} · Saldo: R${" "}
            {reserva.saldo ?? "0"}
          </p>
        )}
        {reserva.observacoes && <p className="text-sm">{reserva.observacoes}</p>}
        {podeEditar && (
          <div className="flex gap-3 pt-2">
            <Link
              href={`/painel/reservas/${reserva.id}`}
              className={buttonVariants({ size: "sm", variant: "outline" })}
            >
              Editar
            </Link>
            {reserva.status !== "cancelada" && (
              <Button
                type="button"
                size="sm"
                variant="destructive"
                disabled={cancelando}
                onClick={() => startTransition(() => cancelarReservaAction(reserva.id))}
              >
                Cancelar
              </Button>
            )}
          </div>
        )}
      </div>
    );
  }

  if (!podeEditar) {
    return (
      <div className="rounded-lg border p-4">
        <h2 className="font-medium">{formatarDataPtBr(data)} — Livre</h2>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-3 rounded-lg border p-4">
      <h2 className="font-medium">{formatarDataPtBr(data)} — Livre</h2>
      <input type="hidden" name="data" value={data} />
      <input type="hidden" name="espacoId" value={espacoId} />
      <Textarea name="observacoes" placeholder="Observações (opcional)" />
      {state?.erro && <p className="text-sm text-destructive">{state.erro}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Bloqueando..." : "Bloquear data (uso próprio/manutenção)"}
      </Button>
    </form>
  );
}
