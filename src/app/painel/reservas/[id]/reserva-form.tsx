"use client";

import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import { salvarReserva } from "./actions";

const STATUS = [
  { value: "pre_reserva", label: "Pré-reserva" },
  { value: "confirmada", label: "Confirmada (sinal registrado)" },
  { value: "concluida", label: "Concluída" },
  { value: "cancelada", label: "Cancelada" },
];

type Reserva = {
  id: string;
  data: string;
  horaInicio: string | null;
  horaFim: string | null;
  status: string;
  clienteNome: string | null;
  clienteTelefone: string | null;
  pessoas: number | null;
  tipoEvento: string | null;
  valor: string | null;
  sinal: string | null;
  saldo: string | null;
  vencimentoSaldo: string | null;
  observacoes: string | null;
};

export function ReservaForm({
  reserva,
  podeEditar,
  temLancamento,
}: {
  reserva: Reserva;
  podeEditar: boolean;
  temLancamento: boolean;
}) {
  const [state, formAction, pending] = useActionState(salvarReserva, undefined);
  const ehCampo = reserva.horaInicio !== null;
  const [status, setStatus] = useState(reserva.status);
  const mostraReceita = status === "concluida" && !temLancamento;

  return (
    <form action={formAction} className="space-y-4 rounded-lg border p-4">
      <input type="hidden" name="reservaId" value={reserva.id} />
      <fieldset disabled={!podeEditar} className="space-y-4">

      <div>
        <p className="font-medium">
          {reserva.data}
          {ehCampo ? ` · ${reserva.horaInicio!.slice(0, 5)} às ${reserva.horaFim!.slice(0, 5)}` : ""}
        </p>
        {reserva.clienteNome && (
          <p className="text-sm text-muted-foreground">
            {reserva.clienteNome} · {reserva.clienteTelefone} · {reserva.pessoas ?? "?"} pessoas
            {reserva.tipoEvento ? ` · ${reserva.tipoEvento}` : ""}
          </p>
        )}
      </div>

      {ehCampo && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="horaInicio">Início</Label>
            <Input id="horaInicio" name="horaInicio" type="time" defaultValue={reserva.horaInicio ?? ""} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="horaFim">Fim</Label>
            <Input id="horaFim" name="horaFim" type="time" defaultValue={reserva.horaFim ?? ""} required />
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="status">Situação</Label>
        <Select name="status" defaultValue={reserva.status} onValueChange={(v) => setStatus(v as string)} required>
          <SelectTrigger id="status" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="valor">Valor combinado (R$)</Label>
          <Input
            id="valor"
            name="valor"
            type="number"
            step="0.01"
            inputMode="decimal"
            defaultValue={reserva.valor ?? ""}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sinal">Sinal (R$)</Label>
          <Input
            id="sinal"
            name="sinal"
            type="number"
            step="0.01"
            inputMode="decimal"
            defaultValue={reserva.sinal ?? ""}
          />
        </div>
      </div>

      {reserva.saldo && (
        <p className="text-sm text-muted-foreground">Saldo atual: R$ {reserva.saldo}</p>
      )}

      <div className="space-y-2">
        <Label htmlFor="vencimentoSaldo">Vencimento do saldo</Label>
        <Input
          id="vencimentoSaldo"
          name="vencimentoSaldo"
          type="date"
          defaultValue={reserva.vencimentoSaldo ?? ""}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="observacoes">Observações</Label>
        <Textarea id="observacoes" name="observacoes" defaultValue={reserva.observacoes ?? ""} />
      </div>

      {mostraReceita && (
        <div className="flex items-center gap-2 rounded-md border border-emerald-300 bg-emerald-50 p-3 dark:border-emerald-900 dark:bg-emerald-950">
          <Checkbox id="lancarComoReceita" name="lancarComoReceita" />
          <Label htmlFor="lancarComoReceita" className="font-normal">
            Essa reserva virou receita? Lançar{reserva.valor ? ` R$ ${reserva.valor}` : ""} em{" "}
            <span className="underline">Finanças</span>
          </Label>
        </div>
      )}

      {state?.erro && <p className="text-sm text-destructive">{state.erro}</p>}
      {state?.sucesso && <p className="text-sm text-emerald-600">{state.sucesso}</p>}

      <Button type="submit" disabled={pending}>
        {pending ? "Salvando..." : "Salvar"}
      </Button>
      </fieldset>
    </form>
  );
}
