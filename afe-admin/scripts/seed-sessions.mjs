import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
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
const targetAdminEmail = (process.env.SEED_ADMIN_EMAIL ?? "admin@afe.in")
  .trim()
  .toLowerCase();

if (!mongoUrl) {
  console.error("ERROR: MONGODB_URL is required in environment or .env/.env.local.");
  process.exit(1);
}

/** Returns a future ISO date at the specified IST-friendly clock hour (UTC+5:30 approx). */
function futureSlot(daysFromNow, hourUtc = 5, minuteUtc = 30) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysFromNow);
  d.setUTCHours(hourUtc, minuteUtc, 0, 0);
  return d;
}

const SAMPLE_SESSIONS = [
  {
    title: "Personal Finance Fundamentals",
    description:
      "Build a practical foundation covering monthly budgeting, emergency funds, debt payoff strategies, and goal-based saving habits designed for beginners.",
    sessionType: "NORMAL",
    mode: "Online",
    price: 0,
    thumbnail:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80",
    dateTimes: [futureSlot(7, 5, 30)],
  },
  {
    title: "Wealth Building & Mutual Funds Masterclass",
    description:
      "Understand asset allocation, SIP compounding, index vs active funds, expense ratios, and long-term portfolio discipline with real Indian market examples.",
    sessionType: "NORMAL",
    mode: "Offline",
    price: 999,
    thumbnail:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    dateTimes: [futureSlot(14, 4, 30), futureSlot(21, 4, 30)],
  },
  {
    title: "Tax Planning & Insurance Strategy",
    description:
      "Compare old vs new tax regimes, optimize eligible deductions, and learn how to select adequate term life and health coverage without overpaying.",
    sessionType: "NORMAL",
    mode: "Online",
    price: 499,
    thumbnail:
      "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1200&q=80",
    dateTimes: [futureSlot(10, 12, 30)],
  },
  {
    title: "DDFPL Advanced Portfolio Workshop",
    description:
      "Advanced practitioner workshop for members who have attended a NORMAL session. Covers risk-adjusted returns, rebalancing frameworks, and retirement corpus engineering.",
    sessionType: "DDFPL",
    mode: "Offline",
    price: 2499,
    thumbnail:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
    dateTimes: [futureSlot(28, 4, 30)],
  },
];

async function run() {
  await mongoose.connect(mongoUrl, { bufferCommands: false, maxPoolSize: 2 });
  const db = mongoose.connection.db;

  let admin = await db.collection("admins").findOne({ email: targetAdminEmail });
  if (!admin) {
    admin = await db.collection("admins").findOne({ role: "ADMIN" });
  }
  if (!admin) {
    throw new Error(
      `No admin account found (checked email=${targetAdminEmail}). Run npm run seed:admin first.`
    );
  }

  const sessionsCol = db.collection("sessions");
  const now = new Date();
  let created = 0;
  let updated = 0;

  for (const s of SAMPLE_SESSIONS) {
    const decimalPrice = mongoose.Types.Decimal128.fromString(s.price.toFixed(2));
    const result = await sessionsCol.updateOne(
      { adminId: admin._id, title: s.title },
      {
        $set: {
          description: s.description,
          sessionType: s.sessionType,
          mode: s.mode,
          price: decimalPrice,
          thumbnail: s.thumbnail,
          dateTimes: s.dateTimes,
          updatedAt: now,
        },
        $setOnInsert: {
          adminId: admin._id,
          title: s.title,
          creator_id: admin._id,
          createdByModel: "Admin",
          createdAt: now,
        },
      },
      { upsert: true }
    );

    if (result.upsertedCount > 0) {
      created += 1;
      console.log(`[CREATED] ${s.title} (${s.sessionType} | ${s.mode} | INR ${s.price})`);
    } else {
      updated += 1;
      console.log(`[UPDATED] ${s.title} (${s.sessionType} | ${s.mode} | INR ${s.price})`);
    }
  }

  const total = await sessionsCol.countDocuments({ adminId: admin._id });
  console.log(
    `\nDone for admin ${admin.email}: ${created} created, ${updated} updated, ${total} total sessions.`
  );
  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error("Seed sessions failed:", err instanceof Error ? err.message : String(err));
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
