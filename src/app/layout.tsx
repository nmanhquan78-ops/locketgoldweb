import type { Metadata, Viewport } from "next";
import {
  Be_Vietnam_Pro,
  Bricolage_Grotesque,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Locket Gold — Locket Gold Chính Chủ & FREE Spotify DNS",
  description:
    "Nâng cấp Locket Gold 35.000đ/năm hoặc 85.000đ vĩnh viễn. Có sẵn FREE Spotify Premium và YouTube chặn quảng cáo trong hồ sơ DNS Safari, hỗ trợ đổi 56 khung widget.",
  openGraph: {
    title: "Locket Gold — Locket Gold Chính Chủ & FREE Spotify DNS",
    description:
      "35.000đ/năm hoặc 85.000đ vĩnh viễn. Kèm FREE Spotify Premium trong hồ sơ DNS và tự động cấp QR cài Safari.",
    type: "website",
    locale: "vi_VN",
  },
};

export const viewport: Viewport = {
  themeColor: "#070709",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${bricolage.variable} ${beVietnam.variable} ${jetbrains.variable}`}
    >
      <body className="antialiased selection:bg-[var(--accent)] selection:text-[var(--accent-fg)]">
        <div className="grain-overlay" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
