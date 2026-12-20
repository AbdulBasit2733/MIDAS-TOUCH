# High-Level Design (HLD) — A.F.E / Midas Touch

## 1. System Context

A.F.E (Academy of Financial Engineering / Midas Touch) consists of two active production applications:

- **`afe-admin`** — Unified full-stack **Next.js 16 (App Router)** application serving:
  1. Admin web portal (`/dashboard`, `/sessions`, `/tutorials`, `/coupons`, `/users`, `/profile`, `/settings`).
  2. Public compliance & self-service web pages (`/privacy`, `/terms`, `/user/delete-account`, `/user/reset-password/[token]`).
  3. REST API backend (`/api/v1/*`) consumed by both the admin web portal and the mobile app.
- **`A.F.E-App`** — **React Native / Expo** mobile application connecting to `afe-admin`'s `/api/v1/*` endpoints.

Legacy folders (`kk-frontend`, `kkServer`) are retained strictly as read-only reference backups during migration and MUST NOT receive new feature code.

## 2. Architecture Diagram

```mermaid
flowchart LR
    Mobile["A.F.E-App (Expo RN)\nBearer JWT in SecureStore"] -->|"HTTPS /api/v1/*"| NextApp["afe-admin (Next.js 16)"]
    Admin["Admin Browser\nHttpOnly Cookie JWT"] -->|"App Router SSR + API"| NextApp
    Public["Public User Browser\nCompliance & Reset Flows"] -->|"/privacy /terms\n/user/*"| NextApp

    subgraph Backend["afe-admin/server"]
        direction TB
        H["Route Handlers\n(Zod, Auth Guard, CORS, Rate Limit)"]
        S["Services\n(Domain Logic & Transactions)"]
        R["Repositories\n(Mongoose Queries & .lean())"]
        H --> S --> R
    end

    NextApp --> Backend
    R --> Mongo[("MongoDB Atlas\nExisting Schema Preserved")]
    S --> Cloudinary["Cloudinary\n(Signed Uploads)"]
    S --> SendGrid["SendGrid HTTP API\n(Transactional Email)"]
```

## 3. Authentication & Trust Boundaries

| Caller | Mechanism | Secret | Storage | Cookie/Header |
|---|---|---|---|---|
| **Admin Web Portal** | **NextAuth v5 (Auth.js)** Credentials Provider + encrypted JWT session cookie | `AUTH_SECRET` | `HttpOnly` Auth.js encrypted cookie | Built-in CSRF + `src/proxy.ts` |
| **Mobile App (`A.F.E-App`)** | HS256 JWT via `jose` | `USER_JWT_SECRET` | `expo-secure-store` | `Authorization: Bearer <token>` |
| **Public Flows** | Single-use random hex token (32 bytes, stored in `tokens` collection with 15 min TTL) | MongoDB TTL | Query/path param → consumed via `POST` only | Rate-limited |

**Rules:**
- Never reuse `AUTH_SECRET` and `USER_JWT_SECRET`.
- Admin authentication runs strictly through NextAuth v5 (`/api/auth/[...nextauth]`, `src/auth.ts`, `src/auth.config.ts`) — do not reintroduce custom cookie JWT login routes.
- Admin self-registration (`/api/v1/admin/auth/register`) is disabled in production unless `ALLOW_ADMIN_REGISTER=true`.
- Account deletion confirmation is NEVER a `GET` side effect; `GET` renders a confirmation page and `POST` executes the deletion transaction.

## 4. API Separation & Compatibility Contract (`/api/v1/*`)

- **Admin Panel APIs (19 routes):** Strictly isolated under `/api/auth/[...nextauth]` and `/api/v1/admin/**` (NextAuth v5 session guard `requireAdmin()`). Do NOT add admin routes outside `/api/v1/admin/`.
- **Mobile App APIs (18 routes):** Dedicated to `A.F.E-App` under `${EXPO_PUBLIC_BACKEND_URL}/api/v1` (Bearer JWT `requireUser()` or public user self-service flows). These paths MUST remain backward compatible:

| Endpoint | Method | Auth | Purpose |
|---|---|---|---|
| `/users/register-user` | POST | Public | Create user + send verification email |
| `/users/login-user` | POST | Public | Return `{ success, message, token, user }` |
| `/users/forgot-password` | POST | Public | Send single-use reset link |
| `/users/reset-password/[token]` | POST | Public | Verify & consume token, update password |
| `/users/request-delete-account` | POST | Public | Email deletion confirmation link |
| `/users/confirm-delete` | POST | Token | Consume token & cascade delete user |
| `/users/delete-my-account` | DELETE | User Bearer | In-app Google Play-compliant account deletion |
| `/users/user-details` | GET | User Bearer | Fetch authenticated user (masked PII option) |
| `/users/create-user-details` | POST | User Bearer | Update profile & optional financial details |
| `/users/user-registered-sessions` | GET | User Bearer | Fetch user's registered sessions |
| `/sessions/all-sessions` | GET | User Bearer | Paginated upcoming sessions |
| `/sessions/session/[id]` | GET | User Bearer | Single session details |
| `/forms/register-session/[sessionId]` | POST | User Bearer | Register/reschedule session with server-side price & coupon validation |
| `/tutorials/user/all-tutorials` | GET | User Bearer | Paginated tutorials |
| `/tutorials/user/tutorial/[id]` | GET | User Bearer | Single tutorial details |
| `/coupons/get-coupon-by-code` | GET | User Bearer | Validate active, unexpired, scoped coupon code |

**Removed intentionally:** `POST /users/save-contacts` and `GET /admin/all-contacts` (Google Play `READ_CONTACTS` compliance).

## 5. Deployment & Environment

- **`afe-admin`**: Deployed on Vercel (Node.js runtime for Mongoose Route Handlers & Server Components). No `runtime = "edge"` on DB routes.
- **Database**: MongoDB Atlas preserving existing collection names (`admins`, `users`, `sessions`, `registeredsessions`, `tutorials`, `coupons`, `tokens`).
- **Media**: Cloudinary with **server-side signed upload parameters** (`/api/v1/media/sign-upload`, Admin only). Never expose unsigned presets.
- **Email**: SendGrid HTTP API (never SMTP).
- **Redis**: Intentionally omitted (unused legacy `ioredis` removed per YAGNI).
