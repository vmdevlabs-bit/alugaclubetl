# Aluga Campo — design

## Intenção e porquê

O dono quer anunciar campos de futebol society dentro do Aluga Clube TL. O
modelo de reserva atual (uma reserva trava o espaço inteiro por **um dia**)
não serve pra esse negócio: um campo society costuma ter vários jogos de
turmas diferentes no mesmo dia, em horários distintos (ex.: um grupo às 19h,
outro às 21h). Quem reserva aluga o campo inteiro por aquele período — o
valor é rachado entre os jogadores fora da plataforma, igual já acontece
hoje com qualquer outro espaço (a plataforma nunca processa o pagamento da
locação). Ou seja: o padrão "uma reserva = um grupo usa o espaço inteiro"
continua o mesmo, só que a unidade de tempo passa a ser um intervalo de
horas dentro do dia, não o dia inteiro.

Visão de negócio: "Aluga Campo" nasce como uma vertical de marketplace
dentro da mesma plataforma (mesmo cadastro, painel, assinatura e banco) —
vários donos de campo podem se cadastrar ao longo do tempo, cada um com seu
próprio plano, mas as publicações de campo ficam numa vitrine pública
**separada** das chácaras/ranchos/clubes/salões, com identidade própria.

## Goals

- Dono cadastra um espaço do tipo "Campo de futebol society" pelo mesmo
  formulário de sempre (um campo novo no dropdown de tipo, nada mais muda
  no formulário).
- Esse tipo aparece numa página pública própria, `/aluga-campo`, e nunca em
  `/espacos` nem nos destaques da home.
- Cabeçalho mostra "Aluga Campo" em vez de "Aluga Clube TL" enquanto a
  pessoa navega nessa área (mesma tipografia/paleta — é só o nome).
- Reserva/bloqueio de campo trava um **intervalo de horário** (início e
  fim) dentro de um dia — outros horários do mesmo dia continuam livres
  pra outros jogos.
- Calendário público e a agenda do dono mostram essa granularidade por
  horário só pra esse tipo; chácara/rancho/clube/salão continuam
  exatamente como estão (granularidade por dia).
- "Transformar interesse em reserva" funciona carregando o horário também.
- Os 3 planos (Básico R$29,90 / Plus R$59,90 / Pro R$89,90) continuam com
  o mesmo preço; só o texto de benefício do Plus/Pro muda pra esse tipo
  (sem prometer "Agenda de reservas"/"Controle financeiro das reservas"
  do jeito que está hoje, porque não faz sentido pro caso de uso).

## Non-goals (por agora)

- Grade fixa de horário comercial (abre/fecha às X) — sem validação de
  expediente, só `fim > início`.
- Dividir/cobrar valor entre jogadores dentro da plataforma — continua
  combinado por fora, como já é pra todo mundo.
- Recorrência automática ("toda terça às 19h") — cada reserva é um
  registro independente; repetir é repetir a ação.
- Mudar qualquer coisa do modelo de chácara/rancho/clube/salão — eles
  continuam com reserva por dia inteiro, sem o conceito de horário.
- Filtros elaborados em `/aluga-campo` (como os de `/espacos`) — lista
  simples pra começar, com os mesmos badges que o card já tem
  (Verificado/Novo).

## Anti-goals

- Dois jogos marcados pro mesmo campo com horário batendo. Já tivemos uma
  falha parecida (reserva duplicada pelo mesmo interesse, corrigida nesta
  mesma sessão) — aqui a checagem de sobreposição é o núcleo do recurso,
  não um detalhe.
- Um visitante entrar em `/espacos` e encontrar campo de futebol
  misturado (ou o contrário) — a separação tem que ser de verdade, não só
  um filtro visual que algum dia alguém esquece de aplicar em algum lugar.
- Vender "Agenda de reservas" num plano Plus pro dono de campo e a tela
  não corresponder ao que ele realmente tem.

## Constraints

- Mesma plataforma/banco/autenticação — nada de app, domínio ou projeto
  Supabase separado.
- Next.js App Router + Drizzle + Postgres (Supabase) + Cloudflare
  Workers/OpenNext, igual o resto do projeto.
- Reaproveitar componentes existentes onde fizer sentido (`EspacoCard`,
  `EspacoDetalhe`, `EspacoForm`, `listarEspacosPublicados`) — só diverge
  onde a granularidade de horário exige uma tela diferente.
