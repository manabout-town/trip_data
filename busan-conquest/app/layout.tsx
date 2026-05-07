import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Busan Conquest · 부산 정복",
  description: "부산 16개 구·군을 정복하며 배우는 차세대 교육·관광 모바일 서비스",
  applicationName: "Busan Conquest",
  authors: [{ name: "Busan Conquest Project Team" }],
  keywords: ["부산", "관광", "정복", "교육", "체크인", "게이미피케이션"],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#3B45D9",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="font-sans">{children}</body>
    </html>
  );
}
