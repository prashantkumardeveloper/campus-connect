import { v2 as cloudinary } from "cloudinary";

export class CloudinaryConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CloudinaryConfigError";
  }
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

function configureCloudinary() {
  if (!isCloudinaryConfigured()) {
    throw new CloudinaryConfigError(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env.local to enable file uploads."
    );
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME!.trim(),
    api_key: process.env.CLOUDINARY_API_KEY!.trim(),
    api_secret: process.env.CLOUDINARY_API_SECRET!.trim(),
    secure: true,
  });
}

export interface UploadedAsset {
  url: string;
  publicId: string;
  bytes: number;
}

export async function uploadPdfBuffer(
  buffer: Buffer,
  originalFileName: string
): Promise<UploadedAsset> {
  configureCloudinary();

  const sanitizedBase = originalFileName
    .replace(/\.pdf$/i, "")
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 60);

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "campusconnect/notes",
        resource_type: "raw",
        public_id: `${sanitizedBase}_${Date.now()}.pdf`,
        use_filename: false,
        overwrite: false,
      },
      (error, result) => {
        if (error || !result) {
          return reject(
            new Error(error?.message || "Cloudinary PDF upload failed")
          );
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          bytes: result.bytes,
        });
      }
    );

    stream.end(buffer);
  });
}

export async function deleteCloudinaryAsset(
  publicId: string,
  resourceType: "raw" | "image" = "raw"
): Promise<void> {
  if (!isCloudinaryConfigured() || !publicId || publicId.startsWith("seed/")) {
    return;
  }
  configureCloudinary();
  await cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
  });
}
