import test from "node:test";
import assert from "node:assert/strict";
import { signJwt, verifyJwt } from "../src/lib/auth/jwt.ts";
import { checkRateLimit, getClientIp } from "../src/lib/rate-limit.ts";
import { buildCorsHeaders, corsPreflight, isOriginAllowed } from "../src/lib/cors.ts";
import { authConfig } from "../src/auth.config.ts";
import { isProtectedPath, ADMIN_NAV_ITEMS } from "../src/config/nav.ts";
import { SignJWT } from "jose";

test.before(() => {
  process.env.ADMIN_JWT_SECRET = "test-admin-secret-at-least-32-chars-long!!";
  process.env.USER_JWT_SECRET = "test-user-secret-at-least-32-chars-long!!!";
  process.env.APP_BASE_URL = "http://localhost:3000";
  process.env.ALLOWED_ORIGINS = "https://admin.afe.in,http://localhost:5173";
});

test("signJwt and verifyJwt round-trip for ADMIN and USER separately", async () => {
  const adminToken = await signJwt({ id: "admin-1", role: "ADMIN" });
  const userToken = await signJwt({ id: "user-1", role: "USER" });

  assert.deepEqual(await verifyJwt(adminToken, "ADMIN"), {
    id: "admin-1",
    role: "ADMIN",
  });
  assert.deepEqual(await verifyJwt(userToken, "USER"), {
    id: "user-1",
    role: "USER",
  });

  // Cross-role secret MUST fail verification.
  assert.equal(await verifyJwt(adminToken, "USER"), null);
  assert.equal(await verifyJwt(userToken, "ADMIN"), null);
});

test("verifyJwt rejects tampered, malformed, and expired tokens", async () => {
  const token = await signJwt({ id: "admin-1", role: "ADMIN" });
  assert.equal(await verifyJwt(`${token}tampered`, "ADMIN"), null);
  assert.equal(await verifyJwt("not-a-jwt", "ADMIN"), null);

  const secret = new TextEncoder().encode(process.env.ADMIN_JWT_SECRET);
  const expired = await new SignJWT({ id: "admin-expired" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt(Math.floor(Date.now() / 1000) - 3600)
    .setExpirationTime(Math.floor(Date.now() / 1000) - 10)
    .sign(secret);
  assert.equal(await verifyJwt(expired, "ADMIN"), null);
});

test("verifyJwt accepts legacy kkServer token containing only { id }", async () => {
  const secret = new TextEncoder().encode(process.env.USER_JWT_SECRET);
  const legacyToken = await new SignJWT({ id: "legacy-user-123" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(secret);

  assert.deepEqual(await verifyJwt(legacyToken, "USER"), {
    id: "legacy-user-123",
    role: "USER",
  });
});

test("NextAuth authConfig enforces JWT strategy, signIn page, and protected paths", () => {
  assert.equal(authConfig.session?.strategy, "jwt");
  assert.equal(authConfig.pages?.signIn, "/auth/signin");
  assert.equal(isProtectedPath("/dashboard"), true);
  assert.equal(isProtectedPath("/sessions/123"), true);
  assert.equal(isProtectedPath("/privacy"), false);
  assert.equal(isProtectedPath("/auth/signin"), false);

  const authorized = authConfig.callbacks?.authorized;
  assert.ok(typeof authorized === "function");

  const unauthDash = authorized({
    auth: null,
    request: { nextUrl: new URL("http://localhost:3000/dashboard") } as never,
  });
  assert.equal(unauthDash, false);

  const authDash = authorized({
    auth: { user: { id: "a1", role: "ADMIN", username: "admin" } } as never,
    request: { nextUrl: new URL("http://localhost:3000/dashboard") } as never,
  });
  assert.equal(authDash, true);

  const authOnLogin = authorized({
    auth: { user: { id: "a1", role: "ADMIN", username: "admin" } } as never,
    request: { nextUrl: new URL("http://localhost:3000/auth/signin") } as never,
  });
  assert.ok(authOnLogin instanceof Response);
  assert.equal(authOnLogin.headers.get("location"), "http://localhost:3000/dashboard");
});

test("NextAuth jwt and session callbacks preserve admin role and profile fields", async () => {
  const jwtCb = authConfig.callbacks?.jwt;
  const sessionCb = authConfig.callbacks?.session;
  assert.ok(jwtCb && sessionCb);

  const token = await jwtCb({
    token: { sub: "a1" },
    user: {
      id: "a1",
      role: "ADMIN",
      username: "afe_admin",
      firstname: "AFE",
      lastname: "Admin",
      email: "admin@afe.in",
    },
    account: null,
  } as never);

  assert.equal(token.id, "a1");
  assert.equal(token.role, "ADMIN");
  assert.equal(token.username, "afe_admin");

  const session = await sessionCb({
    session: { user: { id: "", role: "ADMIN", username: "" }, expires: "" },
    token,
  } as never);
  assert.equal(session.user.id, "a1");
  assert.equal(session.user.role, "ADMIN");
  assert.equal(session.user.username, "afe_admin");
});

test("ADMIN_NAV_ITEMS has unique hrefs and valid groups", () => {
  const hrefs = ADMIN_NAV_ITEMS.map((i) => i.href);
  assert.equal(new Set(hrefs).size, hrefs.length);
  for (const item of ADMIN_NAV_ITEMS) {
    assert.ok(isProtectedPath(item.href), `${item.href} should be protected`);
  }
});

test("checkRateLimit allows up to limit and blocks excess requests", () => {
  const key = `test-limit-${Date.now()}`;
  assert.equal(checkRateLimit(key, 2, 10_000).allowed, true);
  assert.equal(checkRateLimit(key, 2, 10_000).allowed, true);
  const third = checkRateLimit(key, 2, 10_000);
  assert.equal(third.allowed, false);
  assert.ok(third.retryAfterSec >= 1);
});

test("getClientIp extracts first forwarded IP", () => {
  const req = new Request("http://localhost/test", {
    headers: { "x-forwarded-for": "203.0.113.5, 10.0.0.1" },
  });
  assert.equal(getClientIp(req), "203.0.113.5");
});

test("CORS allowlist permits configured origins and blocks unknown origins", () => {
  assert.equal(isOriginAllowed(null), true);
  assert.equal(isOriginAllowed("https://admin.afe.in"), true);
  assert.equal(isOriginAllowed("https://evil.example.com"), false);

  const blockedHeaders = buildCorsHeaders("https://evil.example.com") as Record<string, string>;
  assert.equal(blockedHeaders["Access-Control-Allow-Origin"], undefined);

  const allowedHeaders = buildCorsHeaders("https://admin.afe.in") as Record<string, string>;
  assert.equal(allowedHeaders["Access-Control-Allow-Origin"], "https://admin.afe.in");

  const blockedPreflight = corsPreflight(
    new Request("http://localhost/api", {
      method: "OPTIONS",
      headers: { origin: "https://evil.example.com" },
    })
  );
  assert.equal(blockedPreflight.status, 403);

  const okPreflight = corsPreflight(
    new Request("http://localhost/api", {
      method: "OPTIONS",
      headers: { origin: "https://admin.afe.in" },
    })
  );
  assert.equal(okPreflight.status, 204);
});
