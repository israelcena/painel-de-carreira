# ProMove — movimento profissional

Gerenciador pessoal de candidaturas a vagas de emprego, em estilo kanban (como o Trello): um quadro único com **país e bandeira em cada vaga**, filtros por origem (Brasil / exterior), país e data, registro de datas e motivos de rejeição (com **rejeição automática** das vagas paradas), análise **SWOT**, espaço para currículos e pitch, histórico detalhado de cada movimentação e um dashboard de métricas.

Em produção em **[promove.appcena.com.br](https://promove.appcena.com.br)**, numa VPS própria, com deploy
automático a cada push no `main`. Guia de uso, regras das métricas e operação na
[wiki](https://github.com/israelcena/painel-de-carreira/wiki); histórico de mudanças em [CHANGELOG.md](CHANGELOG.md).

## Como rodar (Docker)

Pré-requisito: Docker Desktop (ou engine + compose).

```bash
# 1. (opcional) copie e ajuste as variáveis de ambiente
cp .env.example .env

# 2. suba tudo (Postgres + aplicação)
docker compose up --build -d
```

Abra **http://localhost:3000** e entre com as credenciais do `.env` (padrão: `admin` / `admin123`).

As migrations e o seed das etapas rodam automaticamente na inicialização do container. Os dados ficam no volume `pgdata` e sobrevivem a restarts (`docker compose down` preserva; `docker compose down -v` apaga tudo).

## Funcionalidades

### Kanban de candidaturas
- 7 etapas: Interesse → Aplicado → Contato/Screening → Entrevista → Teste Técnico → Oferta → Rejeitado
- **Arrastar e soltar** entre colunas pela alça (⋮⋮) à direita do card, com mouse ou touch (no celular, segure ~0,2s na alça); clicar no resto do card abre a vaga
- Ao soltar uma vaga em **Rejeitado**, um modal pede o **motivo** (10 categorias + detalhes) e a **data**; **Retornar ao funil** traz a vaga de volta
- **Rejeição automática**: uma vaga não arquivada parada além do limite (10 dias por padrão, de 1 a 90, ou desligada) vai sozinha para Rejeitado como "Sem retorno (ghosting)" ("Outro" se estava em Oferta), datada do dia em que o limite venceu. Interesse nunca é tocado; uma próxima ação com data de hoje em diante adia a contagem, e retornar ao funil ou desarquivar a recomeça. Roda ao abrir o Quadro, o Dashboard ou o Histórico, sem aviso prévio
- **País obrigatório** em toda vaga, com a **bandeira** no card (Brasil incluído)
- Vaga nova **entra no topo da raia**; o arraste manual continua livre, e **Ordenar por mais recentes** (por raia ou no quadro todo) reorganiza pela data de entrada na etapa
- **Filtros**: pills **Tudo / Brasil / Exterior**, país multi-seleção e intervalo de entrada na etapa — no quadro todo ou só em uma raia (contador "visíveis/total"). Com busca, país ou data ativos o arraste fica desativado (um filtro de raia só desativa naquela raia); a origem não desativa
- **Busca** por empresa/cargo na barra superior
- **Arquivar rápido** pelo ícone do card, com confirmação — a vaga sai do quadro e dos indicadores do Dashboard, mas continua no histórico e nos gráficos históricos

### Em cada vaga
Clicar no card abre uma **visão de leitura** com tudo da vaga (duas colunas no desktop, uma no celular). **Editar**, no cabeçalho, ou o lápis de cada seção, abre as abas de edição; salvar volta para a visão atualizada. Ao lado do Editar, **Avançar de fase** leva a vaga para a próxima etapa do funil (topo da raia), **Arquivar** tira a vaga do quadro, com confirmação, e **Rejeitar** abre o modal de rejeição. Numa vaga rejeitada, a faixa da rejeição oferece **Editar motivo** (corrige motivo, data e detalhes; fica registrado como edição, não como uma segunda rejeição) e **Retornar ao funil**.

- **Detalhes**: plataforma, salário, modelo de trabalho, cidade, link do anúncio, link da candidatura, prioridade e data de aplicação (ao criar a vaga, ela só vem preenchida com hoje de Aplicado em diante)
- **Descrição da vaga**: o texto completo de requisitos e responsabilidades
- **Currículo**: a versão enviada para aquela vaga — escolha uma já salva em Documentos ou envie um arquivo novo; um ícone no card (ao lado dos dias na etapa) abre o currículo num visualizador com botão de download
- **SWOT da candidatura**: forças e fraquezas do seu perfil para aquela vaga, oportunidades e ameaças do processo
- **Histórico**: timeline com tudo o que aconteceu, mais notas livres
- **Próxima ação com data** — o card destaca em vermelho quando vence

### Planejamento e documentos
- **SWOT geral de carreira** na página Planejar
- **Currículos**: upload de PDF, DOC, DOCX, ODT, RTF, TXT ou MD (até 8 MB) com várias versões nomeadas, download e exclusão; cada versão mostra em quais vagas foi usada
- **Pitch e rascunhos**: textos livres para reaproveitar nas candidaturas

### Dashboard
- KPIs: aplicações, ativas, entrevistas, ofertas, rejeições e taxa de resposta
- **Meta semanal** de aplicações com barra de progresso
- Card **Rejeição automática**, ao lado da meta: liga, desliga e define o número de dias
- **Próximas ações** pendentes, com as vencidas em destaque
- Tabela **por país** (Brasil incluído)
- Aplicações por mês, **funil de conversão** (derivado do histórico e da etapa atual de cada vaga), motivos de rejeição, tempo médio por etapa e atividade recente
- KPIs, meta, próximas ações e a tabela por país contam só vagas **não arquivadas**; os gráficos históricos e a atividade recente incluem as arquivadas

### Interface
- Visual claro em tons de lavanda, cards com pills de prioridade e colunas coloridas
- **Responsivo**: do celular (navegação inferior, uma coluna por vez com swipe) a telas ultrawide (as 7 colunas visíveis de uma vez); a partir de 1920px as páginas usam a largura toda, com colunas que acompanham a largura

## Variáveis de ambiente (`.env`)

| Variável | Padrão | Descrição |
|---|---|---|
| `APP_USER` / `APP_PASSWORD` | `admin` / `admin123` | Credenciais de login da aplicação |
| `SESSION_SECRET` | — | Segredo da sessão (mínimo 32 caracteres — troque!) |
| `SESSION_COOKIE_SECURE` | `false` | `true` em produção atrás de HTTPS: o cookie de sessão só trafega por HTTPS |
| `APP_PORT` | `3000` | Porta da aplicação no host |
| `POSTGRES_USER/PASSWORD/DB` | `painel` | Credenciais do banco |
| `POSTGRES_PORT` | `5432` | Porta do Postgres exposta no host |
| `POSTGRES_PRISMA_URL` / `POSTGRES_URL_NON_POOLING` | localhost | Conexões do Prisma — usadas apenas no desenvolvimento local |

## Produção na VPS

Em produção o app roda em container na VPS, atrás do Traefik com HTTPS, e usa o Postgres da própria
VPS. Todo push no `main` é publicado sozinho em cerca de um minuto mais o build
(`deploy/vps/autodeploy.sh`, com aviso no ntfy). A publicação usa `deploy/vps/deploy.sh`: constrói a
imagem, roda `prisma migrate deploy` + seed com a role dona do banco e só então troca o container do app.
Layout, comandos e primeira instalação em [deploy/vps/README.md](deploy/vps/README.md). Os uploads
de currículo ficam no próprio Postgres, então entram no backup diário do banco.

## Desenvolvimento local (sem Docker para o app)

```bash
# sobe apenas o banco
docker compose up -d db

bun install
bunx prisma migrate dev   # aplica migrations + seed
bun run dev               # http://localhost:3000
bun run lint              # ignora .claude/worktrees (checkouts de outras branches)
```

Para abrir o `next dev` no celular por um Cloudflare Tunnel (`cloudflared tunnel --url http://localhost:3000`), os domínios `*.trycloudflare.com` e `*.cloudflared.com` já estão liberados em `allowedDevOrigins` no `next.config.ts`; outro domínio precisa ser acrescentado ali, senão a página carrega mas não hidrata.

### Atualizando uma instalação existente

As migrations rodam sozinhas na inicialização do container (Docker local) e no serviço `migrate` de cada deploy na VPS. A migration
`remove_section_country_required` remove a antiga divisão Nacional/Internacional e grava país `BR`
nas vagas nacionais — ela apaga uma coluna, então faça um backup do banco antes do deploy.
A migration seguinte, `renumber_positions_per_stage`, renumera as posições das raias unidas
preservando a ordem manual; não há passo pós-deploy. A migration `application_resume` só acrescenta a coluna
opcional do currículo por vaga e não afeta o deploy antigo.

A rejeição automática chegou ligada e é retroativa: no primeiro carregamento do Quadro, do Dashboard
ou do Histórico depois da atualização, toda vaga parada há 10 dias ou mais vai para Rejeitado. Para
manter tudo onde está, rode `INSERT INTO settings (key, value) VALUES ('autoRejectionEnabled', 'false');`
antes desse primeiro acesso e ligue pelo Dashboard quando quiser.

Na VPS o serviço `migrate` roda antes da troca do container, então o app antigo segue no ar por
alguns segundos já com o schema novo: uma migration que apague ou renomeie colunas pode dar erro
nesse intervalo. Como todo merge no `main` vai para produção sozinho, faça um dump antes de mergear
uma migration destrutiva. Detalhes de cada versão em [CHANGELOG.md](CHANGELOG.md).

## Stack

Next.js 16 (App Router, Server Actions) · React 19 · TypeScript · Tailwind CSS v4 · Prisma 6 + PostgreSQL 17 (Postgres da VPS em produção) · dnd-kit · Recharts · iron-session · bun · Docker Compose · Traefik (produção)

## Estrutura

```
src/
  app/(app)/board            → kanban único (filtros por origem, país e data)
  app/(app)/dashboard        → métricas
  app/(app)/planejamento     → SWOT geral de carreira
  app/(app)/documentos       → currículos e rascunhos de pitch
  app/(app)/historico        → log de eventos com filtros
  app/login                  → autenticação
  app/actions/               → server actions (vagas, SWOT, documentos, rascunhos, meta semanal, rejeição automática, auth)
  app/api/documentos/[id]    → download dos currículos (`?inline=1` exibe PDF e texto no navegador)
  components/                → board (Board, Column, FilterPopover), modals (ApplicationView = visão
                               de leitura, ApplicationModal = edição, NewApplication, Reject,
                               ResumePreview), history (HistoryList, EventTimeline), swot, documents,
                               dashboard, layout, ui (Modal, ConfirmDialog, CountrySelect, Flag)
  lib/                       → prisma, sessão, métricas, domínio, países, filtros do quadro (boardFilters),
                               rejeição automática (autoRejection, autoRejectionSweep)
prisma/                      → schema, migrations, seed das etapas
compose.yml · Dockerfile     → orquestração (db + web)
deploy/vps/                  → produção na VPS (compose com Traefik, deploy automático e manual)
CONTEXT.md · docs/adr/       → glossário do domínio e decisões de arquitetura (ADRs)
```

## Licença

[MIT](LICENSE) © Israel Maicena Neves
