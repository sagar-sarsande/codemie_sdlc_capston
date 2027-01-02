#!/usr/bin/env bash
case "${1:-}" in
  JIRA_PROJECT_KEY|CONFLUENCE_SPACE_KEY|JIRA_URL|CONFLUENCE_URL) printf '%s\n' "${!1:-}" ;;
  *) echo "not allowed" >&2; exit 2 ;;
esac