# Produção na VPS

O promove roda na VPS (srv1963756) em container, atrás do Traefik (HTTPS com Let's Encrypt), usando
o Postgres compartilhado da VPS (`platform-postgres`, rede `postgres-apps`). Não depende da Vercel
nem do Neon.

## Layout em `/opt/promove`

| Caminho | Conteúdo |
|---|---|
| `compose.yml` | cópia de [`compose.yml`](compose.yml): serviço `app` e serviço `migrate` (sob demanda) |
| `deploy.sh` | cópia de [`deploy.sh`](deploy.sh) |
| `.env` | `PROMOVE_TAG` (imagem em uso) e `PROMOVE_HOST` (domínio público) |
| `deploy/app.env` | variáveis do app (0600): `POSTGRES_PRISMA_URL`, `POSTGRES_URL_NON_POOLING`, `APP_USER`, `APP_PASSWORD`, `SESSION_SECRET`, `SESSION_COOKIE_SECURE=true` |
| `deploy/migrate.env` | as duas URLs do Prisma com a role dona do banco, só para migrations e seed (0600) |
| `backups/` | dumps manuais (o backup diário da VPS já inclui o banco) |

Banco `promove`, com duas roles: `promove_owner` (dona das tabelas, usada só pelas migrations) e
`promove_app` (SELECT/INSERT/UPDATE/DELETE, usada pelo app). O app escuta em `127.0.0.1:5360`
no host, além do roteamento pelo Traefik.

## Publicar uma versão

De um checkout do repositório com acesso SSH à VPS:

```bash
git fetch origin
git archive --format=tar origin/main | ssh <vps> "bash /opt/promove/deploy.sh $(git rev-parse --short origin/main)"
```

O script constrói a imagem, roda `prisma migrate deploy` + seed com a role dona, troca o container
do app e espera o healthcheck (`/login`). Se o app novo não ficar saudável, volta para a tag anterior.
Uma migration que apaga dados não é desfeita por esse retorno: faça um dump antes.

## Operação

```bash
cd /opt/promove
docker compose ps                      # estado
docker compose logs -f app             # logs
docker compose run --rm migrate        # só migrations + seed
```

Para trocar a senha de login, edite `APP_PASSWORD` em `deploy/app.env` e rode
`docker compose up -d app`. Trocar `SESSION_SECRET` desloga todas as sessões.

## Primeira instalação (resumo)

1. Criar o banco `promove` e as roles `promove_owner` / `promove_app` no `platform-postgres`, com
   `ALTER DEFAULT PRIVILEGES` da dona concedendo SELECT/INSERT/UPDATE/DELETE (tabelas) e
   SELECT/UPDATE/USAGE (sequências) à role do app.
2. Gerar `deploy/app.env` e `deploy/migrate.env` (0600) e o `.env` com `PROMOVE_HOST`.
3. Copiar `compose.yml` e `deploy.sh` para `/opt/promove` e publicar a primeira versão.
4. Apontar o DNS do domínio para a VPS; o Traefik emite o certificado no primeiro acesso.

