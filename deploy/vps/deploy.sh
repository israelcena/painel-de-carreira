#!/bin/bash
# Publica uma versão do promove na VPS. Roda no host, em /opt/promove, recebendo o código como tar
# no stdin (a VPS não precisa de acesso ao GitHub). A partir de um checkout do repositório:
#
#   git archive --format=tar <commit> | ssh <vps> 'bash /opt/promove/deploy.sh <commit-curto>'
#
# Passos: constrói promove:<tag>, aponta PROMOVE_TAG para ela, roda `migrate deploy` + seed com a
# role dona do banco e só então troca o container do app (espera ficar saudável). Se o app novo não
# subir, volta para a tag anterior. A migration não é desfeita: migrations que apagam dados pedem
# backup antes (o backup diário da VPS já cobre o banco `promove`).
set -euo pipefail
tag=${1:?uso: deploy.sh <tag>}
[[ "$tag" =~ ^[A-Za-z0-9._-]+$ ]] || { echo "tag inválida: $tag"; exit 1; }
cd "$(dirname "$0")"

docker build -t "promove:$tag" -
prev=$(sed -n 's/^PROMOVE_TAG=//p' .env)
sed -i "s/^PROMOVE_TAG=.*/PROMOVE_TAG=$tag/" .env

docker compose run --rm migrate
if ! docker compose up -d --wait --wait-timeout 120 app; then
  echo "O app novo não ficou saudável; voltando para promove:${prev:-?}"
  if [ -n "$prev" ]; then
    sed -i "s/^PROMOVE_TAG=.*/PROMOVE_TAG=$prev/" .env
    docker compose up -d --wait --wait-timeout 120 app
  fi
  exit 1
fi
echo "PUBLICADO promove:$tag (anterior: ${prev:-nenhuma})"

