import test from "node:test";
import assert from "node:assert/strict";
import { encryptPii, decryptPii, maskAadhar, maskPan, hashToken } from "../src/lib/crypto.ts";
import { escapeRegex, escapeHtml } from "../src/lib/regex.ts";
import { sanitizeSpreadsheetCell, extractYouTubeVideoId, formatINR } from "../src/lib/format.ts";
import { sessionCreateSchema } from "../src/server/validators/session.validator.ts";
import { couponCreateSchema } from "../src/server/validators/coupon.validator.ts";

test("escapeRegex neutralizes regex metacharacters", () => {
  assert.equal(escapeRegex("a.*+?^${}()|[]\\b"), "a\\.\\*\\+\\?\\^\\$\\{\\}\\(\\)\\|\\[\\]\\\\b");
});

test("escapeHtml escapes markup characters", () => {
  assert.equal(escapeHtml(`<script>"x"&'y'</script>`), "&lt;script&gt;&quot;x&quot;&amp;&#39;y&#39;&lt;/script&gt;");
});

test("sanitizeSpreadsheetCell prevents formula injection", () => {
  assert.equal(sanitizeSpreadsheetCell("=SUM(A1:A2)"), "'=SUM(A1:A2)");
  assert.equal(sanitizeSpreadsheetCell("+123"), "'+123");
  assert.equal(sanitizeSpreadsheetCell("Normal Name"), "Normal Name");
  assert.equal(sanitizeSpreadsheetCell(42), 42);
});

test("PII AES-256-GCM encryption round-trips and masks cleanly", () => {
  process.env.PII_ENCRYPTION_KEY = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
  const cipher = encryptPii("123456789012");
  assert.ok(cipher.startsWith("enc:v1:"));
  assert.equal(decryptPii(cipher), "123456789012");
  assert.equal(maskAadhar(cipher), "XXXX-XXXX-9012");
  assert.equal(maskPan(encryptPii("ABCDE1234F")), "XXXXXX234F");
  assert.notEqual(hashToken("abc"), "abc");
});

test("extractYouTubeVideoId handles common URL variants", () => {
  assert.equal(extractYouTubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(extractYouTubeVideoId("https://youtu.be/dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(extractYouTubeVideoId("https://example.com/video.mp4"), null);
});

test("sessionCreateSchema allows free ₹0 sessions and caps slots at 3", () => {
  const ok = sessionCreateSchema.safeParse({
    title: "Intro to Personal Finance",
    description: "Learn budgeting fundamentals.",
    sessionType: "NORMAL",
    mode: "Online",
    price: 0,
    thumbnail: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
    dateTimes: [new Date(Date.now() + 86_400_000).toISOString()],
  });
  assert.equal(ok.success, true);

  const tooMany = sessionCreateSchema.safeParse({
    title: "Intro",
    description: "Desc here",
    sessionType: "NORMAL",
    mode: "Online",
    price: 100,
    thumbnail: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
    dateTimes: [1, 2, 3, 4].map((d) => new Date(Date.now() + d * 86_400_000).toISOString()),
  });
  assert.equal(tooMany.success, false);
});

test("couponCreateSchema uppercases code and enforces 1-100 discount", () => {
  const ok = couponCreateSchema.safeParse({
    name: "Launch Offer",
    code: "save20",
    discount: 20,
    expiryDate: new Date(Date.now() + 86_400_000).toISOString(),
  });
  assert.equal(ok.success, true);
  if (ok.success) assert.equal(ok.data.code, "SAVE20");

  const invalid = couponCreateSchema.safeParse({
    name: "Bad Offer",
    code: "BAD1",
    discount: 150,
    expiryDate: new Date(Date.now() + 86_400_000).toISOString(),
  });
  assert.equal(invalid.success, false);
});

test("formatINR formats Indian currency", () => {
  assert.ok(formatINR(150000).includes("1,50,000"));
});
