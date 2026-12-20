import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return;
  const content = readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key] && value) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(resolve(process.cwd(), ".env.local"));
loadEnvFile(resolve(process.cwd(), ".env"));

const mongoUrl = process.env.MONGODB_URL;
const email = (process.env.SEED_ADMIN_EMAIL ?? "").trim().toLowerCase();
const password = process.env.SEED_ADMIN_PASSWORD ?? "";
const username = (process.env.SEED_ADMIN_USERNAME ?? "afe_admin").trim();

if (!mongoUrl) {
  console.error("ERROR: MONGODB_URL is required in environment or .env/.env.local.");
  process.exit(1);
}
if (!email || !email.includes("@")) {
  console.error("ERROR: Set SEED_ADMIN_EMAIL to a valid email address.");
  process.exit(1);
}
if (password.length < 8) {
  console.error("ERROR: Set SEED_ADMIN_PASSWORD (at least 8 characters).");
  process.exit(1);
}

const AdminSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true },
    role: { type: String, default: "ADMIN", enum: ["ADMIN", "USER"], required: true },
    firstname: { type: String, trim: true },
    lastname: { type: String, trim: true },
    email: { type: String, unique: true, required: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    isVerified: { type: Boolean, default: false },
  },
  { collection: "admins" }
);

const AdminModel = mongoose.models.Admin || mongoose.model("Admin", AdminSchema);

async function run() {
  await mongoose.connect(mongoUrl, { bufferCommands: false, maxPoolSize: 2 });
  const hashedPassword = await bcrypt.hash(password, 12);

  const existing = await AdminModel.findOne({ email });
  if (existing) {
    existing.password = hashedPassword;
    existing.role = "ADMIN";
    existing.isVerified = true;
    if (!existing.username) existing.username = username;
    await existing.save();
    console.log(`Updated existing admin account: ${email} (role=ADMIN, isVerified=true)`);
  } else {
    await AdminModel.create({
      username,
      firstname: "AFE",
      lastname: "Admin",
      email,
      password: hashedPassword,
      role: "ADMIN",
      isVerified: true,
    });
    console.log(`Created new admin account: ${email} (role=ADMIN, isVerified=true)`);
  }

  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : String(err));
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
