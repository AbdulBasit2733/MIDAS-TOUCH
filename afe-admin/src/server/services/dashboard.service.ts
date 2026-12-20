import { Types } from "mongoose";
import { connectToDatabase } from "@/server/db/connect";
import { UserModel } from "@/server/models/user.model";
import { SessionModel } from "@/server/models/session.model";
import { TutorialModel } from "@/server/models/tutorial.model";
import { CouponModel } from "@/server/models/coupon.model";
import { RegisteredSessionModel } from "@/server/models/registered-session.model";
import { toNumericPrice } from "@/lib/format";

export interface DashboardMetrics {
  kpis: {
    totalUsers: number;
    verifiedUsers: number;
    upcomingSessions: number;
    totalTutorials: number;
    activeCoupons: number;
    totalRegistrations: number;
    paidRevenue: number;
    pendingRevenue: number;
  };
  monthlyRegistrations: { month: string; count: number }[];
  incomeDistribution: { bracket: string; count: number }[];
  occupationBreakdown: { occupation: string; count: number }[];
  sessionModes: { mode: string; count: number }[];
}

export const dashboardService = {
  async getMetrics(adminId: string): Promise<DashboardMetrics> {
    await connectToDatabase();
    const adminOid = new Types.ObjectId(adminId);
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [
      totalUsers,
      verifiedUsers,
      upcomingSessions,
      totalTutorials,
      activeCoupons,
      sessionIds,
      incomeAgg,
      occupationAgg,
      modeAgg,
    ] = await Promise.all([
      UserModel.countDocuments({ adminId: adminOid }),
      UserModel.countDocuments({ adminId: adminOid, isVerified: true }),
      SessionModel.countDocuments({
        adminId: adminOid,
        dateTimes: { $elemMatch: { $gte: now } },
      }),
      TutorialModel.countDocuments({ adminId: adminOid }),
      CouponModel.countDocuments({
        adminId: adminOid,
        isActive: true,
        expiryDate: { $gt: now },
      }),
      SessionModel.find({ adminId: adminOid }).select("_id").lean(),
      UserModel.aggregate([
        { $match: { adminId: adminOid } },
        {
          $bucket: {
            groupBy: "$income",
            boundaries: [0, 20_000, 50_000, 100_000, 1_000_000_000],
            default: "Unreported",
            output: { count: { $sum: 1 } },
          },
        },
      ]),
      UserModel.aggregate([
        { $match: { adminId: adminOid, occupation: { $ne: "" } } },
        { $group: { _id: "$occupation", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),
      SessionModel.aggregate([
        { $match: { adminId: adminOid } },
        { $group: { _id: "$mode", count: { $sum: 1 } } },
      ]),
    ]);

    const ids = sessionIds.map((s) => s._id);

    const [totalRegistrations, revenueAgg, monthlyAgg] = ids.length
      ? await Promise.all([
          RegisteredSessionModel.countDocuments({ sessionId: { $in: ids } }),
          RegisteredSessionModel.aggregate([
            { $match: { sessionId: { $in: ids } } },
            {
              $group: {
                _id: "$paymentStatus",
                total: { $sum: "$discountedPrice" },
              },
            },
          ]),
          RegisteredSessionModel.aggregate([
            {
              $match: {
                sessionId: { $in: ids },
                createdAt: { $gte: sixMonthsAgo },
              },
            },
            {
              $group: {
                _id: {
                  y: { $year: "$createdAt" },
                  m: { $month: "$createdAt" },
                },
                count: { $sum: 1 },
              },
            },
            { $sort: { "_id.y": 1, "_id.m": 1 } },
          ]),
        ])
      : [0, [], []];

    let paidRevenue = 0;
    let pendingRevenue = 0;
    for (const row of revenueAgg) {
      const amount = toNumericPrice(row.total);
      if (row._id === "Paid") paidRevenue = amount;
      if (row._id === "Pending") pendingRevenue = amount;
    }

    const monthlyMap = new Map<string, number>();
    for (const row of monthlyAgg) {
      const key = `${row._id.y}-${String(row._id.m).padStart(2, "0")}`;
      monthlyMap.set(key, row.count);
    }

    const monthlyRegistrations: { month: string; count: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthlyRegistrations.push({
        month: d.toLocaleDateString("en-IN", { month: "short" }),
        count: monthlyMap.get(key) ?? 0,
      });
    }

    const bracketLabels = new Map<number | string, string>([
      [0, "< ₹20k"],
      [20_000, "₹20k–₹50k"],
      [50_000, "₹50k–₹1L"],
      [100_000, "> ₹1L"],
      ["Unreported", "Unreported"],
    ]);

    return {
      kpis: {
        totalUsers,
        verifiedUsers,
        upcomingSessions,
        totalTutorials,
        activeCoupons,
        totalRegistrations,
        paidRevenue,
        pendingRevenue,
      },
      monthlyRegistrations,
      incomeDistribution: incomeAgg.map((b) => ({
        bracket: bracketLabels.get(b._id) ?? "Other",
        count: b.count,
      })),
      occupationBreakdown: occupationAgg.map((o) => ({
        occupation: String(o._id || "Other"),
        count: o.count,
      })),
      sessionModes: modeAgg.map((m) => ({
        mode: String(m._id || "Unknown"),
        count: m.count,
      })),
    };
  },
};
