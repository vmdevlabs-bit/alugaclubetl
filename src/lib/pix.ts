// Gera o "Pix copia e cola" (BR Code) direto, sem depender de um provedor de
// pagamento: é Pix de verdade, banco a banco, só a confirmação continua manual
// (igual já era com o link da InfinitePay). Formato EMV do Banco Central —
// ver Manual de Padrões para Iniciação do Pix (BR Code).
const GUI_PIX = "br.gov.bcb.pix";

function tlv(id: string, valor: string): string {
  return `${id}${valor.length.toString().padStart(2, "0")}${valor}`;
}

// CRC-16/CCITT-FALSE (poli 0x1021, início 0xFFFF) — o campo "6304" do próprio
// CRC entra no cálculo, só os 4 dígitos finais do checksum ficam de fora.
function crc16(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function textoAscii(texto: string, maximo: number): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, "")
    .slice(0, maximo)
    .trim();
}

// Dados fixos do recebedor — mesmos usados na chave Pix cadastrada no banco.
const NOME_RECEBEDOR = "Misael Henrique da Silva";
const CIDADE_RECEBEDOR = "Tres Lagoas";

// Pix direto (banco a banco), sem depender de provedor de pagamento — a
// confirmação continua manual, igual já era com o link da InfinitePay.
export function gerarPixParaCobranca(valor: string, txid?: string): string | null {
  const chave = process.env.PIX_CHAVE;
  if (!chave) return null;

  return gerarPixCopiaECola({
    chave,
    valor,
    nomeRecebedor: NOME_RECEBEDOR,
    cidade: CIDADE_RECEBEDOR,
    txid,
  });
}

export function gerarPixCopiaECola(params: {
  chave: string;
  valor: string; // "29.90"
  nomeRecebedor: string; // até 25 chars
  cidade: string; // até 15 chars
  txid?: string; // até 25 chars alfanuméricos, "***" se não houver referência
}): string {
  const contaDoRecebedor = tlv("00", GUI_PIX) + tlv("01", params.chave);
  const dadosAdicionais = tlv("05", (params.txid ?? "***").replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***");

  const semCrc =
    tlv("00", "01") + // Payload Format Indicator
    tlv("01", "11") + // Point of Initiation Method: estático, reutilizável
    tlv("26", contaDoRecebedor) + // Merchant Account Information (Pix)
    tlv("52", "0000") + // Merchant Category Code
    tlv("53", "986") + // Moeda: real (ISO 4217)
    tlv("54", params.valor) + // Valor
    tlv("58", "BR") + // País
    tlv("59", textoAscii(params.nomeRecebedor, 25)) + // Nome do recebedor
    tlv("60", textoAscii(params.cidade, 15)) + // Cidade do recebedor
    tlv("62", dadosAdicionais) + // Additional Data Field (txid)
    "6304"; // Prefixo do próprio campo do CRC — entra no cálculo

  return semCrc + crc16(semCrc);
}
