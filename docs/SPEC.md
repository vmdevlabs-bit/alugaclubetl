# Aluga Clube TL — plataforma de espaços para eventos em Três Lagoas

Atualizado em 2026-12-11 pra refletir o que está em produção. Histórico original (M0):
https://claude.ai/artifact/A9DZv8BuG3ePbF6QdVy3Tb · Viabilidade original:
https://claude.ai/artifact/SrU293T8bMUUNb9tasiERE

## 1. O que é

Plataforma que divulga chácaras, ranchos, clubes com piscina, salões de eventos e, numa
vitrine separada (**Aluga Campo**), campos de futebol society em Três Lagoas — e dá ao
dono do espaço (locador) uma ferramenta de gestão de agenda e aluguéis.

- O inquilino nunca paga e não precisa de login.
- Só o dono paga (plano Básico/Plus/Pro). Um dono pode ter **vários espaços** na mesma conta.
- A plataforma só divulga. Valores e trâmites da locação ficam por conta do locador.
  Nenhum pagamento da locação passa pelo sistema. Sinal e saldo são só anotações do dono.
- "Chácara" como categoria foi **descontinuada** na interface (redundante com "Rancho" no
  uso local) — o valor ainda existe no enum do banco por compatibilidade, mas não aparece
  em nenhum formulário, filtro ou texto do site. O único anúncio que usava esse tipo foi
  reclassificado como Rancho.

## 2. Stack

| Camada | Escolha | Observação |
| --- | --- | --- |
| Front e back | Next.js 16 (App Router, TypeScript, Server Actions) | Um projeto só |
| Hospedagem | Cloudflare Workers com o adaptador OpenNext | `npm run preview` testa no runtime real (Workers); `next dev` sozinho não lê `.dev.vars` |
| Banco | Supabase (Postgres + Auth + Storage) | RLS habilitado em todas as tabelas |
| ORM | Drizzle | Tipos em TypeScript a partir do schema; uma constraint (ver seção 4) é aplicada via SQL cru fora do Drizzle |
| Estilo | Tailwind CSS v4 + shadcn/ui | Fonte: Poppins |
| Pagamentos | **Pix BR Code gerado localmente** (`src/lib/pix.ts`, formato EMV do Banco Central) + InfinitePay como alternativa de cartão | Confirmação sempre manual pelo admin — nenhum webhook, nenhuma API de pagamento integrada |
| WhatsApp | Link `wa.me` com mensagem pronta (data, horário quando aplicável, pessoas, tipo de evento) | API oficial da Meta nunca entrou — segue fora do escopo |
| Domínio | `aluga-clube-tl.vmdevlabs.workers.dev` (subdomínio do Workers) | Domínio próprio `.com.br` ainda não comprado |

