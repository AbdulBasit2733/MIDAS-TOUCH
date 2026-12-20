import crypto from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const PREFIX = "enc:v1:";

function getKeyBuffer(): Buffer | null {
  const raw = process.env.PII_ENCRYPTION_KEY;
  if (!raw) return null;
  if (/^[0-9a-fA-F]{64}$/.test(raw)) {
    return Buffer.from(raw, "hex");
  }
  return crypto.createHash("sha256").update(raw).digest();
}

/**
 * Encrypts sensitive PII (e.g., Aadhar, PAN) with AES-256-GCM.
 * Falls back to plaintext only when PII_ENCRYPTION_KEY is unset (e.g., local dev).
 */
export function encryptPii(plaintext: string): string {
  const value = plaintext.trim();
  if (!value || value.startsWith(PREFIX)) return value;

  const key = getKeyBuffer();
  if (!key) return value;

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([
    cipher.update(value, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return `${PREFIX}${iv.toString("base64url")}.${tag.toString("base64url")}.${encrypted.toString("base64url")}`;
}

export function decryptPii(ciphertext: string | null | undefined): string {
  if (!ciphertext) return "";
  if (!ciphertext.startsWith(PREFIX)) return ciphertext;

  const key = getKeyBuffer();
  if (!key) return "";

  const parts = ciphertext.slice(PREFIX.length).split(".");
  if (parts.length !== 3) return "";

  try {
    const [ivB64, tagB64, dataB64] = parts;
    const decipher = crypto.createDecipheriv(
      ALGORITHM,
      key,
      Buffer.from(ivB64, "base64url")
    );
    decipher.setAuthTag(Buffer.from(tagB64, "base64url"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataB64, "base64url")),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return "";
  }
}

/** Deterministic HMAC hash for uniqueness lookups on encrypted fields. */
export function blindIndexPii(value: string): string {
  const normalized = value.trim().toUpperCase();
  const key = getKeyBuffer() ?? Buffer.from(process.env.USER_JWT_SECRET ?? "dev-index-key");
  return crypto.createHmac("sha256", key).update(normalized).digest("hex");
}

export function maskAadhar(value: string | null | undefined): string {
  const plain = decryptPii(value).replace(/\s+/g, "");
  if (!plain) return "";
  if (plain.length <= 4) return "XXXX";
  return `XXXX-XXXX-${plain.slice(-4)}`;
}

export function maskPan(value: string | null | undefined): string {
  const plain = decryptPii(value).toUpperCase().trim();
  if (!plain) return "";
  if (plain.length <= 4) return "XXXXXX";
  return `${"X".repeat(Math.max(0, plain.length - 4))}${plain.slice(-4)}`;
}

export function generateSecureToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}
