import test from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  TooManyRequestsError,
  UnauthorizedError,
  ValidationError,
  jsonError,
  jsonOk,
  withApiHandler,
} from "../src/lib/api-response.ts";

test("jsonOk wraps payload with success: true", async () => {
  const res = jsonOk({ message: "ok", data: { id: 1 } }, 201);
  assert.equal(res.status, 201);
  const body = await res.json();
  assert.deepEqual(body, { success: true, message: "ok", data: { id: 1 } });
});

test("jsonError maps all AppError subclasses to exact HTTP status", async () => {
  const cases = [
    [new ValidationError("bad input", ["field required"]), 400],
    [new UnauthorizedError("no auth"), 401],
    [new ForbiddenError("denied"), 403],
    [new NotFoundError("missing"), 404],
    [new ConflictError("duplicate", "email"), 409],
    [new TooManyRequestsError("slow down"), 429],
  ] as const;

  for (const [err, status] of cases) {
    const res = jsonError(err);
    assert.equal(res.status, status);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.message, err.message);
  }
});

test("jsonError maps ZodError and MongoDB duplicate key 11000", async () => {
  const schema = z.object({ email: z.string().email("Invalid email") });
  const parsed = schema.safeParse({ email: "nope" });
  assert.equal(parsed.success, false);

  const zodRes = jsonError(parsed.error);
  assert.equal(zodRes.status, 400);
  const zodBody = await zodRes.json();
  assert.equal(zodBody.message, "Invalid email");

  const dupRes = jsonError({ code: 11000, keyPattern: { code: 1 } });
  assert.equal(dupRes.status, 409);
  const dupBody = await dupRes.json();
  assert.equal(dupBody.errorField, "code");
});

test("withApiHandler catches unexpected errors without leaking details", async () => {
  const origError = console.error;
  console.error = () => {};
  try {
    const handler = withApiHandler(async () => {
      throw new Error("secret internal db password failure");
    });
    const res = await handler(new Request("http://localhost/api/test"), {});
    assert.equal(res.status, 500);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.message, "Internal server error");
  } finally {
    console.error = origError;
  }
});