### Variáveis de ambiente (`.dev.vars` local, secrets no Cloudflare)

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=        # só no servidor
DATABASE_URL=                     # conexão Postgres (pooler) para o Drizzle
NEXT_PUBLIC_SITE_URL=
PIX_CHAVE=                        # chave Pix pra gerar o BR Code
INFINITEPAY_LINK_BASICO=          # plano R$ 29,90 — alternativa de cartão
INFINITEPAY_LINK_PLUS=            # plano R$ 59,90
INFINITEPAY_LINK_PRO=             # plano R$ 89,90
ADMIN_EMAILS=                     # e-mails com perfil admin
NEXTJS_ENV=
```

Nunca coloque chaves no Git. `.dev.vars` e `.env*` já estão no `.gitignore`.

## 3. Estrutura de pastas (atual)

```
src/
  app/
    (publico)/
      page.tsx                       # / — hero dinâmico, destaques reais, ticker
      espacos/page.tsx               # /espacos (lista + filtros) — inclui campo_society também
      espaco/[slug]/page.tsx         # /espaco/:slug
      espaco/[slug]/interesse/       # formulário de interesse (+ horário se for campo)
      espaco/[slug]/denuncia/
      aluga-campo/page.tsx           # vitrine separada, só campo_society (além de aparecer
                                       # também em /espacos e nos destaques da home)
      termos/ (locador/) privacidade/
    (auth)/
      login/ cadastro/ esqueci-senha/ redefinir-senha/
    auth/confirm/                    # callback de confirmação de e-mail do Supabase
    painel/                         # dono, exige login (checado por página, sem middleware.ts global)
      page.tsx
      espacos/ (novo/ [id]/ [id]/previa/)   # um dono pode ter vários
      anuncio/                        # componentes compartilhados do formulário (EspacoForm, FotoUploader,
                                       # InventarioEditor, LocalizacaoAcoes, VerificacaoAcoes)
      interesses/ agenda/ reservas/ ([id]/) plano/
    admin/                           # só admin (perfis.papel = 'admin')
      page.tsx espacos/ verificacoes/ denuncias/ financeiro/ meus-espacos/ (novo/ [id]/)
    api/health/
  components/
  db/
    schema.ts
    queries/
  lib/
    supabase/ (client.ts, server.ts)
    whatsapp.ts                      # monta links wa.me e mensagens (com horário quando aplicável)
    planos.ts                        # regras de preço e acesso por plano
    pix.ts                           # gera o Pix copia-e-cola (BR Code) direto, sem provedor
    datas.ts                         # fuso America/Campo_Grande, formatação, aritmética de datas
    estrutura.ts                     # opções de estrutura (piscina, rio, churrasqueira, som permitido)
    site.ts                          # origem absoluta via header Host (não Origin — GET não manda Origin)
    validacao-espaco.ts              # schema zod compartilhado entre cadastro do dono e do admin
```

Não existem `middleware.ts` nem uma rota `/datas-livres` separada — cada página de
`/painel` e `/admin` confere a sessão e o papel diretamente (`getUsuarioAtual()` +
`redirect()`), e o calendário público fica embutido na própria página do espaço.

## 4. Modelo de dados (Postgres)

```sql
create type tipo_espaco as enum ('chacara','rancho','clube','salao','campo_society');
  -- 'chacara' não é mais oferecido em nenhum formulário/filtro; existe só por
  -- compatibilidade com o enum já criado (Postgres não permite remover valor de enum
  -- sem recriar o tipo inteiro).
create type status_anuncio as enum ('em_analise','publicado','pausado','removido');
create type status_reserva as enum ('pre_reserva','confirmada','concluida','cancelada','bloqueada');
create type plano as enum ('basico','plus','pro');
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
  dono_id uuid not null references perfis(id),   -- um dono pode ter várias linhas aqui
  slug text not null unique,
  nome text not null,
  tipo tipo_espaco not null,
  bairro text not null,
  endereco text not null,                 -- privado, nunca vai para o site
  capacidade int not null check (capacidade > 0),
  latitude double precision,              -- geocodificado do espaço, só pra ordenar por distância
  longitude double precision,
  preco_a_partir numeric(10,2),
  descricao text,
  estrutura text[] not null default '{}', -- 'piscina' | 'rio' | 'churrasqueira' | 'som_permitido'
  regras text,
  check_in time,                          -- horário sugerido, informativo — não trava a agenda
  check_out time,
  whatsapp text not null,
  status status_anuncio not null default 'em_analise',
  motivo_status text,
  verificado_em date,                     -- selo vale 12 meses
  declarou_autorizacao boolean not null default false,
  termos_aceitos_em timestamptz,          -- aceite dos Termos de Local/Serviços; aprovarEspaco() exige
  visualizacoes int not null default 0,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table fotos (
  id uuid primary key default gen_random_uuid(),
  espaco_id uuid not null references espacos(id) on delete cascade,
  caminho text not null,                  -- Supabase Storage, bucket público "fotos"
  ordem int not null default 0            -- ordem 0 = foto de capa do anúncio
);

create table itens_inventario (            -- exclusivo do plano Pro
  id uuid primary key default gen_random_uuid(),
  espaco_id uuid not null references espacos(id) on delete cascade,
  nome text not null,
  quantidade int not null check (quantidade > 0)
);

