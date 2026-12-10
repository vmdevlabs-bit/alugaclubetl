# Planos com múltiplas publicações, agendamento/financeiro e inventário — Design

> **Para quem for construir:** use a skill `superpowers:writing-plans` (recomendado) ou `superpowers:executing-plans` pra transformar isso num plano de tarefas. Este documento não tem código, só decisões.

**Intenção:** hoje o sistema tem 2 planos binários (Básico grátis / Completo pago) e cada dono só pode ter 1 espaço, sem exceção (a trava é só de aplicação, o schema já permite mais). O admin (VM Dev Labs) acabou de ganhar uma área paralela (`/admin/meus-espacos`) pra publicar livremente, sem assinatura. Agora o objetivo é abrir "mais de um espaço por dono" e um módulo de inventário pros CLIENTES pagantes, cobrando por isso em 3 níveis.

**Por quê agora:** o sistema ainda não tem nenhum cliente real — é a janela certa pra redesenhar o modelo de cobrança sem se preocupar com migração ou gente perdendo acesso que já tinha.

## Estado atual (contexto pra quem não releu o código)

- `assinaturas` é 1 linha por `donoId` (único). Campos: `plano` (`"basico" | "completo"`), `status` (`"ativa" | "atrasada" | "cancelada"`), `cobrancasPagas`, `proximaCobranca`.
- `src/lib/planos.ts`: `temAcessoCompleto(assinatura, hoje)` é a ÚNICA fonte de verdade de "tem Completo agora" — calculada na leitura (sem cron), com 7 dias de carência de atraso antes de cair pro Básico. É usada em: calendário público completo (`(publico)/espaco/[slug]`), destaque na busca (`db/queries/publico.ts`), e o botão "Transformar em reserva" (`painel/interesses`).
- **Gap encontrado nesta conversa:** `painel/agenda` (bloquear data manualmente) e `painel/reservas` HOJE NÃO TÊM NENHUMA TRAVA DE PLANO — qualquer dono usa de graça. Isso precisa fechar: no novo modelo, Básico não deve ter acesso a nenhum dos dois.
- `espacos.donoId` NÃO é único no schema — múltiplas linhas por dono já são possíveis no banco. A trava de "1 espaço por dono" é só de aplicação: `getMeuEspaco`/`salvarMeuEspaco` (em `db/queries/espacos.ts`) sempre leem/escrevem "a primeira linha desse donoId".
- Acabei de construir `/admin/meus-espacos` (commit `18c61a5`): lista, cria e edita vários espaços pra uma única conta (a do admin), sem assinatura. Pra isso, extraí `criarEspaco(donoId, dados)` e `atualizarEspaco(donoId, espacoId, dados)` de dentro do antigo `salvarMeuEspaco` (que virou um wrapper que chama os dois, mantendo o comportamento de upsert único pro painel normal). Também extraí o schema de validação do form pra `src/lib/validacao-espaco.ts`, e `EspacoForm` ganhou um prop `action` opcional (default: o `salvarEspaco` do painel) e um campo oculto `espacoId` quando há prefill — tudo isso já dá a base pronta pra reusar no painel do dono comum.
- `FotoUploader`, `criarUploadAssinado`, `confirmarFoto`, `excluirFoto` (em `painel/anuncio/actions.ts`) resolvem o dono via `getUsuarioAtual()` e checam posse via `verificarDono(donoId, espacoId)` — já são compatíveis com múltiplos espaços por dono, não precisam mudar.

## Objetivos

- Qualquer dono pode ter mais de 1 espaço na mesma conta, respeitando uma cota por plano.
- 3 planos pagos (sem plano grátis): Básico, Plus, Pro — cada um com preço, cota de publicações e funcionalidades liberadas.
- Módulo de inventário (lista de itens com nome + quantidade, sem foto, editável pelo dono) exclusivo do Pro, visível na página pública do espaço.
- Reaproveitar ao máximo o que já existe (CRUD de espaço, upload de fotos, aprovação do admin) — o único público novo de verdade é o inventário.

