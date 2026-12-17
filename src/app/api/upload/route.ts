import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/guards";
import { validateUploadFile } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";

const ALLOWED_BUCKETS = new Set([
  "listing-images",
  "avatars",
  "verification-docs",
  "product-images",
  "equipment-images",
]);

export async function POST(request: Request) {
  const { errorResponse, supabase, user } = await requireAuthenticatedUser();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const rl = checkRateLimit(`upload:${user.id}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Upload rate limit exceeded." }, { status: 429 });
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file") as File | null;
  const bucket = String(formData?.get("bucket") ?? "listing-images");

  if (!file || !ALLOWED_BUCKETS.has(bucket)) {
    return NextResponse.json({ error: "Invalid file or bucket." }, { status: 400 });
  }

  // Only admins can upload to product-images or equipment-images
  if (bucket === "product-images" || bucket === "equipment-images") {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (!profile || !["admin", "moderator"].includes(profile.role)) {
      return NextResponse.json({ error: "Forbidden bucket." }, { status: 403 });
    }
  }

  const validation = validateUploadFile(file, bucket === "verification-docs");
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const ext = file.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "png";
  const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const buffer = await file.arrayBuffer();

  const { error: uploadErr } = await supabase.storage
    .from(bucket)
    .upload(path, buffer, { contentType: file.type, upsert: false });

  if (uploadErr) {
    return NextResponse.json({ error: uploadErr.message }, { status: 400 });
  }

  if (bucket === "verification-docs") {
    await supabase
      .from("profiles")
      .update({ verification_doc_path: path })
      .eq("id", user.id);
    return NextResponse.json({ path });
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(bucket).getPublicUrl(path);

  return NextResponse.json({ path, url: publicUrl });
}
