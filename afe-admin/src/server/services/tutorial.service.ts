import { connectToDatabase } from "@/server/db/connect";
import { tutorialRepository, type TutorialDTO } from "@/server/repositories/tutorial.repository";
import { NotFoundError } from "@/lib/api-response";

export const tutorialService = {
  async list(
    adminId: string,
    query: {
      page: number;
      limit: number;
      search?: string;
      sortBy: "createdAt" | "title";
      sortOrder: "asc" | "desc";
      createdBy?: "Admin" | "User";
    }
  ) {
    await connectToDatabase();
    return tutorialRepository.list({ adminId, ...query });
  },

  async getById(id: string, adminId: string): Promise<TutorialDTO> {
    await connectToDatabase();
    const tutorial = await tutorialRepository.findByIdScoped(id, adminId);
    if (!tutorial) throw new NotFoundError("Tutorial not found.");
    return tutorial;
  },

  async create(
    adminId: string,
    input: { title: string; description: string; videoUrl: string; thumbnailUrl: string }
  ): Promise<TutorialDTO> {
    await connectToDatabase();
    return tutorialRepository.create({
      adminId,
      title: input.title.trim(),
      description: input.description.trim(),
      videoUrl: input.videoUrl.trim(),
      thumbnailUrl: input.thumbnailUrl.trim(),
    });
  },

  async update(
    id: string,
    adminId: string,
    input: { title: string; description: string; videoUrl: string; thumbnailUrl: string }
  ): Promise<TutorialDTO> {
    await connectToDatabase();
    const updated = await tutorialRepository.updateScoped(id, adminId, input);
    if (!updated) throw new NotFoundError("Tutorial not found or unauthorized.");
    return updated;
  },

  async remove(id: string, adminId: string): Promise<void> {
    await connectToDatabase();
    const deleted = await tutorialRepository.deleteScoped(id, adminId);
    if (!deleted) throw new NotFoundError("Tutorial not found or unauthorized.");
  },
};
