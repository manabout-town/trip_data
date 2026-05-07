import Link from "next/link";
import { Stars, ChevRight, CheckIcon } from "@/components/icons";

type Category = "history" | "nature" | "food" | "culture" | "view" | "shopping";

const ICON_BY_CAT: Record<Category, string> = {
  history: "🏯",
  nature: "🌊",
  food: "🍜",
  culture: "🎨",
  view: "🌃",
  shopping: "🛍",
};

export function SpotCard({
  id,
  name,
  district,
  rating,
  category,
  captured = false,
}: {
  id: number;
  name: string;
  district: string;
  rating: number;
  category: Category;
  captured?: boolean;
}) {
  return (
    <Link
      href={`/spots/${id}`}
      className="tap card-hover mb-2 flex items-center gap-3 rounded-card border bg-white p-3 shadow-card transition active:scale-[0.98]"
      style={{
        borderColor: captured ? "#C8D8EE" : "#E0E8F2",
      }}
    >
      <div
        className="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-[12px] border text-[22px]"
        style={
          captured
            ? {
                background: "linear-gradient(135deg, rgba(52,120,246,0.14), rgba(52,120,246,0.08))",
                borderColor: "#C8D8EE",
              }
            : { background: "linear-gradient(135deg, #EEF2F9, #E0E8F2)", borderColor: "#E0E8F2" }
        }
      >
        {ICON_BY_CAT[category]}
      </div>
      <div className="flex-1 overflow-hidden">
        <div className="truncate text-[14px] font-bold text-ink">{name}</div>
        <div className="mt-0.5 text-[11px] text-ink-dim">{district}</div>
        <div className="mt-1 flex items-center gap-1">
          <Stars rating={rating} />
          <span className="text-[11px] text-ink-dim">{rating.toFixed(1)}</span>
        </div>
      </div>
      {captured ? (
        <div
          className="flex h-7 w-7 items-center justify-center rounded-full"
          style={{ background: "rgba(52,120,246,0.08)", border: "1.5px solid #3478F6" }}
        >
          <CheckIcon color="#3478F6" size={13} />
        </div>
      ) : (
        <ChevRight />
      )}
    </Link>
  );
}
