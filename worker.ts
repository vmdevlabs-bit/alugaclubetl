// Entrypoint customizado: o `main` do wrangler.jsonc aponta pra cá em vez de
// direto pro .open-next/worker.js, só pra poder somar um handler `scheduled`
// (cron) ao lado do `fetch` que o OpenNext já gera. Esse arquivo não é
// Next.js nem é typecheckado por `tsc` (ver tsconfig.json "exclude") — só
// existe pra ser empacotado pelo wrangler, igual o próprio worker.js gerado.
//
// @ts-expect-error: só existe depois de `opennextjs-cloudflare build` (roda
// antes do wrangler, ver scripts "preview"/"deploy" do package.json).
import openNextHandler from "./.open-next/worker.js";

import { expirarPreReservas } from "./src/db/queries/reservas";

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";

const handler = {
  ...openNextHandler,
  async scheduled(_event: unknown, env: Record<string, string>) {
    // withDb() lê de process.env (não de bindings do Workers) — fora de uma
    // requisição HTTP isso nunca é populado sozinho, então copia aqui.
    process.env.DATABASE_URL = env.DATABASE_URL;
    const quantidade = await expirarPreReservas();
    if (quantidade > 0) console.log(`cron: ${quantidade} pré-reserva(s) expirada(s)`);
  },
};

export default handler;
