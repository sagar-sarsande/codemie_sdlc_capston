#!/usr/bin/env bash
set -euo pipefail
[ -f .env ] || { echo "Missing .env: copy .env.example to .env and fill it locally"; exit 1; }
set -a; . ./.env; set +a
for v in JIRA_URL JIRA_USERNAME JIRA_API_TOKEN JIRA_PROJECT_KEY \
         CONFLUENCE_URL CONFLUENCE_USERNAME CONFLUENCE_API_TOKEN CONFLUENCE_SPACE_KEY; do
  [ -n "${!v:-}" ] || { echo "Missing variable: $v"; exit 1; }
done
git config user.name  "sdlc-bot"
git config user.email "sdlc-bot@users.noreply.local"
exec codemie-claude "$@"