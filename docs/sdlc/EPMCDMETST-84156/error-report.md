# Error report: EPMCDMETST-84156

Every error from every stage is recorded here. Rows are never deleted; only the status changes.

- **Class:** `Transient` (retry), `Permission` (stop and ask), `Other` (no retry, ask).
- **Status:** `open`, `resolved`, `accepted` (known and tolerated), `closed` (no longer applies).

## Summary

| Total | Open | Resolved | Accepted | Closed |
| --- | --- | --- | --- | --- |
| 10 | 3 | 5 | 1 | 1 |

## Errors

| ID | Date | Stage | Class | Error | Action taken | Status |
| --- | --- | --- | --- | --- | --- | --- |
| E01 | 2026-12-30 | preflight | Other | First run stopped: `docs/sdlc/handoff.md` had no content | The pipeline now takes a Confluence design page ID as input | closed |
| E02 | 2026-12-31 | preflight | Other | Atlassian MCP server did not load: config file was named `mcp.json` and used the wrong launcher | Renamed to `.mcp.json` and switched to `uvx` | resolved |
| E03 | 2026-12-31 | preflight | Other | `pii_scan.sh` exited 1 on a clean scan | Script fixed with human approval | resolved |
| E04 | 2026-12-31 | preflight | Other | `.claude/settings.json` did not deny `gh pr merge` | Deny rule added with human approval | resolved |
| E05 | 2026-12-31 | test | Other | Scan failed on a card-number pattern in the git-ignored `playwright-report/` | False positive (a JavaScript numeric constant); accepted by the human | accepted |
| E06 | 2026-12-31 | test | Permission | Creating the Confluence test report page was blocked by the auto mode classifier | Created later on the human's explicit instruction (page ID 3055288986) | resolved |
| E07 | 2026-12-31 | review | Permission | Updating Confluence page 3055288986 was blocked by the auto mode classifier | None. The page shows 14 tests; the correct total is 15 | open |
| E08 | 2026-12-31 | pr | Permission | GitHub CLI was not signed in, and the interactive login could not run inside the session | The human authenticated; draft PR #1 was created with `gh` | resolved |
| E09 | 2026-12-31 | pr | Other | `pii_scan.sh` with no arguments fails: it reads the git-ignored `.env` and `.codemie/` files | Scanned the files Git would commit instead. The script is unchanged | open |
| E10 | 2026-12-31 | pr | Other | `gitleaks` is installed but not on the session shell's `PATH` | Added to `PATH` for each scan. Restarting the terminal should fix it | open |
