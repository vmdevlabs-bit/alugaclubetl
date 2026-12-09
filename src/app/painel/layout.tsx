import { redirect } from "next/navigation";
import Link from "next/link";

import { sair } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { getUsuarioAtual } from "@/lib/auth";

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const usuario = await getUsuarioAtual();
  if (!usuario) {
    redirect("/login?next=/painel");
  }

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <Link href="/painel" className="font-semibold">
          Meu painel
        </Link>
        <form action={sair}>
          <Button type="submit" variant="ghost" size="sm">
            Sair
          </Button>
        </form>
      </header>
      <main className="mx-auto max-w-3xl p-6">{children}</main>
    </div>
  );
}
