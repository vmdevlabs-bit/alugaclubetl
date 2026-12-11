import { sql } from "drizzle-orm";
import {
  bigserial,
  boolean,
  check,
  date,
  doublePrecision,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgSchema,
  pgTable,
  text,
  time,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

// Schema gerenciado pelo Supabase Auth — só referenciamos auth.users, nunca a criamos/alteramos.
const authSchema = pgSchema("auth");
export const authUsers = authSchema.table("users", {
  id: uuid("id").primaryKey(),
  // Só leitura (ex.: e-mail no financeiro do admin) — nunca gerenciamos essa tabela.
  email: text("email"),
});

export const tipoEspaco = pgEnum("tipo_espaco", [
  "chacara",
  "rancho",
  "clube",
  "salao",
  "campo_society",
]);
export const statusAnuncio = pgEnum("status_anuncio", [
  "em_analise",
  "publicado",
  "pausado",
  "removido",
]);
export const statusReserva = pgEnum("status_reserva", [
  "pre_reserva",
  "confirmada",
  "concluida",
  "cancelada",
  "bloqueada",
]);
export const plano = pgEnum("plano", ["basico", "plus", "pro"]);
export const statusAssinatura = pgEnum("status_assinatura", ["ativa", "atrasada", "cancelada"]);
export const tipoImpulso = pgEnum("tipo_impulso", [
  "semana",
  "fim_de_semana",
  "datas_especiais",
  "patrocinado",
]);
export const statusImpulso = pgEnum("status_impulso", [
  "aguardando_pagamento",
  "agendado",
  "publicado",
  "expirado",
]);
export const tipoPagamento = pgEnum("tipo_pagamento", ["assinatura", "impulso", "verificacao"]);
export const tipoLancamento = pgEnum("tipo_lancamento", ["entrada", "saida"]);
export const origemLancamento = pgEnum("origem_lancamento", ["manual", "reserva"]);

export const perfis = pgTable(
  "perfis",
  {
    id: uuid("id")
      .primaryKey()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    nome: text("nome").notNull(),
    telefone: text("telefone"),
    papel: text("papel").notNull().default("dono"),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [check("perfis_papel_check", sql`${table.papel} in ('dono','admin')`)],
).enableRLS();

export const espacos = pgTable(
  "espacos",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    donoId: uuid("dono_id")
      .notNull()
      .references(() => perfis.id),
    slug: text("slug").notNull().unique(),
    nome: text("nome").notNull(),
    tipo: tipoEspaco("tipo").notNull(),
    bairro: text("bairro").notNull(),
    // privado, nunca vai para o site — ver view espacos_publicos (M1/M2)
    endereco: text("endereco").notNull(),
    capacidade: integer("capacidade").notNull(),
    // Coordenada do espaço em si (não geocodificada a partir do endereço) —
    // usada só pra ordenar por distância, nunca exposta ao público além do
    // "~X km" já arredondado. Ver src/lib/distancia.ts.
    latitude: doublePrecision("latitude"),
    longitude: doublePrecision("longitude"),
    precoAPartir: numeric("preco_a_partir", { precision: 10, scale: 2 }),
    descricao: text("descricao"),
    estrutura: text("estrutura").array().notNull().default(sql`'{}'::text[]`),
    regras: text("regras"),
    // Horário sugerido, informativo — não trava nada na agenda, é só o que
    // aparece pro inquilino como referência de entrada/saída.
    checkIn: time("check_in"),
    checkOut: time("check_out"),
    whatsapp: text("whatsapp").notNull(),
    status: statusAnuncio("status").notNull().default("em_analise"),
    motivoStatus: text("motivo_status"),
    verificadoEm: date("verificado_em"),
    declarouAutorizacao: boolean("declarou_autorizacao").notNull().default(false),
    // Preenchido uma vez só, na primeira vez que o dono aceita os Termos de
    // Local/Serviços — aprovarEspaco() exige isso antes de publicar.
    termosAceitosEm: timestamp("termos_aceitos_em", { withTimezone: true }),
    visualizacoes: integer("visualizacoes").notNull().default(0),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
    atualizadoEm: timestamp("atualizado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [check("espacos_capacidade_check", sql`${table.capacidade} > 0`)],
).enableRLS();

export const fotos = pgTable(
  "fotos",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    espacoId: uuid("espaco_id")
      .notNull()
      .references(() => espacos.id, { onDelete: "cascade" }),
    // Supabase Storage, bucket público "fotos"
    caminho: text("caminho").notNull(),
    ordem: integer("ordem").notNull().default(0),
  },
).enableRLS();

export const itensInventario = pgTable(
  "itens_inventario",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    espacoId: uuid("espaco_id")
      .notNull()
      .references(() => espacos.id, { onDelete: "cascade" }),
    nome: text("nome").notNull(),
    quantidade: integer("quantidade").notNull().default(1),
    ordem: integer("ordem").notNull().default(0),
  },
  (table) => [check("itens_inventario_quantidade_check", sql`${table.quantidade} > 0`)],
).enableRLS();

export const interesses = pgTable(
  "interesses",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    espacoId: uuid("espaco_id")
      .notNull()
      .references(() => espacos.id, { onDelete: "cascade" }),
    dataDesejada: date("data_desejada").notNull(),
    // só preenchido quando o espaço é campo_society — demais tipos reservam
    // o dia inteiro e não usam horário.
    horaInicio: time("hora_inicio"),
    horaFim: time("hora_fim"),
    pessoas: integer("pessoas").notNull(),
    tipoEvento: text("tipo_evento"),
    nome: text("nome").notNull(),
    telefone: text("telefone").notNull(),
    mensagem: text("mensagem"),
    consentimento: boolean("consentimento").notNull(),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("interesses_pessoas_check", sql`${table.pessoas} > 0`),
    check("interesses_consentimento_check", sql`${table.consentimento} = true`),
  ],
).enableRLS();

