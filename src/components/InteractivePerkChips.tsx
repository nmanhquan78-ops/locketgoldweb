"use client";

/*
 * 3D Tactile Pressed Chips adapted from PinUI components-chips
 */

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CrownSimple,
  Headphones,
  Image as ImageIcon,
  PlayCircle,
  Sparkle,
} from "@phosphor-icons/react";
import {
  LocketLogoMark,
  SpotifyLogoMark,
  YouTubeNoAdMark,
} from "./BrandMarks";

interface PerkChip {
  id: string;
  label: string;
  headline: string;
  detail: string;
  kind: "locket" | "spotify" | "youtube";
  icon: typeof CrownSimple;
}

const PERK_CHIPS: readonly PerkChip[] = [
  {
    id: "gold-badge",
    label: "Huy hiệu Gold",
    headline: "Biểu tượng Gold nổi bật ngay trên ảnh gửi bạn bè",
    detail: "Hiển thị chính chủ ngay trên Locket gốc, không cần cài app ngoài.",
    kind: "locket",
    icon: CrownSimple,
  },
  {
    id: "hd-library",
    label: "Ảnh thư viện HD",
    headline: "Chọn thẳng ảnh đẹp từ thư viện không bị nén mờ",
    detail: "Đăng ảnh cũ, ảnh chỉnh màu và quay video dài hơn ngay trên widget.",
    kind: "locket",
    icon: ImageIcon,
  },
  {
    id: "custom-icon",
    label: "Đổi icon vàng",
    headline: "Mở khóa bộ biểu tượng Locket Gold trên màn hình chính",
    detail: "Tùy biến icon app vàng ánh kim đồng bộ với huy hiệu tài khoản.",
    kind: "locket",
    icon: Sparkle,
  },
  {
    id: "spotify-gift",
    label: "Tặng Spotify",
    headline: "Mua Locket Gold tặng kèm Spotify Premium cùng thời hạn",
    detail: "Nghe nhạc không quảng cáo, tua bài thoải mái, tải nghe offline.",
    kind: "spotify",
    icon: Headphones,
  },
  {
    id: "yt-noad",
    label: "YouTube No-Ad",
    headline: "Xem YouTube sạch quảng cáo và phát nền khi tắt màn",
    detail: "Đi kèm sẵn trong mọi gói 1 Năm lẫn Vĩnh Viễn, không thu thêm phí.",
    kind: "youtube",
    icon: PlayCircle,
  },
] as const;

interface InteractivePerkChipsProps {
  onSelectPerk?: () => void;
}

export function InteractivePerkChips({ onSelectPerk }: InteractivePerkChipsProps) {
  const [selectedId, setSelectedId] = useState<string>(PERK_CHIPS[0].id);
  const current =
    PERK_CHIPS.find((c) => c.id === selectedId) ?? PERK_CHIPS[0];

  return (
    <div className="mt-7">
      <div
        role="tablist"
        aria-label="Khám phá đặc quyền"
        className="flex flex-wrap items-center gap-2.5"
      >
        {PERK_CHIPS.map((chip) => {
          const pressed = chip.id === selectedId;
          const Icon = chip.icon;
          const isGreen = chip.kind === "spotify";

          return (
            <button
              key={chip.id}
              type="button"
              role="tab"
              aria-selected={pressed}
              data-pressed={pressed}
              onClick={() => {
                setSelectedId(chip.id);
                onSelectPerk?.();
              }}
              className={`tactile-chip inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full border px-4 text-xs sm:text-[13px] font-medium cursor-pointer ${
                pressed
                  ? isGreen
                    ? "border-[var(--spotify-border)] bg-[var(--spotify-soft)] text-[var(--fg)]"
                    : "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
              }`}
            >
              <Icon
                size={15}
                weight={pressed ? "fill" : "regular"}
                className={
                  pressed
                    ? isGreen
                      ? "text-[var(--spotify)]"
                      : "text-[var(--accent)]"
                    : "text-[var(--fg-muted)]"
                }
              />
              <span>{chip.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 min-h-[82px] rounded-[18px] border border-[var(--border)] bg-[var(--surface)]/85 px-4 py-3.5">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-start gap-3.5"
          >
            <div className="mt-0.5 shrink-0">
              {current.kind === "spotify" ? (
                <SpotifyLogoMark size={30} />
              ) : current.kind === "youtube" ? (
                <YouTubeNoAdMark size={30} />
              ) : (
                <LocketLogoMark size={30} />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-[var(--fg)]">
                {current.headline}
              </p>
              <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-[var(--fg-muted)]">
                {current.detail}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
