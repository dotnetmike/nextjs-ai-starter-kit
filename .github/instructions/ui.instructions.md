---
applyTo: "src/components/**,src/app/**/*.tsx,src/styles/**"
---
Follow the UI section of AGENTS.md and `.github/skills/build-ui-pattern/SKILL.md` (with its `references/`). Reuse primitives in `src/components/ui`, use tokens (no inline hex), add behaviour via props/motion primitives, respect `prefers-reduced-motion`, no jQuery/Bootstrap.
Update `docs/components.md` in the same change and add tests (95% gate).
