// CommunityScreen — Phase 5 실데이터 (post_with_meta_v + post_likes 본인 여부)
import { ScreenHeader } from "@/components/screen-header";
import { createClient } from "@/lib/supabase/server";
import type { PostWithMeta, PostLikeRow } from "@/lib/db-types";
import { ComposePost } from "./compose-post";
import { PostCard } from "./post-card";

export const metadata = { title: "커뮤니티 · Busan Conquest" };
export const dynamic = "force-dynamic";

const FILTERS = [
  { id: "recent", label: "전체" },
  { id: "popular", label: "인기" },
] as const;
type FilterId = (typeof FILTERS)[number]["id"];

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: { sort?: string };
}) {
  const sort: FilterId = searchParams.sort === "popular" ? "popular" : "recent";

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 게시글 + 메타 — 정렬 기준에 따라
  let query = supabase
    .from("post_with_meta_v")
    .select("*")
    .eq("is_hidden", false)
    .limit(50);
  query = sort === "popular"
    ? query.order("like_count", { ascending: false }).order("created_at", { ascending: false })
    : query.order("created_at", { ascending: false });

  const { data: postsData } = await query;
  const posts = (postsData as PostWithMeta[] | null) ?? [];

  // 본인이 좋아요한 글 ID 집합
  let myLikedIds = new Set<number>();
  if (user && posts.length > 0) {
    const { data } = await supabase
      .from("post_likes")
      .select("post_id")
      .eq("user_id", user.id)
      .in("post_id", posts.map((p) => p.id));
    const rows = (data as Pick<PostLikeRow, "post_id">[] | null) ?? [];
    myLikedIds = new Set(rows.map((r) => r.post_id));
  }

  // 작성 폼용 — 본인 정복 스팟 목록
  const { data: ciData } = user
    ? await supabase
        .from("check_ins")
        .select("spot_id")
        .eq("user_id", user.id)
        .order("checked_at", { ascending: false })
        .limit(20)
    : { data: null };
  const recentSpotIds = Array.from(
    new Set(((ciData as { spot_id: number }[] | null) ?? []).map((c) => c.spot_id)),
  );
  const { data: spotsData } = recentSpotIds.length > 0
    ? await supabase
        .from("spots")
        .select("id, name_ko, district_id")
        .in("id", recentSpotIds)
    : { data: null };
  const recentSpots =
    ((spotsData as { id: number; name_ko: string; district_id: number }[] | null) ?? [])
      .sort((a, b) => recentSpotIds.indexOf(a.id) - recentSpotIds.indexOf(b.id));

  return (
    <div className="animate-fadeUp">
      <ScreenHeader title="커뮤니티">
        <div className="flex gap-2">
          {FILTERS.map((f) => (
            <a
              key={f.id}
              href={f.id === "recent" ? "/community" : `/community?sort=${f.id}`}
              className="tap shrink-0 rounded-full border px-4 py-1.5 text-[12px] font-semibold transition"
              style={{
                background: sort === f.id ? "#3478F6" : "#F5F7FB",
                borderColor: sort === f.id ? "#3478F6" : "#E0E8F2",
                color: sort === f.id ? "white" : "#7E8EA8",
                boxShadow: sort === f.id ? "0 3px 10px rgba(52,120,246,0.18)" : undefined,
              }}
            >
              {f.label}
            </a>
          ))}
        </div>
      </ScreenHeader>

      <div className="px-3 py-3">
        <ComposePost recentSpots={recentSpots} />

        {posts.length === 0 ? (
          <div className="mt-4 rounded-card border border-dashed border-line bg-white py-12 text-center text-[13px] text-ink-dim">
            아직 게시글이 없습니다.
            <div className="mt-1 text-[12px]">첫 후기를 남겨 보세요!</div>
          </div>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {posts.map((p) => (
              <PostCard
                key={p.id}
                post={p}
                liked={myLikedIds.has(p.id)}
                isMine={p.user_id === user?.id}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
