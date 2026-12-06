#!/bin/bash
# Deploy automático do promove: roda a cada minuto (promove-autodeploy.timer), confere o main no
# GitHub e, se o commit mudou, publica com deploy.sh. O repositório é público, então a VPS lê por
# HTTPS sem chave nem token. Só o main é publicado; compose.yml e deploy.sh da VPS não são
# atualizados por aqui (mudanças em deploy/vps/ são copiadas à mão).
#
# Um commit que falhar fica marcado em autodeploy/failed/<commit> e não é tentado de novo; o próximo
# push tenta normalmente. Para repetir o mesmo commit: apague o marcador.
# Logs de cada publicação: autodeploy/logs/. Avisos: ntfy (tópico vps-alertas), se configurado.
set -uo pipefail
REPO_URL=https://github.com/israelcena/painel-de-carreira.git
BASE=/opt/promove
AD=$BASE/autodeploy
NTFY_ACCESS=/opt/monitoring/secrets/access.json

exec 9>"$AD/.lock"
flock -n 9 || exit 0

notify() { # notify <prioridade> <título> <mensagem>
  [ -r "$NTFY_ACCESS" ] || return 0
  python3 - "$1" "$2" "$3" <<'PY' || true
import base64, json, sys, urllib.request
priority, title, message = sys.argv[1:4]
publisher = json.load(open("/opt/monitoring/secrets/access.json"))["publisher"]
auth = base64.b64encode((publisher["username"] + ":" + publisher["password"]).encode()).decode()
request = urllib.request.Request("https://alertas.appcena.com.br/vps-alertas", data=message.encode(), method="POST",
                                 headers={"Authorization": "Basic " + auth, "Title": title, "Priority": priority, "Tags": "rocket"})
urllib.request.urlopen(request, timeout=15).read()
PY
}

remote=$(timeout 30 git ls-remote "$REPO_URL" refs/heads/main | cut -f1)
[[ "$remote" =~ ^[0-9a-f]{40}$ ]] || { echo "Não consegui ler o main no GitHub"; exit 1; }
short=${remote:0:7}
current=$(sed -n 's/^PROMOVE_TAG=//p' "$BASE/.env")
[ "$short" = "$current" ] && exit 0
[ -e "$AD/failed/$short" ] && exit 0

mkdir -p "$AD/logs" "$AD/failed"
[ -d "$AD/repo.git" ] || git clone --quiet --bare "$REPO_URL" "$AD/repo.git"
git -C "$AD/repo.git" fetch --quiet origin "+refs/heads/main:refs/heads/main"
[ "$(git -C "$AD/repo.git" rev-parse refs/heads/main)" = "$remote" ] || { echo "O fetch não trouxe $short"; exit 1; }
subject=$(git -C "$AD/repo.git" log -1 --format=%s "$remote")
log="$AD/logs/$(date +%Y%m%d-%H%M%S)-$short.log"

echo "Publicando $short ($subject); em uso: $current"
if git -C "$AD/repo.git" archive --format=tar "$remote" | bash "$BASE/deploy.sh" "$short" >"$log" 2>&1; then
  echo "Publicado $short"
  notify 2 "promove publicado ($short)" "$subject"
  # Mantém só a imagem em uso e a anterior (cada uma tem ~1 GB).
  docker image ls promove --format '{{.Tag}}' | grep -vxE "$short|$current" | xargs -r -I{} docker image rm -f "promove:{}" >/dev/null
else
  touch "$AD/failed/$short"
  echo "Falhou $short; detalhes em $log"
  notify 4 "promove: deploy FALHOU ($short)" "$subject. O site segue na versão $current. Log: $log"
fi
ls -1t "$AD"/logs/*.log 2>/dev/null | tail -n +21 | xargs -r rm -f

