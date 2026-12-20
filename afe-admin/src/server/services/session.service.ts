import { connectToDatabase } from "@/server/db/connect";
import { sessionRepository, type SessionDTO } from "@/server/repositories/session.repository";
import { registrationRepository } from "@/server/repositories/registration.repository";
import { ConflictError, NotFoundError } from "@/lib/api-response";

export const sessionService = {
  async listForUser(
    adminId: string,
    query: {
      page: number;
      limit: number;
      search?: string;
      sessionType?: "NORMAL" | "DDFPL";
      mode?: "Online" | "Offline";
      date?: string;
    }
  ) {
    await connectToDatabase();
    return sessionRepository.list({ adminId, ...query, upcomingOnly: !query.date });
  },

  async listForAdmin(
    adminId: string,
    query: {
      page: number;
      limit: number;
      search?: string;
      sessionType?: "NORMAL" | "DDFPL";
      mode?: "Online" | "Offline";
    }
  ) {
    await connectToDatabase();
    return sessionRepository.list({ adminId, ...query, upcomingOnly: false });
  },

  async getByIdScoped(id: string, adminId: string): Promise<SessionDTO> {
    await connectToDatabase();
    const doc = await sessionRepository.findByIdScoped(id, adminId);
    if (!doc) throw new NotFoundError("Session not found.");
    return doc;
  },

  async create(
    adminId: string,
    input: {
      title: string;
      description: string;
      mode: "Online" | "Offline";
      sessionType: "NORMAL" | "DDFPL";
      dateTimes: string[];
      thumbnail: string;
      price: number;
    }
  ): Promise<SessionDTO> {
    await connectToDatabase();
    return sessionRepository.create({
      adminId,
      title: input.title.trim(),
      description: input.description.trim(),
      mode: input.mode,
      sessionType: input.sessionType,
      dateTimes: input.dateTimes.map((d) => new Date(d)),
      thumbnail: input.thumbnail.trim(),
      price: input.price,
    });
  },

  async update(
    id: string,
    adminId: string,
    input: {
      title: string;
      description: string;
      mode: "Online" | "Offline";
      sessionType: "NORMAL" | "DDFPL";
      dateTimes: string[];
      thumbnail: string;
      price: number;
    }
  ): Promise<SessionDTO> {
    await connectToDatabase();
    const updated = await sessionRepository.updateScoped(id, adminId, {
      title: input.title.trim(),
      description: input.description.trim(),
      mode: input.mode,
      sessionType: input.sessionType,
      dateTimes: input.dateTimes.map((d) => new Date(d)),
      thumbnail: input.thumbnail.trim(),
      price: input.price,
    });
    if (!updated) throw new NotFoundError("Session not found or unauthorized.");
    return updated;
  },

  async remove(id: string, adminId: string): Promise<void> {
    await connectToDatabase();
    const existing = await sessionRepository.findByIdScoped(id, adminId);
    if (!existing) throw new NotFoundError("Session not found or unauthorized.");

    const inUse = await registrationRepository.existsForSession(id);
    if (inUse) {
      throw new ConflictError("Cannot delete a session that already has user registrations.");
    }

    await sessionRepository.deleteScoped(id, adminId);
  },
};
