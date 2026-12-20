import { isValidObjectId, Types } from "mongoose";
import { TutorialModel, type ITutorial } from "@/server/models/tutorial.model";
import { escapeRegex } from "@/lib/regex";

export interface TutorialDTO {
  _id: string;
  adminId: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  createdByModel?: string;
  createdAt?: string;
}

export function toTutorialDTO(doc: ITutorial): TutorialDTO {
  return {
    _id: String(doc._id),
    adminId: String(doc.adminId),
    title: doc.title,
    description: doc.description,
    videoUrl: doc.videoUrl,
    thumbnailUrl: doc.thumbnailUrl,
    createdByModel: doc.createdByModel,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : undefined,
  };
}

export const tutorialRepository = {
  async list(params: {
    adminId: string;
    page: number;
    limit: number;
    search?: string;
    sortBy: "createdAt" | "title";
    sortOrder: "asc" | "desc";
    createdBy?: "Admin" | "User";
  }) {
    const filter: Record<string, unknown> = { adminId: new Types.ObjectId(params.adminId) };

    if (params.search) {
      const rx = new RegExp(escapeRegex(params.search), "i");
      filter.$or = [{ title: rx }, { description: rx }];
    }
    if (params.createdBy) {
      filter.createdByModel = params.createdBy;
    }

    const skip = (params.page - 1) * params.limit;
    const sortDir = params.sortOrder === "asc" ? 1 : -1;

    const [docs, total] = await Promise.all([
      TutorialModel.find(filter)
        .sort({ [params.sortBy]: sortDir })
        .skip(skip)
        .limit(params.limit)
        .lean(),
      TutorialModel.countDocuments(filter),
    ]);

    return {
      tutorials: docs.map(toTutorialDTO),
      total,
      totalPages: Math.ceil(total / params.limit),
    };
  },

  async findByIdScoped(id: string, adminId: string): Promise<TutorialDTO | null> {
    if (!isValidObjectId(id)) return null;
    const doc = await TutorialModel.findOne({
      _id: new Types.ObjectId(id),
      adminId: new Types.ObjectId(adminId),
    }).lean();
    return doc ? toTutorialDTO(doc) : null;
  },

  async create(data: {
    adminId: string;
    title: string;
    description: string;
    videoUrl: string;
    thumbnailUrl: string;
  }): Promise<TutorialDTO> {
    const doc = await TutorialModel.create({
      ...data,
      adminId: new Types.ObjectId(data.adminId),
      creator_id: new Types.ObjectId(data.adminId),
      createdByModel: "Admin",
    });
    return toTutorialDTO(doc.toObject());
  },

  async updateScoped(
    id: string,
    adminId: string,
    data: { title: string; description: string; videoUrl: string; thumbnailUrl: string }
  ): Promise<TutorialDTO | null> {
    if (!isValidObjectId(id)) return null;
    const updated = await TutorialModel.findOneAndUpdate(
      { _id: new Types.ObjectId(id), adminId: new Types.ObjectId(adminId) },
      { $set: data },
      { new: true, runValidators: true }
    ).lean();
    return updated ? toTutorialDTO(updated) : null;
  },

  async deleteScoped(id: string, adminId: string): Promise<boolean> {
    if (!isValidObjectId(id)) return false;
    const deleted = await TutorialModel.findOneAndDelete({
      _id: new Types.ObjectId(id),
      adminId: new Types.ObjectId(adminId),
    });
    return Boolean(deleted);
  },
};
