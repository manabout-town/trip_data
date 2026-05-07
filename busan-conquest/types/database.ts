// 자동 생성 자리 — 실제로는 `npm run db:types` 로 덮어씀
// (Phase 2 마이그레이션이 모두 적용된 후 supabase gen types typescript 실행)

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type SpotCategory =
  | "history"
  | "nature"
  | "food"
  | "culture"
  | "view"
  | "shopping";

export type CheckInMethod = "gps" | "qr" | "manual";

export type ReportReason = "spam" | "inappropriate" | "harassment" | "other";
export type ReportStatus = "open" | "reviewed" | "dismissed" | "removed";

export interface Database {
  public: {
    Tables: {
      // ───── Phase 1 ─────
      tiers: {
        Row: {
          id: number;
          rank: number;
          name_ko: string;
          name_en: string;
          min_spots: number;
          icon: string | null;
          color: string | null;
          created_at: string;
        };
        Insert: {
          id: number;
          rank: number;
          name_ko: string;
          name_en: string;
          min_spots?: number;
          icon?: string | null;
          color?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["tiers"]["Insert"]>;
        Relationships: [];
      };
      users: {
        Row: {
          id: string;
          email: string;
          nickname: string;
          tier_id: number;
          total_spots: number;
          marketing_opt_in: boolean;
          location_opt_in: boolean;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          nickname: string;
          tier_id?: number;
          total_spots?: number;
          marketing_opt_in?: boolean;
          location_opt_in?: boolean;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["users"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "users_tier_id_fkey";
            columns: ["tier_id"];
            isOneToOne: false;
            referencedRelation: "tiers";
            referencedColumns: ["id"];
          },
        ];
      };

      // ───── Phase 2 ─────
      districts: {
        Row: {
          id: number;
          name_ko: string;
          name_en: string;
          center_lat: number;
          center_lng: number;
          color_hex: string;
          polygon: Json | null;
          total_spots: number;
          // Phase 5b — 명세 보강
          emblem_emoji: string;
          theme_zone: "coast" | "inland" | "urban" | "peninsula";
          tagline: string | null;
          conquest_bonus: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: number;
          name_ko: string;
          name_en: string;
          center_lat: number;
          center_lng: number;
          color_hex?: string;
          polygon?: Json | null;
          total_spots?: number;
          emblem_emoji?: string;
          theme_zone?: "coast" | "inland" | "urban" | "peninsula";
          tagline?: string | null;
          conquest_bonus?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["districts"]["Insert"]>;
        Relationships: [];
      };
      trip_plans: {
        Row: {
          id: number;
          user_id: string;
          title: string;
          description: string | null;
          starts_on: string | null;
          ends_on: string | null;
          is_public: boolean;
          cover_color: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          user_id: string;
          title: string;
          description?: string | null;
          starts_on?: string | null;
          ends_on?: string | null;
          is_public?: boolean;
          cover_color?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["trip_plans"]["Insert"]>;
        Relationships: [];
      };
      trip_plan_spots: {
        Row: {
          id: number;
          trip_plan_id: number;
          spot_id: number;
          position: number;
          visit_note: string | null;
          created_at: string;
        };
        Insert: {
          id?: number;
          trip_plan_id: number;
          spot_id: number;
          position?: number;
          visit_note?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["trip_plan_spots"]["Insert"]>;
        Relationships: [];
      };
      spots: {
        Row: {
          id: number;
          district_id: number;
          name_ko: string;
          name_en: string | null;
          description: string | null;
          category: SpotCategory;
          tags: string[];
          lat: number;
          lng: number;
          rating: number;
          review_count: number;
          photo_url: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          district_id: number;
          name_ko: string;
          name_en?: string | null;
          description?: string | null;
          category?: SpotCategory;
          tags?: string[];
          lat: number;
          lng: number;
          rating?: number;
          review_count?: number;
          photo_url?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["spots"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "spots_district_id_fkey";
            columns: ["district_id"];
            isOneToOne: false;
            referencedRelation: "districts";
            referencedColumns: ["id"];
          },
        ];
      };
      check_ins: {
        Row: {
          id: number;
          user_id: string;
          spot_id: number;
          method: CheckInMethod;
          user_lat: number | null;
          user_lng: number | null;
          distance_m: number | null;
          photo_url: string | null;
          note: string | null;
          checked_at: string;
        };
        Insert: {
          id?: number;
          user_id: string;
          spot_id: number;
          method?: CheckInMethod;
          user_lat?: number | null;
          user_lng?: number | null;
          distance_m?: number | null;
          photo_url?: string | null;
          note?: string | null;
          checked_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["check_ins"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "check_ins_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "check_ins_spot_id_fkey";
            columns: ["spot_id"];
            isOneToOne: false;
            referencedRelation: "spots";
            referencedColumns: ["id"];
          },
        ];
      };
      wishlists: {
        Row: {
          id: number;
          user_id: string;
          spot_id: number;
          created_at: string;
        };
        Insert: {
          id?: number;
          user_id: string;
          spot_id: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["wishlists"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "wishlists_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "wishlists_spot_id_fkey";
            columns: ["spot_id"];
            isOneToOne: false;
            referencedRelation: "spots";
            referencedColumns: ["id"];
          },
        ];
      };

      // ───── Phase 5 ─────
      posts: {
        Row: {
          id: number;
          user_id: string;
          spot_id: number | null;
          body: string;
          photo_url: string | null;
          like_count: number;
          is_hidden: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          user_id: string;
          spot_id?: number | null;
          body: string;
          photo_url?: string | null;
          like_count?: number;
          is_hidden?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["posts"]["Insert"]>;
        Relationships: [];
      };
      post_likes: {
        Row: {
          id: number;
          user_id: string;
          post_id: number;
          created_at: string;
        };
        Insert: {
          id?: number;
          user_id: string;
          post_id: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["post_likes"]["Insert"]>;
        Relationships: [];
      };
      post_reports: {
        Row: {
          id: number;
          post_id: number;
          reporter_id: string;
          reason: ReportReason;
          detail: string | null;
          status: ReportStatus;
          created_at: string;
        };
        Insert: {
          id?: number;
          post_id: number;
          reporter_id: string;
          reason: ReportReason;
          detail?: string | null;
          status?: ReportStatus;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["post_reports"]["Insert"]>;
        Relationships: [];
      };
    };

    Views: {
      district_progress_v: {
        Row: {
          user_id: string;
          district_id: number;
          district_name: string;
          color_hex: string;
          total_spots: number;
          visited_count: number;
          progress_pct: number;
          is_captured: boolean;
        };
        Relationships: [];
      };
      user_progress_v: {
        Row: {
          user_id: string;
          nickname: string;
          email: string;
          tier_id: number;
          tier_name_ko: string | null;
          tier_name_en: string | null;
          tier_icon: string | null;
          tier_color: string | null;
          total_spots: number;
          captured_districts: number;
          next_tier_id: number | null;
          next_tier_min_spots: number | null;
        };
        Relationships: [];
      };
      leaderboard_v: {
        Row: {
          rank: number;
          user_id: string;
          nickname: string;
          total_spots: number;
          captured_districts: number;
          tier_id: number;
          tier_name_ko: string | null;
          tier_icon: string | null;
          tier_color: string | null;
        };
        Relationships: [];
      };
      trip_plan_progress_v: {
        Row: {
          id: number;
          user_id: string;
          title: string;
          description: string | null;
          starts_on: string | null;
          ends_on: string | null;
          is_public: boolean;
          cover_color: string;
          created_at: string;
          spot_count: number;
          visited_count: number;
          progress_pct: number;
        };
        Relationships: [];
      };
      post_with_meta_v: {
        Row: {
          id: number;
          user_id: string;
          spot_id: number | null;
          body: string;
          photo_url: string | null;
          like_count: number;
          is_hidden: boolean;
          created_at: string;
          author_nickname: string | null;
          author_tier_id: number | null;
          author_tier_icon: string | null;
          author_tier_color: string | null;
          author_tier_name: string | null;
          spot_name: string | null;
          spot_district_id: number | null;
          district_name: string | null;
          district_color: string | null;
        };
        Relationships: [];
      };
      spot_with_district_v: {
        Row: {
          id: number;
          name_ko: string;
          name_en: string | null;
          description: string | null;
          category: SpotCategory;
          tags: string[];
          lat: number;
          lng: number;
          rating: number;
          review_count: number;
          photo_url: string | null;
          is_active: boolean;
          district_id: number;
          district_name: string;
          district_color: string;
        };
        Relationships: [];
      };
    };

    Functions: {
      recompute_user_progress: {
        Args: { p_user_id: string };
        Returns: void;
      };
    };

    Enums: {
      spot_category: SpotCategory;
      checkin_method: CheckInMethod;
    };

    CompositeTypes: { [_ in never]: never };
  };
}
