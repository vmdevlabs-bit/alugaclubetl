"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { criarLancamentoAction } from "./actions";

export function NovoLancamentoForm({ espacos }: { espacos: { id: string; nome: string }[] }) {
  const [state, formAction, pending] = useActionState(criarLancamentoAction, undefined);

  return (
    <form action={formAction} className="space-y-4 rounded-lg border p-4">
      <h2 className="text-sm font-semibold text-muted-foreground">Novo lançamento</h2>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="tipo">Tipo</Label>
          <Select name="tipo" defaultValue="entrada" required>
            <SelectTrigger id="tipo" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="entrada">Entrada</SelectItem>
              <SelectItem value="saida">Despesa</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="espacoId">Espaço</Label>
          <Select name="espacoId" defaultValue="geral">
            <SelectTrigger id="espacoId" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="geral">Geral</SelectItem>
              {espacos.map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="valor">Valor (R$)</Label>
          <Input id="valor" name="valor" type="number" step="0.01" min={0.01} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="data">Data</Label>
          <Input id="data" name="data" type="date" required />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="categoria">Categoria (opcional)</Label>
        <Input id="categoria" name="categoria" placeholder="Ex.: manutenção, limpeza, aluguel do espaço" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="descricao">Descrição (opcional)</Label>
        <Input id="descricao" name="descricao" />
      </div>

      {state?.erro && <p className="text-sm text-destructive">{state.erro}</p>}
      {state?.sucesso && <p className="text-sm text-emerald-600">{state.sucesso}</p>}

      <Button type="submit" disabled={pending}>
        {pending ? "Salvando..." : "Registrar"}
      </Button>
    </form>
  );
}
