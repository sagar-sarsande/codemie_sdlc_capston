# Security scan report: EPMCDMETST-84156

One record of every secret and personal-data scan in this run. Locations only; matched values
are never quoted.

## Tools

| Tool | Checks |
| --- | --- |
| `scripts/sdlc/pii_scan.sh` | Email, phone, SSN and card patterns; tracked `.env` files; runs gitleaks |
| `gitleaks` 8.30.1 | Secrets in commit history and in files |

## Summary

| # | Date | Stage | Scope | Secret check (gitleaks) | Result |
| --- | --- | --- | --- | --- | --- |
| S1 | 2026-12-31 | intake | `docs/` | Not run | PASS |
| S2 | 2026-12-31 | dev | Files Git would commit | Not run | PASS |
| S3 | 2026-12-31 | test | `tests/`, `docs/`, `test-results/`, `playwright-report/` | Not run | FAIL (accepted) |
| S4 | 2026-12-31 | test | Files Git would commit | Not run | PASS |
| S5 | 2026-12-31 | test | Commit history and tracked files | Run | PASS |
| S6 | 2026-12-31 | review | Files Git would commit, after fixes | Run | PASS |
| S7 | 2026-12-31 | pr | Files Git would commit, and commit history | Run | PASS |
| S8 | 2026-12-31 | cleanup | Files Git would commit, and commit history | Run | PASS |

## Details

| # | Finding or note |
| --- | --- |
| S2 | `node --check frontend/index.js` also passed. |
| S3 | `[PII:card]` at `playwright-report/index.html:10`. The match is JavaScript's `Number.MAX_SAFE_INTEGER`, also present in Playwright's `htmlReport/report.js`. The folder is git-ignored and no screenshots or traces were produced. Accepted as a false positive by the human (error E05). |
| S5 | gitleaks was installed with winget on the human's request. History: 11 commits, no leaks. Tracked files: 47, no leaks. Scans S1 to S4 had no dedicated secret scanner. |
| S7 | A first run with no arguments failed on email patterns in the git-ignored `.env` and `.codemie/` files, and did not find gitleaks (errors E09, E10). Neither file is committed or pushed. |

## How to run

```bash
bash scripts/sdlc/pii_scan.sh $(git ls-files -co --exclude-standard)
```
