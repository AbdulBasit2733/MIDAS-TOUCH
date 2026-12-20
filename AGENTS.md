# AI Agent Instructions — A.F.E / Midas Touch

Before planning, reviewing, or modifying any code in this workspace, **read these documents first**:

1. `docs/architecture/HLD.md` — System context, trust boundaries, API compatibility contract with `A.F.E-App`.
2. `docs/architecture/LLD.md` — Layering (Handler → Service → Repository → Model), design patterns, security & Next.js 16 rules.
3. `docs/architecture/DESIGN_SYSTEM.md` — shadcn `base-nova` (`@base-ui/react`, Phosphor icons, Tailwind v4 tokens, NO `asChild`, NO violet charts).
4. `docs/architecture/PLAY_STORE_COMPLIANCE.md` — Mandatory Google Play rules for `A.F.E-App`.

## Active Repositories

- **`afe-admin/`** — Unified Next.js 16 full-stack admin portal + `/api/v1/*` backend (active).
- **`A.F.E-App/`** — Expo React Native mobile app (active).
- Legacy `kk-frontend/` and `kkServer/` folders have been consolidated into `afe-admin/` and removed.

## Workflow Rules

- **Plan before coding** for multi-file changes. Check existing code & docs before creating abstractions.
- **Smallest complete change (YAGNI):** Reuse helpers, preserve existing MongoDB schemas, never add unused packages.
- **Security first:** Validate all inputs with Zod, escape regexes, allowlist sorts, prevent IDOR, never commit secrets, never put read queries in MongoDB transactions.
- **Verify before claiming done:** Run `npx tsc --noEmit`, `npm run lint`, `npm run build` (for `afe-admin`) and `npx expo-doctor`, `npx tsc --noEmit`, `npm run lint` (for `A.F.E-App`).
