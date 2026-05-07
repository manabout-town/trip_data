"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type {
  PostInsert,
  PostLikeRow,
  PostLikeInsert,
  PostReportInsert,
} from "@/lib/db-types";

type Result = { ok: boolean; liked?: boolean; error?: string; postId?: number };

// ─────────────────────────────────────────────
// 1. 게시글 작성
// ─────────────────────────────────────────────
const createPostSchema = z.object({
  body: z.string().trim().min(1, "내용을 입력해 주세요.").max(500, "500자 이내로 작성해 주세요."),
  spot_id: z
    .union([z.string().regex(/^\d+$/).transform(Number), z.literal("")])
    .optional(),
  photo_url: z.string().url().optional().or(z.literal("")),
});

export async function createPost(formData: FormData): Promise<Result> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "로그인이 필요합니다." };

  const parsed = createPostSchema.safeParse({
    body: formData.get("body"),
    spot_id: formData.get("spot_id") ?? "",
    photo_url: formData.get("photo_url") ?? "",
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "입력값을 확인해 주세요." };
  }

  const payload: PostInsert = {
    user_id: user.id,
    body: parsed.data.body,
    spot_id: parsed.data.spot_id ? Number(parsed.data.spot_id) : null,
    photo_url: parsed.data.photo_url || null,
  };

  const { data, error } = await supabase
    .from("posts")
    .insert(payload as never)
    .select("id")
    .maybeSingle();
  if (error) return { ok: false, error: error.message };

  revalidatePath("/community");
  return { ok: true, postId: (data as { id: number } | null)?.id };
}

// ─────────────────────────────────────────────
// 2. 좋아요 토글
// ─────────────────────────────────────────────
export async function togglePostLike(postId: number): Promise<Result> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "로그인이 필요합니다." };

  const { data: existingData } = await supabase
    .from("post_likes")
    .select("id")
    .eq("user_id", user.id)
    .eq("post_id", postId)
    .maybeSingle();
  const existing = existingData as Pick<PostLikeRow, "id"> | null;

  if (existing) {
    const { error } = await supabase.from("post_likes").delete().eq("id", existing.id);
    if (error) return { ok: false, error: error.message };
    revalidatePath("/community");
    return { ok: true, liked: false };
  } else {
    const payload: PostLikeInsert = { user_id: user.id, post_id: postId };
    const { error } = await supabase.from("post_likes").insert(payload as never);
    if (error) return { ok: false, error: error.message };
    revalidatePath("/community");
    return { ok: true, liked: true };
  }
}

// ─────────────────────────────────────────────
// 3. 신고
// ─────────────────────────────────────────────
const reportSchema = z.object({
  post_id: z.number().int().positive(),
  reason: z.enum(["spam", "inappropriate", "harassment", "other"]),
  detail: z.string().trim().max(300).optional(),
});

export async function reportPost(input: {
  post_id: number;
  reason: "spam" | "inappropriate" | "harassment" | "other";
  detail?: string;
}): Promise<Result> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "로그인이 필요합니다." };

  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "입력값을 확인해 주세요." };
  }

  const payload: PostReportInsert = {
    post_id: parsed.data.post_id,
    reporter_id: user.id,
    reason: parsed.data.reason,
    detail: parsed.data.detail ?? null,
  };

  const { error } = await supabase.from("post_reports").insert(payload as never);
  if (error) {
    if (error.code === "23505") {
      return { ok: false, error: "이미 신고하신 게시글입니다." };
    }
    return { ok: false, error: error.message };
  }

  revalidatePath("/community");
  return { ok: true };
}

// ─────────────────────────────────────────────
// 4. 본인 게시글 삭제
// ─────────────────────────────────────────────
export async function deletePost(postId: number): Promise<Result> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "로그인이 필요합니다." };

  const { error } = await supabase
    .from("posts")
    .delete()
    .eq("id", postId)
    .eq("user_id", user.id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/community");
  return { ok: true };
}
