import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";

export default function PublicoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-border/70 bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <Link href="/" className="text-lg font-black tracking-tight">
            Aluga Clube <span className="text-primary">TL</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground sm:flex">
            <Link href="/espacos" className="hover:text-foreground">
              Espaços
            </Link>
            <Link href="/termos" className="hover:text-foreground">
              Termos
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/login" className="hidden text-sm text-muted-foreground hover:text-foreground sm:block">
              Entrar
            </Link>
            <Link href="/cadastro" className={buttonVariants({ size: "sm" })}>
              Anunciar meu espaço
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border/70">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-muted-foreground">
          <p>Aluga Clube TL · Três Lagoas, MS</p>
          <div className="flex gap-4">
            <Link href="/termos" className="hover:text-foreground">
              Termos de uso
            </Link>
            <Link href="/privacidade" className="hover:text-foreground">
              Privacidade
            </Link>
          </div>
        </div>
        <div className="flex justify-center border-t border-border/70 px-6 py-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logos/vmdevlabs-rodape-clara.svg" alt="Desenvolvido por VM Dev Labs" className="h-5 w-auto dark:hidden" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logos/vmdevlabs-rodape-escura.svg"
            alt="Desenvolvido por VM Dev Labs"
            className="hidden h-5 w-auto dark:block"
          />
        </div>
      </footer>
    </div>
  );
}
