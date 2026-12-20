# Claude Code Instructions

Read `AGENTS.md` and all files under `docs/architecture/` before planning or editing any code:
- `docs/architecture/HLD.md`
- `docs/architecture/LLD.md`
- `docs/architecture/DESIGN_SYSTEM.md`
- `docs/architecture/PLAY_STORE_COMPLIANCE.md`

Active repos: `afe-admin/` (Next.js 16 full-stack + `/api/v1/*`) and `A.F.E-App/` (Expo RN), managed from this single root git repository (`.gitignore`).
Always check `afe-admin/node_modules/next/dist/docs/` for Next.js 16 breaking changes (`proxy.ts`, `cacheComponents`, async `params`).
