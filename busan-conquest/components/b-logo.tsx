/**
 * 상단 파란 격자 아이콘 (사용자가 첨부한 앱 아이콘 톤)
 * — 외곽 둥근 사각형 + 격자 + 대각 X 형태를 와이어프레임 스타일로 SVG화
 */
export function BLogo({ size = 72, color = "#3B45D9" }: { size?: number; color?: string }) {
  const s = size;
  return (
    <svg
      width={s}
      height={s}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Busan Conquest 로고"
      role="img"
    >
      {/* 둥근 모서리 사각형 */}
      <rect
        x="14"
        y="14"
        width="72"
        height="72"
        rx="14"
        stroke={color}
        strokeWidth="6"
      />
      {/* 가로 분할선 (상/중/하) */}
      <line x1="14" y1="36" x2="86" y2="36" stroke={color} strokeWidth="5" />
      <line x1="14" y1="64" x2="86" y2="64" stroke={color} strokeWidth="5" />
      {/* 상단 세로 분할 */}
      <line x1="50" y1="14" x2="50" y2="36" stroke={color} strokeWidth="5" />
      {/* 하단 세로 분할 */}
      <line x1="50" y1="64" x2="50" y2="86" stroke={color} strokeWidth="5" />
      {/* 중앙 대각 X */}
      <line x1="14" y1="36" x2="86" y2="64" stroke={color} strokeWidth="5" />
      <line x1="86" y1="36" x2="14" y2="64" stroke={color} strokeWidth="5" />
    </svg>
  );
}
