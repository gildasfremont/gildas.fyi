#!/bin/bash
# La porte de /famille tient-elle ? Essaie, sans mot de passe, d'ouvrir famille/temoin.txt par toutes sortes d'adresses.
#   scripts/porte.sh [https://gildas.fyi]     code 1 si l'une d'elles laisse passer
site=${1:-https://gildas.fyi}; fuites=0
for u in /famille/temoin.txt /famille/temoin /%66amille/temoin.txt /famill%65/temoin.txt /%46amille/temoin.txt /famille%2Ftemoin.txt \
  /%2566amille/temoin.txt /%252566amille/temoin.txt //famille/temoin.txt /%2Ffamille/temoin.txt /./famille/temoin.txt /x/../famille/temoin.txt \
  /x/%2e%2e/famille/temoin.txt /famille//temoin.txt /famille/./temoin.txt '/famille;a/temoin.txt' '/famille\temoin.txt' '/\famille/temoin.txt' \
  /FAMILLE/temoin.txt /famille/temoin.txt/ '/famille/temoin.txt?a=%66' /en/..%2F..%2Ffamille%2Ftemoin.txt '/famille/%74emoin.txt' /%66%61%6d%69%6c%6c%65/temoin.txt '/famille%20/temoin.txt' '/%zzfamille/temoin.txt'; do
  corps=$(curl -sL --path-as-is -w '\n%{http_code}' "$site$u"); code=${corps##*$'\n'}
  if grep -q 'Fichier témoin' <<<"$corps"; then echo "FUITE $code $u"; fuites=$((fuites + 1)); else echo "ok    $code $u"; fi
done
echo "$fuites fuite(s)"; [ "$fuites" = 0 ]
