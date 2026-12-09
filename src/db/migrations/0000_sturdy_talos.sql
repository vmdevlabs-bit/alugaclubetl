CREATE TYPE "public"."plano" AS ENUM('basico', 'completo');--> statement-breakpoint
CREATE TYPE "public"."status_anuncio" AS ENUM('em_analise', 'publicado', 'pausado', 'removido');--> statement-breakpoint
CREATE TYPE "public"."status_assinatura" AS ENUM('ativa', 'atrasada', 'cancelada');--> statement-breakpoint
CREATE TYPE "public"."status_impulso" AS ENUM('aguardando_pagamento', 'agendado', 'publicado', 'expirado');--> statement-breakpoint
CREATE TYPE "public"."status_reserva" AS ENUM('pre_reserva', 'confirmada', 'concluida', 'cancelada', 'bloqueada');--> statement-breakpoint
CREATE TYPE "public"."tipo_espaco" AS ENUM('chacara', 'rancho', 'clube', 'salao');--> statement-breakpoint
CREATE TYPE "public"."tipo_impulso" AS ENUM('semana', 'fim_de_semana', 'datas_especiais', 'patrocinado');--> statement-breakpoint
CREATE TYPE "public"."tipo_pagamento" AS ENUM('assinatura', 'impulso', 'verificacao');--> statement-breakpoint
CREATE TABLE "assinaturas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"dono_id" uuid NOT NULL,
	"plano" "plano" DEFAULT 'basico' NOT NULL,
	"status" "status_assinatura" DEFAULT 'ativa' NOT NULL,
	"cobrancas_pagas" integer DEFAULT 0 NOT NULL,
	"proxima_cobranca" date,
	"atualizado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "assinaturas_dono_id_unique" UNIQUE("dono_id")
);
--> statement-breakpoint
ALTER TABLE "assinaturas" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
-- "auth"."users" já existe (gerenciada pelo Supabase Auth); não criamos nem alteramos aqui.
CREATE TABLE "configuracoes" (
	"chave" text PRIMARY KEY NOT NULL,
	"valor" jsonb NOT NULL
);
--> statement-breakpoint
ALTER TABLE "configuracoes" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "denuncias" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"espaco_id" uuid NOT NULL,
	"motivo" text NOT NULL,
	"descricao" text,
	"telefone" text,
	"status" text DEFAULT 'aberta' NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "denuncias_motivo_check" CHECK ("denuncias"."motivo" in ('golpe','informacao_falsa','nao_existe','outro')),
	CONSTRAINT "denuncias_status_check" CHECK ("denuncias"."status" in ('aberta','arquivada','acao_tomada'))
);
--> statement-breakpoint
ALTER TABLE "denuncias" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "espacos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"dono_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"nome" text NOT NULL,
	"tipo" "tipo_espaco" NOT NULL,
	"bairro" text NOT NULL,
	"endereco" text NOT NULL,
	"capacidade" integer NOT NULL,
	"preco_a_partir" numeric(10, 2),
	"descricao" text,
	"estrutura" text[] DEFAULT '{}'::text[] NOT NULL,
	"regras" text,
	"whatsapp" text NOT NULL,
	"status" "status_anuncio" DEFAULT 'em_analise' NOT NULL,
	"motivo_status" text,
	"verificado_em" date,
	"declarou_autorizacao" boolean DEFAULT false NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"atualizado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "espacos_slug_unique" UNIQUE("slug"),
	CONSTRAINT "espacos_capacidade_check" CHECK ("espacos"."capacidade" > 0)
);
--> statement-breakpoint
ALTER TABLE "espacos" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "fotos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"espaco_id" uuid NOT NULL,
	"caminho" text NOT NULL,
	"ordem" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "fotos" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "historico" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"espaco_id" uuid,
	"dono_id" uuid,
	"evento" text NOT NULL,
	"dados" jsonb,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "historico" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "impulsos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"espaco_id" uuid NOT NULL,
	"tipo" "tipo_impulso" NOT NULL,
	"inicio" date,
	"fim" date,
	"status" "status_impulso" DEFAULT 'aguardando_pagamento' NOT NULL,
	"gratis_do_plano" boolean DEFAULT false NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "impulsos" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "interesses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"espaco_id" uuid NOT NULL,
	"data_desejada" date NOT NULL,
	"pessoas" integer NOT NULL,
	"tipo_evento" text,
	"nome" text NOT NULL,
	"telefone" text NOT NULL,
	"mensagem" text,
	"consentimento" boolean NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "interesses_pessoas_check" CHECK ("interesses"."pessoas" > 0),
	CONSTRAINT "interesses_consentimento_check" CHECK ("interesses"."consentimento" = true)
);
--> statement-breakpoint
ALTER TABLE "interesses" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "pagamentos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"dono_id" uuid NOT NULL,
	"tipo" "tipo_pagamento" NOT NULL,
	"referencia_id" uuid,
	"valor" numeric(10, 2) NOT NULL,
	"pago" boolean DEFAULT false NOT NULL,
	"ref_infinitepay" text,
	"pago_em" timestamp with time zone,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "pagamentos" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "perfis" (
	"id" uuid PRIMARY KEY NOT NULL,
	"nome" text NOT NULL,
	"telefone" text,
	"papel" text DEFAULT 'dono' NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "perfis_papel_check" CHECK ("perfis"."papel" in ('dono','admin'))
);
--> statement-breakpoint
ALTER TABLE "perfis" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "reservas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"espaco_id" uuid NOT NULL,
	"interesse_id" uuid,
	"data" date NOT NULL,
	"status" "status_reserva" DEFAULT 'pre_reserva' NOT NULL,
	"cliente_nome" text,
	"cliente_telefone" text,
	"pessoas" integer,
	"tipo_evento" text,
	"valor" numeric(10, 2),
	"sinal" numeric(10, 2),
	"saldo" numeric(10, 2),
	"vencimento_saldo" date,
	"observacoes" text,
	"expira_em" timestamp with time zone,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "reservas" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "assinaturas" ADD CONSTRAINT "assinaturas_dono_id_perfis_id_fk" FOREIGN KEY ("dono_id") REFERENCES "public"."perfis"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "denuncias" ADD CONSTRAINT "denuncias_espaco_id_espacos_id_fk" FOREIGN KEY ("espaco_id") REFERENCES "public"."espacos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "espacos" ADD CONSTRAINT "espacos_dono_id_perfis_id_fk" FOREIGN KEY ("dono_id") REFERENCES "public"."perfis"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fotos" ADD CONSTRAINT "fotos_espaco_id_espacos_id_fk" FOREIGN KEY ("espaco_id") REFERENCES "public"."espacos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "historico" ADD CONSTRAINT "historico_espaco_id_espacos_id_fk" FOREIGN KEY ("espaco_id") REFERENCES "public"."espacos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "historico" ADD CONSTRAINT "historico_dono_id_perfis_id_fk" FOREIGN KEY ("dono_id") REFERENCES "public"."perfis"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "impulsos" ADD CONSTRAINT "impulsos_espaco_id_espacos_id_fk" FOREIGN KEY ("espaco_id") REFERENCES "public"."espacos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "interesses" ADD CONSTRAINT "interesses_espaco_id_espacos_id_fk" FOREIGN KEY ("espaco_id") REFERENCES "public"."espacos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pagamentos" ADD CONSTRAINT "pagamentos_dono_id_perfis_id_fk" FOREIGN KEY ("dono_id") REFERENCES "public"."perfis"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "perfis" ADD CONSTRAINT "perfis_id_users_id_fk" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reservas" ADD CONSTRAINT "reservas_espaco_id_espacos_id_fk" FOREIGN KEY ("espaco_id") REFERENCES "public"."espacos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reservas" ADD CONSTRAINT "reservas_interesse_id_interesses_id_fk" FOREIGN KEY ("interesse_id") REFERENCES "public"."interesses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "reservas_data_unica" ON "reservas" USING btree ("espaco_id","data") WHERE "reservas"."status" in ('confirmada','bloqueada');