export const reservas = pgTable(
  "reservas",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    espacoId: uuid("espaco_id")
      .notNull()
      .references(() => espacos.id, { onDelete: "cascade" }),
    interesseId: uuid("interesse_id").references(() => interesses.id),
    data: date("data").notNull(),
    // idem interesses.horaInicio/horaFim — só preenchido pra campo_society.
    horaInicio: time("hora_inicio"),
    horaFim: time("hora_fim"),
    status: statusReserva("status").notNull().default("pre_reserva"),
    clienteNome: text("cliente_nome"),
    clienteTelefone: text("cliente_telefone"),
    pessoas: integer("pessoas"),
    tipoEvento: text("tipo_evento"),
    valor: numeric("valor", { precision: 10, scale: 2 }),
    sinal: numeric("sinal", { precision: 10, scale: 2 }),
    saldo: numeric("saldo", { precision: 10, scale: 2 }),
    vencimentoSaldo: date("vencimento_saldo"),
    observacoes: text("observacoes"),
    // pré-reserva: agora + prazo configurável (padrão 3 dias)
    expiraEm: timestamp("expira_em", { withTimezone: true }),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  // Trava de sobreposição real (constraint `reservas_sem_sobreposicao`,
  // EXCLUDE USING gist com btree_gist) aplicada fora do Drizzle via SQL cru
  // — mesmo padrão já usado pro trigger de auth.users. Ela por si só cobre
  // o antigo "uma reserva confirmada/bloqueada por dia": uma linha sem
  // horário vira o intervalo [00:00,24:00) do dia inteiro, então chácara/
  // rancho/clube/salão (hora_inicio/hora_fim sempre nulos) continuam
  // travando o dia inteiro como antes; campo_society (sempre com horário)
  // só trava o intervalo marcado.
).enableRLS();

