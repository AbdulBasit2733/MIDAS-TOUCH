# Low-Level Design (LLD) & Design Patterns

## 1. `afe-admin` Industry-Standard `src/` Folder Structure

```text
afe-admin/
├── public/
├── scripts/
│   └── seed-admin.mjs               # CLI idempotent admin seed script
├── src/
│   ├── app/
│   │   ├── (auth)/                  # Split-screen auth shell + thin page wrappers
│   │   ├── (admin)/                 # Authenticated portal shell + thin page wrappers
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/  # NextAuth v5 GET/POST route handlers
│   │   │   └── v1/                  # Thin REST API Route Handlers (mobile + admin)
│   │   ├── privacy/, terms/, user/  # Public compliance & self-service pages
│   │   ├── globals.css              # 60-30-10 Indigo Tailwind v4 OKLCH tokens
│   │   ├── layout.tsx               # Root fonts + Providers
│   │   └── page.tsx                 # Redirect -> /dashboard
│   ├── components/
│   │   ├── ui/                      # shadcn base-nova (@base-ui/react) primitives
│   │   ├── layout/                  # AdminShell, Sidebar, TopBar
│   │   ├── shared/                  # Providers, MediaUploader, PageHeader, StatCard, EmptyState, ThemeToggle
│   │   └── features/                # Modular client feature UI (auth, dashboard, sessions, tutorials, coupons, users, profile)
│   ├── config/                      # nav.ts, site.ts (single source of truth)
│   ├── lib/                         # Pure helpers (env, api-response, cors, rate-limit, crypto, regex, format, auth/, email/)
│   ├── server/                      # Backend layers (db/, models/, validators/, repositories/, services/)
│   ├── types/                       # next-auth.d.ts module augmentation
│   ├── auth.config.ts               # Edge/Proxy-safe NextAuth v5 config (zero DB imports)
│   ├── auth.ts                      # Full Node NextAuth v5 config + Credentials provider
│   └── proxy.ts                     # Next.js 16 Proxy powered by NextAuth(authConfig)
└── tests/                           # Node 22 test runner suites (loader.mjs maps @/* -> src/*)
```

## 2. Mandatory Design Patterns

1. **Repository Pattern (`src/server/repositories/*`)**
   - Only repositories may import Mongoose models directly.
   - Read queries MUST use `.lean()` and explicit `.select()` projections (never return `password`, `deleteToken`, or raw tokens).
   - Paginated queries MUST cap `limit` (max 100), escape search input with `escapeRegex()`, and allowlist `sortBy` fields.

2. **Service Layer Pattern (`src/server/services/*`)**
   - Owns all business rules: DDFPL prerequisite checks, server-side price/coupon recalculation, password hashing (`bcryptjs`, cost 12), transactional cascade deletes, PII encryption/masking, dashboard aggregations.
   - Never imports `NextRequest` or `NextResponse` — accepts plain typed DTOs and throws `AppError` subclasses.

3. **Handler Wrapper Pattern (`withApiHandler`)**
   - Route Handlers stay concise: parse/validate input with Zod → authenticate with `requireAdmin()` (NextAuth `auth()`) or `requireUser()` (mobile Bearer JWT) → call service → return `jsonOk(...)`.
   - `AppError` subclasses map in one place into `{ success: false, message, errors? }`.

4. **Split Auth Config Pattern (Auth.js v5)**
   - Keep `src/auth.config.ts` strictly Edge/Proxy-safe (zero Mongoose/bcryptjs imports) so `src/proxy.ts` stays lightweight.
   - Keep `Credentials` provider and `adminService.login()` exclusively inside `src/auth.ts`.

5. **Thin Route Pages + Feature Modules**
   - `src/app/**/page.tsx` routes stay thin wrappers rendering modular components from `src/components/features/<domain>/*`.

6. **Singleton Connection Cache (`src/server/db/connect.ts`)**
   - Cache `{ conn, promise }` on `globalThis` so serverless invocations and Turbopack HMR never exhaust MongoDB connections.

## 3. MongoDB Transaction & Security Rules

- **NEVER wrap read-only queries in transactions.**
- Use `mongoose.startSession()` transactions **only** for multi-document atomic writes, run sequentially (never `Promise.all` sharing one session), and always close in `finally`.
- Prevent **IDOR**: scope admin mutations strictly to `admin._id` from NextAuth session.
- Normalize coupon codes with `.trim().toUpperCase()` on **both** write and lookup.
- Allow `price >= 0` on sessions (never write `if (!price)`).
- DDFPL prerequisite: user must have a **past/completed** `NORMAL` session (`selectedDate <= now`).
- Sanitize every CSV/XLSX exported cell against formula injection (`=`, `+`, `-`, `@`, `\t`, `\r`).

## 4. Next.js 16 Specific Rules

- Use `src/proxy.ts` (NOT `middleware.ts`).
- `params` in Route Handlers and pages is a `Promise` — always `await params`.
- With `cacheComponents: true`, do **not** export `runtime = "nodejs"` or `"edge"`.
- Wrap `useSearchParams()` / `useParams()` / dynamic `auth()` / `cookies()` inside `<Suspense>`.