create table interesses (
  id uuid primary key default gen_random_uuid(),
  espaco_id uuid not null references espacos(id) on delete cascade,
  data_desejada date not null,
  hora_inicio time,                       -- só preenchido quando o espaço é campo_society
  hora_fim time,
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
  hora_inicio time,                       -- idem — só campo_society
  hora_fim time,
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

-- Trava de sobreposição real, aplicada via SQL cru (Drizzle não modela EXCLUDE):
-- uma linha sem horário vira o intervalo [00:00,24:00) do dia inteiro, então
-- chácara/rancho/clube/salão continuam travando o dia inteiro como sempre;
-- campo_society (sempre com horário) só trava o intervalo marcado. Cobre também
-- o caso misto (bloqueio de dia inteiro batendo com uma reserva de horário).
create extension if not exists btree_gist;
alter table reservas add constraint reservas_sem_sobreposicao
  exclude using gist (
    espaco_id with =,
    tsrange(data + coalesce(hora_inicio, '00:00'), data + coalesce(hora_fim, '24:00'), '[)') with &&
  ) where (status in ('confirmada','bloqueada'));

create table assinaturas (
  id uuid primary key default gen_random_uuid(),
  dono_id uuid not null unique references perfis(id),  -- assinatura é por CONTA, não por espaço
  plano plano not null default 'basico',
  status status_assinatura not null default 'ativa',
  cobrancas_pagas int not null default 0,
  proxima_cobranca date,
  atualizado_em timestamptz not null default now()
);

create table pagamentos (
  id uuid primary key default gen_random_uuid(),
  dono_id uuid not null references perfis(id),
  tipo tipo_pagamento not null,
  plano plano,                            -- qual plano esse pagamento confirma
  referencia_id uuid,
  valor numeric(10,2) not null,
  pago boolean not null default false,
  pago_em timestamptz,
  criado_em timestamptz not null default now()
);

create table impulsos (                   -- tabela existe; fila/tela de uso nunca foi construída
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
  evento text not null,
  dados jsonb,
  criado_em timestamptz not null default now()
);

create table configuracoes (
  chave text primary key,                 -- ex.: 'prazo_pre_reserva_dias'
  valor jsonb not null
);

-- Finanças do dono (entradas/despesas do próprio negócio) — ver seção 8 pro detalhe
-- completo (inclui a unique index parcial em reserva_id).
create type tipo_lancamento as enum ('entrada','saida');
create type origem_lancamento as enum ('manual','reserva');
create table lancamentos_financeiros (
  id uuid primary key default gen_random_uuid(),
  dono_id uuid not null references perfis(id),
  espaco_id uuid references espacos(id) on delete cascade,  -- null = "Geral"
  reserva_id uuid references reservas(id),
  tipo tipo_lancamento not null,
  origem origem_lancamento not null default 'manual',
  categoria text,
  valor numeric(10,2) not null,
  data date not null,
  descricao text,
  criado_em timestamptz not null default now()
);
```

### Segurança (Row Level Security no Supabase)

- RLS habilitado em todas as tabelas acima.
- `espacos`, `fotos`: leitura pública só de `status = 'publicado'`; a query pública
  (`src/db/queries/publico.ts`) nunca seleciona `endereco`, `whatsapp` ou `dono_id`.
- `interesses`: inserção via Server Action com validação (zod) e limite de 3 por
  telefone por dia. Só o dono do espaço lê.
- `reservas`, `assinaturas`, `pagamentos`, `impulsos`, `lancamentos_financeiros`: só o
  dono dos registros e o admin.
- `denuncias`: qualquer um insere, só o admin lê.
- Tudo de `/admin` confere `perfis.papel = 'admin'` no servidor (`exigirAdmin()`), página
  por página — não existe um `middleware.ts` global fazendo esse gate.

## 5. Regras que o código garante hoje

- Anúncio só aparece no site com `status = 'publicado'`.
- Interesse: data, pessoas, nome, telefone e consentimento obrigatórios; horário
  (início/fim) obrigatório quando o espaço é `campo_society`. Máximo 3 por telefone
  por dia. Não bloqueia a data sozinho — só vira reserva quando o dono confirma.
- Envio ao dono: salva o interesse e abre `https://wa.me/55<whatsapp-do-dono>?text=<mensagem>`
  com data (e horário, quando houver), pessoas, tipo de evento e nome já escritos.
- Calendário público e agenda: só plano Plus/Pro ativo. No Básico, mostra "Consulte a
  data com o dono". **Campo de futebol society nunca mostra o calendário público** (dia
  inteiro "ocupado" por causa de 1 jogo seria informação errada) — mostra "Consulte os
  horários disponíveis com o dono" independente do plano.
