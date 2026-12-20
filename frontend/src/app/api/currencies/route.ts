import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { CurrencyItem } from "@/lib/types";
import { verifyAdminRequest } from "@/lib/adminAuth";

const CORRECT_SUPABASE_URL = "https://rwatywlucdmakmmjcfjf.supabase.co";
const KNOWN_TYPO_HOST = "rwatywlucdmakmmjcjfj";
const MAX_IMAGE_FIELD_LENGTH = 8192;

function getSupabaseUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  if (!raw) return CORRECT_SUPABASE_URL;
  // Guard against known typo in deployment env var
  if (raw.includes(KNOWN_TYPO_HOST)) {
    return raw.replace(KNOWN_TYPO_HOST, "rwatywlucdmakmmjcfjf");
  }
  return raw;
}

const SUPABASE_URL = getSupabaseUrl();
const HAS_SERVICE_ROLE = Boolean((process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim());
const SUPABASE_KEY = (
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ3YXR5d2x1Y2RtYWttbWpjZmpmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY5MzM1ODEsImV4cCI6MjEwMjUwOTU4MX0.OZ3bgszetOL1Ug0Iw53yI_B-dgriMjIYlG4CnEDajP4"
).trim();

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

function containsDisallowedImageData(images: string[], serialized?: string): boolean {
  for (const img of images) {
    if (typeof img === "string" && img.trim().toLowerCase().startsWith("data:")) {
      return true;
    }
  }
  const raw = serialized ?? JSON.stringify(images);
  if (raw.length > MAX_IMAGE_FIELD_LENGTH) {
    return true;
  }
  return false;
}

const BASE64_REJECT_MSG =
  "Base64 / inline image data cannot be stored in the database. Upload images to Cloudinary first.";

// Helper: map Supabase DB row → CurrencyItem
function rowToItem(row: Record<string, unknown>): CurrencyItem {
  let parsedImages: string[] = [];
  if (Array.isArray(row.images)) {
    parsedImages = row.images.filter((v): v is string => typeof v === "string");
  } else if (typeof row.image_url === "string") {
    const trimmed = row.image_url.trim();
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      try {
        const p = JSON.parse(trimmed);
        parsedImages = Array.isArray(p)
          ? p.filter((v): v is string => typeof v === "string")
          : [trimmed];
      } catch {
        parsedImages = [trimmed];
      }
    } else if (trimmed) {
      parsedImages = [trimmed];
    }
  }
  const primaryImg = parsedImages[0] || "/images/note_200_temple_tooth_1998.jpg";
  return {
    id: String(row.id),
    title: String(row.title || "Untitled"),
    itemCode: String(row.item_code || row.itemCode || `SL-${row.year || 1980}`),
    country: String(row.country || "Sri Lanka"),
    year: Number(row.year || 1980),
    price: Number(row.price || 0),
    category: String(row.category || "banknote"),
    series: typeof row.series === "string" ? row.series : undefined,
    condition_grade: String(row.condition_grade || "UNC (Uncirculated)"),
    is_sold: Boolean(row.is_sold),
    imageUrl: primaryImg,
    images: parsedImages.length > 0 ? parsedImages : [primaryImg],
    description: String(row.description || ""),
    created_at: typeof row.created_at === "string" ? row.created_at : undefined,
  };
}

