"use client";

import { useState } from "react";
import { CaretDown, CaretUp } from "@phosphor-icons/react";

type SymbolicAccountId =
  | "gmail"
  | "muse-ai"
  | "chatgpt"
  | "elevenlabs"
  | "meitu"
  | "claude-api"
  | "codex-api"
  | "cursor-pro"
  | "vpn"
  | "minimax"
  | "higgsfield"
  | "grok"
  | "deepseek-api"
  | "adobe"
  | "windows-office"
  | "zoom-pro";

interface SymbolicAccountItem {
  id: SymbolicAccountId;
  name: string;
  category: string;
  priceText: string;
}

const SYMBOLIC_ACCOUNTS: readonly SymbolicAccountItem[] = [
  { id: "gmail", name: "Gmail", category: "Tài Nguyên", priceText: "30.000đ" },
  { id: "muse-ai", name: "Muse AI", category: "AI", priceText: "24.000đ" },
  { id: "chatgpt", name: "ChatGPT", category: "AI", priceText: "240.000đ" },
  { id: "elevenlabs", name: "ElevenLabs", category: "AI giọng nói & video", priceText: "72.000đ" },
  { id: "meitu", name: "Meitu", category: "Thiết kế", priceText: "84.000đ" },
  { id: "claude-api", name: "Claude API", category: "API AI", priceText: "35.000đ" },
  { id: "codex-api", name: "Codex API", category: "API AI", priceText: "30.000đ" },
  { id: "cursor-pro", name: "Cursor Pro", category: "Lập trình", priceText: "264.000đ" },
  { id: "vpn", name: "VPN", category: "VPN", priceText: "24.000đ" },
  { id: "minimax", name: "MiniMax", category: "AI giọng nói & video", priceText: "96.000đ" },
  { id: "higgsfield", name: "Higgsfield", category: "AI giọng nói & video", priceText: "36.000đ" },
  { id: "grok", name: "Grok", category: "AI", priceText: "42.000đ" },
  { id: "deepseek-api", name: "DeepSeek API", category: "API AI", priceText: "48.000đ" },
  { id: "adobe", name: "Adobe", category: "Thiết kế", priceText: "36.000đ" },
  { id: "windows-office", name: "Windows & Office", category: "Văn phòng", priceText: "96.000đ" },
  { id: "zoom-pro", name: "Zoom Pro", category: "Văn phòng", priceText: "60.000đ" },
] as const;