## Não-objetivos (fora desse ciclo)

- Plano personalizado/enterprise: adiado. Se aparecer um cliente grande, o próprio admin publica pra ele via `/admin/meus-espacos`, sem mecanismo de autosserviço.
- Cobrança por espaço individual (cada espaço com sua própria assinatura) — decidido contra; a cota de publicações é por CONTA, dentro da assinatura única já existente.
- Qualquer coisa de reserva de item de inventário por data (ex.: "o som já está alugado nesse dia") — é só um catálogo descritivo, não reserva de item.
- Migração de dados de clientes existentes — não existem.

## Anti-objetivos (seria falha mesmo funcionando)

- Um dono Básico conseguir, por qualquer caminho (manual ou via API/action), bloquear data na agenda ou converter interesse em reserva — isso tem que fechar de vez, não só esconder o botão na UI.
- Limite de publicações sendo só uma validação de front-end — tem que ser checado na own server action de criar espaço, senão dá pra burlar.

## Abordagens consideradas

Só a cobrança em si teve alternativas reais (já resolvidas na conversa): por conta com cota de espaços (escolhida) vs. por espaço individual vs. híbrido com espaço extra avulso. Ficou "por conta com cota" porque é a menor mudança em cima do que já existe (`assinaturas` continua 1 por dono) e é mais fácil de explicar pro cliente ("quero mais espaços, faço upgrade de plano").

Pra arquitetura de código em si (schema, reuso de componentes) não há alternativa real — é extensão direta do que já existe e do que acabei de construir pro admin.

## Decisões

### Planos e preços

| Plano | Preço/mês | Publicações | Agendamento + conversão em reserva | Calendário público + destaque | Inventário |
|---|---|---|---|---|---|
| Básico | R$ 29,90 | 1 | Não — só recebe interesse via WhatsApp | Não (mostra "Consulte a data com o dono") | Não |
| Plus | R$ 59,90 | 2 | Sim | Sim | Não |
| Pro | R$ 89,90 (fixo, sem promo) | 5 | Sim | Sim | Sim |

- Plus mantém a estrutura de promoção que o Completo tem hoje (R$29,90 nos primeiros 6 meses → R$59,90 depois) — é literalmente o Completo atual renomeado.
- Básico deixa de ser grátis: todo plano agora é pago. Preço do Básico (R$29,90) é fixo, sem promoção (ele já nasce no valor "promocional" do Plus, não faz sentido ter desconto em cima disso).
- Pro é fixo em R$89,90 desde o primeiro mês, sem período promocional.
- Carência de atraso (7 dias) e queda de plano por inadimplência continuam valendo, generalizadas pros 3 níveis (ver abaixo).

### Schema

- `plano` enum (`src/db/schema.ts`) muda de `["basico", "completo"]` para `["basico", "plus", "pro"]`.
- Sem migração de dados (não tem clientes) — é só trocar o enum e aplicar via SQL direta (mesmo jeito usado pras colunas `latitude`/`longitude` e `visualizacoes` antes).
- Nova tabela `itens_inventario`: `id` (uuid pk), `espacoId` (fk → espacos, cascade), `nome` (text), `quantidade` (integer), `ordem` (integer, default 0) — mesmo formato da tabela `fotos` já existente (mesmo padrão de ordenação).
- `espacos` não ganha nenhuma coluna nova pra multi-espaço — a cota é inteiramente uma checagem de aplicação na hora de criar (contar `espacos.donoId = X` e comparar com o limite do plano).

### Gating de funcionalidades (`src/lib/planos.ts`)

