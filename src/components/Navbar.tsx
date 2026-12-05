"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  DiscordLogo,
  FlowerLotus,
  Ghost,
  GithubLogo,
  List,
  ShoppingBag,
  Snowflake,
  X,
} from "@phosphor-icons/react";
import { CONTACT_CONFIG } from "@/lib/config";
import type { SeasonId } from "@/lib/season";
import { LocketLogoMark } from "./BrandMarks";
import { SeasonalNavbarGarland } from "./SeasonEffects";
import { useSmoothScroll } from "./SmoothScrollProvider";

const NAV_LINKS = [
  { href: "#cau-chuyen", id: "cau-chuyen", label: "Câu chuyện" },
  { href: "#quyen-loi", id: "quyen-loi", label: "Quyền lợi" },
  { href: "#bang-gia", id: "bang-gia", label: "Bảng giá" },
  { href: "#danh-gia", id: "danh-gia", label: "Đánh giá" },
] as const;

interface NavbarProps {
  cartCount: number;
  season: SeasonId;
  onOpenCart: () => void;
}

export function Navbar({ cartCount, season, onOpenCart }: NavbarProps) {
  const { scrollTo, activeChapter } = useSmoothScroll();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    setMenuOpen(false);
    scrollTo(href);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 h-16 transition-[background-color,border-color] duration-300 ${
          scrolled || menuOpen
            ? "border-b border-[var(--border)] bg-[var(--surface-glass)] backdrop-blur-[18px]"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-4 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr] lg:px-8">
          {/* Left: Brand */}
          <div className="flex items-center">
            <a
              href="#hero"
              onClick={(e) => handleLinkClick(e, "#hero")}
              className="inline-flex min-h-[44px] items-center gap-2.5 text-[var(--fg)] focus-visible:rounded-lg"
            >
              <LocketLogoMark
                size={26}
                className="shrink-0 shadow-[0_4px_14px_-4px_rgba(245,196,61,0.55)]"
              />
              <span className="font-display text-base font-extrabold tracking-[-0.02em]">
                LocketChill
              </span>
              {season === "christmas" && (
                <Snowflake
                  size={15}
                  weight="fill"
                  aria-hidden="true"
                  className="text-[var(--accent)]"
                />
              )}
              {season === "tet" && (
                <FlowerLotus
                  size={15}
                  weight="fill"
                  aria-hidden="true"
                  className="text-[var(--accent)]"
                />
              )}
              {season === "halloween" && (
                <Ghost
                  size={15}
                  weight="fill"
                  aria-hidden="true"
                  className="text-[var(--accent)]"
                />
              )}
            </a>
          </div>

          {/* Center: 4 Chapter Links (Desktop) */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-1"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeChapter === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className={`inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? "text-[var(--accent)]"
                      : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Right: Subtle Design By Icons + Cart Icon + Mobile Menu Icon */}
          <div className="flex items-center justify-end gap-1.5">
            <div className="hidden lg:inline-flex items-center gap-0.5 rounded-full border border-[var(--border)] bg-[var(--surface)]/75 pl-3 pr-1 mr-1 text-[11px] whitespace-nowrap text-[var(--fg-subtle)]">
              <span>Design by :</span>
              <a
                href={CONTACT_CONFIG.githubCreditUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub tác giả"
                title="GitHub"
                className="inline-flex h-11 w-9 items-center justify-center rounded-full text-[var(--fg-muted)] transition-colors duration-200 hover:text-[var(--fg)]"
              >
                <GithubLogo size={15} weight="fill" />
              </a>
              <a
                href={CONTACT_CONFIG.discordCreditUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Discord tác giả"
                title="Discord"
                className="inline-flex h-11 w-9 items-center justify-center rounded-full text-[var(--fg-muted)] transition-colors duration-200 hover:text-[var(--fg)]"
              >
                <DiscordLogo size={15} weight="fill" />
              </a>
            </div>

            <button
              type="button"
              data-dog-poi="cart-btn"
              onClick={onOpenCart}
              aria-label="Mở giỏ hàng"
              title="Giỏ hàng"
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] transition-[border-color,color,transform] duration-200 hover:border-[var(--accent-border)] hover:text-[var(--accent)] active:scale-95 cursor-pointer"
            >
              <ShoppingBag size={20} weight="regular" />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 520, damping: 24 }}
                    className="font-mono-num absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[11px] font-bold text-[var(--accent-fg)]"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              title={menuOpen ? "Đóng" : "Menu"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] transition-[border-color,color] duration-200 hover:border-[var(--border-strong)] md:hidden cursor-pointer"
            >
              {menuOpen ? (
                <X size={20} weight="regular" />
              ) : (
                <List size={20} weight="regular" />
              )}
            </button>
          </div>
        </div>
      </header>

      <SeasonalNavbarGarland season={season} />

      {/* Compact Mobile Navigation Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-16 z-40 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-4 shadow-[var(--shadow-stage)] md:hidden"
          >
            <nav aria-label="Điều hướng di động" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const isActive = activeChapter === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.href)}
                    className={`flex min-h-[48px] items-center justify-between rounded-[12px] px-4 text-base font-medium transition-colors duration-200 ${
                      isActive
                        ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "text-[var(--fg)] hover:bg-[var(--surface-raised)]"
                    }`}
                  >
                    <span>{link.label}</span>
                  </a>
                );
              })}
              <div className="mt-2 flex items-center justify-between border-t border-[var(--border)] px-4 pt-3 text-xs text-[var(--fg-subtle)]">
                <span>Design by :</span>
                <div className="flex items-center gap-1">
                  <a
                    href={CONTACT_CONFIG.githubCreditUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub tác giả"
                    title="GitHub"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--fg-muted)] transition-colors duration-200 hover:text-[var(--fg)]"
                  >
                    <GithubLogo size={17} weight="fill" />
                  </a>
                  <a
                    href={CONTACT_CONFIG.discordCreditUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Discord tác giả"
                    title="Discord"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--fg-muted)] transition-colors duration-200 hover:text-[var(--fg)]"
                  >
                    <DiscordLogo size={17} weight="fill" />
                  </a>
                </div>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
