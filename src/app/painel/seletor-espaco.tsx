"use client";

export function SeletorEspaco({
  espacos,
  espacoIdAtual,
  basePath,
}: {
  espacos: { id: string; nome: string }[];
  espacoIdAtual: string;
  basePath: string;
}) {
  if (espacos.length <= 1) return null;

  return (
    <form method="get" action={basePath} className="flex items-center gap-2 text-sm">
      <label htmlFor="seletor-espaco" className="text-muted-foreground">
        Espaço:
      </label>
      <select
        id="seletor-espaco"
        name="espacoId"
        defaultValue={espacoIdAtual}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className="rounded-md border bg-background px-2 py-1"
      >
        {espacos.map((e) => (
          <option key={e.id} value={e.id}>
            {e.nome}
          </option>
        ))}
      </select>
    </form>
  );
}
