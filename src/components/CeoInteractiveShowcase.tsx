"use client";

import { useState } from "react";
import {
  Confetti,
  CrownSimple,
  Eye,
  Images,
  MusicNotes,
  Sparkle,
} from "@phosphor-icons/react";
import { fireConfettiBurst } from "@/lib/confettiBurst";
import type { SeasonId } from "@/lib/season";

interface CeoInteractiveShowcaseProps {
  season: SeasonId;
  onOpenWidgetFrames?: () => void;
  onScrollToPricing: () => void;
  onPerkInteract?: () => void;
}

const STICKER_CARDS = [
  {
    id: "hd-upload",
    rot: "-2deg",
    title: "Ảnh nét căng 1080p",
    desc: "Gửi thẳng ảnh thư viện HD, không mờ vỡ.",
    icon: Images,
    accent: "gold",
  },
  {
    id: "visitor-peek",
    rot: "1.5deg",
    title: "Xem ai vừa ghé",
    desc: "Thấy ngay ai mới lướt qua Locket bạn.",
    icon: Eye,
    accent: "gold",
  },
  {
    id: "widget-frames",
    rot: "-1.2deg",
    title: "56 khung widget VIP",
    desc: "Kho viền Giáng Sinh, Tết, Neon đổi thẳng trên web.",
    icon: Sparkle,
    accent: "gold",
    action: "frames" as const,
  },
  {
    id: "spotify-dns",
    rot: "1.8deg",
    title: "FREE Spotify DNS",
    desc: "Tặng sẵn cùng YouTube không quảng cáo.",
    icon: MusicNotes,
    accent: "spotify",
  },
] as const;

export function CeoInteractiveShowcase({
  season,
  onOpenWidgetFrames,
  onScrollToPricing,
  onPerkInteract,
}: CeoInteractiveShowcaseProps) {
  const [flipped, setFlipped] = useState(false);

  const handleToggleCard = (e: React.MouseEvent<HTMLDivElement>) => {
    setFlipped((prev) => !prev);
    fireConfettiBurst(e.clientX, e.clientY, season);
    onPerkInteract?.();
  };

  return (
    <section
      id="quyen-loi"
      className="scroll-mt-20 pt-14 sm:pt-20 lg:pt-24"
    >
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-num text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
            Góc Chủ tịch Bas
          </p>
          <h2 className="font-display mt-2 text-balance text-[clamp(1.75rem,3.4vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--fg)]">
            Nâng Gold gọn trong 1 phút.
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={(e) => {
              fireConfettiBurst(e.clientX, e.clientY, season);
              onPerkInteract?.();
            }}
            className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 text-xs font-bold text-[var(--accent)] transition-transform active:scale-95 hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] cursor-pointer"
          >
            <Confetti size={16} weight="duotone" />
            <span>Tung pháo lễ hội</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
          {STICKER_CARDS.map((card) => {
            const Icon = card.icon;
            const isFrames = "action" in card && card.action === "frames";
            const isSpotify = card.accent === "spotify";

            return (
              <li
                key={card.id}
                style={{ ["--rot" as string]: card.rot }}
                className="sticker-card flex flex-col justify-between rounded-[22px] border border-[var(--border-strong)] bg-[var(--surface)] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl border ${
                      isSpotify
                        ? "border-[var(--spotify-border)] bg-[var(--spotify-soft)] text-[var(--spotify)]"
                        : "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    }`}
                  >
                    <Icon size={21} weight="duotone" />
                  </span>
                  {isFrames && onOpenWidgetFrames && (
                    <button
                      type="button"
                      onClick={onOpenWidgetFrames}
                      className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 text-[11px] font-bold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] cursor-pointer"
                    >
                      Mở thử
                    </button>
                  )}
                </div>

                <div className="mt-5">
                  <h3 className="font-display text-lg font-bold tracking-[-0.015em] text-[var(--fg)]">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--fg-muted)]">
                    {card.desc}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>

        <div
          className="gift-scene lg:col-span-5"
          onClick={handleToggleCard}
          role="button"
          tabIndex={0}
          aria-label="Lật thẻ đặc quyền Chủ tịch Bas"
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setFlipped((prev) => !prev);
            }
          }}
        >
          <div
            data-flipped={flipped}
            className="gift-card-3d h-full min-h-[268px] w-full cursor-pointer"
          >
            <div
              className="gift-face absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[26px] border border-[var(--accent-border)] p-6 shadow-[var(--shadow-gold)]"
              style={{
                background:
                  "radial-gradient(circle at 20% 20%, rgba(245,196,61,0.22), transparent 55%), linear-gradient(145deg, #15151B 0%, #0B0B0F 100%)",
              }}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 text-[11px] font-bold text-[var(--accent)]">
                  <CrownSimple size={14} weight="fill" />
                  <span>THẺ ĐẶC QUYỀN</span>
                </span>
                <span className="font-mono-num text-xs text-[var(--fg-muted)]">
                  Noel 2026
                </span>
              </div>

              <div>
                <p className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[var(--fg)]">
                  Locket Gold + Spotify
                </p>
                <p className="mt-2 text-sm text-[var(--fg-muted)]">
                  Không giữ mật khẩu · Không cài app lạ · Dùng thẳng trên iPhone.
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs font-semibold text-[var(--accent)]">
                <span>Chạm thẻ để lật bí mật Chủ tịch</span>
                <Sparkle size={16} weight="fill" />
              </div>
            </div>

            <div
              className="gift-face gift-face--back pointer-events-none absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[26px] border border-[var(--accent)] p-6 shadow-[var(--shadow-gold)]"
              style={{
                background:
                  "linear-gradient(145deg, #271E09 0%, #14120B 60%, #09090B 100%)",
              }}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-num text-xs font-bold uppercase tracking-widest text-[var(--accent)]">
                  Cam kết Bas
                </span>
                <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent-fg)]">
                  Từ 35.000đ
                </span>
              </div>

              <div className="space-y-2 text-sm text-[var(--fg)]">
                <p className="font-semibold">
                  1. Chọn gói 35k hoặc 85k · Nhập username Locket.
                </p>
                <p className="font-semibold">
                  2. Quét SePay là lên Gold + nhận ngay mã QR cài Safari DNS.
                </p>
              </div>

              {flipped ? (
                <div
                  className="pointer-events-auto flex flex-wrap items-center gap-2.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={onScrollToPricing}
                    className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--accent)] px-5 text-xs font-bold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] cursor-pointer"
                  >
                    Chọn gói ngay
                  </button>
                </div>
              ) : (
                <div className="text-xs font-semibold text-[var(--accent)]">
                  Mở khóa ngay trong 1 phút
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div
        role="separator"
        aria-hidden="true"
        className="mx-auto mt-12 flex w-full max-w-md items-center justify-center gap-4"
      >
        <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[var(--accent-border)]" />
        <span className="festive-sparkle" style={{ ["--spark-i" as string]: 0 }} />
        <span
          className="festive-sparkle h-4 w-4"
          style={{ ["--spark-i" as string]: 1 }}
        />
        <span className="festive-sparkle" style={{ ["--spark-i" as string]: 2 }} />
        <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[var(--accent-border)]" />
      </div>
    </section>
  );
}