Troca o `temAcessoCompleto` binário por funções de capacidade, todas recebendo a mesma `AssinaturaInfo` + `hoje` e reaproveitando a MESMA lógica de carência/atraso que já existe (extrair pra uma função interna `planoEfetivo(assinatura, hoje): "basico" | "plus" | "pro"` que já resolve atraso/cancelamento, e as funções públicas só comparam contra esse resultado):

- `limitePublicacoes(planoEfetivo)` → 1 / 2 / 5.
- `temAgendamento(planoEfetivo)` → false só no Básico.
- `temInventario(planoEfetivo)` → true só no Pro.

`temAcessoCompleto` (calendário público + destaque) vira equivalente a `temAgendamento` — o mesmo corte (a partir do Plus) — pode ser a mesma função ou um alias, decisão de quem implementar.

**Fechar o gap do `painel/agenda`:** `bloquearDataAction` e o acesso à página `painel/agenda`/`painel/reservas` passam a checar `temAgendamento` (hoje não checam nada). Sem isso, Básico continua com agenda de graça por um buraco que já existe.

### Multi-espaço no painel do dono

- `/painel/anuncio` deixa de assumir "o" espaço do dono. Vira uma listagem (`/painel/espacos`, nome a decidir por quem implementar) no mesmo molde de `/admin/meus-espacos`: lista os espaços do dono, botão "Novo espaço" (desabilitado/com aviso quando já bateu `limitePublicacoes`), link de editar cada um.
- A tela de edição de cada espaço (form + fotos + localização + verificação) é a mesma `painel/anuncio` de hoje, só que endereçada por `espacoId` em vez de implícita — reaproveita `EspacoForm`/`FotoUploader`/`LocalizacaoAcoes`/`VerificacaoAcoes` quase sem mudança, igual já foi feito pro admin.
- `criarEspaco`/`atualizarEspaco`/`getEspacoDoDonoPorId`/`listarEspacosDoDono` (já existem em `db/queries/espacos.ts`, construídos pro admin) são reusados direto — só a ACTION do painel do dono precisa checar a cota antes de chamar `criarEspaco` (a do admin não checa, continua sem limite).
- `painel/agenda`, `painel/interesses`, `painel/reservas` hoje pressupõem 1 espaço do dono — cada um desses PRECISA ganhar um seletor de "qual espaço" quando o dono tiver mais de um (ou aceitar um `espacoId` na URL). Decisão de UI (dropdown no topo da página vs. nav por espaço) fica pro executor, com uma preferência: dropdown simples no topo, menor mudança de estrutura de navegação.

### Inventário

- Novo CRUD simples em cada tela de edição de espaço (painel do dono E admin): lista de `{nome, quantidade}`, adicionar/remover/editar, sem upload de imagem.
- Só aparece a seção no form quando `temInventario(planoEfetivo do dono)` for true (Pro). Pra espaços do admin (`/admin/meus-espacos`), sempre disponível (admin não tem gate de plano).
- Mostrado na página pública do espaço (`espaco-detalhe.tsx`) como uma lista/tabela simples, só quando houver itens cadastrados.

### Admin

- `/admin/financeiro` e o dashboard (`/admin/page.tsx`) precisam refletir 3 planos em vez de 2 (ex.: "assinaturas ativas" pode querer abrir por tier, mas isso é only nice-to-have, não bloqueia nada).
- Confirmação manual de pagamento (`confirmarPagamento` em `db/queries/admin.ts`) não muda de lógica, só o enum de `plano` que ela grava.

## O que fica pro executor decidir

- Nome da rota/nav de multi-espaço no painel (`/painel/espacos` é só sugestão).
- Exatamente onde/como vira o seletor de espaço nas páginas que hoje assumem singular (agenda/interesses/reservas) — dropdown, parâmetro de URL, etc, contanto que force comportamento visto nos Não-objetivos.
- Se `temAcessoCompleto` vira um alias de `temAgendamento` ou uma função própria idêntica — não muda comportamento, é só nome.
- Textos exatos de upsell/aviso quando o dono bate a cota de publicações.
