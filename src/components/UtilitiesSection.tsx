"use client";

import {
  ArrowUpRight,
  LockSimple,
  Sparkle,
} from "@phosphor-icons/react";
import { LocketLogoMark, SpotifyLogoMark } from "./BrandMarks";

interface UtilitiesSectionProps {
  onOpenReinstallDns: () => void;
  onOpenWidgetFrames?: () => void;
  onOpenInstallGuide?: () => void;
}

type DnsUtilityId =
  | "locket"
  | "spotify"
  | "youtube"
  | "duolingo"
  | "soundcloud"
  | "wink"
  | "camscanner"
  | "truecaller";

interface DnsUtilityItem {
  id: DnsUtilityId;
  name: string;
  subtitle: string;
  locked?: boolean;
}

const DNS_UTILITIES: readonly DnsUtilityItem[] = [
  { id: "locket", name: "Locket Gold", subtitle: "VIP & Khung · Luôn bật", locked: true },
  { id: "spotify", name: "Spotify", subtitle: "Premium" },
  { id: "youtube", name: "YouTube", subtitle: "No Ads & PiP" },
  { id: "duolingo", name: "Duolingo", subtitle: "Super / Max" },
  { id: "soundcloud", name: "SoundCloud", subtitle: "Go+" },
  { id: "wink", name: "Wink Video VIP", subtitle: "VIP" },
  { id: "camscanner", name: "CamScanner SVIP", subtitle: "SVIP" },
  { id: "truecaller", name: "Truecaller Gold", subtitle: "Gold Family" },
] as const;