function AccountBrandIcon({ id }: { id: SymbolicAccountId }) {
  switch (id) {
    case "gmail":
      return (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#E5E7EB] text-[#111827]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M3 7.5V17a1.5 1.5 0 0 0 1.5 1.5H7V11l5 3.7L17 11v7.5h2.5A1.5 1.5 0 0 0 21 17V7.5L17.5 5 12 9.2 6.5 5 3 7.5Z" fill="currentColor" />
          </svg>
        </span>
      );
    case "muse-ai":
      return (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#E5E7EB] text-[#111827]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M4 16c1.4-4.8 3-7 4.2-7 1.2 0 1.4 3.4 2.2 3.4.9 0 2-4.6 3.5-4.6 1.3 0 1.6 4.8 2.6 4.8.9 0 1.8-2.3 3.5-4.6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      );
    case "chatgpt":
    case "codex-api":
      return (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[var(--border-strong)] bg-[#141418] text-[#E5E7EB]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
            <path d="M12 3.5a4.5 4.5 0 0 1 4 2.5m4.2 3.5a4.5 4.5 0 0 1-.8 4.7m-2.7 5.3a4.5 4.5 0 0 1-4.7.8M12 20.5a4.5 4.5 0 0 1-4-2.5M3.8 14.5a4.5 4.5 0 0 1 .8-4.7m2.7-5.3a4.5 4.5 0 0 1 4.7-.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </span>
      );
    case "elevenlabs":
      return (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[var(--border-strong)] bg-[#141418] text-[#E5E7EB]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <rect x="7" y="5" width="3.5" height="14" rx="1" fill="currentColor" />
            <rect x="13.5" y="5" width="3.5" height="14" rx="1" fill="currentColor" />
          </svg>
        </span>
      );
    case "meitu":
      return (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#3F3F46] text-[#F4F4F5]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.7" />
            <path d="M7.5 14.5V10l2.4 2.5L12.3 10v4.5m2.4-4.5h3m-1.5 0v4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      );
    case "claude-api":
      return (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#3F3F46] text-[#F4F4F5]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4M8.5 3.8l7 16.4M15.5 3.8l-7 16.4M3.8 8.5l16.4 7M3.8 15.5l16.4-7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </span>
      );
    case "cursor-pro":
      return (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[var(--border-strong)] bg-[#141418] text-[#E5E7EB]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M12 3 4.5 7.4v9.2L12 21l7.5-4.4V7.4L12 3Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M12 12V21M12 12l7.5-4.6M12 12 4.5 7.4" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </span>
      );
    case "vpn":
      return (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#3F3F46] text-[#F4F4F5]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M12 3.5 5 6.5v5.3c0 4.3 3 7.8 7 8.7 4-.9 7-4.4 7-8.7V6.5l-7-3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="m9.2 12 1.9 1.9 3.8-3.8" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      );
    case "minimax":
      return (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#E5E7EB] text-[#111827]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M4.5 14v-4m3 6V8m3 8V6m3 10V8m3 8V9m3 5v-4" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
          </svg>
        </span>
      );
    case "higgsfield":
      return (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#D4D4D8] text-[#111827]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M6.5 15.5c0-3.5 2-6.5 3.5-6.5s.8 6 2.5 6 2.4-6.5 4-6.5c1.3 0 1.7 3.8 1 6.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      );
    case "grok":
      return (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[var(--border-strong)] bg-[#141418] text-[#E5E7EB]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="6.5" stroke="currentColor" strokeWidth="2" />
            <path d="M5.5 18.5 18.5 5.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </span>
      );
    case "deepseek-api":
      return (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#E5E7EB] text-[#111827]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M4.5 13.5c1.2 3.2 4.3 5 8 5 4.2 0 7-2.6 7-6.3 0-2.6-1.7-4.7-4.1-4.7-1.7 0-2.8 1-3.3 2.4-.9-1.7-2.4-2.4-4-2.4-1.5 0-2.6.8-3.6 2 1 .4 1.8 1.2 2 2.4-.8-.3-1.4-.1-2 1.6Z" fill="currentColor" />
          </svg>
        </span>
      );
    case "adobe":
      return (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#3F3F46] text-[#F4F4F5]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M13.6 5H19v14l-5.4-14ZM10.4 5H5v14l5.4-14ZM12 10.2 15.4 19h-2.3l-1-2.7H9.8L12 10.2Z" fill="currentColor" />
          </svg>
        </span>
      );
    case "windows-office":
      return (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#E5E7EB] text-[#111827]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <rect x="4.5" y="4.5" width="6.5" height="6.5" rx="0.8" fill="currentColor" />
            <rect x="13" y="4.5" width="6.5" height="6.5" rx="0.8" fill="currentColor" />
            <rect x="4.5" y="13" width="6.5" height="6.5" rx="0.8" fill="currentColor" />
            <rect x="13" y="13" width="6.5" height="6.5" rx="0.8" fill="currentColor" />
          </svg>
        </span>
      );
    case "zoom-pro":
      return (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#3F3F46] text-[#F4F4F5]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <rect x="4" y="7.5" width="11" height="9" rx="2.2" fill="currentColor" />
            <path d="M16 10.2 20 8v8l-4-2.2v-3.6Z" fill="currentColor" />
          </svg>
        </span>
      );
  }
}

interface DigitalAccountsShelfProps {
  onNotify?: (msg: string) => void;
}

export function DigitalAccountsShelf({ onNotify }: DigitalAccountsShelfProps) {
  const [expanded, setExpanded] = useState(false);
  const visibleItems = expanded
    ? SYMBOLIC_ACCOUNTS
    : SYMBOLIC_ACCOUNTS.slice(0, 8);

  return (
    <div className="mt-10 rounded-[22px] border border-[var(--border)] bg-[var(--surface)]/55 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <p className="font-mono-num text-[11px] uppercase tracking-[0.14em] text-[var(--fg-subtle)]">
            Danh mục tài khoản khác
          </p>
          <h3 className="font-display mt-1 text-base sm:text-lg font-bold tracking-[-0.015em] text-[var(--fg-muted)]">
            Shop tài khoản tham khảo
          </h3>
        </div>
        <span className="font-mono-num rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-[11px] font-semibold text-[var(--fg-subtle)]">
          Tạm hết hàng
        </span>
      </div>

      <div className="mt-2 grid grid-cols-1 gap-x-8 md:grid-cols-2">
        {visibleItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() =>
              onNotify?.(`${item.name} tạm hết hàng — Nhắn Zalo để đặt trước`)
            }
            className="group flex w-full items-center justify-between gap-3 border-b border-[var(--border)]/70 py-3.5 text-left opacity-60 grayscale transition-opacity duration-200 hover:opacity-80 cursor-not-allowed"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <AccountBrandIcon id={item.id} />
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-[var(--fg-muted)]">
                  {item.name}
                </p>
                <p className="truncate text-xs text-[var(--fg-subtle)]">
                  {item.category}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="font-mono-num text-xs text-[var(--fg-subtle)] line-through">
                {item.priceText}
              </span>
              <span className="font-mono-num rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[10.5px] font-semibold text-[var(--fg-subtle)]">
                Hết hàng
              </span>
            </div>
          </button>
        ))}
      </div>

      <div className="mt-4 flex justify-center">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 text-xs font-semibold text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)] cursor-pointer"
        >
          <span>
            {expanded
              ? "Thu gọn"
              : `Xem thêm ${SYMBOLIC_ACCOUNTS.length - 8} sản phẩm`}
          </span>
          {expanded ? (
            <CaretUp size={14} weight="bold" />
          ) : (
            <CaretDown size={14} weight="bold" />
          )}
        </button>
      </div>
    </div>
  );
}
