---
name: biblioteca-magic-ui
description: Coloca no site componentes animados prontos e gratuitos da Magic UI (magicui.design, licença MIT), como marquee, blur-fade, shimmer-button, border-beam, number-ticker, particles e globe. Use quando o usuário pedir uma animação pronta, um efeito "da Magic UI", um componente animado para React/Next/Vite, ou quiser escolher um efeito numa biblioteca em vez de construir do zero.
---

# Biblioteca: Magic UI

Magic UI é uma coleção gratuita (licença MIT) de componentes animados para React + Tailwind, instalados pelo CLI do shadcn. O código vem para dentro do projeto: fica editável e não depende de pacote fechado.

**Grátis:** todos os componentes do catálogo em https://magicui.design/docs/components.
**Pago (não usar sem o usuário pedir):** os modelos "Magic UI Pro". Esta skill trabalha só com os componentes grátis.

## Quando usar

- O usuário quer "uma animação pronta", "aquele efeito de letreiro passando", "botão brilhando", "texto que aparece com desfoque", "números contando", "globo girando" etc.
- O projeto é React (Vite, Next.js, Astro com React, React Router). Se o site for HTML puro, avise que a Magic UI precisa de React; ofereça migrar para Vite + React ou fazer o efeito com GSAP (skills `gsap-core` e `gsap-scrolltrigger`).

## Passo a passo

0. **Precisa mesmo?** Se o tom do site é calmo ou sóbrio, um efeito chamativo pode atrapalhar. Diga isso ao usuário; "nenhum efeito pronto" é uma resposta válida.
1. **Confira a base do projeto.** Precisa de React, Tailwind CSS v4 e um `components.json` na raiz. Se faltar, num projeto Vite (sequência testada):
   1. `npm install tailwindcss @tailwindcss/vite` e `npm install -D @types/node`;
   2. em `vite.config.ts`: `plugins: [react(), tailwindcss()]` e `resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } }`;
   3. em `tsconfig.json` e `tsconfig.app.json`, dentro de `compilerOptions`: `"paths": { "@/*": ["./src/*"] }`;
   4. troque o conteúdo de `src/index.css` por `@import "tailwindcss";`;
   5. `npx shadcn@latest init -t vite -b radix -p nova --no-monorepo -y` (sem as opções ele faz perguntas e trava).
   Guia oficial: https://ui.shadcn.com/docs/installation/vite.
2. **Ajude o usuário a escolher.** Mostre até 3 opções do catálogo que combinem com o pedido, com o link da página de cada uma (`https://magicui.design/docs/components/<nome>`), e espere ele escolher. A lista completa de nomes está em https://magicui.design/r/registry.json (ignore os itens que terminam em `-demo`).
3. **Instale o escolhido:**
   ```bash
   npx shadcn@latest add @magicui/<nome>
   ```
   Exemplos testados: `@magicui/marquee`, `@magicui/blur-fade`, `@magicui/shimmer-button`.
   Alternativa pelo endereço: `npx shadcn@latest add "https://magicui.design/r/<nome>.json"`.
   O registro `@magicui` já é conhecido pelo CLI do shadcn: na primeira instalação ele se acrescenta sozinho ao `components.json`. O CLI cria `src/components/ui/<nome>.tsx`, instala as dependências (por exemplo `motion`) e acrescenta o que faltar no CSS.
4. **Use no site:** `import { Marquee } from "@/components/ui/marquee"`. Leia o arquivo criado para ver as props (ex.: `pauseOnHover`, `reverse`, `delay`, `inView`) antes de usar.
5. **Encaixe na marca:** troque cores, fontes e textos para os do site (classes Tailwind ou variáveis CSS). Não deixe o texto de exemplo em inglês.
6. **Movimento com responsabilidade:** no máximo 1 efeito chamativo por seção. Respeite `prefers-reduced-motion`: com `motion`, use o hook `useReducedMotion()`; em CSS, `@media (prefers-reduced-motion: reduce) { ... animation: none; }`. Evite misturar muitas bibliotecas de animação no mesmo site (Magic UI usa `motion`; React Bits costuma usar `gsap`).
7. **Confira:** rode `npm run build` e abra o site. Se der erro de importação, verifique o atalho `@` e se o CLI instalou as dependências.

## Atalho opcional: o Claude procura os componentes sozinho (MCP)

Na pasta do projeto: `npx shadcn@latest mcp init --client claude` (cria `.mcp.json` só neste projeto). Depois de reiniciar o Claude Code, ele consegue listar e instalar componentes do registro `@magicui` direto.

## Regras

- Só componentes grátis. Nunca instale nada que peça login ou pagamento.
- Licença MIT: pode usar em site pessoal e comercial; mantenha o código como veio ou adapte à vontade.
- Não copie a página inteira de exemplo; pegue o componente e adapte.
