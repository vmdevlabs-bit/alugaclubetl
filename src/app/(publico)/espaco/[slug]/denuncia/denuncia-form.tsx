"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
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

import { enviarDenuncia } from "./actions";

const MOTIVOS = [
  { value: "golpe", label: "Golpe" },
  { value: "informacao_falsa", label: "Informação falsa" },
  { value: "nao_existe", label: "O espaço não existe" },
  { value: "outro", label: "Outro" },
];

export function DenunciaForm({ slug }: { slug: string }) {
  const [state, formAction, pending] = useActionState(enviarDenuncia, undefined);

  if (state?.sucesso) {
    return <p className="rounded-lg border p-4">{state.sucesso}</p>;
  }

  return (
    <form action={formAction} className="space-y-4 rounded-lg border p-4">
      <input type="hidden" name="slug" value={slug} />

      <div className="space-y-2">
        <Label htmlFor="motivo">Motivo</Label>
        <Select name="motivo" defaultValue="golpe" required>
          <SelectTrigger id="motivo" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {MOTIVOS.map((m) => (
              <SelectItem key={m.value} value={m.value}>
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="descricao">Descrição (opcional)</Label>
        <Textarea id="descricao" name="descricao" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="telefone">Seu telefone (opcional)</Label>
        <Input id="telefone" name="telefone" placeholder="67999999999" />
      </div>

      {state?.erro && <p className="text-sm text-destructive">{state.erro}</p>}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Enviando..." : "Enviar denúncia"}
      </Button>
    </form>
  );
}
