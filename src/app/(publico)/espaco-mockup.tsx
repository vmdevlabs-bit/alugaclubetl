const CARTAO_ESTRUTURA = [
  { nome: "Chácara Recanto do Sol", bairro: "Jardim Alvorada", preco: "R$ 450", selo: "Verificado" },
  { nome: "Rancho Beira Rio", bairro: "Distrito Industrial", preco: "R$ 380", selo: "Completo" },
];

// Mockup ilustrativo do próprio produto (não é uma captura de tela real) —
// mostra o que o visitante encontra no catálogo, com dados de exemplo.
export function EspacoMockup() {
  return (
    <div className="relative mx-auto w-full max-w-sm">
      <div
        aria-hidden
        className="absolute -inset-10 -z-10 rounded-full bg-primary/35 blur-[70px] dark:bg-primary/25"
      />
      {CARTAO_ESTRUTURA.map((item, i) => (
        <div
          key={item.nome}
          className="absolute inset-x-4 overflow-hidden rounded-2xl border border-border bg-card shadow-xl"
          style={{
            top: `${i * 28}px`,
            transform: `rotate(${i === 0 ? -3 : 2}deg)`,
            zIndex: 2 - i,
          }}
        >
          <div className="flex h-28 items-end bg-gradient-to-br from-primary/40 to-primary/10 p-3">
            <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
              {item.selo}
            </span>
          </div>
          <div className="space-y-1 p-3">
            <p className="font-semibold">{item.nome}</p>
            <p className="text-sm text-muted-foreground">{item.bairro} · a partir de {item.preco}</p>
          </div>
        </div>
      ))}
      <div className="invisible h-72" aria-hidden />
    </div>
  );
}
