import Link from "next/link";

import { getResumoClientes, getResumoFinanceiro, listarMaisVisitados } from "@/db/queries/admin";

import { Cartao } from "./cartao";

const ROTULO_STATUS: Record<string, string> = {
  em_analise: "Em análise",
  publicado: "Publicado",
  pausado: "Pausado",
  removido: "Removido",
};

export default async function AdminDashboardPage() {
  const [clientes, financeiro, maisVisitados] = await Promise.all([
    getResumoClientes(),
    getResumoFinanceiro(),
    listarMaisVisitados(10),
  ]);

  return (
    <div className="space-y-8">
      <h1 className="text-xl font-semibold">Dashboard</h1>

      <section className="space-y-3">
        <h2 className="font-medium">Clientes</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Cartao label="Donos cadastrados" valor={String(clientes.totalDonos)} />
          <Cartao label="Novos (30 dias)" valor={String(clientes.novosUltimos30Dias)} />
          <Cartao label="Espaços publicados" valor={String(clientes.porStatus.publicado)} />
          <Cartao label="Em análise" valor={String(clientes.porStatus.em_analise)} />
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-medium">Financeiro</h2>
          <Link href="/admin/financeiro" className="text-sm text-muted-foreground hover:text-foreground">
            Ver financeiro completo →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Cartao label="Assinaturas ativas" valor={String(financeiro.assinaturasAtivas)} />
          <Cartao label="Inadimplentes" valor={String(financeiro.inadimplentes)} />
          <Cartao label="Pagamentos do mês" valor={`R$ ${financeiro.pagamentosDoMes}`} />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-medium">Espaços mais visitados</h2>
        {maisVisitados.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhuma visita registrada ainda.</p>
        ) : (
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/50 text-left text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">Espaço</th>
                  <th className="px-3 py-2 font-medium">Bairro</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 text-right font-medium">Visitas</th>
                </tr>
              </thead>
              <tbody>
                {maisVisitados.map((e) => (
                  <tr key={e.id} className="border-b last:border-0">
                    <td className="px-3 py-2">{e.nome}</td>
                    <td className="px-3 py-2 text-muted-foreground">{e.bairro}</td>
                    <td className="px-3 py-2 text-muted-foreground">{ROTULO_STATUS[e.status]}</td>
                    <td className="px-3 py-2 text-right font-medium">{e.visualizacoes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
