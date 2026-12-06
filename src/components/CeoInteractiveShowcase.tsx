"use client";

import { ArrowUpRight } from "@phosphor-icons/react";
import type { SeasonId } from "@/lib/season";
import { GoldPassCard3D } from "./GoldPassCard3D";

interface CeoInteractiveShowcaseProps {
  season: SeasonId;
  onOpenWidgetFrames?: () => void;
  onScrollToPricing: () => void;
  onPerkInteract?: () => void;
}

const FEATURE_ROWS = [
  {
    index: "01",
    title: "Ảnh thư viện sắc nét",
    desc: "Gửi thẳng ảnh từ máy lên Locket, giữ nguyên độ nét gốc.",
    tag: "HD",
    accent: "gold",
  },
  {
    index: "02",
    title: "Xem ai vừa ghé thăm",
    desc: "Biết ngay người vừa lướt xem khoảnh khắc trên Locket của bạn.",
    tag: "GOLD",
    accent: "gold",
  },
  {
    index: "03",
    title: "Kho khung viền widget",
    desc: "Chọn và gắn khung Giáng Sinh, Tết, Neon trực tiếp cho tài khoản Locket.",
    tag: "WIDGET",
    accent: "gold",
    action: "frames" as const,
  },
  {
    index: "04",
    title: "Tặng kèm Spotify & YouTube",
    desc: "Tích hợp sẵn Spotify Premium và YouTube chặn quảng cáo trong hồ sơ DNS.",
    tag: "FREE",
    accent: "spotify",
  },
] as const;

export function CeoInteractiveShowcase({
  season,
  onOpenWidgetFrames,
  onPerkInteract,
}: CeoInteractiveShowcaseProps) {
  return (
    <section
      id="quyen-loi"
      className="scroll-mt-20 pt-14 sm:pt-20 lg:pt-24"
    >
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-num text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
            Đặc quyền Locket Gold
          </p>
          <h2 className="font-display mt-2 text-balance text-[clamp(1.75rem,3.4vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--fg)]">
            Cài gọn một lần, dùng trọn tính năng.
          </h2>
        </div>
        <p className="max-w-[34ch] text-sm leading-relaxed text-[var(--fg-muted)]">
          Kích hoạt qua hồ sơ DNS trên Safari — giữ nguyên app Locket gốc, không cần mật khẩu hay iCloud.
        </p>
      </div>

      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
            {FEATURE_ROWS.map((row) => {
              const isFrames = "action" in row && row.action === "frames";
              const isSpotify = row.accent === "spotify";

              const content = (
                <div className="group flex items-start gap-4 py-5 sm:items-center sm:gap-6">
                  <span className="font-mono-num mt-0.5 text-xs font-semibold tracking-[0.14em] text-[var(--fg-subtle)] transition-colors duration-200 group-hover:text-[var(--accent)] sm:mt-0">
                    {row.index}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-display text-base sm:text-[18px] font-bold tracking-[-0.015em] text-[var(--fg)] transition-colors duration-200 group-hover:text-[var(--accent)]">
                        {row.title}
                      </h3>
                      <span
                        className={`font-mono-num rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-[0.08em] ${
                          isSpotify
                            ? "border-[var(--spotify-border)] bg-[var(--spotify-soft)] text-[var(--spotify)]"
                            : "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        }`}
                      >
                        {row.tag}
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--fg-muted)]">
                      {row.desc}
                    </p>
                  </div>

                  {isFrames && onOpenWidgetFrames && (
                    <button
                      type="button"
                      onClick={() => {
                        onPerkInteract?.();
                        onOpenWidgetFrames();
                      }}
                      aria-label="Đổi khung viền widget"
                      title="Đổi khung viền widget"
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--fg-muted)] transition-all duration-200 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)] cursor-pointer"
                    >
                      <ArrowUpRight size={16} weight="bold" />
                    </button>
                  )}
                </div>
              );

              return (
                <div
                  key={row.index}
                  className="transition-transform duration-200 hover:translate-x-1"
                >
                  {content}
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5">
          <GoldPassCard3D season={season} onFlip={onPerkInteract} />
        </div>
      </div>
    </section>
  );
}
