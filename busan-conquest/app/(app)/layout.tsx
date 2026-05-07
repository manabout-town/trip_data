// 보호 라우트 그룹의 공통 레이아웃
// — middleware가 비로그인 사용자를 /login으로 리다이렉트하지만,
//   이 layout에서 한 번 더 가드하여 안전성을 확보한다.
// — 모든 보호 화면 하단에 BottomTab을 노출한다.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BottomTab } from "@/components/bottom-tab";
import { ToastHost } from "@/components/toast";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // 위시리스트 카운트 (BottomTab 배지용)
  const { count: wishlistCount } = await supabase
    .from("wishlists")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  return (
    <div className="relative mx-auto min-h-[100dvh] max-w-[420px] overflow-hidden bg-bg pb-[72px]">
      {children}
      <ToastHost />
      <BottomTab wishlistCount={wishlistCount ?? 0} />
    </div>
  );
}
