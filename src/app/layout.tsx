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
  title: "Locket Gold — Mua Locket Tặng Spotify Premium & YouTube No-Ad",
  description:
    "Nâng cấp Locket Gold 30.000đ/năm hoặc 80.000đ vĩnh viễn. Tặng kèm Spotify Premium và YouTube không quảng cáo, không tải app thứ 3, không đụng iCloud, không cần mật khẩu.",
  openGraph: {
    title: "Locket Gold — Mua Locket Tặng Spotify Premium",
    description:
      "30.000đ/năm hoặc 80.000đ vĩnh viễn. Tặng Spotify Premium + YouTube No-Ad. Kích hoạt trực tiếp trong 5 bước.",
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
