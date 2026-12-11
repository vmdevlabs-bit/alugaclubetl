"use client";

import { useActionState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { enviarInteresse } from "./actions";

export function InteresseForm({ slug, tipo }: { slug: string; tipo: string }) {
  const ehCampo = tipo === "campo_society";
  const [state, formAction, pending] = useActionState(enviarInteresse, undefined);

  if (state?.sucesso) {
    return (
      <div className="space-y-3 rounded-lg border p-4">
        <p>Enviamos seu interesse ao dono. Ele vai falar com você pelo WhatsApp.</p>
        <a href={state.linkWhatsapp} className={buttonVariants()} target="_blank" rel="noreferrer">
          Abrir WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4 rounded-lg border p-4">
      <input type="hidden" name="slug" value={slug} />

      <div className="space-y-2">
        <Label htmlFor="dataDesejada">Data desejada</Label>
        <Input id="dataDesejada" name="dataDesejada" type="date" required />
      </div>
      {ehCampo && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="horaInicio">Horário de início</Label>
            <Input id="horaInicio" name="horaInicio" type="time" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="horaFim">Horário de fim</Label>
            <Input id="horaFim" name="horaFim" type="time" required />
          </div>
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="pessoas">Número de pessoas</Label>
        <Input id="pessoas" name="pessoas" type="number" min={1} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="tipoEvento">Tipo de evento (opcional)</Label>
        <Input id="tipoEvento" name="tipoEvento" placeholder="Aniversário, confraternização..." />
      </div>
      <div className="space-y-2">
        <Label htmlFor="nome">Seu nome</Label>
        <Input id="nome" name="nome" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="telefone">Seu telefone com WhatsApp</Label>
        <Input id="telefone" name="telefone" placeholder="67999999999" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="mensagem">Mensagem (opcional)</Label>
        <Textarea id="mensagem" name="mensagem" />
      </div>
      <div className="flex items-start gap-2">
        <Checkbox id="consentimento" name="consentimento" required />
        <Label htmlFor="consentimento" className="font-normal">
          Autorizo enviar meus dados ao dono deste espaço
        </Label>
      </div>
      <p className="text-xs text-muted-foreground">
        Veja como tratamos seus dados na{" "}
        <a href="/privacidade" target="_blank" rel="noreferrer" className="underline">
          Política de Privacidade
        </a>
        .
      </p>

      {state?.erro && <p className="text-sm text-destructive">{state.erro}</p>}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Enviando..." : "Enviar interesse"}
      </Button>
    </form>
  );
}
