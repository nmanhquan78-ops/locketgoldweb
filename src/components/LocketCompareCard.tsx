"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  CrownSimple,
  Image as ImageIcon,
  LockSimple,
  Prohibit,
} from "@phosphor-icons/react";
import {
  LocketLogoMark,
  SpotifyLogoMark,
  YouTubeNoAdMark,
} from "./BrandMarks";

export function LocketCompareCard() {
  const [mode, setMode] = useState<"gold" | "free">("gold");
  const isGold = mode === "gold";

  return (
    <div data-dog-poi="compare-card" className="double-bezel-gold h-full">
      <div className="double-bezel-core relative flex h-full flex-col justify-between overflow-hidden p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full blur-3xl transition-opacity duration-500"
          style={{
            opacity: isGold ? 0.9 : 0.12,
            background:
              "radial-gradient(circle, rgba(245, 196, 61, 0.24) 0%, transparent 72%)",
          }}
        />

        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2.5">
              <LocketLogoMark
                size={34}
                className={`shrink-0 transition-[filter,transform] duration-500 ${
                  isGold ? "grayscale-0 scale-100" : "grayscale opacity-50 scale-95"
                }`}
              />
              <div className="min-w-0">
                <p className="font-mono-num whitespace-nowrap text-[10px] uppercase tracking-[0.14em] text-[var(--accent)]">
                  So sánh nhanh
                </p>
                <h3 className="font-display text-balance text-lg sm:text-xl font-bold tracking-[-0.02em] text-[var(--fg)]">
                  Không cài app thứ ba
                </h3>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="So sánh bản thường và Locket Gold"
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] p-1"
            >
              {(
                [
                  { id: "free", label: "Thường" },
                  { id: "gold", label: "Gold" },
                ] as const
              ).map((tab) => {
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setMode(tab.id)}
                    className={`relative min-h-[44px] whitespace-nowrap rounded-full px-4 text-xs font-semibold transition-colors duration-200 cursor-pointer ${
                      active
                        ? "text-[var(--accent-fg)]"
                        : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="compareModePill"
                        transition={{
                          type: "spring",
                          stiffness: 440,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full bg-[var(--accent)]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-3.5 text-sm leading-relaxed text-[var(--fg-muted)]">
            Dùng trực tiếp ứng dụng Locket và Spotify gốc tải từ App Store trên
            iPhone (chỉ hỗ trợ iOS, không hỗ trợ Android).
          </p>
        </div>

        {/* Live Interactive Mini Locket Preview Box */}
        <div className="relative z-10 mt-6 rounded-[20px] border border-[var(--border)] bg-[var(--bg)]/90 p-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`relative flex h-12 w-12 items-center justify-center rounded-[15px] border transition-colors duration-300 ${
                      isGold
                        ? "border-[var(--accent-border)] bg-[var(--accent-soft)]"
                        : "border-[var(--border)] bg-[var(--surface-raised)]"
                    }`}
                  >
                    <LocketLogoMark
                      size={32}
                      className={isGold ? "" : "grayscale opacity-45"}
                    />
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-[var(--fg)]">
                      {isGold ? "Locket Gold Chính Chủ" : "Locket Bản Thường"}
                    </p>
                    <p className="font-mono-num text-[11px] text-[var(--fg-muted)]">
                      {isGold
                        ? "App Store gốc · Chỉ hỗ trợ iOS"
                        : "Giới hạn tính năng cơ bản"}
                    </p>
                  </div>
                </div>

                {isGold ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-2.5 py-1 font-mono-num text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--accent-fg)]">
                    <CrownSimple size={11} weight="fill" />
                    Gold
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-raised)] px-2.5 py-1 font-mono-num text-[10px] text-[var(--fg-subtle)]">
                    <LockSimple size={11} weight="regular" />
                    Cơ bản
                  </span>
                )}
              </div>

              <ul className="mt-4 space-y-2.5 border-t border-[var(--border)] pt-4 text-xs sm:text-[13px]">
                {[
                  {
                    goldText: "Đăng ảnh thư viện HD, quay video dài hơn",
                    freeText: "Chỉ chụp trực tiếp, giới hạn ảnh thư viện",
                  },
                  {
                    goldText: "Huy hiệu Gold & đổi biểu tượng ứng dụng vàng",
                    freeText: "Không có huy hiệu Gold & biểu tượng riêng",
                  },
                  {
                    goldText:
                      "FREE Spotify Premium + YouTube No-Ad trong hồ sơ DNS",
                    freeText: "Không kèm FREE Spotify DNS hay YouTube No-Ad",
                  },
                ].map((row) => (
                  <li
                    key={row.goldText}
                    className="flex items-start gap-2.5 text-[var(--fg-muted)]"
                  >
                    {isGold ? (
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                        <Check size={10} weight="bold" />
                      </span>
                    ) : (
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white/[0.05] text-[var(--fg-subtle)]">
                        <Prohibit size={10} weight="bold" />
                      </span>
                    )}
                    <span className={isGold ? "text-[var(--fg)]/90" : "text-[var(--fg-subtle)]"}>
                      {isGold ? row.goldText : row.freeText}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex items-center justify-between rounded-[14px] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <ImageIcon
                    size={15}
                    weight="duotone"
                    className={isGold ? "text-[var(--accent)]" : "text-[var(--fg-subtle)]"}
                  />
                  <span className="font-mono-num text-[11px] text-[var(--fg-muted)]">
                    {isGold ? "Combo 3 ứng dụng chính chủ" : "Bấm Gold để xem đặc quyền"}
                  </span>
                </div>
                <div className="flex items-center -space-x-1.5">
                  <LocketLogoMark
                    size={22}
                    className={`rounded-[6px] ring-2 ring-[var(--surface)] ${isGold ? "" : "grayscale opacity-40"}`}
                  />
                  <SpotifyLogoMark
                    size={22}
                    className={`rounded-full ring-2 ring-[var(--surface)] ${isGold ? "" : "grayscale opacity-40"}`}
                  />
                  <YouTubeNoAdMark
                    size={22}
                    className={`rounded-[6px] ring-2 ring-[var(--surface)] ${isGold ? "" : "grayscale opacity-40"}`}
                  />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
