import { drizzle } from "drizzle-orm/postgres-js";
import { after } from "next/server";
import postgres from "postgres";

import * as schema from "./schema";

export type Db = ReturnType<typeof drizzle<typeof schema>>;

// Workers não deixa reusar, numa requisição, um socket aberto em outra requisição,
// então o client é criado a cada chamada (pooler do Supabase: sem prepared statements).
// client.end() aguardando o handshake de fechamento do Postgres pode travar a resposta
// no runtime do Workers; o fechamento roda depois, via after(), sem bloquear o retorno.
export async function withDb<T>(fn: (db: Db) => Promise<T>): Promise<T> {
  const client = postgres(process.env.DATABASE_URL!, { prepare: false, max: 1 });
  const db = drizzle({ client, schema });
  try {
    // Fora de uma requisição (scripts, testes) after() não existe: fecha direto.
    after(() => client.end({ timeout: 5 }));
  } catch {
    return await fn(db).finally(() => client.end({ timeout: 5 }));
  }
  return await fn(db);
}
