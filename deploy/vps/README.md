# Produção na VPS

O promove roda na VPS (srv1963756) em container, atrás do Traefik (HTTPS com Let's Encrypt), usando
o Postgres compartilhado da VPS (`platform-postgres`, rede `postgres-apps`). Não depende da Vercel
nem do Neon.

## Layout em `/opt/promove`

| Caminho | Conteúdo |
|---|---|
| `compose.yml` | cópia de [`compose.yml`](compose.yml): serviço `app` e serviço `migrate` (sob demanda) |
| `deploy.sh` | cópia de [`deploy.sh`](deploy.sh) |
| `autodeploy/` | [`autodeploy.sh`](autodeploy.sh), clone do repositório (`repo.git`), logs e marcadores de falha |
| `.env` | `PROMOVE_TAG` (imagem em uso) e `PROMOVE_HOST` (domínio público) |
| `deploy/app.env` | variáveis do app (0600): `POSTGRES_PRISMA_URL`, `POSTGRES_URL_NON_POOLING`, `APP_USER`, `APP_PASSWORD`, `SESSION_SECRET`, `SESSION_COOKIE_SECURE=true` |
| `deploy/migrate.env` | as duas URLs do Prisma com a role dona do banco, só para migrations e seed (0600) |
| `backups/` | dumps manuais (o backup diário da VPS já inclui o banco) |

Banco `promove`, com duas roles: `promove_owner` (dona das tabelas, usada só pelas migrations) e
`promove_app` (SELECT/INSERT/UPDATE/DELETE, usada pelo app). O app escuta em `127.0.0.1:5360`
no host, além do roteamento pelo Traefik.

## Deploy automático

Todo push no `main` vai para produção sozinho. O timer `promove-autodeploy.timer` roda
[`autodeploy.sh`](autodeploy.sh) a cada minuto: ele lê o `main` no GitHub por HTTPS (o repositório
é público, então a VPS não guarda chave nem token) e, se o commit for diferente do que está no ar,
publica com `deploy.sh`. Do push ao site novo leva cerca de 1 minuto mais o build.

- Só o `main` é publicado. Branches e PRs não chegam à VPS.
- Cada publicação, com sucesso ou falha, gera um aviso no ntfy (tópico `vps-alertas`), o mesmo
  dos alertas da VPS.
- Se o app novo não ficar saudável, `deploy.sh` volta para a versão anterior e o commit fica
  marcado em `autodeploy/failed/`, para não ser tentado de novo a cada minuto. O próximo push tenta
  normalmente; para repetir o mesmo commit, apague o marcador.
- Ficam só a imagem em uso e a anterior; os logs das últimas 20 publicações ficam em
  `autodeploy/logs/`.
- `compose.yml` e `deploy.sh` da VPS **não** são atualizados pelo deploy automático: mudanças em
  `deploy/vps/` são copiadas à mão para `/opt/promove`, de propósito, porque esses arquivos
  controlam o acesso do container ao servidor.
- Um deploy manual de outro commit é substituído pelo `main` no minuto seguinte. Para segurar o
  deploy automático: `systemctl stop promove-autodeploy.timer` (e `start` para voltar).

Instalação: `autodeploy.sh` em `/opt/promove/autodeploy/` (0700) e os arquivos
[`promove-autodeploy.service`](promove-autodeploy.service) e
[`promove-autodeploy.timer`](promove-autodeploy.timer) em `/etc/systemd/system/`, seguidos de
`systemctl daemon-reload && systemctl enable --now promove-autodeploy.timer`.

## Publicar uma versão à mão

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
journalctl -u promove-autodeploy -n 20  # últimas verificações do deploy automático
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

