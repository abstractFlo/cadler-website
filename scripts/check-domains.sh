#!/bin/sh
# Do the domains and their www lead to the server? Traefik asks Let's Encrypt for one certificate for a domain
# together with its www: if one of the two is missing, neither gets a certificate.
#
#   sh scripts/check-domains.sh <server> <domain>...
set -eu

SERVER=$(getent ahostsv4 "$1" | awk 'NR == 1 { print $1 }')
[ -n "$SERVER" ] || { echo "::error::The server has no IPv4 address"; exit 1; }
shift

FAILED=0
for DOMAIN in "$@"; do
  for HOST in "$DOMAIN" "www.$DOMAIN"; do
    GOT=$(getent ahostsv4 "$HOST" | awk '{ print $1 }' | sort -u | paste -sd' ' -)
    if [ "$GOT" = "$SERVER" ]; then
      echo "ok    $HOST"
    else
      echo "::error::$HOST leads to ${GOT:-nothing}, not to the server"
      FAILED=1
    fi
  done
done

exit $FAILED
