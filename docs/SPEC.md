# Plataforma de espaços para eventos — Três Lagoas

Especificação para começar a programar. Versão de 2026-12-11.
Especificação funcional completa: https://claude.ai/artifact/A9DZv8BuG3ePbF6QdVy3Tb
Viabilidade: https://claude.ai/artifact/SrU293T8bMUUNb9tasiERE

## 1. O que é

Plataforma que divulga chácaras, ranchos e clubes com piscina para festas em Três Lagoas
e dá ao dono do espaço (locador) uma ferramenta de gestão de agenda e aluguéis.

- O inquilino nunca paga e não precisa de login.
- Só o dono paga (plano Completo, impulsos, verificação).
- A plataforma só divulga. Valores e trâmites da locação ficam por conta do locador.
  Nenhum pagamento da locação passa pelo sistema. Sinal e saldo são só anotações do dono.

## 2. Stack

| Camada | Escolha | Observação |
| --- | --- | --- |
| Front e back | Next.js (App Router, TypeScript, Server Actions) | Um projeto só |
| Hospedagem | Cloudflare Workers com o adaptador OpenNext | Free na validação, plano pago US$ 5/mês ao cobrar (o Free limita CPU a 10 ms por acesso) |
| Banco | Supabase (Postgres + Auth + Storage) | Alternativa: Neon + Auth próprio. Supabase resolve login e fotos de uma vez |
| ORM | Drizzle | Tipos em TypeScript a partir do schema |
| Estilo | Tailwind CSS + shadcn/ui | |
| Pagamentos | InfinitePay (Pix recorrente, taxa zero) | MVP: link de pagamento e baixa manual no admin |
| WhatsApp | MVP: link wa.me com mensagem pronta. Versão 2: API oficial da Meta | |
| Domínio | .com.br no registro.br | Cerca de R$ 40/ano |

### Criar o projeto

```bash
# Cria um app Next.js já configurado para Cloudflare Workers (OpenNext).
# Confira o comando atual em developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/
npm create cloudflare@latest -- plataforma-espacos --framework=next

cd plataforma-espacos
npm i @supabase/supabase-js @supabase/ssr drizzle-orm postgres zod date-fns
npm i -D drizzle-kit
npx shadcn@latest init

npm run dev          # desenvolvimento local
npm run preview      # testa no runtime do Workers
npm run deploy       # publica no Cloudflare
```

### Variáveis de ambiente (.dev.vars local, secrets no Cloudflare)

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=        # só no servidor
DATABASE_URL=                     # conexão Postgres (pooler) para o Drizzle
NEXT_PUBLIC_SITE_URL=
INFINITEPAY_LINK_COMPLETO_PROMO=  # plano R$ 29,90
INFINITEPAY_LINK_COMPLETO=        # plano R$ 59,90
ADMIN_EMAILS=                     # e-mails com perfil admin
```

Nunca coloque chaves no Git. Adicione `.dev.vars` e `.env*` ao `.gitignore`.

## 3. Estrutura de pastas

```
src/
  app/
    (publico)/
      page.tsx                     # /
      espacos/page.tsx             # /espacos (lista + filtros)
      espaco/[slug]/page.tsx       # /espaco/:slug
      espaco/[slug]/interesse/page.tsx
      datas-livres/page.tsx
      termos/page.tsx
      privacidade/page.tsx
    (auth)/
      login/ cadastro/ esqueci-senha/ redefinir-senha/
    painel/                        # dono, exige login
      page.tsx anuncio/ interesses/ agenda/ reservas/ impulsos/ plano/
    admin/                         # só admin
      page.tsx espacos/ verificacoes/ impulsos/ denuncias/ financeiro/ configuracoes/
  components/
  db/
    schema.ts                      # tabelas Drizzle (seção 4)
    queries/
  lib/
    supabase/ (client.ts, server.ts, middleware.ts)
    whatsapp.ts                    # monta links wa.me e mensagens
    planos.ts                      # regras de preço e acesso por plano
    historico.ts                   # registrar eventos
  middleware.ts                    # protege /painel e /admin
```

## 4. Modelo de dados (Postgres)

```sql
create type tipo_espaco as enum ('chacara','rancho','clube','salao');
create type status_anuncio as enum ('em_analise','publicado','pausado','removido');
create type status_reserva as enum ('pre_reserva','confirmada','concluida','cancelada','bloqueada');
create type plano as enum ('basico','completo');
create type status_assinatura as enum ('ativa','atrasada','cancelada');
create type tipo_impulso as enum ('semana','fim_de_semana','datas_especiais','patrocinado');
create type status_impulso as enum ('aguardando_pagamento','agendado','publicado','expirado');
create type tipo_pagamento as enum ('assinatura','impulso','verificacao');

create table perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null,
  telefone text,
  papel text not null default 'dono' check (papel in ('dono','admin')),
  criado_em timestamptz not null default now()
);

