import type { Metadata, Viewport } from "next";
import { Great_Vibes, JetBrains_Mono, Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-montserrat",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains",
  display: "swap",
});

const greatVibes = Great_Vibes({
  subsets: ["latin", "vietnamese"],
  weight: ["400"],
  variable: "--font-signature",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Locket Gold — Locket Gold Chính Chủ & FREE Spotify DNS",
  description:
    "Nâng cấp Locket Gold 35.000đ/năm hoặc 85.000đ vĩnh viễn. Có sẵn FREE Spotify Premium và YouTube chặn quảng cáo trong hồ sơ DNS Safari, hỗ trợ đổi kho khung viền widget.",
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
      className={`${montserrat.variable} ${jetbrains.variable} ${greatVibes.variable}`}
    >
      <body className="antialiased selection:bg-[var(--accent)] selection:text-[var(--accent-fg)]">
        <div className="grain-overlay" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
