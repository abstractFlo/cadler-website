#!/bin/sh
# Starts the image and asks it for pages, redirects and addresses that do not exist, and sends the contact form,
# with a mail server that does not exist.
#
#   sh scripts/check-image.sh <image> <site url that it was built with>
set -eu

IMAGE=$1
SITE_URL=${2%/}

ID=$(docker run -d -p 127.0.0.1::3000 -e SMTP_HOST=mail.invalid -e SMTP_USER=user -e SMTP_PASSWORD=password "$IMAGE")
trap 'docker rm -f "$ID" >/dev/null' EXIT
BASE="http://$(docker port "$ID" 3000/tcp | head -n1)"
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
# <status> <what it shows> <the form's fields> <address of the visitor>
send() {
  GOT=$(curl -s -o /dev/null -w '%{http_code}' --data "$3" -H "X-Forwarded-For: $4" "$BASE/api/contact")
  if [ "$GOT" = "$1" ]; then echo "ok    form: $2 $GOT"; else echo "FAIL  form: $2 $GOT, expected $1"; FAILED=1; fi
}

expect / 200
expect /en 200
expect /erste-schritte 200
expect /en/getting-started 200
expect /changelog 200
expect /changelog/2 308 /changelog
expect /en/changelog/2 308 /en/changelog
expect /kontakt 200
expect /en/contact 200
expect /og.png 200
expect /en/og.png 200
expect /manifest.webmanifest 200
expect /erste-schritte/ 308 /erste-schritte
expect /en/ 308 /en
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
send 200 "a filled honeypot" "email=a@b.example&message=Hi&website=x" 192.0.2.1
send 400 "no message" "email=a@b.example" 192.0.2.1
send 502 "no mail server" "email=a@b.example&message=Hi" 192.0.2.1
for _ in 1 2 3 4 5; do send 400 "within the limit" "email=" 192.0.2.2; done
send 429 "too often" "email=" 192.0.2.2

exit $FAILED
