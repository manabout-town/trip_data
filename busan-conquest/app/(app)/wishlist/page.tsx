// WishlistScreen — v2 HTML 포팅 (실 wishlists 데이터)
import { ScreenHeader } from "@/components/screen-header";
import { SpotCard } from "@/components/spot-card";
import { createClient } from "@/lib/supabase/server";
import { getMyCapturedSpotIds } from "@/lib/queries";
import type { SpotWithDistrict, WishlistRow } from "@/lib/db-types";

export const metadata = { title: "위시리스트 · Busan Conquest" };
export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  // 위시리스트 + 스팟 정보를 두 단계로 조회 (Views 조인은 supabase-js 추론에 약함)
  const wlRes = await supabase
    .from("wishlists")
    .select("spot_id, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  const wishes = (wlRes.data as Pick<WishlistRow, "spot_id" | "created_at">[] | null) ?? [];

  const ids = wishes.map((w) => w.spot_id);
  const [spotsRes, captured] = await Promise.all([
    ids.length === 0
      ? Promise.resolve({ data: [] as SpotWithDistrict[] })
      : supabase.from("spot_with_district_v").select("*").in("id", ids),
    getMyCapturedSpotIds(),
  ]);
  const spotMap = new Map(
    ((spotsRes.data as SpotWithDistrict[] | null) ?? []).map((s) => [s.id, s]),
  );
  const items = wishes
    .map((w) => ({ ...w, spot: spotMap.get(w.spot_id) }))
    .filter((w): w is typeof w & { spot: SpotWithDistrict } => !!w.spot);

  return (
    <div className="animate-fadeUp">
      <ScreenHeader
        title="위시리스트"
        right={
          <span className="rounded-full border border-v2-orange/40 bg-v2-orange/10 px-3 py-1 text-[13px] font-extrabold text-v2-orange">
            {items.length}
          </span>
        }
      >
        <div className="text-[12px] text-ink-dim">
          가고 싶은 스팟 {items.length}개 · 스팟 상세에서 ♡ 토글
        </div>
      </ScreenHeader>

      <div className="px-3 py-3">
        {items.length === 0 ? (
          <div className="rounded-card border border-dashed border-line bg-white py-12 text-center text-[13px] text-ink-dim">
            아직 위시리스트가 비어 있습니다.
            <div className="mt-1 text-[12px]">스팟 상세 화면에서 ♡를 눌러 추가하세요.</div>
          </div>
        ) : (
          items.map((w) =>
            w.spot ? (
              <SpotCard
                key={w.spot_id}
                id={w.spot.id}
                name={w.spot.name_ko}
                district={w.spot.district_name}
                rating={w.spot.rating}
                category={w.spot.category}
                captured={captured.has(w.spot.id)}
              />
            ) : null,
          )
        )}
      </div>
    </div>
  );
}
