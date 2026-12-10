"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";

export function PixPagamento({ codigo }: { codigo: string }) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex justify-center rounded-lg border bg-white p-3">
        <QRCodeSVG value={codigo} size={200} marginSize={2} />
      </div>
      <button
        type="button"
        onClick={copiar}
        className="w-full truncate rounded-lg border px-3 py-2 text-left font-mono text-xs text-muted-foreground hover:bg-muted"
        title="Clique para copiar"
      >
        {codigo}
      </button>
      <p className="text-xs text-muted-foreground">
        {copiado ? "Copiado! " : ""}Escaneie o QR code ou copie o código acima e cole no Pix do seu banco.
      </p>
    </div>
  );
}
