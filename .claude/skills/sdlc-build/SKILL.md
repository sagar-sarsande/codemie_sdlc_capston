---
name: sdlc-build
description: Build phase - creates build scripts, runs backend and frontend builds in parallel, produces a deployable artefact with checksum, commits the scripts. Use after review approval or when the user says "build", "package", "create artefact".
allowed-tools: Read, Write, Edit, Glob, Grep, Bash, Task
---

# Build (DevOps)

First load and follow `sdlc-common`.

## Steps
1. **Detect stack** from the repo and checklist (e.g. Python -> pip/venv, Node -> npm).
2. **Write build scripts** (commit these):
   - `scripts/build.sh` (and `Makefile` targets `build`, `test`, `package`).
   - Fail fast: `set -euo pipefail`. No secrets or hard-coded config; read from env vars.
   - `Dockerfile` + `docker-compose.yml` only if the stack needs them. Env vars are passed
     by name (`environment:` list), never an `env_file:` that points to a committed `.env`.
3. **Parallel build:** run backend and frontend builds as two parallel jobs
   (background Bash jobs or two subagents), then wait for both.
   - Transient failure (registry/network timeout): retry that job up to 3 times with backoff.
   - Permission failure (EACCES, registry 401/403): stop, ask the human.
   - Compile/test failure: do not retry; show the error at the gate.
4. **Package** into `dist/` (e.g. `app-<version>.zip`) and write
   `dist/app-<version>.sha256`. `dist/` is git-ignored; the artefact is not committed.
5. **Verify** the artefact: list contents, confirm no `.env`, no secrets, no PII
   (`bash scripts/sdlc/pii_scan.sh dist/`).
6. Commit scripts: `build(scripts): add build and packaging scripts`.

## Gate
Show: artefact path, size, checksum, build log summary, scan results. Ask for approval.