- Pré-reserva "volta a ficar Livre" quando `expira_em` passa — calculado **na leitura**
  (`reservaEstaAtiva()`), e também **persistido** 1x por dia pelo cron do Cloudflare
  (`expirarPreReservas()`, status vira `cancelada` + evento `reserva_expirada` no
  histórico) — os dois usam exatamente a mesma regra, de propósito, pra nunca
  divergir (ver seção 7).
- Preço fixo por plano, sem escalada por tempo de assinatura: Básico R$ 29,90, Plus
  R$ 59,90, Pro R$ 89,90. 7 dias de atraso → volta pro efetivo do Básico (agenda e
  financeiro ficam indisponíveis; dados mantidos).
- Cota de publicações por plano: Básico 1, Plus 2, Pro 5. Sem assinatura nenhuma, cota é 0.
- Agenda por horário (não por dia inteiro) é exclusiva de espaços `campo_society`, e
  dentro deles ainda exige Plus/Pro — mesma regra de acesso de sempre, só o recurso que
  ela libera muda (texto do plano diz "Agenda por horário" em vez de "Agenda de
  reservas" pra quem tem algum espaço desse tipo).
- Inventário é exclusivo do plano Pro, qualquer tipo de espaço.
- Destaques: no máximo 3 por lista, em rodízio (`md5(id || hoje)` como semente do dia);
  inclui qualquer tipo, campo_society também (mesma lista da home e do `/espacos`).
- 2 denúncias com motivo 'golpe' → anúncio pausado automaticamente.
- Aviso fixo em todo anúncio: "Nunca pague sinal sem visitar o espaço ou confirmar o
  dono. A plataforma só divulga e não recebe pagamentos da locação."
- Admin pode cadastrar espaços próprios sem assinatura, publicação direta
  (`/admin/meus-espacos`).
- Anúncio só sai de `em_analise` para `publicado` se `declarou_autorizacao` E
  `termos_aceitos_em` estiverem preenchidos, além do mínimo de fotos (`aprovarEspaco()`
  em `src/db/queries/admin-espacos.ts` — mesma função usada pelo admin aprovando
  anúncio de terceiro e pelo admin publicando o próprio em `/admin/meus-espacos`).

## 6. O que ficou de fora do que o M0 planejava

- **Impulsos**: a tabela existe no schema, mas a fila de destaque pago, a tela de
  compra e a integração com a página de divulgação nunca foram construídas.
- **CNPJ/razão social no rodapé**: o rodapé mostra "Aluga Clube TL · Três Lagoas, MS" e
  o crédito da agência (VM Dev Labs), sem dado de responsável legal da operação.
- **Domínio próprio `.com.br`**: segue no subdomínio do Workers.

## 7. O que existe e não estava no M0

- **Multi-espaço por dono**: um dono pode cadastrar e gerenciar vários espaços; todo
  painel (`interesses`, `agenda`, `reservas`, `plano`) tem um seletor de espaço ativo.
- **3 planos** (Básico/Plus/Pro) em vez de 2 (Básico/Completo), com inventário como
  diferencial do Pro.
- **Aluga Campo**: vertical própria pra campo de futebol society, com vitrine, cabeçalho
  e cadastro dentro da mesma plataforma, reserva por horário (não por dia inteiro) com
  trava de sobreposição real no banco (`EXCLUDE USING gist`). Também aparece em
  `/espacos` (com filtro de tipo próprio) e nos destaques da home, misturado com os
  outros tipos — a vitrine `/aluga-campo` não é mais o único lugar onde aparece.
- **Pix BR Code gerado localmente**, sem depender só de link de provedor externo.
- **Opção "Rio"** na estrutura do espaço, ao lado de piscina/churrasqueira/som permitido.
- **Hero dinâmico** na home (título e ocasião giram, card de destaque usa dados reais).
- **Modal de boas-vindas**: dono sem nenhum espaço cadastrado vê, em `/painel`, um modal
  com um único botão direto pro cadastro.
- **Banner de cookies (LGPD)**: aceitar/recusar na primeira visita ao site público,
  decisão guardada em `localStorage` (sem backend).
- **Check-in/check-out e aceite de termos por anúncio**: o checkbox de aceite no cadastro
  aponta pro `/termos/locador` (Termos de Local/Serviços) — ver "Dois Termos separados"
  logo abaixo.
- **Dois Termos separados**: `/termos` (Termos de Uso, geral) e `/termos/locador`
  (Termos de Local/Serviços, específico de quem anuncia — propriedade/autorização,
  veracidade do anúncio, moderação, planos). O rodapé do site linka os dois; o `/termos`
  geral também linka pro de locador numa seção própria.
- **Resumo inicial do painel** (`/painel/page.tsx`): cards de KPI (Espaços por status,
  Interesses pendentes, Próxima reserva confirmada, Plano atual — as únicas queries do
  painel que somam todos os espaços do dono de uma vez, em vez de um por vez via
  `SeletorEspaco`) e um grid de atalhos com ícone pras seções do menu, só quando o dono
  já tem pelo menos um espaço (sem espaço nenhum, continua mostrando `BoasVindasModal`).
- **Cadastro em wizard** (`EspacoFormWizard`, só em `/painel/espacos/novo`): 4 passos
  (Sobre o espaço → Estrutura → Regras e horários → Contato e revisão), indicador de
  progresso e "Voltar"/"Próximo" fixos, "Próximo" só avança com os campos obrigatórios
  do passo preenchidos. Fotos (com escolha de capa) e bloqueio de datas, que o M0 original
  previa dentro do wizard, ficam de fora porque dependem de um `espacoId` que só existe
  depois que esse cadastro é salvo — continuam na tela de edição (`/painel/espacos/[id]`),
  que abre em seguida e segue sendo a página única de sempre (sem wizard).
- **Finanças do dono** (`/painel/financas`, Plus/Pro): entradas e despesas, manuais ou
  geradas a partir de uma reserva concluída — ver detalhe completo na seção 8.
- **Cron do Cloudflare**: `worker.ts` na raiz do projeto envolve o `.open-next/worker.js`
  gerado só pra somar um handler `scheduled`, configurado em `wrangler.jsonc`
  (`triggers.crons`, roda 1x por dia às 09:00 UTC / 05:00 em Três Lagoas). Hoje só faz uma
  coisa: `expirarPreReservas()` em `src/db/queries/reservas.ts`, que cancela pré-reserva
  vencida de verdade no banco (mesma regra do cálculo em leitura, pra nunca divergir) e
  registra `reserva_expirada` no histórico. Testado localmente via o endpoint
  `POST /cdn-cgi/local/explorer/api/local/scheduled` do `wrangler dev`.

## 8. Área financeira do dono — entradas e despesas

Controle do próprio negócio do dono (o que ele fatura alugando o espaço, o que ele gasta
mantendo) — diferente do `/admin/financeiro` que já existe, que é a visão do **admin da
plataforma** sobre assinaturas/pagamentos de todos os donos (MRR, inadimplência). Pra não
confundir os dois, essa tela nova fica em `/painel/financas`.

- **Tabela única** `lancamentos_financeiros`, no mesmo padrão de `reservas` (um `status`
  que muda o comportamento) e `historico` (um `evento` que discrimina o tipo) — em vez de
  uma tabela por tipo (receitas/despesas separadas):
  ```sql
  create type tipo_lancamento as enum ('entrada','saida');
  create type origem_lancamento as enum ('manual','reserva');

  create table lancamentos_financeiros (
    id uuid primary key default gen_random_uuid(),
    dono_id uuid not null references perfis(id),
    espaco_id uuid references espacos(id) on delete cascade,  -- null = "Geral", sem espaço específico
    reserva_id uuid references reservas(id),                  -- só quando origem = 'reserva'
    tipo tipo_lancamento not null,
    origem origem_lancamento not null default 'manual',
    categoria text,
    valor numeric(10,2) not null,
    data date not null,
    descricao text,
    criado_em timestamptz not null default now()
  );
  -- Uma reserva só pode virar lançamento uma vez (evita duplicar receita se o dono
  -- confirmar duas vezes por engano).
  create unique index lancamentos_reserva_unica on lancamentos_financeiros (reserva_id)
    where reserva_id is not null;
  ```
- **Entrada**: lançamento manual (tipo, espaço, valor, data, descrição) OU, quando o dono
  marca uma reserva como concluída, o sistema pergunta "essa reserva virou receita?" e
  sugere o valor já cadastrado em `reservas.valor` (ajustável antes de confirmar) — vira
  um lançamento com `origem = 'reserva'` e `reserva_id` preenchido.
- **Despesa**: sempre manual — não existe nenhuma fonte automática de despesa no sistema.
- **Resumo por mês e por espaço**: receita (soma de entradas), despesas (soma de saídas)
  e saldo (receita − despesas), com um seletor de espaço igual ao resto do painel
  (`SeletorEspaco`) e uma opção "Todos" que soma os espaços do dono.
- **Exclusivo do plano Plus/Pro** — mesma regra de acesso de `temAcessoCompleto()` que já
  gateia agenda e o financeiro atual (histórico de pagamento da assinatura).

Implementado como especificado. Uma nuance: o "ajustável antes de confirmar" do valor
sugerido reaproveita o próprio campo "Valor combinado" do formulário de reserva (em vez de
um campo separado só pro lançamento) — o dono edita ali, marca o checkbox "virou receita?"
e os dois (reserva + lançamento) salvam juntos na mesma submissão. A data do lançamento
gerado por reserva é sempre o dia da confirmação (`current_date`), não a data do evento.

## 9. Pendências a confirmar

- Nome de domínio `.com.br` e quando migrar do subdomínio do Workers.
- Rodapé: qual razão social/CNPJ exibir (pessoa física/MEI hoje, ou já nasce com CNPJ)?
- Vale a pena construir a fila de impulsos (destaque pago), ou o rodízio automático dos
  destaques já resolve o suficiente por enquanto?
- Horário comercial fixo pro campo de futebol society (hoje não tem — início/fim livres,
  só valida fim > início, aceitando `24:00` como "até meia-noite").

### Resolvido: dono novo preenchia o cadastro inteiro antes de saber que precisa assinar

Era um bug de fluxo confirmado com usuários reais: `/painel/espacos/novo` renderizava o
wizard de 4 passos direto, e só `salvarEspacoDonoAction` descobria a falta de plano no
fim do submit. Agora `/painel/espacos/novo/page.tsx` confere a cota antes de renderizar
qualquer coisa (`cotaEspacosDoDono()` em `src/db/queries/espacos.ts`, mesma checagem que
`salvarEspacoDonoAction` usa como rede de segurança no submit): sem cota disponível —
nunca assinou (`limite` 0) ou já bateu no teto do plano atual — mostra
`AvisoAssinatura` (`novo/aviso-assinatura.tsx`) com link pra `/painel/plano`, em vez do
`EspacoFormWizard`. Cobre os dois pontos de entrada pra essa rota (`BoasVindasModal` e o
botão "Novo espaço" em `/painel/espacos`) porque ambos caem na mesma página.
