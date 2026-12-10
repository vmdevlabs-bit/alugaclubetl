import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export default function PainelPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Bem-vindo</h1>
      <Link href="/painel/espacos" className={buttonVariants()}>
        Meus espaços
      </Link>
    </div>
  );
}
