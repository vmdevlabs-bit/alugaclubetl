import Link from "next/link";

export default function PublicoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <Link href="/" className="font-semibold">
          Aluga Clube TL
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/espacos" className="text-muted-foreground hover:text-foreground">
            Espaços
          </Link>
          <Link href="/login" className="text-muted-foreground hover:text-foreground">
            Sou dono de um espaço
          </Link>
        </nav>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="mt-auto flex flex-wrap justify-center gap-4 border-t px-6 py-6 text-sm text-muted-foreground">
        <Link href="/termos" className="hover:text-foreground">
          Termos de uso
        </Link>
        <Link href="/privacidade" className="hover:text-foreground">
          Privacidade
        </Link>
      </footer>
    </div>
  );
}
