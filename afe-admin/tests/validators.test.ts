import test from "node:test";
import assert from "node:assert/strict";
import {
  adminChangePasswordSchema,
  adminLoginSchema,
  adminRegisterSchema,
  adminUpdateProfileSchema,
} from "../src/server/validators/admin.validator.ts";
import {
  confirmDeleteSchema,
  userDetailsUpdateSchema,
  userListQuerySchema,
  userRegisterSchema,
} from "../src/server/validators/user.validator.ts";
import { tutorialCreateSchema, tutorialListQuerySchema } from "../src/server/validators/tutorial.validator.ts";
import { couponUpdateSchema } from "../src/server/validators/coupon.validator.ts";
import { sessionRegistrationSchema } from "../src/server/validators/registration.validator.ts";

test("adminLoginSchema normalizes email and requires password length", () => {
  const ok = adminLoginSchema.safeParse({
    email: "  Admin@Example.com ",
    password: "ValidPassword1!",
  });
  assert.equal(ok.success, true);
  if (ok.success) assert.equal(ok.data.email, "admin@example.com");

  assert.equal(adminLoginSchema.safeParse({ email: "bad", password: "123" }).success, false);
});

test("adminRegisterSchema enforces strong password rules", () => {
  assert.equal(
    adminRegisterSchema.safeParse({
      username: "admin1",
      email: "a@b.com",
      password: "weakpassword",
    }).success,
    false
  );
  assert.equal(
    adminRegisterSchema.safeParse({
      username: "admin1",
      email: "a@b.com",
      password: "Strong@Password1",
    }).success,
    true
  );
});

test("adminUpdateProfileSchema rejects password field injection & bad mobile", () => {
  const parsed = adminUpdateProfileSchema.safeParse({
    firstname: "A",
    mobileno: "9876543210",
    password: "should-be-stripped",
  });
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal("password" in parsed.data, false);
  }

  assert.equal(
    adminUpdateProfileSchema.safeParse({ mobileno: "12345" }).success,
    false
  );
  assert.equal(
    adminChangePasswordSchema.safeParse({ currentPassword: "old", newPassword: "weak" }).success,
    false
  );
});

test("userRegisterSchema enforces minimum age 13", () => {
  const tooYoung = new Date();
  tooYoung.setFullYear(tooYoung.getFullYear() - 10);

  const adult = new Date();
  adult.setFullYear(adult.getFullYear() - 25);

  const base = {
    firstname: "Riya",
    lastname: "Shah",
    gender: "Female",
    email: "riya@example.com",
    password: "Strong@Password1",
  };

  assert.equal(
    userRegisterSchema.safeParse({ ...base, dob: tooYoung.toISOString() }).success,
    false
  );
  assert.equal(
    userRegisterSchema.safeParse({ ...base, dob: adult.toISOString() }).success,
    true
  );
});

test("userDetailsUpdateSchema makes Aadhar/PAN optional and validates when supplied", () => {
  assert.equal(userDetailsUpdateSchema.safeParse({ city: "Mumbai" }).success, true);
  assert.equal(userDetailsUpdateSchema.safeParse({ aadharCard: "" }).success, true);
  assert.equal(userDetailsUpdateSchema.safeParse({ aadharCard: "12345" }).success, false);
  assert.equal(userDetailsUpdateSchema.safeParse({ aadharCard: "123456789012" }).success, true);
  assert.equal(userDetailsUpdateSchema.safeParse({ panCard: "abcde1234f" }).success, true);
  assert.equal(userDetailsUpdateSchema.safeParse({ panCard: "BAD" }).success, false);
});

test("list query schemas allowlist sortBy and cap limit at 100", () => {
  assert.equal(
    userListQuerySchema.safeParse({ sortBy: "password" }).success,
    false
  );
  assert.equal(
    userListQuerySchema.safeParse({ limit: "999" }).success,
    false
  );
  const ok = tutorialListQuerySchema.safeParse({ page: "2", limit: "20", sortBy: "title" });
  assert.equal(ok.success, true);
  if (ok.success) {
    assert.equal(ok.data.page, 2);
    assert.equal(ok.data.limit, 20);
  }
});

test("tutorialCreateSchema validates URLs", () => {
  assert.equal(
    tutorialCreateSchema.safeParse({
      title: "Budgeting 101",
      description: "Full workshop recording",
      thumbnailUrl: "not-a-url",
      videoUrl: "https://youtu.be/dQw4w9WgXcQ",
    }).success,
    false
  );
});

test("couponUpdateSchema normalizes code and confirmDeleteSchema requires token", () => {
  const res = couponUpdateSchema.safeParse({
    name: "Diwali Offer",
    code: "diwali50",
    discount: 50,
    expiryDate: "2027-11-01T00:00:00.000Z",
    isActive: true,
  });
  assert.equal(res.success, true);
  if (res.success) assert.equal(res.data.code, "DIWALI50");

  assert.equal(confirmDeleteSchema.safeParse({ token: "short" }).success, false);
  assert.equal(confirmDeleteSchema.safeParse({ token: "a".repeat(32) }).success, true);
});

test("sessionRegistrationSchema allows optional Aadhar/PAN and validates phone", () => {
  const ok = sessionRegistrationSchema.safeParse({
    income: 600000,
    netWorth: 1200000,
    phone: "9876543210",
    selectedDate: new Date(Date.now() + 86_400_000).toISOString(),
  });
  assert.equal(ok.success, true);

  const badPhone = sessionRegistrationSchema.safeParse({
    income: 600000,
    netWorth: 1200000,
    phone: "9876",
    selectedDate: new Date(Date.now() + 86_400_000).toISOString(),
  });
  assert.equal(badPhone.success, false);
});