function formatWriteError(error: { code?: string; message?: string }) {
  const code = error.code || "";
  const msg = error.message || "Database error.";

  if (code === "23505" || msg.toLowerCase().includes("duplicate key")) {
    return {
      status: 409,
      message: "An item with this SKU / item code already exists. Please regenerate or change the SKU.",
    };
  }
  if (
    code === "42501" ||
    msg.toLowerCase().includes("row-level security") ||
    msg.toLowerCase().includes("permission denied")
  ) {
    return {
      status: 403,
      message:
        "Database write blocked by Row Level Security. Configure SUPABASE_SERVICE_ROLE_KEY on the server.",
    };
  }
  return { status: 500, message: msg };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const search = searchParams.get("search");
  const fresh = searchParams.get("fresh") === "1";
  const rawLimit = Number(searchParams.get("limit") || "100");
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(Math.trunc(rawLimit), 1), 200) : 100;

  try {
    let query = supabase
      .from("currencies")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (category && category !== "all") {
      query = query.ilike("category", category);
    }
    if (search && search.trim()) {
      const s = search.trim();
      query = query.or(`title.ilike.%${s}%,item_code.ilike.%${s}%,country.ilike.%${s}%`);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Supabase GET error:", error);
      return NextResponse.json(
        {
          items: [],
          error: error.message,
          pagination: { total: 0, page: 1, limit, total_pages: 0 },
        },
        { status: 503, headers: { "Cache-Control": "no-store" } }
      );
    }

    const items: CurrencyItem[] = (data || []).map((row) =>
      rowToItem(row as Record<string, unknown>)
    );
    const cacheHeader = fresh
      ? "no-store"
      : "public, s-maxage=30, stale-while-revalidate=120";

    return NextResponse.json(
      {
        items,
        pagination: { total: items.length, page: 1, limit, total_pages: 1 },
      },
      { headers: { "Cache-Control": cacheHeader } }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Database connection error.";
    console.error("Supabase GET exception:", err);
    return NextResponse.json(
      {
        items: [],
        error: msg,
        pagination: { total: 0, page: 1, limit, total_pages: 0 },
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(request: Request) {
  if (!verifyAdminRequest(request)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Please log in to Admin Vault again." },
      { status: 401 }
    );
  }

  if (!HAS_SERVICE_ROLE) {
    console.warn(
      "SUPABASE_SERVICE_ROLE_KEY is not set; POST is using anon key and may fail under strict RLS."
    );
  }

  try {
    const body = await request.json();

    if (Array.isArray(body)) {
      return NextResponse.json(
        { success: false, error: "Bulk upsert is not supported." },
        { status: 400 }
      );
    }

    const finalImages: string[] = Array.isArray(body.images)
      ? body.images.filter((v: unknown): v is string => typeof v === "string" && Boolean(v.trim()))
      : body.imageUrl
        ? [String(body.imageUrl).trim()]
        : ["/images/note_200_temple_tooth_1998.jpg"];

    if (finalImages.length === 0) {
      return NextResponse.json(
        { success: false, error: "At least one valid image URL is required." },
        { status: 400 }
      );
    }

    const serializedImages = JSON.stringify(finalImages);
    if (containsDisallowedImageData(finalImages, serializedImages)) {
      return NextResponse.json(
        { success: false, error: BASE64_REJECT_MSG },
        { status: 400 }
      );
    }

    const insertPayload: Record<string, unknown> = {
      title: String(body.title || "Untitled").trim(),
      item_code: String(body.itemCode || body.item_code || `SL-${Date.now()}`).trim(),
      country: String(body.country || "Sri Lanka").trim(),
      year: Number(body.year || 1980),
      price: Number(body.price || 0),
      category: String(body.category || "banknote").trim(),
      condition_grade: String(body.condition_grade || "UNC (Uncirculated)").trim(),
      image_url: serializedImages,
      description: String(body.description || ""),
      is_sold: Boolean(body.is_sold),
    };

    const { data, error } = await supabase
      .from("currencies")
      .insert([insertPayload])
      .select();

    if (error) {
      console.error("Supabase INSERT error:", error);
      const formatted = formatWriteError(error);
      return NextResponse.json(
        { success: false, error: formatted.message },
        { status: formatted.status }
      );
    }

    const saved =
      data && data[0] ? rowToItem(data[0] as Record<string, unknown>) : null;
    return NextResponse.json({ success: true, item: saved }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create item.";
    console.error("Supabase POST exception:", err);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!verifyAdminRequest(request)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Please log in to Admin Vault again." },
      { status: 401 }
    );
  }

  if (!HAS_SERVICE_ROLE) {
    console.warn(
      "SUPABASE_SERVICE_ROLE_KEY is not set; DELETE is using anon key and may fail under strict RLS."
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "No id provided" },
        { status: 400 }
      );
    }

    const { error } = await supabase.from("currencies").delete().eq("id", id);

    if (error) {
      console.error("Supabase DELETE error:", error);
      const formatted = formatWriteError(error);
      return NextResponse.json(
        { success: false, error: formatted.message },
        { status: formatted.status }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to delete item.";
    console.error("Supabase DELETE exception:", err);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!verifyAdminRequest(request)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Please log in to Admin Vault again." },
      { status: 401 }
    );
  }

  if (!HAS_SERVICE_ROLE) {
    console.warn(
      "SUPABASE_SERVICE_ROLE_KEY is not set; PATCH is using anon key and may fail under strict RLS."
    );
  }

  try {
    const body = await request.json();
    const { id, ...rawUpdates } = body || {};

    if (!id) {
      return NextResponse.json(
        { success: false, error: "No id provided" },
        { status: 400 }
      );
    }

    const updates: Record<string, unknown> = { ...rawUpdates };

    if ("images" in updates) {
      const imgs = Array.isArray(updates.images)
        ? updates.images.filter((v: unknown): v is string => typeof v === "string" && Boolean(v.trim()))
        : [];
      delete updates.images;
      const serialized = JSON.stringify(imgs);
      if (containsDisallowedImageData(imgs, serialized)) {
        return NextResponse.json(
          { success: false, error: BASE64_REJECT_MSG },
          { status: 400 }
        );
      }
      updates.image_url = serialized;
    } else if ("image_url" in updates && typeof updates.image_url === "string") {
      const rawImg = updates.image_url.trim();
      let imgsToCheck: string[] = [rawImg];
      if (rawImg.startsWith("[") && rawImg.endsWith("]")) {
        try {
          const parsed = JSON.parse(rawImg);
          if (Array.isArray(parsed)) {
            imgsToCheck = parsed.filter((v): v is string => typeof v === "string");
          }
        } catch {}
      }
      if (containsDisallowedImageData(imgsToCheck, rawImg)) {
        return NextResponse.json(
          { success: false, error: BASE64_REJECT_MSG },
          { status: 400 }
        );
      }
    }

    const { error } = await supabase.from("currencies").update(updates).eq("id", id);

    if (error) {
      console.error("Supabase PATCH error:", error);
      const formatted = formatWriteError(error);
      return NextResponse.json(
        { success: false, error: formatted.message },
        { status: formatted.status }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update item.";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
