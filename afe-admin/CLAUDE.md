# Claude Code Rules — `afe-admin`

Read `AGENTS.md` and the architecture docs in `../docs/architecture/` (`HLD.md`, `LLD.md`, `DESIGN_SYSTEM.md`, `PLAY_STORE_COMPLIANCE.md`) before planning or modifying code.
Admin auth uses **NextAuth v5** (`src/auth.ts`, `src/auth.config.ts`, `src/proxy.ts`). Use `src/` aliases (`@/* -> ./src/*`), async `params`, and `@base-ui/react` (`render` prop, never `asChild`, `<DropdownMenuGroup>` around `<DropdownMenuLabel>`).
