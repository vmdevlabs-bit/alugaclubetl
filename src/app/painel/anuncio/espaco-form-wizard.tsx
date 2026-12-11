"use client";

import { useActionState, useRef, useState } from "react";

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
import { ESTRUTURA_OPCOES } from "@/lib/estrutura";

const TIPOS = [
  { value: "rancho", label: "Rancho" },
  { value: "clube", label: "Clube com piscina" },
  { value: "salao", label: "Salão de eventos" },
  { value: "campo_society", label: "Campo de futebol society" },
];

const TOTAL_PASSOS = 4;
const TITULOS_PASSO = ["Sobre o espaço", "Estrutura", "Regras e horários", "Contato e revisão"];

type AcaoSalvar = (
  prevState: unknown,
  formData: FormData,
) => Promise<{ erro?: string; sucesso?: string } | undefined>;

// Fotos e bloqueio de datas (passos 1 e 3 do SPEC original) exigem um
// espacoId que só existe depois que esse cadastro é salvo — por isso ficam
// de fora daqui e aparecem na tela de edição, que abre em seguida.
function passoEstaValido(passo: number, dados: FormData): { valido: boolean; mensagem: string } {
  switch (passo) {
    case 1:
      if (
        !dados.get("nome")?.toString().trim() ||
        !dados.get("tipo") ||
        !dados.get("bairro")?.toString().trim() ||
        !dados.get("capacidade")?.toString().trim() ||
        !dados.get("endereco")?.toString().trim()
      ) {
        return { valido: false, mensagem: "Preencha nome, tipo, bairro, capacidade e endereço." };
      }
      return { valido: true, mensagem: "" };
    case 4:
      if (!dados.get("whatsapp")?.toString().trim()) {
        return { valido: false, mensagem: "Informe o WhatsApp." };
      }
      if (dados.get("declarouAutorizacao") !== "on") {
        return { valido: false, mensagem: "Você precisa declarar que é o proprietário ou tem autorização." };
      }
      if (dados.get("aceitouTermos") !== "on") {
        return { valido: false, mensagem: "Você precisa aceitar os Termos de Local/Serviços." };
      }
      return { valido: true, mensagem: "" };
    default:
      return { valido: true, mensagem: "" };
  }
}

