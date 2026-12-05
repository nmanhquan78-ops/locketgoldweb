"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  CrownSimple,
  PaperPlaneTilt,
  QrCode,
  ShieldCheck,
  UserCircle,
} from "@phosphor-icons/react";
import { LocketLogoMark, SpotifyLogoMark } from "./BrandMarks";

interface StepStageVisualProps {
  activeStep: number;
}

export function StepStageVisual({ activeStep }: StepStageVisualProps) {
  return (
    <div className="double-bezel mt-7 overflow-hidden">
      <div className="double-bezel-core relative flex h-[184px] items-center justify-center overflow-hidden px-5 py-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 0%, rgba(245, 196, 61, 0.14), transparent 68%)",
          }}
        />

        <AnimatePresence mode="wait">
          {activeStep === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex w-full items-center justify-center gap-3"
            >
              <div className="flex flex-1 items-center gap-3 rounded-[16px] border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3">
                <LocketLogoMark size={36} className="shrink-0" />
                <div className="min-w-0">
                  <p className="truncate font-display text-xs font-bold text-[var(--fg)]">
                    Locket Gold
                  </p>
                  <p className="font-mono-num text-[11px] font-semibold text-[var(--accent)]">
                    35k / 85k
                  </p>
                </div>
              </div>
              <div className="flex flex-1 items-center gap-3 rounded-[16px] border border-[var(--spotify-border)] bg-[var(--spotify-soft)] p-3">
                <SpotifyLogoMark size={34} className="shrink-0" />
                <div className="min-w-0">
                  <p className="truncate font-display text-xs font-bold text-[var(--fg)]">
                    Spotify
                  </p>
                  <p className="font-mono-num text-[11px] font-semibold text-[var(--spotify)]">
                    FREE trong DNS
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {activeStep === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-[290px] space-y-2.5"
            >
              <div className="flex items-center gap-2.5 rounded-[14px] border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2.5">
                <UserCircle size={18} weight="duotone" className="text-[var(--accent)]" />
                <span className="font-mono-num text-xs text-[var(--fg)]">
                  locket.cam/ten-cua-ban
                </span>
              </div>
              <div className="flex items-center justify-between rounded-[12px] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--accent)]">
                  <ShieldCheck size={14} weight="fill" />
                  Không cần mật khẩu
                </span>
                <span className="font-mono-num text-[10px] text-[var(--fg-muted)]">
                  0 iCloud
                </span>
              </div>
            </motion.div>
          )}

          {activeStep === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex items-center gap-4"
            >
              <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-[18px] border border-[var(--accent-border)] bg-[var(--bg)]">
                <QrCode size={62} weight="duotone" className="text-[var(--fg)]" />
                <div
                  aria-hidden="true"
                  className="qr-scan-beam absolute inset-x-2 h-[2px] rounded-full bg-[var(--accent)] shadow-[0_0_12px_rgba(245,196,61,0.95)]"
                />
              </div>
              <div className="space-y-1">
                <p className="font-mono-num text-[10px] uppercase tracking-[0.14em] text-[var(--accent)]">
                  SePay VietQR · MB Bank
                </p>
                <p className="font-display text-sm font-bold text-[var(--fg)]">
                  Tự điền số tiền &amp; nội dung
                </p>
                <p className="font-mono-num text-[11px] text-[var(--fg-muted)]">
                  Quét 3 giây xong ngay
                </p>
              </div>
            </motion.div>
          )}

          {activeStep === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex items-center gap-4"
            >
              <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                <PaperPlaneTilt size={26} weight="duotone" />
              </div>
              <div>
                <p className="font-mono-num text-[10px] uppercase tracking-[0.14em] text-[var(--ok)]">
                  Xử lý tức thì
                </p>
                <p className="font-display text-sm font-bold text-[var(--fg)]">
                  Xuất hồ sơ DNS &amp; báo Telegram
                </p>
                <p className="font-mono-num text-[11px] text-[var(--fg-muted)]">
                  Đối soát tự động 24/7
                </p>
              </div>
            </motion.div>
          )}

          {activeStep === 5 && (
            <motion.div
              key="step-5"
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex items-center gap-4"
            >
              <div className="relative flex h-16 w-16 items-center justify-center">
                <span
                  aria-hidden="true"
                  className="gold-ripple absolute inset-0 rounded-[20px] border-2 border-[var(--accent)]"
                />
                <LocketLogoMark size={52} className="relative z-10" />
                <span className="absolute -bottom-1 -right-1 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--ok)] text-[var(--accent-fg)] ring-2 ring-[var(--surface)]">
                  <Check size={13} weight="bold" />
                </span>
              </div>
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-2.5 py-0.5 font-mono-num text-[10px] font-bold uppercase text-[var(--accent-fg)]">
                  <CrownSimple size={11} weight="fill" />
                  Đã lên Gold
                </span>
                <p className="mt-1.5 font-display text-sm font-bold text-[var(--fg)]">
                  QR cài Safari &amp; FREE Spotify DNS
                </p>
                <p className="font-mono-num text-[11px] text-[var(--fg-muted)]">
                  Cài nhanh 1 chạm trên iPhone
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
