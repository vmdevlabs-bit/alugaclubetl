"use client";

import { useActionState, useTransition } from "react";

import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatarDataPtBr } from "@/lib/datas";

import { bloquearDataAction, cancelarReservaAction } from "./actions";

type Reserva = {
  id: string;
  status: string;
  horaInicio: string | null;
  horaFim: string | null;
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

function horario(reserva: Reserva) {
  if (!reserva.horaInicio || !reserva.horaFim) return null;
  return `${reserva.horaInicio.slice(0, 5)} às ${reserva.horaFim.slice(0, 5)}`;
}

function CardReserva({ data, reserva, podeEditar }: { data: string; reserva: Reserva; podeEditar: boolean }) {
  const [cancelando, startTransition] = useTransition();
  const horarioTexto = horario(reserva);

  return (
    <div className="space-y-2 rounded-lg border p-4">
      <h2 className="font-medium">
        {formatarDataPtBr(data)}
        {horarioTexto ? ` · ${horarioTexto}` : ""}
      </h2>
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

export function DiaDetalhe({
  data,
  espacoId,
  reservas,
  podeEditar,
  ehCampo,
}: {
  data: string;
  espacoId: string;
  reservas: Reserva[];
  podeEditar: boolean;
  ehCampo: boolean;
}) {
  const [state, formAction, pending] = useActionState(bloquearDataAction, undefined);

  if (state?.sucesso) {
    return <p className="rounded-lg border p-4">Bloqueado.</p>;
  }

  return (
    <div className="space-y-3">
      {reservas.map((reserva) => (
        <CardReserva key={reserva.id} data={data} reserva={reserva} podeEditar={podeEditar} />
      ))}

      {reservas.length === 0 && !podeEditar && (
        <div className="rounded-lg border p-4">
          <h2 className="font-medium">{formatarDataPtBr(data)} — Livre</h2>
        </div>
      )}

      {/* Campo pode ter vários horários livres no mesmo dia mesmo com reservas
          já existentes — diferente dos demais tipos, onde 1 reserva ocupa o
          dia inteiro e esse formulário nem aparece. */}
      {podeEditar && (reservas.length === 0 || ehCampo) && (
        <form action={formAction} className="space-y-3 rounded-lg border p-4">
          <h2 className="font-medium">
            {formatarDataPtBr(data)} — {ehCampo ? "Bloquear um horário" : "Livre"}
          </h2>
          <input type="hidden" name="data" value={data} />
          <input type="hidden" name="espacoId" value={espacoId} />
          {ehCampo && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="horaInicio">Início</Label>
                <Input id="horaInicio" name="horaInicio" type="time" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="horaFim">Fim</Label>
                <Input id="horaFim" name="horaFim" type="time" required />
              </div>
            </div>
          )}
          <Textarea name="observacoes" placeholder="Observações (opcional)" />
          {state?.erro && <p className="text-sm text-destructive">{state.erro}</p>}
          <Button type="submit" disabled={pending}>
            {pending
              ? "Bloqueando..."
              : ehCampo
                ? "Bloquear esse horário (uso próprio/manutenção)"
                : "Bloquear data (uso próprio/manutenção)"}
          </Button>
        </form>
      )}
    </div>
  );
}
