import type { Config } from "tailwindcss";

// Busan Conquest v2 HTML의 디자인 토큰을 Tailwind config에 1:1 이식
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 브랜드 — 상단 파란 격자 아이콘 톤(메인)
        brand: {
          DEFAULT: "#3B45D9",
          light: "#5B66E8",
          dark:  "#2A33B0",
        },
        // v2 HTML C 객체 토큰
        ink: {
          DEFAULT: "#0F1C35",
          mid:   "#3D4E6B",
          dim:   "#7E8EA8",
          faint: "#B8C3D6",
        },
        bg: {
          DEFAULT: "#F5F7FB",
          light: "#EEF2F9",
        },
        line: {
          DEFAULT: "#E0E8F2",
          strong: "#C8D8EE",
        },
        // v2 액센트
        v2: {
          blue:    "#3478F6",
          blueL:   "#5B9BFF",
          blueD:   "#1D5FD8",
          orange:  "#FF6B35",
          green:   "#34C759",
          red:     "#FF3B30",
        },
      },
      boxShadow: {
        "card":    "0 1px 4px rgba(15,28,53,0.10)",
        "raised":  "0 4px 14px rgba(52,120,246,0.12)",
        "focus":   "0 0 0 3px rgba(52,120,246,0.14)",
      },
      borderRadius: {
        "field": "14px",
        "card":  "16px",
      },
      keyframes: {
        fadeUp: {
          "0%":   { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%,100%": { transform: "translateY(0px)" },
          "50%":     { transform: "translateY(-7px)" },
        },
      },
      animation: {
        fadeUp: "fadeUp 0.4s ease-out",
        float:  "float 3s ease-in-out infinite",
      },
      fontFamily: {
        sans: [
          "-apple-system", "BlinkMacSystemFont", "SF Pro Display",
          "Pretendard", "Apple SD Gothic Neo", "Malgun Gothic",
          "system-ui", "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
