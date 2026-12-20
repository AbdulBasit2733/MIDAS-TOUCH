import { z } from "zod";

const serverEnvSchema = z.object({
  MONGODB_URL: z.string().min(1, "MONGODB_URL is required"),
  ADMIN_JWT_SECRET: z
    .string()
    .min(16, "ADMIN_JWT_SECRET must be at least 16 characters"),
  USER_JWT_SECRET: z
    .string()
    .min(16, "USER_JWT_SECRET must be at least 16 characters"),
  PII_ENCRYPTION_KEY: z.string().optional(),
  ALLOW_ADMIN_REGISTER: z.enum(["true", "false"]).optional().default("false"),
  APP_BASE_URL: z.string().url().optional().default("http://localhost:3000"),
  ALLOWED_ORIGINS: z.string().optional().default(""),
  SENDGRID_API_KEY: z.string().optional(),
  SENDGRID_VERIFIED_SENDER: z.string().optional(),
  SENDGRID_REPLY_TO: z.string().optional(),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  CLOUDINARY_UPLOAD_FOLDER: z.string().optional().default("afe"),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .optional()
    .default("development"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | null = null;

/**
 * Lazy-validated server environment so static builds don't crash when
 * runtime secrets are injected only at deploy/start time.
 */
export function getEnv(): ServerEnv {
  if (cachedEnv) return cachedEnv;
  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  cachedEnv = parsed.data;
  return cachedEnv;
}

export function getAllowedOrigins(): string[] {
  const raw = process.env.ALLOWED_ORIGINS ?? "";
  const defaults = [
    process.env.APP_BASE_URL ?? "http://localhost:3000",
    "http://localhost:3000",
    ...(process.env.NODE_ENV !== "production"
      ? ["http://localhost:8081", "http://localhost:8082", "http://localhost:19006"]
      : []),
  ];
  const fromEnv = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return Array.from(new Set([...defaults, ...fromEnv]));
}
