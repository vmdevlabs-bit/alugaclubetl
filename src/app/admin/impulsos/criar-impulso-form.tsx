"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { NOMES_IMPULSO, type TipoImpulso } from "@/lib/impulsos";

import { criarImpulsoAction } from "./actions";

const TIPOS: TipoImpulso[] = ["semana", "fim_de_semana", "datas_especiais", "patrocinado"];

export function CriarImpulsoForm({ espacos }: { espacos: { id: string; nome: string }[] }) {
  const [espacoId, setEspacoId] = useState<string | undefined>(espacos[0]?.id);
  const [tipo, setTipo] = useState<TipoImpulso>("semana");
  const [pending, startTransition] = useTransition();
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState(false);

  if (espacos.length === 0) return <p className="text-muted-foreground">Nenhum anúncio publicado pra divulgar.</p>;

  function criar() {
    if (!espacoId) return;
    setErro(null);
    setSucesso(false);
    startTransition(async () => {
      const r = await criarImpulsoAction(espacoId, tipo);
      if (r.sucesso) setSucesso(true);
      else setErro(r.erro ?? "Falha ao programar a divulgação.");
    });
  }

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-lg border p-4">
      <div className="space-y-2">
        <Select value={espacoId} onValueChange={(v) => setEspacoId(v ?? undefined)}>
          <SelectTrigger className="w-56">
            <SelectValue placeholder="Escolha o espaço" />
          </SelectTrigger>
          <SelectContent>
            {espacos.map((e) => (
              <SelectItem key={e.id} value={e.id}>
                {e.nome}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Select value={tipo} onValueChange={(v) => setTipo(v as TipoImpulso)}>
          <SelectTrigger className="w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TIPOS.map((t) => (
              <SelectItem key={t} value={t}>
                {NOMES_IMPULSO[t]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button type="button" disabled={pending || !espacoId} onClick={criar}>
        {pending ? "Programando..." : "Programar divulgação"}
      </Button>
      {erro && <p className="text-sm text-destructive">{erro}</p>}
      {sucesso && <p className="text-sm text-emerald-700">Divulgação programada.</p>}
    </div>
  );
}
