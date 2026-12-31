---
name: sdlc-deploy
description: Deployment phase - deploys the built artefact to the local environment, runs health checks and smoke tests, and reports the URL. Use after test approval or when the user says "deploy", "run locally", "start the app".
allowed-tools: Read, Write, Edit, Glob, Grep, Bash
---

# Deployment (DevOps, local)

First load and follow `sdlc-common`.

## Steps
1. **Preconditions:** tests approved, artefact exists in `dist/` and its checksum matches
   `dist/*.sha256`.
2. **Deployment plan (Mini gate A).** Show exactly what will run: commands, ports,
   working directory, env var NAMES required (never values), and how to stop it.
   Wait for approval. Starting services always requires approval.
3. **Env check:** verify the required env vars exist by name only (`[ -n "${VAR:-}" ]`).
   Never print values and never read `.env`. If one is missing, tell the user to export it
   locally; do not ask them to paste it.
4. **Port check:** confirm ports are free. If occupied, stop and ask (do not kill processes
   you did not start).
5. **Deploy:** `docker compose up -d` or the run script from `scripts/`.
   - Transient (image pull/network timeout): retry up to 3.
   - Permission (docker socket denied, EACCES): stop, ask the human.
   - Other: no retry; show logs (scrubbed of secrets) at the gate.
6. **Health and smoke (parallel):** probe the backend health endpoint and the frontend page
   at the same time with background `curl` jobs, then run 2-3 smoke checks from the
   Playwright suite (`@smoke` tag, if present). A "connection refused" within 30 seconds of
   startup is Transient: retry up to 3 times with backoff.
7. Write `docs/sdlc/<EVIDENCE_ID>/evidence/deployment.md`: URL(s), start/stop commands, health result. No PII.
   Commit: `docs(deploy): add local deployment notes`.

## Gate
Show: running URL(s), health and smoke result, stop command. Ask for approval. On "Abort",
offer to stop the services you started.