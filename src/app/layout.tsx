import type { Metadata } from "next";
import { Geist_Mono, Poppins } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Aluga Clube TL",
  description: "Chácaras, ranchos e clubes com piscina para festas em Três Lagoas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${poppins.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* O build do OpenNext/Cloudflare injeta uma chamada a __name() no
            script inline do next-themes (helper do esbuild pra preservar
            nome de função), sem incluir a definição do helper — isso
            quebrava o script de tema com ReferenceError. Polyfill mínimo,
            precisa rodar antes de qualquer outro script da página. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "var __name = window.__name || function(e, n) { try { Object.defineProperty(e, 'name', { value: n, configurable: true }); } catch (_) {} return e; };",
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
