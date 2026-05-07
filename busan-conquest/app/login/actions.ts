"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// ───────── Zod 스키마 ─────────
const loginSchema = z.object({
  email: z.string().email("이메일 형식이 올바르지 않습니다."),
  password: z.string().min(8, "비밀번호는 8자 이상이어야 합니다."),
  redirect: z.string().default("/map"),
});

const signupSchema = loginSchema
  .extend({
    password_confirm: z.string().min(8),
    nickname: z
      .string()
      .min(2, "닉네임은 2자 이상이어야 합니다.")
      .max(20, "닉네임은 20자 이하여야 합니다."),
    location_opt_in: z.string().default("false"),
    marketing_opt_in: z.string().default("false"),
  })
  .refine((d) => d.password === d.password_confirm, {
    message: "비밀번호가 일치하지 않습니다.",
    path: ["password_confirm"],
  });

type ActionResult = { error?: string } | undefined;

// ───────── 로그인 ─────────
export async function signInWithPassword(formData: FormData): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "입력값을 확인해 주세요." };
  }

  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { error: friendlyAuthError(error.message) };
  }

  revalidatePath("/", "layout");
  redirect(parsed.data.redirect);
}

// ───────── 회원가입 ─────────
export async function signUpWithPassword(formData: FormData): Promise<ActionResult> {
  const parsed = signupSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "입력값을 확인해 주세요." };
  }

  const supabase = createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        nickname: parsed.data.nickname,
        location_opt_in: parsed.data.location_opt_in === "true",
        marketing_opt_in: parsed.data.marketing_opt_in === "true",
      },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  });

  if (error) {
    return { error: friendlyAuthError(error.message) };
  }

  // Supabase가 이메일 확인을 요구하는 경우 session이 null
  if (!data.session) {
    redirect(`/login?error=${encodeURIComponent("가입 확인 메일을 보냈습니다. 메일함을 확인해 주세요.")}`);
  }

  revalidatePath("/", "layout");
  redirect(parsed.data.redirect);
}

// ───────── OAuth ─────────
export async function signInWithOAuth(
  provider: "kakao" | "google" | "apple",
  redirectTo: string = "/map",
): Promise<ActionResult> {
  const supabase = createClient();
  const callbackUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?next=${encodeURIComponent(redirectTo)}`;

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: callbackUrl },
  });

  if (error || !data.url) {
    return { error: error?.message ?? "OAuth 로그인 시작에 실패했습니다." };
  }

  redirect(data.url);
}

// ───────── 로그아웃 ─────────
export async function signOut(): Promise<void> {
  const supabase = createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

// ───────── 유저 메시지 변환 ─────────
function friendlyAuthError(msg: string): string {
  if (/Invalid login credentials/i.test(msg)) return "이메일 또는 비밀번호가 올바르지 않습니다.";
  if (/User already registered/i.test(msg)) return "이미 가입된 이메일입니다. 로그인해 주세요.";
  if (/Password should be at least/i.test(msg)) return "비밀번호는 8자 이상이어야 합니다.";
  if (/Email not confirmed/i.test(msg)) return "이메일 인증이 완료되지 않았습니다.";
  return msg;
}
