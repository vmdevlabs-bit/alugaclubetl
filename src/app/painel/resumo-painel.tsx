import { BookOpenCheck, Calendar, CreditCard, Home, MessageCircle, Wallet } from "lucide-react";
import Link from "next/link";

import { formatarDataPtBr } from "@/lib/datas";

const ROTULO_PLANO: Record<string, string> = { basico: "Básico", plus: "Plus", pro: "Pro" };

export type EspacosPorStatus = { publicado: number; emAnalise: number; pausado: number };

function Kpi({
  href,
  titulo,
  valor,
  detalhe,
}: {
  href: string;
  titulo: string;
  valor: string;
  detalhe: string;
}) {
  return (
    <Link href={href} className="block space-y-1 rounded-lg border p-4 transition-colors hover:bg-accent/50">
      <p className="text-sm text-muted-foreground">{titulo}</p>
      <p className="text-2xl font-semibold">{valor}</p>
      <p className="text-sm text-muted-foreground">{detalhe}</p>
    </Link>
  );
}

export function ResumoKpis({
  espacos,
  interessesPendentes,
  proximaReserva,
  plano,
}: {
  espacos: EspacosPorStatus;
  interessesPendentes: number;
  proximaReserva: { data: string; espacoNome: string } | null;
  plano: { nome: string; emUso: number; limite: number } | null;
}) {
  const totalEspacos = espacos.publicado + espacos.emAnalise + espacos.pausado;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Kpi
        href="/painel/espacos"
        titulo="Espaços"
        valor={String(totalEspacos)}
        detalhe={`${espacos.publicado} publicado(s) · ${espacos.emAnalise} em análise · ${espacos.pausado} pausado(s)`}
      />
      <Kpi
        href="/painel/interesses"
        titulo="Interesses pendentes"
        valor={String(interessesPendentes)}
        detalhe={interessesPendentes > 0 ? "Aguardando resposta" : "Nenhum por enquanto"}
      />
      <Kpi
        href="/painel/reservas"
        titulo="Próxima reserva confirmada"
        valor={proximaReserva ? formatarDataPtBr(proximaReserva.data) : "—"}
        detalhe={proximaReserva ? proximaReserva.espacoNome : "Nenhuma reserva confirmada ainda"}
      />
      <Kpi
        href="/painel/plano"
        titulo="Plano atual"
        valor={plano ? ROTULO_PLANO[plano.nome] : "Nenhum"}
        detalhe={plano ? `${plano.emUso} de ${plano.limite} publicação(ões) em uso` : "Assine um plano"}
      />
    </div>
  );
}

const ATALHOS = [
  { href: "/painel/espacos", icone: Home, titulo: "Meus espaços", frase: "Cadastre e gerencie seus anúncios" },
  { href: "/painel/interesses", icone: MessageCircle, titulo: "Interesses", frase: "Quem demonstrou interesse" },
  { href: "/painel/agenda", icone: Calendar, titulo: "Agenda", frase: "Datas livres e bloqueios" },
  { href: "/painel/reservas", icone: BookOpenCheck, titulo: "Reservas", frase: "Reservas confirmadas e pré-reservas" },
  { href: "/painel/financas", icone: Wallet, titulo: "Finanças", frase: "Entradas e despesas do seu negócio" },
  { href: "/painel/plano", icone: CreditCard, titulo: "Meu plano", frase: "Assinatura e cota de publicações" },
];

export function AtalhosGrid() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {ATALHOS.map((atalho) => (
        <Link
          key={atalho.href}
          href={atalho.href}
          className="flex items-start gap-3 rounded-lg border p-4 transition-colors hover:bg-accent/50"
        >
          <atalho.icone className="h-6 w-6 shrink-0 text-muted-foreground" />
          <div>
            <p className="font-medium">{atalho.titulo}</p>
            <p className="text-sm text-muted-foreground">{atalho.frase}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
