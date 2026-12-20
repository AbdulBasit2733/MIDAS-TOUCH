import { v2 as cloudinary } from "cloudinary";
import { AppError } from "@/lib/api-response";

export interface SignedUploadParams {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
  resourceType: "image" | "video";
}

export const mediaService = {
  createSignedUpload(resourceType: "image" | "video"): SignedUploadParams {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    const folder = `${process.env.CLOUDINARY_UPLOAD_FOLDER || "afe"}/${resourceType}s`;

    if (!cloudName || !apiKey || !apiSecret) {
      throw new AppError(
        503,
        "Cloudinary signed uploads are not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
      );
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder },
      apiSecret
    );

    return {
      cloudName,
      apiKey,
      timestamp,
      folder,
      signature,
      resourceType,
    };
  },
};
