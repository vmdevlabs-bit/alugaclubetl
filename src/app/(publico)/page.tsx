import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { listarDestaques } from "@/db/queries/publico";

import { EspacoCard } from "./espaco-card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const destaques = await listarDestaques(3);

  return (
    <div className="mx-auto max-w-5xl space-y-10 p-6">
      <section className="space-y-4 text-center">
        <h1 className="text-2xl font-semibold">
          Chácaras, ranchos e clubes para festas em Três Lagoas
        </h1>
        <p className="text-muted-foreground">
          Veja fotos, estrutura e fale direto com o dono pelo WhatsApp.
        </p>
        <Link href="/espacos" className={buttonVariants({ size: "lg" })}>
          Ver espaços
        </Link>
      </section>

      {destaques.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Em destaque</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {destaques.map((espaco) => (
              <EspacoCard key={espaco.id} espaco={espaco} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
