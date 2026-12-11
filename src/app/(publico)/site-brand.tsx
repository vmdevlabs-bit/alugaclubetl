"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Aluga Campo é uma vitrine separada dentro da mesma plataforma — o nome do
// cabeçalho muda conforme a seção, mas layout/nav/footer continuam os
// mesmos (v1: só baseado na rota, não no tipo do espaço sendo visto).
export function SiteBrand() {
  const pathname = usePathname();
  const dentroDoAlugaCampo = pathname.startsWith("/aluga-campo");

  if (dentroDoAlugaCampo) {
    return (
      <Link href="/aluga-campo" className="text-lg font-black tracking-tight">
        Aluga <span className="text-primary">Campo</span>
      </Link>
    );
  }

  return (
    <Link href="/" className="text-lg font-black tracking-tight">
      Aluga Clube <span className="text-primary">TL</span>
    </Link>
  );
}