- `reservas_data_unica` hoje é um índice único `(espaco_id, data)` restrito
  a status `confirmada`/`bloqueada` — essa trava não pode ser a única
  defesa pra campo; precisa de checagem de sobreposição de horário.

## Approaches consideradas

1. **Vitrine separada reaproveitando componentes + reserva por intervalo
   de horas** (escolhida). Nova página pública filtrando o tipo existente,
   componentes de card/detalhe/formulário reaproveitados, e as tabelas de
   interesse/reserva ganham início/fim de horário usados só quando o
   espaço é desse tipo.
2. **Sub-site totalmente separado** (rotas, layout e componentes
   duplicados, inclusive página de detalhe própria). Descartado: dobra
   manutenção pra uma vertical que começa com poucos ou nenhum campo
   cadastrado: Hoje não há necessidade de divergir visualmente a ponto de
   justificar duas árvores de componentes.
3. **Reserva por hora com grade fixa de slots** (ex.: sempre blocos de 1h,
   sem escolher início/fim exatos). Descartado: um jogo de 1h30 viraria
   duas reservas artificiais nessa abordagem; guardar início/fim livres
   não é mais complexo de implementar e evita essa gambiarra.

## Decisões já tomadas (pelo dono do produto, na conversa)

- Tipo novo no mesmo modelo de dados (`tipo_espaco`), não um produto ou
  app separado.
- Marketplace desde o início — vários donos de campo, mesmo
  cadastro/painel/assinatura de sempre.
- Publicações de campo ficam **sempre** separadas das demais.
- Reserva trava por horário (início/fim), não por dia inteiro — só pra
  esse tipo.
- Mesmo preço nos 3 planos; só o texto de benefício muda pro tipo campo.

## O que fica decidido aqui pra quem for construir

- Valor do enum: `campo_society` (interno) / rótulo público "Campo de
  futebol society". Pura nomenclatura técnica, sem decisão de negócio.
- Sem grade fixa de horário — início e fim livres, só valida `fim >
  início`.
- Schema: `interesses` e `reservas` ganham `horaInicio`/`horaFim` (tipo
  `time` do Postgres), nulos pros tipos que não são campo e obrigatórios
  quando o espaço é campo. Checagem de obrigatoriedade acontece na
  aplicação (as colunas continuam opcionais no banco; não dá pra
  condicionar NOT NULL a outra coluna direto no Postgres sem trigger, e
  trigger aqui seria complexidade desnecessária).
- `reservas_data_unica` precisa mudar de verdade, não fica intocado: hoje
  é `UNIQUE (espaco_id, data) WHERE status IN ('confirmada','bloqueada')`,
  sem noção de horário nem de tipo (tipo mora em `espacos`, não em
  `reservas`, e índice parcial não filtra por join). Do jeito que está,
  bloquearia dois jogos confirmados no mesmo dia mesmo em horários
  diferentes — quebraria o próprio objetivo do recurso. A migração troca
  o predicado pra `WHERE status IN ('confirmada','bloqueada') AND
  hora_inicio IS NULL`: o índice de dia inteiro continua protegendo
  chácara/rancho/clube/salão (que nunca preenchem horário) exatamente
  como hoje, e reservas de campo (que sempre preenchem horário) ficam de
  fora dele, protegidas pela checagem de sobreposição abaixo.
- Checagem de sobreposição (só campo, só ao confirmar/bloquear — ver
  próximo item sobre pré-reserva): verificação de intervalo de horário
  batendo no mesmo espaço e dia, dentro de uma transação nova
  (`db.transaction()`, padrão já usado em `admin.ts`/
  `admin-denuncias.ts`, mas ainda não em `reservas.ts`). Como não existe
  "linha de agenda" própria pra travar, a transação faz
  `SELECT id FROM espacos WHERE id = $1 FOR UPDATE` no início (serializa
  escritas concorrentes nesse espaço) e só então roda a checagem de
  sobreposição e o insert/update — isso é novo no projeto, não uma
  continuação de um padrão existente.
