"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { NOMES_IMPULSO, PRECOS_IMPULSO, type TipoImpulso } from "@/lib/impulsos";

import { comprarImpulsoAction, usarImpulsoGratisAction } from "./actions";

const TIPOS: TipoImpulso[] = ["semana", "fim_de_semana", "datas_especiais", "patrocinado"];

export function ImpulsosAcoes({ gratisDisponivel }: { gratisDisponivel: boolean }) {
  const [pending, startTransition] = useTransition();
  const [resultado, setResultado] = useState<{ tipo: TipoImpulso; valor: string; link: string | null } | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  function comprar(tipo: TipoImpulso) {
    setErro(null);
    setResultado(null);
    startTransition(async () => {
      try {
        const r = await comprarImpulsoAction(tipo);
        setResultado({ tipo, ...r });
      } catch (e) {
        setErro(e instanceof Error ? e.message : "Não foi possível gerar o link de pagamento.");
      }
    });
  }

  function usarGratis() {
    setErro(null);
    startTransition(async () => {
      try {
        await usarImpulsoGratisAction();
      } catch (e) {
        setErro(e instanceof Error ? e.message : "Não foi possível usar o impulso grátis.");
      }
    });
  }

  return (
    <div className="space-y-4">
      {gratisDisponivel && (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-4">
          <p className="text-sm">Seu plano Completo dá direito a 1 Impulso 7 dias grátis este mês.</p>
          <Button type="button" size="sm" className="mt-2" disabled={pending} onClick={usarGratis}>
            Usar impulso grátis
          </Button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {TIPOS.map((tipo) => (
          <div key={tipo} className="rounded-lg border p-4">
            <p className="font-medium">{NOMES_IMPULSO[tipo]}</p>
            <p className="text-sm text-muted-foreground">R$ {PRECOS_IMPULSO[tipo]}</p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="mt-2"
              disabled={pending}
              onClick={() => comprar(tipo)}
            >
              Comprar
            </Button>
          </div>
        ))}
      </div>

      {erro && <p className="text-sm text-destructive">{erro}</p>}

      {resultado && (
        <div className="space-y-2 rounded-lg border p-4">
          <p>
            {NOMES_IMPULSO[resultado.tipo]}: R$ {resultado.valor}
          </p>
          {resultado.link ? (
            <a href={resultado.link} target="_blank" rel="noreferrer" className="text-primary underline">
              Pagar com Pix (InfinitePay)
            </a>
          ) : (
            <p className="text-sm text-destructive">Pagamento indisponível no momento, fale com o suporte.</p>
          )}
          <p className="text-xs text-muted-foreground">Depois de pagar, a confirmação é manual e pode levar um tempo.</p>
        </div>
      )}
    </div>
  );
}
