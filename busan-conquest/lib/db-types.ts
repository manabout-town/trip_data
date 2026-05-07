// 자주 쓰는 Row 타입 추출 — supabase-js 제네릭 추론 보강용
import type { Database } from "@/types/database";

export type SpotRow      = Database["public"]["Tables"]["spots"]["Row"];
export type DistrictRow  = Database["public"]["Tables"]["districts"]["Row"];
export type TierRow      = Database["public"]["Tables"]["tiers"]["Row"];
export type UserRow      = Database["public"]["Tables"]["users"]["Row"];
export type WishlistRow  = Database["public"]["Tables"]["wishlists"]["Row"];
export type CheckInRow   = Database["public"]["Tables"]["check_ins"]["Row"];

export type WishlistInsert = Database["public"]["Tables"]["wishlists"]["Insert"];
export type CheckInInsert  = Database["public"]["Tables"]["check_ins"]["Insert"];

export type SpotWithDistrict = Database["public"]["Views"]["spot_with_district_v"]["Row"];
export type DistrictProgress = Database["public"]["Views"]["district_progress_v"]["Row"];
export type UserProgress     = Database["public"]["Views"]["user_progress_v"]["Row"];
export type LeaderboardEntry = Database["public"]["Views"]["leaderboard_v"]["Row"];
export type PostWithMeta     = Database["public"]["Views"]["post_with_meta_v"]["Row"];

// Phase 5
export type PostRow         = Database["public"]["Tables"]["posts"]["Row"];
export type PostInsert      = Database["public"]["Tables"]["posts"]["Insert"];
export type PostLikeRow     = Database["public"]["Tables"]["post_likes"]["Row"];
export type PostLikeInsert  = Database["public"]["Tables"]["post_likes"]["Insert"];
export type PostReportRow   = Database["public"]["Tables"]["post_reports"]["Row"];
export type PostReportInsert = Database["public"]["Tables"]["post_reports"]["Insert"];

// 명세 보강
export type TripPlanRow      = Database["public"]["Tables"]["trip_plans"]["Row"];
export type TripPlanInsert   = Database["public"]["Tables"]["trip_plans"]["Insert"];
export type TripPlanSpotRow  = Database["public"]["Tables"]["trip_plan_spots"]["Row"];
export type TripPlanSpotInsert = Database["public"]["Tables"]["trip_plan_spots"]["Insert"];
export type TripPlanProgress = Database["public"]["Views"]["trip_plan_progress_v"]["Row"];
