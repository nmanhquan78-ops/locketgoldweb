"use client";

/*
 * Minimal Footer adapted from MotionSites Stark Minimal Footer & PinUI Synais Footer.
 */

import { DiscordLogo, GithubLogo } from "@phosphor-icons/react";
import { CONTACT_CONFIG } from "@/lib/config";
import { LocketLogoMark } from "./BrandMarks";

export function Footer() {
  return (
    <footer
      id="footer"
      className="mx-auto mt-20 sm:mt-28 lg:mt-32 w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 pb-8"
    >
      <div className="border-t border-[var(--border)] pt-10 sm:pt-12">
        {/* Top Row: Brand left, Real Contact links right */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2.5">
              <LocketLogoMark size={24} className="shrink-0" />
              <span className="font-display text-base font-bold tracking-[-0.02em] text-[var(--fg)]">
                LocketChill
              </span>
            </div>
            <p className="mt-2 text-sm text-[var(--fg-muted)]">
              Nâng cấp Locket Gold &amp; Spotify Premium chính chủ.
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

        {/* Bottom Row: Copyright left, Subtle Design By Bas + Discord/GitHub right */}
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
