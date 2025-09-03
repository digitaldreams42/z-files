// Cloudinary service
import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary
if (process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) {
  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

// Upload file to Cloudinary
export async function uploadFileToCloudinary(
  file: File,
  folder: string = "uploads"
): Promise<string> {
  if (!process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) {
    console.warn("Cloudinary not configured. Skipping file upload.");
    throw new Error("Cloudinary not configured");
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    return new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: folder,
            public_id: file.name,
            resource_type: "auto",
          },
          (error, result) => {
            if (error) {
              reject(error);
            } else {
              resolve(result.secure_url);
            }
          }
        )
        .end(buffer);
    });
  } catch (error) {
    console.error("Error uploading file to Cloudinary:", error);
    throw error;
  }
}

// Generate signed URL for private file
export function generateSignedUrl(
  publicId: string,
  expiresIn: number = 3600
): string | null {
  if (!process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) {
    console.warn("Cloudinary not configured. Cannot generate signed URL.");
    return null;
  }

  try {
    const url = cloudinary.url(publicId, {
      sign_url: true,
      expires_at: Math.floor(Date.now() / 1000) + expiresIn,
    });

    return url;
  } catch (error) {
    console.error("Error generating signed URL:", error);
    return null;
  }
}

// Generate video streaming URL
export function generateVideoStreamUrl(publicId: string): string | null {
  if (!process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) {
    console.warn(
      "Cloudinary not configured. Cannot generate video stream URL."
    );
    return null;
  }

  try {
    const url = cloudinary.url(publicId, {
      resource_type: "video",
      format: "m3u8", // HLS format for streaming
      secure: true,
    });

    return url;
  } catch (error) {
    console.error("Error generating video stream URL:", error);
    return null;
  }
}

// Add watermark to image
export function addWatermark(
  publicId: string,
  watermarkText: string
): string | null {
  if (!process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) {
    console.warn("Cloudinary not configured. Cannot add watermark.");
    return null;
  }

  try {
    const url = cloudinary.url(publicId, {
      transformation: [
        {
          overlay: {
            font_family: "Arial",
            font_size: 30,
            text: watermarkText,
          },
          color: "white",
          gravity: "south_east",
          x: 10,
          y: 10,
        },
      ],
    });

    return url;
  } catch (error) {
    console.error("Error adding watermark:", error);
    return null;
  }
}

// Generate thumbnail
export function generateThumbnail(
  publicId: string,
  width: number = 400,
  height: number = 300
): string | null {
  if (!process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) {
    console.warn("Cloudinary not configured. Cannot generate thumbnail.");
    return null;
  }

  try {
    const url = cloudinary.url(publicId, {
      width: width,
      height: height,
      crop: "fill",
      gravity: "auto",
      secure: true,
    });

    return url;
  } catch (error) {
    console.error("Error generating thumbnail:", error);
    return null;
  }
}

export default {
  uploadFileToCloudinary,
  generateSignedUrl,
  generateVideoStreamUrl,
  addWatermark,
  generateThumbnail,
};
