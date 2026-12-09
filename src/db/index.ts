import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

export type Db = ReturnType<typeof drizzle<typeof schema>>;

// Workers não deixa reusar, numa requisição, um socket aberto em outra requisição,
// então o client é criado e fechado a cada chamada (pooler do Supabase: sem prepared statements).
export async function withDb<T>(fn: (db: Db) => Promise<T>): Promise<T> {
  const client = postgres(process.env.DATABASE_URL!, { prepare: false, max: 1 });
  const db = drizzle({ client, schema });
  try {
    return await fn(db);
  } finally {
    await client.end();
  }
}