create table espacos (
  id uuid primary key default gen_random_uuid(),
  dono_id uuid not null references perfis(id),
  slug text not null unique,
  nome text not null,
  tipo tipo_espaco not null,
  bairro text not null,
  endereco text not null,                 -- privado, nunca vai para o site
  capacidade int not null check (capacidade > 0),
  preco_a_partir numeric(10,2),
  check_in time,                          -- horário sugerido, informativo
  check_out time,
  descricao text,
  estrutura text[] not null default '{}', -- ex.: {'piscina','churrasqueira','som_permitido'}
  regras text,
  whatsapp text not null,
  status status_anuncio not null default 'em_analise',
  motivo_status text,
  verificado_em date,                     -- selo vale 12 meses
  declarou_autorizacao boolean not null default false,
  termos_aceitos_em timestamptz,          -- aceite dos Termos de Local/Serviços no cadastro
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table fotos (
  id uuid primary key default gen_random_uuid(),
  espaco_id uuid not null references espacos(id) on delete cascade,
  caminho text not null,                  -- Supabase Storage, bucket público "fotos"
  ordem int not null default 0            -- ordem 0 = foto de capa do anúncio
);

create table interesses (
  id uuid primary key default gen_random_uuid(),
  espaco_id uuid not null references espacos(id) on delete cascade,
  data_desejada date not null,
  pessoas int not null check (pessoas > 0),
  tipo_evento text,
  nome text not null,
  telefone text not null,
  mensagem text,
  consentimento boolean not null check (consentimento),
  criado_em timestamptz not null default now()
);

create table reservas (
  id uuid primary key default gen_random_uuid(),
  espaco_id uuid not null references espacos(id) on delete cascade,
  interesse_id uuid references interesses(id),
  data date not null,
  status status_reserva not null default 'pre_reserva',
  cliente_nome text,
  cliente_telefone text,
  pessoas int,
  tipo_evento text,
  valor numeric(10,2),
  sinal numeric(10,2),
  saldo numeric(10,2),
  vencimento_saldo date,
  observacoes text,
  expira_em timestamptz,                  -- pré-reserva: agora + prazo configurável (padrão 3 dias)
  criado_em timestamptz not null default now()
);
-- uma data só pode ter uma reserva confirmada ou bloqueio
create unique index reservas_data_unica on reservas (espaco_id, data)
  where status in ('confirmada','bloqueada');

create table assinaturas (
  id uuid primary key default gen_random_uuid(),
  dono_id uuid not null unique references perfis(id),
  plano plano not null default 'basico',
  status status_assinatura not null default 'ativa',
  cobrancas_pagas int not null default 0, -- até 6 = R$ 29,90; depois R$ 59,90
  proxima_cobranca date,
  atualizado_em timestamptz not null default now()
);

create table pagamentos (
  id uuid primary key default gen_random_uuid(),
  dono_id uuid not null references perfis(id),
  tipo tipo_pagamento not null,
  referencia_id uuid,                     -- impulso ou espaço, quando houver
  valor numeric(10,2) not null,
  pago boolean not null default false,
  ref_infinitepay text,
  pago_em timestamptz,
  criado_em timestamptz not null default now()
);

create table impulsos (
  id uuid primary key default gen_random_uuid(),
  espaco_id uuid not null references espacos(id) on delete cascade,
  tipo tipo_impulso not null,
  inicio date,
  fim date,
  status status_impulso not null default 'aguardando_pagamento',
  gratis_do_plano boolean not null default false,
  criado_em timestamptz not null default now()
);

create table denuncias (
  id uuid primary key default gen_random_uuid(),
  espaco_id uuid not null references espacos(id) on delete cascade,
  motivo text not null check (motivo in ('golpe','informacao_falsa','nao_existe','outro')),
  descricao text,
  telefone text,
  status text not null default 'aberta' check (status in ('aberta','arquivada','acao_tomada')),
  criado_em timestamptz not null default now()
);

create table historico (
  id bigserial primary key,
  espaco_id uuid references espacos(id) on delete cascade,
  dono_id uuid references perfis(id),
  evento text not null,                   -- ex.: 'anuncio_aprovado', 'interesse_recebido'
  dados jsonb,
  criado_em timestamptz not null default now()
);

create table configuracoes (
  chave text primary key,                 -- ex.: 'prazo_pre_reserva_dias', 'precos'
  valor jsonb not null
);
```

### Segurança (Row Level Security no Supabase)

- `espacos`, `fotos`: leitura pública só de `status = 'publicado'`, e sem a coluna `endereco`
  (use uma view `espacos_publicos`). Dono lê e edita só os próprios.
- `interesses`: qualquer um insere (via Server Action com validação e limite). Só o dono do espaço lê.
- `reservas`, `assinaturas`, `pagamentos`, `impulsos`: só o dono dos registros e o admin.
- `denuncias`: qualquer um insere, só o admin lê.
- Tudo de `/admin` confere `perfis.papel = 'admin'` no servidor, não só na tela.

## 5. Regras que o código precisa garantir

- Anúncio só aparece no site com `status = 'publicado'`.
- Mínimo 3 fotos, máximo 20. Comprimir no envio (largura máx. 1600 px, WebP).
- Interesse: data, pessoas, nome, telefone e consentimento obrigatórios. Máximo 3 por telefone por dia.
  Não bloqueia a data.
- MVP de envio ao dono: salvar o interesse e abrir `https://wa.me/55<whatsapp-do-dono>?text=<mensagem>`
  no celular do inquilino, com data, pessoas, tipo de evento e nome já escritos. Custo zero.
- Calendário público e agenda: só plano Completo ativo. No Básico, mostrar "Consulte a data com o dono".
- Pré-reserva vira Livre quando `expira_em` passa sem sinal (cron do Cloudflare 1x por dia).
- Preço do Completo: `cobrancas_pagas < 6` → R$ 29,90; senão R$ 59,90. Avisar 15 dias antes da troca.
- 7 dias de atraso → `plano = 'basico'`, agenda só leitura, dados mantidos 90 dias.
- Destaques e impulsos: no máximo 3 por lista, em rodízio (ordenar por `random()` com semente do dia).
- 2 denúncias com motivo 'golpe' → anúncio pausado automaticamente.
- Registrar no `historico` todo evento da lista da especificação (seção 5.2).
- Aviso fixo em todo anúncio: "Nunca pague sinal sem visitar o espaço ou confirmar o dono.
  A plataforma só divulga e não recebe pagamentos da locação."
- Cadastro de anúncio em etapas (wizard), não formulário único: 1) dados básicos (tipo, nome, bairro,
  capacidade, preço) e fotos com escolha de capa; 2) estrutura/comodidades (seleção múltipla em botões,
  não texto livre); 3) regras da casa e horários de check-in/check-out, bloqueio de datas já nessa tela;
  4) revisão e aceite dos Termos de Local/Serviços. Sem `termos_aceitos_em` preenchido, o anúncio não
  pode sair de `em_analise` para `publicado`. Cada etapa mostra indicador de progresso ("2 / 4" + barra
  preenchida) e botões fixos "Voltar"/"Próximo" no rodapé do formulário; "Próximo" só habilita quando os
  campos obrigatórios da etapa atual estão válidos.
