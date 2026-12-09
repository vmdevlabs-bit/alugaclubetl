function formatarDataPtBr(data: string) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

export function linkInteresseWhatsapp(params: {
  whatsappDono: string;
  nome: string;
  dataDesejada: string;
  pessoas: number;
  tipoEvento?: string;
}) {
  const linhas = [
    `Olá! Vi o anúncio no Aluga Clube e tenho interesse.`,
    `Nome: ${params.nome}`,
    `Data desejada: ${formatarDataPtBr(params.dataDesejada)}`,
    `Pessoas: ${params.pessoas}`,
  ];
  if (params.tipoEvento) linhas.push(`Tipo de evento: ${params.tipoEvento}`);

  const mensagem = encodeURIComponent(linhas.join("\n"));
  return `https://wa.me/55${params.whatsappDono}?text=${mensagem}`;
}
