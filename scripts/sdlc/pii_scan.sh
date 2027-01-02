#!/usr/bin/env bash
# Usage: scripts/sdlc/pii_scan.sh [paths...]   Exit 0 = clean, 1 = findings
set -u
if [ $# -eq 0 ]; then paths=(.); else paths=("$@"); fi
for p in "${paths[@]}"; do
  case "${p##*/}" in
    .env.example) ;;
    .env|.env.*) echo "PII/secret scan: FAIL (refusing to scan an .env file)"; exit 2 ;;
  esac
done
EXCL=(--exclude-dir=.git --exclude-dir=node_modules --exclude-dir=.venv
      --exclude-dir=dist --exclude-dir=playwright-report --exclude-dir=test-results
      --exclude=pii_scan.sh --exclude=package-lock.json --exclude=*.lock)
ALLOW='@example\.(test|invalid)|noreply'   # reserved/synthetic only
fail=0

scan() {  # $1=label $2=ERE pattern
  # -H keeps the filename for a single file, so that cut never prints line content
  hits=$(grep -rHEnI "${EXCL[@]}" -e "$2" "${paths[@]}" 2>/dev/null \
         | grep -vE "$ALLOW" | cut -d: -f1,2 | head -20)
  if [ -n "$hits" ]; then echo "[PII:$1] (file:line only)"; echo "$hits"; fail=1; fi
}

scan email  '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}'
scan phone  '(\+?[0-9]{1,3}[ .-])?\(?[0-9]{3}\)?[ .-][0-9]{3}[ .-][0-9]{4}'
scan ssn    '[0-9]{3}-[0-9]{2}-[0-9]{4}'
scan card   '([0-9]{4}[ -]?){3}[0-9]{4}'

# .env files must never be tracked (only *.example)
tracked=$(git ls-files 2>/dev/null | grep -E '(^|/)\.env($|\.)' | grep -vE '\.env\.example$')
if [ -n "$tracked" ]; then echo "[PII:env-tracked]"; echo "$tracked"; fail=1; fi

# Secrets: commit history, then the files themselves (uncommitted ones included)
if command -v gitleaks >/dev/null 2>&1; then
  gitleaks detect --no-banner --redact >/dev/null 2>&1 || { echo "[SECRETS] findings in commit history"; fail=1; }
  # With no paths, scan what Git would commit; scanning "." would read the local .env
  if [ "${paths[*]}" = "." ]; then
    mapfile -t targets < <(git ls-files -co --exclude-standard)
  else
    targets=("${paths[@]}")
  fi
  for t in "${targets[@]}"; do
    [ -e "$t" ] || continue
    gitleaks dir --no-banner --redact "$t" >/dev/null 2>&1 || { echo "[SECRETS] findings in $t"; fail=1; }
  done
else
  echo "[SECRETS] gitleaks not found: secret check NOT run"; fail=1
fi

[ $fail -eq 0 ] && echo "PII/secret scan: PASS" || echo "PII/secret scan: FAIL"
exit $fail