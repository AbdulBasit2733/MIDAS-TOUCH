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
const seedPassword = process.env.SEED_USER_PASSWORD ?? "AfeUser@2027";
const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? "admin@afe.in")
  .trim()
  .toLowerCase();

if (!mongoUrl) {
  console.error("ERROR: MONGODB_URL is required in environment or .env/.env.local.");
  process.exit(1);
}

const SAMPLE_USERS = [
  {
    firstname: "Aarav",
    lastname: "Mehta",
    email: "aarav.mehta@afe.in",
    dob: new Date("1993-05-14T00:00:00.000Z"),
    gender: "Male",
    phone: "9820112233",
    country: "India",
    city: "Mumbai",
    occupation: "IT Corporate",
    address: "Bandra West, Mumbai",
    income: 1200000,
    netWorth: 2500000,
    insurances: [
      { type: "Term Life", companyName: "HDFC Life" },
      { type: "Health", companyName: "Star Health" },
    ],
    investments: [
      { investmentType: "Mutual Funds", amount: 1500000 },
      { investmentType: "PPF", amount: 450000 },
    ],
    /** Eligible for DDFPL (has a past NORMAL registration + upcoming Paid registration). */
    pastNormalAttended: true,
    upcomingPaymentStatus: "Paid",
  },
  {
    firstname: "Priya",
    lastname: "Sharma",
    email: "priya.sharma@afe.in",
    dob: new Date("1996-11-22T00:00:00.000Z"),
    gender: "Female",
    phone: "9822334455",
    country: "India",
    city: "Pune",
    occupation: "Small Business",
    address: "Kothrud, Pune",
    income: 850000,
    netWorth: 1800000,
    insurances: [{ type: "Health", companyName: "Niva Bupa" }],
    investments: [
      { investmentType: "Index Funds", amount: 650000 },
      { investmentType: "Fixed Deposit", amount: 300000 },
    ],
    /** Tests DDFPL prerequisite block (only upcoming Pending registration). */
    pastNormalAttended: false,
    upcomingPaymentStatus: "Pending",
  },
];

async function run() {
  await mongoose.connect(mongoUrl, { bufferCommands: false, maxPoolSize: 2 });
  const db = mongoose.connection.db;

  let admin = await db.collection("admins").findOne({ email: adminEmail });
  if (!admin) admin = await db.collection("admins").findOne({ role: "ADMIN" });
  if (!admin) {
    throw new Error("No admin found. Run `npm run seed:admin` first.");
  }

  const sessions = await db
    .collection("sessions")
    .find({ adminId: admin._id, sessionType: "NORMAL" })
    .sort({ createdAt: 1 })
    .toArray();

  if (sessions.length === 0) {
    throw new Error("No NORMAL sessions found. Run `npm run seed:sessions` first.");
  }

  const primarySession = sessions[0];
  const secondarySession = sessions[1] ?? sessions[0];
  const hashedPassword = await bcrypt.hash(seedPassword, 12);
  const now = new Date();
  const pastDate = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

  const usersCol = db.collection("users");
  const regsCol = db.collection("registeredsessions");

  for (const u of SAMPLE_USERS) {
    const existing = await usersCol.findOne({ email: u.email });
    let userId;

    const userFields = {
      adminId: admin._id,
      firstname: u.firstname,
      lastname: u.lastname,
      dob: u.dob,
      gender: u.gender,
      isVerified: true,
      password: hashedPassword,
      phone: u.phone,
      country: u.country,
      city: u.city,
      occupation: u.occupation,
      address: u.address,
      income: u.income,
      netWorth: u.netWorth,
      insurances: u.insurances,
      investments: u.investments,
      profilePic: existing?.profilePic ?? "",
      creator_id: admin._id,
      createdByModel: "Admin",
      updatedAt: now,
    };

    if (existing) {
      await usersCol.updateOne({ _id: existing._id }, { $set: userFields });
      userId = existing._id;
      console.log(`[UPDATED] User ${u.email}`);
    } else {
      const inserted = await usersCol.insertOne({
        ...userFields,
        email: u.email,
        deleteToken: null,
        deleteTokenExpiry: null,
        createdAt: now,
      });
      userId = inserted.insertedId;
      console.log(`[CREATED] User ${u.email}`);
    }

    // Seed an upcoming registration on secondarySession (idempotent by sessionId+userId).
    const upcomingDate = secondarySession.dateTimes?.[0]
      ? new Date(secondarySession.dateTimes[0])
      : new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const secPrice = secondarySession.price ?? mongoose.Types.Decimal128.fromString("0.00");

    await regsCol.updateOne(
      { sessionId: secondarySession._id, userId },
      {
        $set: {
          selectedDate: upcomingDate,
          originalPrice: secPrice,
          discountedPrice: secPrice,
          paymentStatus: u.upcomingPaymentStatus,
          couponId: null,
          updatedAt: now,
        },
        $setOnInsert: {
          sessionId: secondarySession._id,
          userId,
          createdAt: now,
        },
      },
      { upsert: true }
    );

    if (u.pastNormalAttended && String(primarySession._id) !== String(secondarySession._id)) {
      const primPrice = primarySession.price ?? mongoose.Types.Decimal128.fromString("0.00");
      await regsCol.updateOne(
        { sessionId: primarySession._id, userId },
        {
          $set: {
            selectedDate: pastDate,
            originalPrice: primPrice,
            discountedPrice: primPrice,
            paymentStatus: "Paid",
            couponId: null,
            updatedAt: now,
          },
          $setOnInsert: {
            sessionId: primarySession._id,
            userId,
            createdAt: now,
          },
        },
        { upsert: true }
      );
    }

    const regCount = await regsCol.countDocuments({ userId });
    console.log(
      `  -> ${u.firstname} ${u.lastname} | DDFPL-eligible: ${u.pastNormalAttended ? "YES" : "NO"} | Registrations: ${regCount}`
    );
  }

  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error("Seed users failed:", err instanceof Error ? err.message : String(err));
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
