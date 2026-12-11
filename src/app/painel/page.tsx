import Link from "next/link";
import { redirect } from "next/navigation";

import { listarEspacosDoDono } from "@/db/queries/espacos";
import { getUsuarioAtual } from "@/lib/auth";
import { buttonVariants } from "@/components/ui/button";

import { BoasVindasModal } from "./boas-vindas-modal";

export default async function PainelPage() {
  const usuario = await getUsuarioAtual();
  if (!usuario) redirect("/login?next=/painel");

  const espacos = await listarEspacosDoDono(usuario.id);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Bem-vindo</h1>
      <Link href="/painel/espacos" className={buttonVariants()}>
        Meus espaços
      </Link>
      {espacos.length === 0 && <BoasVindasModal />}
    </div>
  );
}
