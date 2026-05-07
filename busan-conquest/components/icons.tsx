// v2 HTML의 Icon 객체를 React 컴포넌트로 1:1 포팅
type IconProps = { size?: number; color?: string; filled?: boolean; className?: string };

const D = "#0F1C35";

export const MapIcon = ({ size = 26, color = D, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M9 2L3 5v17l6-3 6 3 6-3V2l-6 3-6-3z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M9 2v17M15 5v17" stroke={color} strokeWidth="1.8" />
  </svg>
);

export const HeartIcon = ({ size = 26, color = D, filled = false, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? color : "none"} stroke={color} strokeWidth="1.8" className={className}>
    <path d="M12 21C12 21 3 15 3 9a5 5 0 0110 0 5 5 0 0110 0c0 6-9 12-9 12z" />
  </svg>
);

export const CommunityIcon = ({ size = 26, color = D, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="9" cy="8" r="3.5" stroke={color} strokeWidth="1.8" />
    <circle cx="17" cy="10" r="2.5" stroke={color} strokeWidth="1.8" />
    <path d="M3 20c0-3.314 2.686-6 6-6s6 2.686 6 6" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    <path d="M17 14c1.657 0 3 1.343 3 3v1" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const StarIcon = ({ size = 26, color = D, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path
      d="M12 2l2.5 5.5H20l-4.5 3.5 1.5 6L12 14l-5 3 1.5-6L4 7.5h5.5L12 2z"
      stroke={color}
      strokeWidth="1.8"
      strokeLinejoin="round"
      fill={color}
      fillOpacity="0.15"
    />
  </svg>
);

export const GearIcon = ({ size = 26, color = D, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="12" cy="12" r="3" stroke={color} strokeWidth="1.8" />
    <path
      d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

export const CheckIcon = ({ size = 14, color = "#FFFFFF" }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M20 6L9 17l-5-5" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ChevRight = ({ color = "#B8C3D6", size = 14 }: IconProps) => (
  <svg width={Math.round((size * 8) / 14)} height={size} viewBox="0 0 8 14" fill="none">
    <path d="M1 1l6 6-6 6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ChevLeft = ({ color = "#7E8EA8" }: IconProps) => (
  <svg width="9" height="16" viewBox="0 0 9 16" fill="none">
    <path d="M7 2L2 8l5 6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const PinIcon = ({ size = 14, color = "#3478F6" }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <path d="M12 2C8.134 2 5 5.134 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.866-3.134-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z" />
  </svg>
);

// v2 Stars 컴포넌트
export function Stars({ rating, size = 13 }: { rating: number; size?: number }) {
  return (
    <div className="flex gap-[2px]">
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = i <= Math.floor(rating);
        return (
          <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill={filled ? "#FFB800" : "none"} stroke="#FFB800" strokeWidth="2">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        );
      })}
    </div>
  );
}
