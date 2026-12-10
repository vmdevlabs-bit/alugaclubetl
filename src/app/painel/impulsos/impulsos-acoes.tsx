"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { NOMES_IMPULSO, type TipoImpulso } from "@/lib/impulsos";

import { solicitarImpulsoAction } from "./actions";

const TIPOS: TipoImpulso[] = ["semana", "fim_de_semana", "datas_especiais", "patrocinado"];

export function ImpulsosAcoes() {
  const [pending, startTransition] = useTransition();
  const [sucesso, setSucesso] = useState<TipoImpulso | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  function pedir(tipo: TipoImpulso) {
    setErro(null);
    setSucesso(null);
    startTransition(async () => {
      try {
        await solicitarImpulsoAction(tipo);
        setSucesso(tipo);
      } catch (e) {
        setErro(e instanceof Error ? e.message : "Não foi possível pedir o impulso.");
      }
    });
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Divulgação nas redes sociais do Aluga Clube — incluída no seu plano, sem custo.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        {TIPOS.map((tipo) => (
          <div key={tipo} className="rounded-lg border p-4">
            <p className="font-medium">{NOMES_IMPULSO[tipo]}</p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="mt-2"
              disabled={pending}
              onClick={() => pedir(tipo)}
            >
              {pending ? "Enviando..." : "Pedir impulso"}
            </Button>
          </div>
        ))}
      </div>

      {erro && <p className="text-sm text-destructive">{erro}</p>}
      {sucesso && (
        <p className="text-sm text-emerald-700">
          {NOMES_IMPULSO[sucesso]} pedido! Nossa equipe vai publicar em breve nas redes sociais.
        </p>
      )}
    </div>
  );
}
