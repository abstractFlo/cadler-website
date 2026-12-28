#!/bin/sh
# Ermittelt die nächste Version nach Semantic Versioning aus den Commit-Nachrichten
# seit dem letzten Tag (Conventional Commits) und schreibt Release-Notes.
#
#   feat!: … / fix!: … / "BREAKING CHANGE" im Text  -> Major
#   feat: …                                          -> Minor
#   alles andere (fix, style, content, ci, …)        -> Patch
#
# Ausgabe: release.env (RELEASE_VERSION=vX.Y.Z) und release-notes.md
# Optional: RELEASE_VERSION=vX.Y.Z vorgeben, um die Berechnung zu überspringen.
set -eu

NOTES_FILE=${NOTES_FILE:-release-notes.md}
ENV_FILE=${ENV_FILE:-release.env}

LAST=$(git tag --list 'v*.*.*' --sort=-v:refname | head -n1)
if [ -n "$LAST" ]; then
  RANGE="$LAST..HEAD"
else
  RANGE="HEAD"
fi

COMMITS=$(git rev-list --no-merges "$RANGE")
if [ -z "$COMMITS" ]; then
  echo "Keine neuen Commits seit $LAST, nichts zu releasen."
  exit 1
fi

BUMP=patch
BREAKING=""
FEATURES=""
FIXES=""
OTHER=""

for SHA in $COMMITS; do
  SUBJECT=$(git log -1 --format=%s "$SHA")
  BODY=$(git log -1 --format=%b "$SHA")
  SHORT=$(git log -1 --format=%h "$SHA")
  LINE="- $SUBJECT ($SHORT)"

  if echo "$SUBJECT" | grep -Eq '^[a-z]+(\([^)]*\))?!:' || echo "$BODY" | grep -q 'BREAKING CHANGE'; then
    BUMP=major
    BREAKING="$BREAKING
$LINE"
  elif echo "$SUBJECT" | grep -Eq '^feat(\([^)]*\))?:'; then
    [ "$BUMP" = major ] || BUMP=minor
    FEATURES="$FEATURES
$LINE"
  elif echo "$SUBJECT" | grep -Eq '^fix(\([^)]*\))?:'; then
    FIXES="$FIXES
$LINE"
  else
    OTHER="$OTHER
$LINE"
  fi
done

if [ -n "${RELEASE_VERSION:-}" ]; then
  VERSION="$RELEASE_VERSION"
elif [ -z "$LAST" ]; then
  VERSION="v1.0.0"
else
  MAJOR=$(echo "${LAST#v}" | cut -d. -f1)
  MINOR=$(echo "${LAST#v}" | cut -d. -f2)
  PATCH=$(echo "${LAST#v}" | cut -d. -f3)
  case "$BUMP" in
    major) VERSION="v$((MAJOR + 1)).0.0" ;;
    minor) VERSION="v$MAJOR.$((MINOR + 1)).0" ;;
    *) VERSION="v$MAJOR.$MINOR.$((PATCH + 1))" ;;
  esac
fi

if ! echo "$VERSION" | grep -Eq '^v[0-9]+\.[0-9]+\.[0-9]+$'; then
  echo "Ungültige Version: $VERSION (erwartet vX.Y.Z)"
  exit 1
fi
if git rev-parse -q --verify "refs/tags/$VERSION" >/dev/null; then
  echo "Tag $VERSION existiert bereits."
  exit 1
fi

{
  echo "## $VERSION"
  [ -n "$BREAKING" ] && printf '\n### Breaking Changes%s\n' "$BREAKING"
  [ -n "$FEATURES" ] && printf '\n### Neu%s\n' "$FEATURES"
  [ -n "$FIXES" ] && printf '\n### Fehlerbehebungen%s\n' "$FIXES"
  [ -n "$OTHER" ] && printf '\n### Sonstiges%s\n' "$OTHER"
  true
} >"$NOTES_FILE"

echo "RELEASE_VERSION=$VERSION" >"$ENV_FILE"
echo "Letzte Version: ${LAST:-keine} | Änderung: $BUMP | Neue Version: $VERSION"
cat "$NOTES_FILE"
