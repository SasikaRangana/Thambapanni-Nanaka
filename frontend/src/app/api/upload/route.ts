import crypto from "crypto";
import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
const UPLOAD_FOLDER = "thambapanni_nanaka/currencies";

interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

function getCloudinaryConfig(): CloudinaryConfig | null {
  const rawUrl = (process.env.CLOUDINARY_URL || "").trim();
  if (rawUrl.startsWith("cloudinary://")) {
    try {
      const parsed = new URL(rawUrl);
      const cloudName = decodeURIComponent(parsed.hostname || "").trim();
      const apiKey = decodeURIComponent(parsed.username || "").trim();
      const apiSecret = decodeURIComponent(parsed.password || "").trim();
      if (cloudName && apiKey && apiSecret) {
        return { cloudName, apiKey, apiSecret };
      }
    } catch {}
  }

  const cloudName = (
    process.env.CLOUDINARY_CLOUD_NAME ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
    ""
  ).trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || "").trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || "").trim();

  if (cloudName && apiKey && apiSecret) {
    return { cloudName, apiKey, apiSecret };
  }
  return null;
}

function withAutoOptimization(secureUrl: string): string {
  const marker = "/image/upload/";
  const idx = secureUrl.indexOf(marker);
  if (idx === -1) return secureUrl;
  const after = secureUrl.slice(idx + marker.length);
  if (after.startsWith("f_auto,q_auto/") || after.startsWith("q_auto,f_auto/")) {
    return secureUrl;
  }
  return `${secureUrl.slice(0, idx + marker.length)}f_auto,q_auto/${after}`;
}

export async function POST(request: Request) {
  if (!verifyAdminRequest(request)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Please log in to Admin Vault again." },
      { status: 401 }
    );
  }

  const config = getCloudinaryConfig();
  if (!config) {
    return NextResponse.json(
      {
        success: false,
        error:
          "Cloudinary is not configured on the server. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in environment variables.",
      },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { success: false, error: "No image file provided." },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: `Unsupported image type '${file.type}'. Allowed: JPEG, PNG, WebP, GIF, AVIF.`,
        },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { success: false, error: "Uploaded file is empty." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { success: false, error: "Image file exceeds maximum allowed size of 10 MB." },
        { status: 400 }
      );
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const paramsToSign = `folder=${UPLOAD_FOLDER}&timestamp=${timestamp}${config.apiSecret}`;
    const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");

    const cloudForm = new FormData();
    cloudForm.append("file", file);
    cloudForm.append("api_key", config.apiKey);
    cloudForm.append("timestamp", String(timestamp));
    cloudForm.append("folder", UPLOAD_FOLDER);
    cloudForm.append("signature", signature);

    const cloudRes = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/image/upload`,
      {
        method: "POST",
        body: cloudForm,
      }
    );

    const cloudData = await cloudRes.json().catch(() => ({}));

    if (!cloudRes.ok || !cloudData?.secure_url) {
      const msg =
        cloudData?.error?.message ||
        `Cloudinary upload failed with status ${cloudRes.status}.`;
      console.error("Cloudinary upload error:", msg);
      return NextResponse.json({ success: false, error: msg }, { status: 502 });
    }

    const optimizedUrl = withAutoOptimization(String(cloudData.secure_url));
    return NextResponse.json({
      success: true,
      url: optimizedUrl,
      public_id: cloudData.public_id,
      bytes: cloudData.bytes,
      width: cloudData.width,
      height: cloudData.height,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unexpected upload error.";
    console.error("Upload API exception:", err);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
