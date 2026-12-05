---
applyTo: "docs/**,README.md,scripts/check-docs.mjs"
---
Follow AGENTS.md §7 and `.github/skills/docs-sync/SKILL.md`. Docs must match code exactly; remove stale entries. Inside `<!-- docs:* -->` blocks only inventory items use backticks. `pnpm docs:check` must pass.
