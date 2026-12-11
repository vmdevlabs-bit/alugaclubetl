import { notFound } from "next/navigation";

import { getEspacoPublicadoPorSlug } from "@/db/queries/publico";

import { InteresseForm } from "./interesse-form";

export const dynamic = "force-dynamic";

export default async function InteressePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const espaco = await getEspacoPublicadoPorSlug(slug);
  if (!espaco) notFound();

  return (
    <div className="mx-auto max-w-sm space-y-4 p-6">
      <h1 className="text-xl font-semibold">Tenho interesse em {espaco.nome}</h1>
      <InteresseForm slug={slug} tipo={espaco.tipo} />
    </div>
  );
}
