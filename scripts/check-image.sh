#!/bin/sh
# Starts the image and asks it for pages, redirects and addresses that do not exist (docker/nginx/default.conf).
#
#   sh scripts/check-image.sh <image> <site url that it was built with>
set -eu

IMAGE=$1
SITE_URL=${2%/}

ID=$(docker run -d -p 127.0.0.1::80 "$IMAGE")
trap 'docker rm -f "$ID" >/dev/null' EXIT
BASE="http://$(docker port "$ID" 80/tcp | head -n1)"
curl -s -o /dev/null --retry 20 --retry-delay 1 --retry-connrefused --retry-all-errors "$BASE/"

FAILED=0
# <path> <status> [<where it redirects to>]
expect() {
  GOT=$(curl -s -o /dev/null -w '%{http_code} %header{location}' "$BASE$1")
  WANT="$2 ${3:-}"
  if [ "$GOT" = "$WANT" ]; then echo "ok    $1 $GOT"; else echo "FAIL  $1 $GOT, expected $WANT"; FAILED=1; fi
}
# <path> <text that has to be in it>
contains() {
  if curl -s "$BASE$1" | grep -qF -- "$2"; then echo "ok    $1 has $2"; else echo "FAIL  $1 lacks $2"; FAILED=1; fi
}

expect / 200
expect /en 200
expect /erste-schritte 200
expect /en/getting-started 200
expect /changelog/2 200
expect /og.png 200
expect /en/og.png 200
expect /manifest.webmanifest 200
expect /erste-schritte/ 301 /erste-schritte
expect /en/ 301 /en
expect /nichts 404
expect /en/nothing 404
expect /404 404
expect /_not-found 404
expect /.env 404
contains / '<html lang="de"'
contains /en '<html lang="en"'
contains /en "<link rel=\"canonical\" href=\"$SITE_URL/en\""
contains /sitemap.xml "<loc>$SITE_URL/en/3d-printing</loc>"
contains /robots.txt "$SITE_URL/sitemap.xml"

exit $FAILED
