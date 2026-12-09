import { notFound } from "next/navigation";

import { getEspacoPublicadoPorSlug } from "@/db/queries/publico";

import { EspacoDetalhe } from "./espaco-detalhe";

export const dynamic = "force-dynamic";

export default async function EspacoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const espaco = await getEspacoPublicadoPorSlug(slug);
  if (!espaco) notFound();

  return (
    <div className="mx-auto max-w-3xl p-6">
      <EspacoDetalhe espaco={espaco} />
    </div>
  );
}
