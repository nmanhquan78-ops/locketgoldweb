"use client";

/*
 * Editorial Footer pairing clean contact credits with the oversized
 * F-Forum bottom cursive signature directly below "Design By Bas".
 */

import { DiscordLogo, GithubLogo } from "@phosphor-icons/react";
import { CONTACT_CONFIG } from "@/lib/config";
import { LocketLogoMark } from "./BrandMarks";

export function Footer() {
  return (
    <footer
      id="footer"
      className="mx-auto mt-16 sm:mt-24 w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 pb-6"
    >
      <div className="border-t border-[var(--border)] pt-10 sm:pt-12">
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

        {/* Credits Row: Design By Bas + Social Icons */}
        <div
          data-dog-poi="footer-credit"
          className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-5"
        >
          <p className="text-xs whitespace-nowrap text-[var(--fg-subtle)]">
            © 2026 LocketChill
          </p>

          <div className="flex items-center gap-1 text-xs whitespace-nowrap text-[var(--fg-muted)]">
            <a
              href="https://github.com/broamstuck-cybr"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center px-2 font-semibold text-[var(--fg-muted)] transition-colors duration-200 hover:text-[var(--accent)]"
            >
              Design By Bas
            </a>
            <a
              href={CONTACT_CONFIG.discordCreditUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Discord"
              title="Discord"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[var(--fg-muted)] transition-colors duration-200 hover:text-[var(--fg)]"
            >
              <DiscordLogo size={15} weight="regular" />
            </a>
            <a
              href="https://github.com/broamstuck-cybr"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              title="GitHub"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[var(--fg-muted)] transition-colors duration-200 hover:text-[var(--fg)]"
            >
              <GithubLogo size={15} weight="regular" />
            </a>
          </div>
        </div>

        {/* Oversized Bottom Expressive Signature Below Design By Bas (F-Forum Style) */}
        <div className="foot__graffiti" aria-label="Chữ ký LocketChill">
          <div className="foot__sig">
            <span className="foot__sigText">LocketChill</span>
            <svg
              className="foot__sigFlourish"
              viewBox="0 0 1200 76"
              fill="none"
              aria-hidden="true"
              preserveAspectRatio="none"
            >
              <path
                className="foot__sigPath"
                d="M 10 50 C 310 68, 760 12, 1148 24 C 980 38, 690 54, 420 58 C 720 44, 980 34, 1126 44"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                className="foot__sigStar"
                d="M1164 10 L1168 20 L1178 24 L1168 28 L1164 38 L1160 28 L1150 24 L1160 20 Z"
                fill="currentColor"
              />
            </svg>
          </div>
        </div>
      </div>
    </footer>
  );
}
