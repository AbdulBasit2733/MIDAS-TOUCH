import { connectToDatabase } from "@/server/db/connect";
import { couponRepository, type CouponDTO } from "@/server/repositories/coupon.repository";
import { ConflictError, NotFoundError, ValidationError } from "@/lib/api-response";

export const couponService = {
  async list(adminId: string): Promise<CouponDTO[]> {
    await connectToDatabase();
    return couponRepository.listByAdmin(adminId);
  },

  async getById(id: string, adminId: string): Promise<CouponDTO> {
    await connectToDatabase();
    const coupon = await couponRepository.findByIdScoped(id, adminId);
    if (!coupon) throw new NotFoundError("Coupon not found.");
    return coupon;
  },

  async validateForUser(code: string, adminId: string): Promise<CouponDTO> {
    await connectToDatabase();
    const normalized = code.trim().toUpperCase();
    if (!normalized) throw new ValidationError("Coupon code is required.");

    const coupon = await couponRepository.findByCodeScoped(normalized, adminId);
    if (!coupon) throw new NotFoundError("Coupon not found.");
    if (!coupon.isActive) throw new ValidationError("Coupon is not active.");
    if (new Date(coupon.expiryDate) <= new Date()) {
      throw new ValidationError("Coupon has expired.");
    }
    if (coupon.maxUsage !== null && coupon.usageCount >= coupon.maxUsage) {
      throw new ValidationError("Coupon usage limit has been reached.");
    }
    return coupon;
  },

  async create(
    adminId: string,
    input: {
      name: string;
      code: string;
      discount: number;
      expiryDate: string;
      maxUsage?: number | null;
      isActive?: boolean;
    }
  ): Promise<CouponDTO> {
    await connectToDatabase();
    const normalized = input.code.trim().toUpperCase();
    const existing = await couponRepository.findByCodeScoped(normalized, adminId);
    if (existing) {
      throw new ConflictError("A coupon with this code already exists.", "code");
    }

    return couponRepository.create({
      adminId,
      name: input.name.trim(),
      code: normalized,
      discount: input.discount,
      expiryDate: new Date(input.expiryDate),
      maxUsage: input.maxUsage ?? null,
      isActive: input.isActive ?? true,
    });
  },

  async update(
    id: string,
    adminId: string,
    input: {
      name: string;
      code: string;
      discount: number;
      expiryDate: string;
      maxUsage?: number | null;
      isActive?: boolean;
    }
  ): Promise<CouponDTO> {
    await connectToDatabase();
    const current = await couponRepository.findByIdScoped(id, adminId);
    if (!current) throw new NotFoundError("Coupon not found.");

    const normalized = input.code.trim().toUpperCase();
    if (normalized !== current.code) {
      const clash = await couponRepository.findByCodeScoped(normalized, adminId);
      if (clash && clash._id !== id) {
        throw new ConflictError("Another coupon with this code already exists.", "code");
      }
    }

    const updated = await couponRepository.updateScoped(id, adminId, {
      name: input.name.trim(),
      code: normalized,
      discount: input.discount,
      expiryDate: new Date(input.expiryDate),
      maxUsage: input.maxUsage ?? null,
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    });
    if (!updated) throw new NotFoundError("Coupon not found.");
    return updated;
  },

  async remove(id: string, adminId: string): Promise<void> {
    await connectToDatabase();
    const deleted = await couponRepository.deleteScoped(id, adminId);
    if (!deleted) throw new NotFoundError("Coupon not found or unauthorized.");
  },
};
