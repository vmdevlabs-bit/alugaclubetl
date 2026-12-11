import { formatarDataPtBr } from "@/lib/datas";

export function linkInteresseWhatsapp(params: {
  whatsappDono: string;
  nome: string;
  dataDesejada: string;
  horaInicio?: string;
  horaFim?: string;
  pessoas: number;
  tipoEvento?: string;
}) {
  const linhas = [
    `Olá! Vi o anúncio no Aluga Clube e tenho interesse.`,
    `Nome: ${params.nome}`,
    `Data desejada: ${formatarDataPtBr(params.dataDesejada)}`,
  ];
  if (params.horaInicio && params.horaFim) {
    linhas.push(`Horário: ${params.horaInicio} às ${params.horaFim}`);
  }
  linhas.push(`Pessoas: ${params.pessoas}`);
  if (params.tipoEvento) linhas.push(`Tipo de evento: ${params.tipoEvento}`);

  const mensagem = encodeURIComponent(linhas.join("\n"));
  return `https://wa.me/55${params.whatsappDono}?text=${mensagem}`;
}

export function linkAgendarVerificacao(params: { whatsappDono: string; espacoNome: string }) {
  const mensagem = encodeURIComponent(
    `Olá! Aqui é do Aluga Clube. Recebemos o pagamento da verificação do espaço "${params.espacoNome}". ` +
      `Vamos combinar a visita ou vídeo chamada?`,
  );
  return `https://wa.me/55${params.whatsappDono}?text=${mensagem}`;
}

// Compartilhar o anúncio sem número fixo — abre o seletor de contato do
// WhatsApp, diferente dos outros links daqui que já miram um número.
export function linkCompartilharEspaco(params: { nome: string; url: string }) {
  const mensagem = encodeURIComponent(
    `Dá uma olhada no ${params.nome} no Aluga Clube TL: ${params.url}`,
  );
  return `https://wa.me/?text=${mensagem}`;
}

export function linkRespostaInteresse(params: {
  telefoneInteressado: string;
  nomeInteressado: string;
  dataDesejada: string;
  horaInicio?: string | null;
  horaFim?: string | null;
}) {
  const horario =
    params.horaInicio && params.horaFim
      ? `, horário ${params.horaInicio.slice(0, 5)} às ${params.horaFim.slice(0, 5)}`
      : "";
  const mensagem = encodeURIComponent(
    `Olá ${params.nomeInteressado}! Vi seu interesse pelo espaço (data ${formatarDataPtBr(params.dataDesejada)}${horario}).`,
  );
  return `https://wa.me/55${params.telefoneInteressado}?text=${mensagem}`;
}
