"use client";

/*
 * Minimal Editorial Footer adapted from MotionSites Stark Minimal Footer
 * paired with calligraphic stroke-dashoffset handwriting signature from CodeFronts (kf-20 MIT).
 */

import { DiscordLogo, GithubLogo } from "@phosphor-icons/react";
import { CONTACT_CONFIG } from "@/lib/config";
import { LocketLogoMark } from "./BrandMarks";

export function Footer() {
  return (
    <footer
      id="footer"
      className="mx-auto mt-20 sm:mt-28 lg:mt-32 w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 pb-10"
    >
      <div className="border-t border-[var(--border)] pt-10 sm:pt-12">
        {/* Top Row: Brand left, Official Contact links right */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2.5">
              <LocketLogoMark size={26} className="shrink-0" />
              <span className="font-display text-lg font-extrabold tracking-[-0.02em] text-[var(--fg)]">
                LocketChill
              </span>
            </div>
            <p className="mt-2 max-w-sm text-sm text-[var(--fg-muted)]">
              Nâng cấp Locket Gold chính chủ, kèm FREE Spotify Premium &amp;
              YouTube No-Ad trong hồ sơ DNS.
            </p>

            {/* Flowing animated handwriting signature directly below brand */}
            <div
              className="signature-wrap mt-4 inline-flex flex-col items-start gap-1 select-none"
              aria-label="Chữ ký LocketChill"
            >
              <svg
                viewBox="0 0 260 66"
                className="h-12 w-48 overflow-visible text-[var(--accent)]"
                aria-hidden="true"
              >
                <path
                  className="signature-path"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  d="M12,44 C20,16 32,8 28,36 C25,52 16,56 36,36 C50,22 60,18 54,38 C49,54 68,48 78,28 C84,16 74,48 92,38 C102,32 108,22 106,42 C104,54 126,22 134,12 C136,24 122,48 140,42 C152,38 158,24 170,28 C178,31 168,45 184,36 C204,24 226,20 248,16"
                />
                <path
                  className="signature-path"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  style={{ animationDelay: "0.45s", opacity: 0.72 }}
                  d="M28,56 C78,49 148,47 232,51"
                />
              </svg>
              <span className="font-mono-num text-[10px] tracking-[0.14em] uppercase text-[var(--fg-subtle)]">
                LocketChill · Thiết kế &amp; vận hành
              </span>
            </div>
          </div>

          <nav
            aria-label="Liên hệ chính thức"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm"
          >
            <a
              href={CONTACT_CONFIG.zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center font-medium text-[var(--fg-muted)] transition-colors duration-200 hover:text-[var(--accent)]"
            >
              Zalo {CONTACT_CONFIG.zaloPhone}
            </a>
            <a
              href={CONTACT_CONFIG.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center font-medium text-[var(--fg-muted)] transition-colors duration-200 hover:text-[var(--fg)]"
            >
              Facebook
            </a>
            <a
              href={CONTACT_CONFIG.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center font-medium text-[var(--fg-muted)] transition-colors duration-200 hover:text-[var(--fg)]"
            >
              TikTok
            </a>
          </nav>
        </div>

        {/* Bottom Row: Copyright left, Design By Bas + Discord/GitHub right */}
        <div
          data-dog-poi="footer-credit"
          className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-5"
        >
          <p className="text-xs whitespace-nowrap text-[var(--fg-subtle)]">
            © 2026 LocketChill
          </p>

          <div className="flex items-center gap-1 text-[11px] whitespace-nowrap text-[var(--fg-subtle)]">
            <a
              href="https://github.com/broamstuck-cybr"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center px-1.5 text-[11px] text-[var(--fg-subtle)] transition-colors duration-200 hover:text-[var(--fg-muted)]"
            >
              Design By Bas
            </a>
            <a
              href={CONTACT_CONFIG.discordCreditUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Discord"
              title="Discord"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[var(--fg-subtle)] transition-colors duration-200 hover:text-[var(--fg-muted)]"
            >
              <DiscordLogo size={14} weight="regular" />
            </a>
            <a
              href="https://github.com/broamstuck-cybr"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              title="GitHub"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[var(--fg-subtle)] transition-colors duration-200 hover:text-[var(--fg-muted)]"
            >
              <GithubLogo size={14} weight="regular" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
