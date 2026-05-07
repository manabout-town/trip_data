"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { TripPlanInsert, TripPlanSpotInsert } from "@/lib/db-types";

const createSchema = z.object({
  title: z.string().trim().min(1, "제목을 입력해 주세요.").max(60),
  description: z.string().trim().max(500).optional(),
  starts_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  ends_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  is_public: z.boolean().default(false),
  cover_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#3478F6"),
});

export async function createTripPlan(formData: FormData) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "로그인이 필요합니다." };

  const parsed = createSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    starts_on: formData.get("starts_on") ?? "",
    ends_on: formData.get("ends_on") ?? "",
    is_public: formData.get("is_public") === "on",
    cover_color: formData.get("cover_color") || "#3478F6",
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "입력값을 확인해 주세요." };
  }

  const payload: TripPlanInsert = {
    user_id: user.id,
    title: parsed.data.title,
    description: parsed.data.description || null,
    starts_on: parsed.data.starts_on || null,
    ends_on: parsed.data.ends_on || null,
    is_public: parsed.data.is_public,
    cover_color: parsed.data.cover_color,
  };

  const { data, error } = await supabase
    .from("trip_plans")
    .insert(payload as never)
    .select("id")
    .maybeSingle();
  if (error) return { ok: false, error: error.message };

  revalidatePath("/trips");
  return { ok: true, id: (data as { id: number } | null)?.id };
}

export async function deleteTripPlan(id: number) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "로그인이 필요합니다." };

  const { error } = await supabase
    .from("trip_plans")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/trips");
  return { ok: true };
}

export async function addSpotToTrip(tripPlanId: number, spotId: number) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "로그인이 필요합니다." };

  // position은 현재 코스의 마지막 순서 + 1
  const { count } = await supabase
    .from("trip_plan_spots")
    .select("id", { count: "exact", head: true })
    .eq("trip_plan_id", tripPlanId);

  const payload: TripPlanSpotInsert = {
    trip_plan_id: tripPlanId,
    spot_id: spotId,
    position: (count ?? 0) + 1,
  };
  const { error } = await supabase.from("trip_plan_spots").insert(payload as never);
  if (error) {
    if (error.code === "23505") return { ok: false, error: "이미 이 플랜에 추가된 스팟입니다." };
    return { ok: false, error: error.message };
  }
  revalidatePath(`/trips/${tripPlanId}`);
  return { ok: true };
}

export async function removeSpotFromTrip(tripPlanId: number, spotId: number) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "로그인이 필요합니다." };

  const { error } = await supabase
    .from("trip_plan_spots")
    .delete()
    .eq("trip_plan_id", tripPlanId)
    .eq("spot_id", spotId);
  if (error) return { ok: false, error: error.message };

  revalidatePath(`/trips/${tripPlanId}`);
  return { ok: true };
}
