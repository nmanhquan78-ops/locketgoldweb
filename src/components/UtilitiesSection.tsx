"use client";

import {
  ArrowUpRight,
  ArrowsClockwise,
  ChatCircleDots,
  Compass,
  ShieldCheck,
  Sparkle,
} from "@phosphor-icons/react";
import { CONTACT_CONFIG } from "@/lib/config";

interface UtilitiesSectionProps {
  onOpenReinstallDns: () => void;
  onOpenWidgetFrames?: () => void;
  onOpenInstallGuide?: () => void;
}

export function UtilitiesSection({
  onOpenReinstallDns,
  onOpenWidgetFrames,
  onOpenInstallGuide,
}: UtilitiesSectionProps) {
  return (
    <section
      id="tien-ich"
      aria-labelledby="tien-ich-title"
      className="relative z-10 mt-10 scroll-mt-20"
    >
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-num text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
            Tiện ích đi kèm
          </p>
          <h3
            id="tien-ich-title"
            className="font-display mt-1 text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[var(--fg)]"
          >
            Quản lý nhanh sau khi nâng cấp
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <button
          type="button"
          onClick={onOpenReinstallDns}
          className="group flex min-h-[104px] items-start gap-3.5 rounded-[20px] border border-[var(--spotify-border)] bg-[var(--spotify-soft)] p-4 text-left transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--surface)] text-[var(--spotify)]">
            <ArrowsClockwise size={20} weight="bold" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-sm sm:text-base font-bold text-[var(--fg)]">
                Cài lại DNS
              </span>
              <ArrowUpRight
                size={15}
                weight="bold"
                className="shrink-0 text-[var(--spotify)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
              Lấy lại link &amp; mã QR cài hồ sơ Safari bất cứ lúc nào khi đổi máy hoặc mất hồ sơ.
            </p>
          </div>
        </button>

        {onOpenWidgetFrames && (
          <button
            type="button"
            onClick={onOpenWidgetFrames}
            className="group flex min-h-[104px] items-start gap-3.5 rounded-[20px] border border-[var(--border-strong)] bg-[var(--surface)] p-4 text-left transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-border)] cursor-pointer"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
              <Sparkle size={20} weight="duotone" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm sm:text-base font-bold text-[var(--fg)]">
                  Đổi khung widget
                </span>
                <ArrowUpRight
                  size={15}
                  weight="bold"
                  className="shrink-0 text-[var(--fg-subtle)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
                />
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
                Gắn khung Noel, Tết, dễ thương &amp; Neon trực tiếp cho widget Locket.
              </p>
            </div>
          </button>
        )}

        {onOpenInstallGuide && (
          <button
            type="button"
            onClick={onOpenInstallGuide}
            className="group flex min-h-[104px] items-start gap-3.5 rounded-[20px] border border-[var(--border-strong)] bg-[var(--surface)] p-4 text-left transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-border)] cursor-pointer"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]">
              <Compass size={20} weight="duotone" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm sm:text-base font-bold text-[var(--fg)]">
                  Hướng dẫn Safari
                </span>
                <ArrowUpRight
                  size={15}
                  weight="bold"
                  className="shrink-0 text-[var(--fg-subtle)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
                />
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
                4 bước cài đặt trong 1 phút &amp; cách xử lý nhanh khi chưa lên Gold.
              </p>
            </div>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenReinstallDns}
          className="group flex min-h-[104px] items-start gap-3.5 rounded-[20px] border border-[var(--border-strong)] bg-[var(--surface)] p-4 text-left transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-border)] cursor-pointer"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[var(--border)] bg-[var(--bg)] text-[var(--accent)]">
            <ShieldCheck size={20} weight="duotone" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-sm sm:text-base font-bold text-[var(--fg)]">
                Kiểm tra gói &amp; hạn
              </span>
              <ArrowUpRight
                size={15}
                weight="bold"
                className="shrink-0 text-[var(--fg-subtle)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
              />
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
              Tra cứu trạng thái Locket Gold, tên gói và ngày hết hạn bằng username.
            </p>
          </div>
        </button>

        <a
          href={CONTACT_CONFIG.zaloUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex min-h-[104px] items-start gap-3.5 rounded-[20px] border border-[var(--border-strong)] bg-[var(--surface)] p-4 text-left transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-border)] sm:col-span-2 lg:col-span-2"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
            <ChatCircleDots size={20} weight="duotone" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-sm sm:text-base font-bold text-[var(--fg)]">
                Hỗ trợ Zalo {CONTACT_CONFIG.zaloPhone}
              </span>
              <ArrowUpRight
                size={15}
                weight="bold"
                className="shrink-0 text-[var(--fg-subtle)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
              />
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
              Cần cấp lại hồ sơ tay, kiểm tra giao dịch SePay hoặc hỗ trợ bật tin cậy chứng chỉ trên iPhone — nhắn Zalo shop hỗ trợ ngay.
            </p>
          </div>
        </a>
      </div>
    </section>
  );
}
