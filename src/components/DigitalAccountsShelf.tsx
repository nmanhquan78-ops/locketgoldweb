"use client";

import { useState } from "react";
import { CaretDown, CaretUp } from "@phosphor-icons/react";

interface SymbolicAccountItem {
  id: string;
  name: string;
  category: string;
  priceText: string;
  monogram: string;
}

const SYMBOLIC_ACCOUNTS: readonly SymbolicAccountItem[] = [
  { id: "gmail", name: "Gmail", category: "Tài Nguyên", priceText: "30.000đ", monogram: "M" },
  { id: "muse-ai", name: "Muse AI", category: "AI", priceText: "24.000đ", monogram: "m" },
  { id: "chatgpt", name: "ChatGPT", category: "AI", priceText: "240.000đ", monogram: "G" },
  { id: "elevenlabs", name: "ElevenLabs", category: "AI giọng nói & video", priceText: "72.000đ", monogram: "II" },
  { id: "meitu", name: "Meitu", category: "Thiết kế", priceText: "84.000đ", monogram: "M" },
  { id: "claude-api", name: "Claude API", category: "API AI", priceText: "35.000đ", monogram: "*" },
  { id: "codex-api", name: "Codex API", category: "API AI", priceText: "30.000đ", monogram: "C" },
  { id: "cursor-pro", name: "Cursor Pro", category: "Lập trình", priceText: "264.000đ", monogram: "◇" },
  { id: "vpn", name: "VPN", category: "VPN", priceText: "24.000đ", monogram: "V" },
  { id: "minimax", name: "MiniMax", category: "AI giọng nói & video", priceText: "96.000đ", monogram: "≈" },
  { id: "higgsfield", name: "Higgsfield", category: "AI giọng nói & video", priceText: "36.000đ", monogram: "H" },
  { id: "grok", name: "Grok", category: "AI", priceText: "42.000đ", monogram: "Ø" },
  { id: "deepseek-api", name: "DeepSeek API", category: "API AI", priceText: "48.000đ", monogram: "D" },
  { id: "adobe", name: "Adobe", category: "Thiết kế", priceText: "36.000đ", monogram: "A" },
  { id: "windows-office", name: "Windows & Office", category: "Văn phòng", priceText: "96.000đ", monogram: "⊞" },
  { id: "zoom-pro", name: "Zoom Pro", category: "Văn phòng", priceText: "60.000đ", monogram: "Z" },
] as const;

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
            className="group flex w-full items-center justify-between gap-3 border-b border-[var(--border)]/70 py-3.5 text-left opacity-55 grayscale transition-opacity duration-200 hover:opacity-75 cursor-not-allowed"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[var(--border-strong)] bg-[var(--surface-raised)] font-display text-sm font-extrabold text-[var(--fg-muted)]"
              >
                {item.monogram}
              </span>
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