- Primeiro acesso do dono sem nenhum espaço cadastrado: modal de boas-vindas com um único botão levando
  direto para o cadastro do espaço (sem opções irrelevantes — só o dono loga, não precisa perguntar a
  intenção de quem entrou).
- Banner de cookies (LGPD) na primeira visita ao site público, com aceitar/recusar; decisão guardada em
  cookie/localStorage do navegador, sem precisar de backend.
- Rodapé do site público mostra razão social/CNPJ (ou nome do responsável, se pessoa física/MEI) e
  endereço da operação, mais dois links de termos separados — Termos do Usuário (quem busca) e Termos
  de Local/Serviços (quem anuncia) — em vez de um documento genérico só.

## 6. Ordem de desenvolvimento (MVP)

- [ ] **M0 — Base:** criar o projeto, Tailwind/shadcn, Supabase, Drizzle, schema e deploy de teste no Cloudflare.
- [ ] **M1 — Login e anúncio:** cadastro do dono, login, recuperação de senha, tela "Meu anúncio" com fotos.
- [ ] **M2 — Site público:** página inicial, lista com filtros, página do espaço, formulário de interesse com wa.me, denúncia.
- [ ] **M3 — Gestão:** interesses recebidos, agenda do mês, reservas, transformar interesse em reserva, calendário público.
- [ ] **M4 — Planos:** tela "Meu plano", links da InfinitePay, baixa manual de pagamento no admin, regra 29,90 → 59,90, bloqueio por atraso.
- [ ] **M5 — Admin e impulsos:** aprovar anúncios, verificações, fila de impulsos para a página de divulgação, denúncias, financeiro.
- [ ] **M6 — Lançamento:** termos e privacidade (revisar com advogado), domínio .com.br, plano pago do Workers, 10 a 20 espaços cadastrados de graça.

Fora do MVP: contrato em PDF, checklist com fotos, lembretes, relatório do mês, robô de WhatsApp
(API oficial da Meta) e robô no número do dono.

## 7. Pendências a confirmar

- InfinitePay: dá para mudar o valor do plano no 7º mês? Tem aviso automático (webhook) de pagamento?
- Supabase ou Neon: se for Neon, o login precisa de outra solução (ex.: Better Auth) e as fotos vão para o Cloudflare R2.
- Nome da plataforma e domínio.
- Rodapé: qual razão social/CNPJ exibir (pessoa física/MEI hoje, ou já nasce com CNPJ)?
