import { isValidObjectId, Types } from "mongoose";
import { SessionModel, type ISession } from "@/server/models/session.model";
import { toNumericPrice } from "@/lib/format";
import { escapeRegex } from "@/lib/regex";

export interface SessionDTO {
  _id: string;
  adminId: string;
  title: string;
  description: string;
  mode: "Online" | "Offline";
  sessionType: "NORMAL" | "DDFPL";
  dateTimes: string[];
  thumbnail: string;
  price: number;
  createdAt?: string;
}

export function toSessionDTO(doc: ISession): SessionDTO {
  return {
    _id: String(doc._id),
    adminId: String(doc.adminId),
    title: doc.title,
    description: doc.description,
    mode: doc.mode,
    sessionType: doc.sessionType,
    dateTimes: (doc.dateTimes ?? []).map((d) => new Date(d).toISOString()),
    thumbnail: doc.thumbnail,
    price: toNumericPrice(doc.price),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : undefined,
  };
}

export const sessionRepository = {
  async list(params: {
    adminId: string;
    page: number;
    limit: number;
    search?: string;
    sessionType?: "NORMAL" | "DDFPL";
    mode?: "Online" | "Offline";
    date?: string;
    upcomingOnly?: boolean;
  }) {
    const filter: Record<string, unknown> = { adminId: new Types.ObjectId(params.adminId) };

    if (params.date) {
      const start = new Date(params.date);
      if (!Number.isNaN(start.getTime())) {
        start.setHours(0, 0, 0, 0);
        const end = new Date(start);
        end.setHours(23, 59, 59, 999);
        filter.dateTimes = { $elemMatch: { $gte: start, $lte: end } };
      }
    } else if (params.upcomingOnly) {
      filter.dateTimes = { $elemMatch: { $gte: new Date() } };
    }

    if (params.sessionType) filter.sessionType = params.sessionType;
    if (params.mode) filter.mode = params.mode;
    if (params.search) {
      const rx = new RegExp(escapeRegex(params.search), "i");
      filter.$or = [{ title: rx }, { description: rx }];
    }

    const skip = (params.page - 1) * params.limit;
    const [docs, total] = await Promise.all([
      SessionModel.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(params.limit)
        .lean(),
      SessionModel.countDocuments(filter),
    ]);

    return {
      sessions: docs.map(toSessionDTO),
      total,
      totalPages: Math.ceil(total / params.limit),
    };
  },

  async findByIdScoped(id: string, adminId: string): Promise<SessionDTO | null> {
    if (!isValidObjectId(id)) return null;
    const doc = await SessionModel.findOne({
      _id: new Types.ObjectId(id),
      adminId: new Types.ObjectId(adminId),
    }).lean();
    return doc ? toSessionDTO(doc) : null;
  },

  async findByIdForUser(id: string): Promise<SessionDTO | null> {
    if (!isValidObjectId(id)) return null;
    const doc = await SessionModel.findById(id).lean();
    return doc ? toSessionDTO(doc) : null;
  },

  async create(data: {
    adminId: string;
    title: string;
    description: string;
    mode: "Online" | "Offline";
    sessionType: "NORMAL" | "DDFPL";
    dateTimes: Date[];
    thumbnail: string;
    price: number;
  }): Promise<SessionDTO> {
    const doc = await SessionModel.create({
      ...data,
      adminId: new Types.ObjectId(data.adminId),
      creator_id: new Types.ObjectId(data.adminId),
      createdByModel: "Admin",
    });
    return toSessionDTO(doc.toObject());
  },

  async updateScoped(
    id: string,
    adminId: string,
    data: {
      title: string;
      description: string;
      mode: "Online" | "Offline";
      sessionType: "NORMAL" | "DDFPL";
      dateTimes: Date[];
      thumbnail: string;
      price: number;
    }
  ): Promise<SessionDTO | null> {
    if (!isValidObjectId(id)) return null;
    const updated = await SessionModel.findOneAndUpdate(
      { _id: new Types.ObjectId(id), adminId: new Types.ObjectId(adminId) },
      { $set: data },
      { new: true, runValidators: true }
    ).lean();
    return updated ? toSessionDTO(updated) : null;
  },

  async deleteScoped(id: string, adminId: string): Promise<boolean> {
    if (!isValidObjectId(id)) return false;
    const deleted = await SessionModel.findOneAndDelete({
      _id: new Types.ObjectId(id),
      adminId: new Types.ObjectId(adminId),
    });
    return Boolean(deleted);
  },
};
