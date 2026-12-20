# Gemini / Antigravity Instructions

Read `AGENTS.md` and all files under `docs/architecture/` before planning or editing any code:
- `docs/architecture/HLD.md`
- `docs/architecture/LLD.md`
- `docs/architecture/DESIGN_SYSTEM.md`
- `docs/architecture/PLAY_STORE_COMPLIANCE.md`

Active repos: `afe-admin/` (Next.js 16 full-stack + `/api/v1/*`) and `A.F.E-App/` (Expo RN), managed from this single root git repository (`.gitignore`).
Always use `@base-ui/react` (`render` prop, never `asChild`) in `afe-admin`, and obey `docs/architecture/PLAY_STORE_COMPLIANCE.md` in `A.F.E-App`.