function UtilityIcon({ id }: { id: DnsUtilityId }) {
  switch (id) {
    case "locket":
      return <LocketLogoMark size={36} className="shrink-0 rounded-[10px]" />;
    case "spotify":
      return <SpotifyLogoMark size={36} className="shrink-0" />;
    case "youtube":
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#E53935] text-white">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
            <path d="M9.5 7.5v9l7-4.5-7-4.5Z" />
          </svg>
        </span>
      );
    case "duolingo":
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#58CC02] text-white">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <circle cx="9.2" cy="11.2" r="2.6" fill="#FFFFFF" />
            <circle cx="14.8" cy="11.2" r="2.6" fill="#FFFFFF" />
            <circle cx="9.6" cy="11.2" r="1.15" fill="#1E293B" />
            <circle cx="14.4" cy="11.2" r="1.15" fill="#1E293B" />
            <path d="M10.4 14.5h3.2L12 16.9l-1.6-2.4Z" fill="#FFC800" />
          </svg>
        </span>
      );
    case "soundcloud":
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#FF5500] text-white">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
            <path d="M17.2 11.4c-.3 0-.6.05-.85.15a3.7 3.7 0 0 0-3.55-2.75c-.35 0-.7.05-1 .15v7.55h5.4a2.55 2.55 0 0 0 0-5.1ZM8.8 11.1v5.4h1.1V10.6a4 4 0 0 0-1.1.5Zm-2.1 1.6v3.8h1v-4.2c-.35.1-.7.25-1 .4Zm-2.1 1.4v2.4h1v-2.7c-.4.05-.7.15-1 .3Z" />
          </svg>
        </span>
      );
    case "wink":
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#E11D48] text-white">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M6.5 16V10.8a2.3 2.3 0 0 1 4.6 0V16m1.8-5.2a2.3 2.3 0 0 1 4.6 0V16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      );
    case "camscanner":
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#14B8A6] text-white">
          <span className="font-display text-[13px] font-extrabold tracking-[-0.04em]">
            CS
          </span>
        </span>
      );
    case "truecaller":
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#0284C7] text-white">
          <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="currentColor" aria-hidden="true">
            <path d="M7.6 4.8a1.6 1.6 0 0 1 2-.1l1.7 1.3a1.6 1.6 0 0 1 .5 1.9l-.6 1.5a11.2 11.2 0 0 0 3.4 3.4l1.5-.6a1.6 1.6 0 0 1 1.9.5l1.3 1.7a1.6 1.6 0 0 1-.1 2l-1.2 1.2a2.8 2.8 0 0 1-2.8.7A15.4 15.4 0 0 1 5.7 8.8a2.8 2.8 0 0 1 .7-2.8l1.2-1.2Z" />
          </svg>
        </span>
      );
  }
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
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-num text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
            Tiện ích đi kèm
          </p>
          <h3
            id="tien-ich-title"
            className="font-display mt-1 text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[var(--fg)]"
          >
            Tích hợp sẵn trong hồ sơ DNS
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-medium text-[var(--fg-muted)]">
            Đã có Gold?
          </span>
          <button
            type="button"
            onClick={onOpenReinstallDns}
            className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 text-xs sm:text-sm font-bold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] cursor-pointer"
          >
            Cài lại DNS
          </button>
        </div>
      </div>

      {/* Meitu VIP+ featured card matching reference image 1 */}
      <div className="mb-3 overflow-hidden rounded-[20px] border border-[#f5c7a9]/40 bg-[#171210]">
        <div
          className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6"
          style={{
            background:
              "linear-gradient(95deg, #FBC2A6 0%, #FDE3CE 48%, #FFF5EA 100%)",
          }}
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display text-xl sm:text-2xl font-extrabold tracking-[-0.04em] text-[#14100E]">
                meitu
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#14100E]/10 px-2 py-0.5 font-display text-sm font-extrabold tracking-[-0.02em] text-[#432412]">
                VIP+
              </span>
            </div>
            <p className="mt-0.5 font-mono-num text-xs font-semibold text-[#3C281C]/80">
              03/05/2099
            </p>
          </div>

          {onOpenInstallGuide ? (
            <button
              type="button"
              onClick={onOpenInstallGuide}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-full bg-[#241309] px-4 text-xs font-bold text-[#FFF7EE] transition-colors hover:bg-[#3A2112] cursor-pointer"
            >
              Xem thêm
            </button>
          ) : (
            <span className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-full bg-[#241309] px-4 text-xs font-bold text-[#FFF7EE]">
              Có sẵn
            </span>
          )}
        </div>
        <div className="flex items-center justify-between gap-3 px-5 py-2.5 text-xs font-medium text-[#EBD9CA] sm:px-6">
          <span>Tính năng cao cấp, thành phần và hiệu ứng AI</span>
          <ArrowUpRight size={14} weight="bold" className="shrink-0 text-[#FBC2A6]" />
        </div>
      </div>

      {/* 8 DNS utility toggle rows matching reference image 2 */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {DNS_UTILITIES.map((item) => (
          <div
            key={item.id}
            className="flex min-h-[68px] items-center justify-between gap-3 rounded-[16px] border border-[var(--border)] bg-[var(--surface)]/95 px-4 py-3"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <UtilityIcon id={item.id} />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="truncate font-display text-sm font-bold text-[var(--fg)]">
                    {item.name}
                  </p>
                  {item.locked && (
                    <LockSimple
                      size={13}
                      weight="bold"
                      className="shrink-0 text-[var(--accent)]"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <p className="truncate text-xs text-[var(--fg-muted)]">
                  {item.subtitle}
                </p>
              </div>
            </div>

            <span
              aria-hidden="true"
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${
                item.locked
                  ? "border-[var(--accent-border)] bg-[var(--accent-soft)]"
                  : "border-[var(--border-strong)] bg-[var(--fg)]/18"
              }`}
            >
              <span
                className={`h-4.5 w-4.5 rounded-full shadow-sm ${
                  item.locked
                    ? "translate-x-5 bg-[var(--accent)]"
                    : "translate-x-5 bg-white"
                }`}
              />
            </span>
          </div>
        ))}
      </div>

      {onOpenWidgetFrames && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={onOpenWidgetFrames}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-xs font-semibold text-[var(--fg)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)] cursor-pointer"
          >
            <Sparkle size={14} weight="duotone" className="text-[var(--accent)]" />
            <span>Đổi khung widget</span>
          </button>
        </div>
      )}
    </section>
  );
}
