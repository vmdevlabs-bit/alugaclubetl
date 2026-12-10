"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";

import type { NavLink } from "./nav-links";

export function MobileNavMenu({ links }: { links: NavLink[] }) {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  return (
    <details ref={detailsRef} className="relative sm:hidden">
      <summary
        className="flex h-9 w-9 list-none items-center justify-center rounded-md hover:bg-accent [&::-webkit-details-marker]:hidden"
        aria-label="Abrir menu"
      >
        <Menu className="h-5 w-5" />
      </summary>
      <nav className="absolute top-full right-0 mt-2 flex w-44 flex-col gap-1 rounded-md border bg-popover p-2 text-sm shadow-md">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => {
              // <details> é estado do DOM, não do React — sem isso o menu
              // fica aberto por cima da página depois de navegar.
              if (detailsRef.current) detailsRef.current.open = false;
            }}
            className="rounded px-2 py-1.5 font-bold text-popover-foreground hover:bg-accent"
          >
            {link.rotulo}
          </Link>
        ))}
      </nav>
    </details>
  );
}