- Pré-reserva **não** entra na checagem de sobreposição — mesmo
  comportamento que já existe hoje pra dia inteiro (o índice único só
  cobre `confirmada`/`bloqueada`; múltiplas pré-reservas já podem
  coexistir pro mesmo dia, cabe ao dono escolher qual confirmar). Pra
  campo, múltiplas pré-reservas com horário sobreposto também podem
  coexistir; a checagem de sobreposição só impede confirmar/bloquear um
  horário que já bate com outro **confirmado/bloqueado**.
- Gating do recurso por horário continua igual ao de hoje: reserva (por
  dia ou por horário) só pra quem tem `temAcessoCompleto` (Plus/Pro) —
  dono de campo no Básico publica e recebe interesse pelo WhatsApp, sem
  nenhuma tela de agenda, igual chácara Básico hoje. Não é um gate novo
  nem diferente, só o recurso que o Plus/Pro libera muda de "agenda por
  dia" pra "agenda por horário" quando o espaço é campo.
- `reservaEstaAtiva` e o cálculo de "data ocupada" (`listarReservasDoMes`,
  `CalendarioPublico`) precisam de uma variante por horário quando o
  espaço é campo — proponho componentes novos (`AgendaHorarios` no
  painel, `CalendarioPublicoHorarios` na página pública) usados só
  quando `espaco.tipo === 'campo_society'`, sem alterar os componentes
  existentes usados pelos outros tipos.
- Formulário público de interesse (`/espaco/[slug]/interesse`) ganha
  campos de horário desejado (início/fim) só quando o espaço é campo; pros
  demais tipos o formulário continua idêntico.
- `/aluga-campo` (nova página pública): reusa `listarEspacosPublicados`
  com filtro `tipo: 'campo_society'` fixo, mesmo card (`EspacoCard`), sem
  filtro adicional nessa primeira versão.
- `/espacos` e a home (onde hoje `listarEspacosPublicados`/
  `listarDestaques` rodam sem filtro de tipo) passam a **excluir**
  `campo_society` por padrão.
- Cabeçalho público troca "Aluga Clube TL" por "Aluga Campo" quando a
  rota é `/aluga-campo` ou quando é a página de detalhe de um espaço
  desse tipo (mesma tipografia/paleta, só o texto).
- `EspacoForm`: só adiciona a opção no dropdown de `tipo`; nenhum outro
  campo muda (confirmado pelo dono do produto: "não muda muita coisa").
- `painel/plano/page.tsx`: a lista de `recursos` do Plus/Pro passa a
  depender de o dono ter algum espaço do tipo campo — nesse caso, troca
  "Agenda de reservas"/"Controle financeiro das reservas" por texto
  compatível com o que o recurso realmente oferece pra esse tipo (ex.:
  destaque/prioridade na vitrine do Aluga Campo, mantendo a mesma
  contagem de publicações por plano). "Inventário" (Pro) continua valendo
  igual pra todos os tipos — equipamento (bolas, coletes, etc.) é um
  conceito genérico, não exclusivo de chácara.
- Checklist de enum (grep feito antes de abrir a migração, baseado em
  bug real já causado por isso neste projeto): `tipo_espaco` é citado em
  pelo menos `filtros-form.tsx` (TIPOS), `espaco-form.tsx` (TIPOS),
  `espaco-detalhe.tsx` (TIPO_LABEL), `espaco-card.tsx` (TIPO_LABEL),
  `(publico)/espacos/page.tsx` (TIPOS_VALIDOS) e o union type
  `FiltrosEspacos.tipo` em `publico.ts` — todos precisam incluir o valor
  novo. Migração usa `ALTER TYPE ... ADD VALUE` (não dá pra usar o valor
  novo na mesma transação que o adiciona). Também checar literais SQL cru
  com o tipo entre aspas simples ou duplas antes de fechar a migração.

## O que fica a cargo de quem construir

- Nome exato dos textos de benefício do Plus/Pro pro tipo campo (o
  "o quê" já está decidido acima; a redação final fica livre, mantendo o
  tom do resto do site).
- Se a UI da agenda por horário no painel usa uma lista simples de
  intervalos por dia ou algo mais visual (ex.: timeline) — qualquer
  solução que deixe claro o que está livre/ocupado atende o objetivo.
- Testes end-to-end de sobreposição (dois intentos de reserva com
  horários batendo, parcialmente sobrepostos, e adjacentes sem sobrepor)
  seguem o padrão de verificação já usado neste projeto (preview e
  produção, com usuários descartáveis).
