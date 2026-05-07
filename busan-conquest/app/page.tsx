import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// 루트 진입 — 로그인 상태에 따라 분기
export default async function HomePage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  redirect(user ? "/map" : "/login");
}