export const lancamentosFinanceiros = pgTable(
  "lancamentos_financeiros",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    donoId: uuid("dono_id")
      .notNull()
      .references(() => perfis.id),
    // null = "Geral", sem espaço específico.
    espacoId: uuid("espaco_id").references(() => espacos.id, { onDelete: "cascade" }),
    // Só preenchido quando origem = 'reserva'.
    reservaId: uuid("reserva_id").references(() => reservas.id),
    tipo: tipoLancamento("tipo").notNull(),
    origem: origemLancamento("origem").notNull().default("manual"),
    categoria: text("categoria"),
    valor: numeric("valor", { precision: 10, scale: 2 }).notNull(),
    data: date("data").notNull(),
    descricao: text("descricao"),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    // Uma reserva só pode virar lançamento uma vez (evita duplicar receita
    // se o dono confirmar duas vezes por engano).
    uniqueIndex("lancamentos_reserva_unica").on(table.reservaId).where(sql`${table.reservaId} is not null`),
  ],
).enableRLS();

export const assinaturas = pgTable(
  "assinaturas",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    donoId: uuid("dono_id")
      .notNull()
      .unique()
      .references(() => perfis.id),
    plano: plano("plano").notNull().default("basico"),
    status: statusAssinatura("status").notNull().default("ativa"),
    // até 6 = R$ 29,90; depois R$ 59,90
    cobrancasPagas: integer("cobrancas_pagas").notNull().default(0),
    proximaCobranca: date("proxima_cobranca"),
    atualizadoEm: timestamp("atualizado_em", { withTimezone: true }).notNull().defaultNow(),
  },
).enableRLS();

export const pagamentos = pgTable(
  "pagamentos",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    donoId: uuid("dono_id")
      .notNull()
      .references(() => perfis.id),
    tipo: tipoPagamento("tipo").notNull(),
    // impulso ou espaço, quando houver
    referenciaId: uuid("referencia_id"),
    // Só quando tipo = 'assinatura': qual plano foi solicitado (o admin usa
    // isso em confirmarPagamento pra saber qual plano aplicar, já que o valor
    // sozinho é ambíguo — Básico e Plus promocional custam o mesmo).
    plano: plano("plano"),
    valor: numeric("valor", { precision: 10, scale: 2 }).notNull(),
    pago: boolean("pago").notNull().default(false),
    refInfinitepay: text("ref_infinitepay"),
    pagoEm: timestamp("pago_em", { withTimezone: true }),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  },
).enableRLS();

export const impulsos = pgTable(
  "impulsos",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    espacoId: uuid("espaco_id")
      .notNull()
      .references(() => espacos.id, { onDelete: "cascade" }),
    tipo: tipoImpulso("tipo").notNull(),
    inicio: date("inicio"),
    fim: date("fim"),
    status: statusImpulso("status").notNull().default("aguardando_pagamento"),
    gratisDoPlano: boolean("gratis_do_plano").notNull().default(false),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  },
).enableRLS();

export const denuncias = pgTable(
  "denuncias",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    espacoId: uuid("espaco_id")
      .notNull()
      .references(() => espacos.id, { onDelete: "cascade" }),
    motivo: text("motivo").notNull(),
    descricao: text("descricao"),
    telefone: text("telefone"),
    status: text("status").notNull().default("aberta"),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check(
      "denuncias_motivo_check",
      sql`${table.motivo} in ('golpe','informacao_falsa','nao_existe','outro')`,
    ),
    check(
      "denuncias_status_check",
      sql`${table.status} in ('aberta','arquivada','acao_tomada')`,
    ),
  ],
).enableRLS();

export const historico = pgTable(
  "historico",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    espacoId: uuid("espaco_id").references(() => espacos.id, { onDelete: "cascade" }),
    donoId: uuid("dono_id").references(() => perfis.id),
    // ex.: 'anuncio_aprovado', 'interesse_recebido'
    evento: text("evento").notNull(),
    dados: jsonb("dados"),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  },
).enableRLS();

export const configuracoes = pgTable(
  "configuracoes",
  {
    // ex.: 'prazo_pre_reserva_dias', 'precos'
    chave: text("chave").primaryKey(),
    valor: jsonb("valor").notNull(),
  },
).enableRLS();