export function EspacoFormWizard({ action }: { action: AcaoSalvar }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const formRef = useRef<HTMLFormElement>(null);
  const [passo, setPasso] = useState(1);
  const [erroPasso, setErroPasso] = useState<string | null>(null);
  const [resumo, setResumo] = useState<Record<string, string>>({});

  function irPara(destino: number) {
    if (destino > passo && formRef.current) {
      const { valido, mensagem } = passoEstaValido(passo, new FormData(formRef.current));
      if (!valido) {
        setErroPasso(mensagem);
        return;
      }
    }
    setErroPasso(null);
    if (destino === TOTAL_PASSOS && formRef.current) {
      const dados = new FormData(formRef.current);
      setResumo({
        nome: dados.get("nome")?.toString() ?? "",
        tipo: TIPOS.find((t) => t.value === dados.get("tipo"))?.label ?? "",
        bairro: dados.get("bairro")?.toString() ?? "",
        capacidade: dados.get("capacidade")?.toString() ?? "",
        precoAPartir: dados.get("precoAPartir")?.toString() ?? "",
        estrutura: ESTRUTURA_OPCOES.filter((o) => dados.getAll("estrutura").includes(o.value))
          .map((o) => o.label)
          .join(", "),
        regras: dados.get("regras")?.toString() ?? "",
      });
    }
    setPasso(destino);
  }

  return (
    <form ref={formRef} action={formAction} className="space-y-6 rounded-lg border p-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Passo {passo} de {TOTAL_PASSOS}
          </span>
          <span>{TITULOS_PASSO[passo - 1]}</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${(passo / TOTAL_PASSOS) * 100}%` }}
          />
        </div>
      </div>

      <div className={passo === 1 ? "space-y-4" : "hidden"}>
        <div className="space-y-2">
          <Label htmlFor="nome">Nome do espaço</Label>
          <Input id="nome" name="nome" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="tipo">Tipo</Label>
          <Select name="tipo" required>
            <SelectTrigger id="tipo" className="w-full">
              <SelectValue placeholder="Selecione o tipo" />
            </SelectTrigger>
            <SelectContent>
              {TIPOS.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="bairro">Bairro</Label>
            <Input id="bairro" name="bairro" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="capacidade">Capacidade (pessoas)</Label>
            <Input id="capacidade" name="capacidade" type="number" min={1} required />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="endereco">Endereço completo (privado, não aparece no site)</Label>
          <Input id="endereco" name="endereco" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="precoAPartir">Preço a partir de (R$, opcional)</Label>
          <Input id="precoAPartir" name="precoAPartir" type="number" step="0.01" min={0} />
        </div>
      </div>

      <div className={passo === 2 ? "space-y-4" : "hidden"}>
        <div className="space-y-2">
          <Label>Estrutura</Label>
          <div className="flex flex-wrap gap-4">
            {ESTRUTURA_OPCOES.map((opcao) => (
              <div key={opcao.value} className="flex items-center gap-2">
                <Checkbox id={`estrutura-${opcao.value}`} name="estrutura" value={opcao.value} />
                <Label htmlFor={`estrutura-${opcao.value}`} className="font-normal">
                  {opcao.label}
                </Label>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={passo === 3 ? "space-y-4" : "hidden"}>
        <div className="space-y-2">
          <Label htmlFor="descricao">Descrição</Label>
          <Textarea id="descricao" name="descricao" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="regras">Regras do espaço</Label>
          <Textarea id="regras" name="regras" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="checkIn">Check-in (opcional)</Label>
            <Input id="checkIn" name="checkIn" type="time" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="checkOut">Check-out (opcional)</Label>
            <Input id="checkOut" name="checkOut" type="time" />
          </div>
        </div>
      </div>

      <div className={passo === 4 ? "space-y-4" : "hidden"}>
        <div className="space-y-2">
          <Label htmlFor="whatsapp">WhatsApp que recebe os interesses (com DDD)</Label>
          <Input id="whatsapp" name="whatsapp" placeholder="67999999999" required />
        </div>

        <div className="flex items-center gap-2">
          <Checkbox id="declarouAutorizacao" name="declarouAutorizacao" />
          <Label htmlFor="declarouAutorizacao" className="font-normal">
            Declaro que sou proprietário ou tenho autorização para alugar este espaço
          </Label>
        </div>

        <div className="flex items-center gap-2">
          <Checkbox id="aceitouTermos" name="aceitouTermos" />
          <Label htmlFor="aceitouTermos" className="font-normal">
            Li e aceito os{" "}
            <a href="/termos/locador" target="_blank" className="underline">
              Termos de Local/Serviços
            </a>
          </Label>
        </div>

        <div className="space-y-1 rounded-md border bg-muted/40 p-3 text-sm text-muted-foreground">
          <p className="font-medium text-foreground">Revisão</p>
          <p>
            {resumo.nome} · {resumo.tipo} · {resumo.bairro} · até {resumo.capacidade} pessoas
          </p>
          {resumo.precoAPartir && <p>A partir de R$ {resumo.precoAPartir}</p>}
          {resumo.estrutura && <p>Estrutura: {resumo.estrutura}</p>}
          {resumo.regras && <p>Regras: {resumo.regras}</p>}
        </div>
      </div>

      {erroPasso && <p className="text-sm text-destructive">{erroPasso}</p>}
      {state?.erro && <p className="text-sm text-destructive">{state.erro}</p>}
      {state?.sucesso && <p className="text-sm text-emerald-600">{state.sucesso}</p>}

      <div className="flex items-center justify-between border-t pt-4">
        <Button type="button" variant="outline" disabled={passo === 1} onClick={() => irPara(passo - 1)}>
          Voltar
        </Button>
        {passo < TOTAL_PASSOS ? (
          <Button type="button" onClick={() => irPara(passo + 1)}>
            Próximo
          </Button>
        ) : (
          <Button type="submit" disabled={pending}>
            {pending ? "Salvando..." : "Salvar anúncio"}
          </Button>
        )}
      </div>
    </form>
  );
}
