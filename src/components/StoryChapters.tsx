"use client";

/*
 * Storytelling Chapters (v3 Comprehensive Motion Edition)
 * Integrates 20 distinct verified resources from sourceofknowledgforai:
 * MotionSites (Velia, Animated Cards, Rocket Pricing, Stark Minimal Footer),
 * ThreeUI (aural-material-field, constellation-field, cross-beam),
 * PinUI (liquid-tabs, magnify, chips, copy-paste-pad, odometer-pricing),
 * LucianLabs (#058, #081, #205, #208, #211, #213, #237 — MIT License),
 * CodeFronts (testimonial-card-rail-marquee, css-3d-press-effect-button,
 * cart-drawer, stripe-payment-checkout-modal — MIT License).
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Check,
  Clock,
  CloudSlash,
  CrownSimple,
  Gift,
  Info,
  LockSimpleOpen,
  ShieldCheck,
  Sparkle,
} from "@phosphor-icons/react";
import { formatVND } from "@/lib/config";
import { getSeasonMeta, type SeasonId } from "@/lib/season";
import {
  PRODUCTS,
  type Product,
  type ProductCategory,
} from "@/lib/products";
import {
  LocketLogoMark,
  SpotifyLogoMark,
  YouTubeNoAdMark,
} from "./BrandMarks";
import { CeoInteractiveShowcase } from "./CeoInteractiveShowcase";
import { DigitalAccountsShelf } from "./DigitalAccountsShelf";
import { emitGoldSparks } from "./GoldSparkBurst";
import { LocketHeroShowcase } from "./LocketHeroShowcase";
import { SeasonalHeroOrnaments } from "./SeasonEffects";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { UtilitiesSection } from "./UtilitiesSection";

gsap.registerPlugin(ScrollTrigger);

type FilterTab = "all" | ProductCategory;

const FILTER_TABS: readonly { id: FilterTab; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "locket", label: "Locket Gold" },
  { id: "youtube", label: "YouTube" },
] as const;

interface SplitHeadlineProps {
  lines: readonly { text: string; highlightWord?: string }[];
}

function SplitHeadline({ lines }: SplitHeadlineProps) {
  return (
    <h1 className="font-display max-w-5xl text-[clamp(1.75rem,3.8vw,3.65rem)] font-extrabold leading-[1.12] tracking-[-0.03em] text-[var(--fg)]">
      {lines.map((line, lineIdx) => {
        const words = line.text.split(" ");
        return (
          <span key={line.text} className="block">
            {words.map((word, idx) => {
              const isHighlighted =
                line.highlightWord &&
                word.toLowerCase().includes(line.highlightWord.toLowerCase());
              return (
                <span key={`${lineIdx}-${idx}`}>
                  <span className="split-word-mask">
                    <span
                      className={`inline-block ${
                        isHighlighted ? "text-[var(--accent)]" : ""
                      }`}
                    >
                      {word}
                    </span>
                  </span>
                  {idx < words.length - 1 ? " " : ""}
                </span>
              );
            })}
          </span>
        );
      })}
    </h1>
  );
}

interface ProductCardProps {
  product: Product;
  wide?: boolean;
  onBuyNow: (product: Product) => void;
}

function ProductCard({
  product,
  wide = false,
  onBuyNow,
}: ProductCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const isYoutube = product.category === "youtube";
  const isFeatured = Boolean(product.featured);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const el = cardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
      el.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
    },
    []
  );

  const handlePointerLeave = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--spot-x", "-9999px");
    el.style.setProperty("--spot-y", "-9999px");
  }, []);

  const handleBuyClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    emitGoldSparks(e.clientX, e.clientY, "gold");
    onBuyNow(product);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      className={`${isFeatured ? "double-bezel-gold" : "double-bezel"} ${
        wide ? "md:col-span-2" : ""
      }`}
      data-dog-poi={isFeatured ? "featured-pack" : undefined}
    >
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        data-accent={isYoutube ? "youtube" : "gold"}
        className="spotlight-card double-bezel-core relative flex h-full flex-col justify-between overflow-hidden p-6 sm:p-7"
      >
        {isFeatured && <div aria-hidden="true" className="foil-sweep" />}

        {isYoutube && (
          <span
            aria-hidden="true"
            className="absolute inset-x-7 top-0 h-[2px] rounded-b-full bg-[var(--youtube)]"
          />
        )}

        <div className="relative z-10">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="relative shrink-0">
                {isYoutube ? (
                  <YouTubeNoAdMark size={44} />
                ) : (
                  <LocketLogoMark
                    size={44}
                    className="shadow-[0_10px_24px_-8px_rgba(245,196,61,0.55)]"
                  />
                )}
                {!isYoutube && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1 -left-1.5 rounded-[5px] bg-[var(--surface)] p-[1px] ring-2 ring-[var(--surface)]"
                  >
                    <YouTubeNoAdMark size={16} />
                  </span>
                )}
                {!isYoutube && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1 -right-1.5 rounded-full ring-2 ring-[var(--surface)]"
                  >
                    <SpotifyLogoMark size={18} />
                  </span>
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <Clock
                    size={12}
                    weight="bold"
                    className={
                      isYoutube ? "text-[var(--youtube)]" : "text-[var(--accent)]"
                    }
                  />
                  <span className="font-mono-num text-[11px] uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                    {product.duration}
                  </span>
                </div>
                <h3 className="font-display mt-1 text-lg sm:text-[21px] font-bold tracking-[-0.02em] text-[var(--fg)]">
                  {product.name}
                </h3>
              </div>
            </div>

            {product.isFreeTrial && (
              <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[var(--spotify-border)] bg-[var(--spotify-soft)] px-3 py-1 font-mono-num text-[11px] font-bold text-[var(--spotify)]">
                Miễn phí
              </span>
            )}

            {isFeatured && (
              <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[var(--accent)] px-3 py-1 font-mono-num text-[11px] font-bold text-[var(--accent-fg)]">
                <CrownSimple size={12} weight="fill" />
                Phổ biến
              </span>
            )}

            {isYoutube && (
              <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[var(--youtube-border)] bg-[var(--youtube-soft)] px-3 py-1 font-mono-num text-[11px] font-bold text-[var(--fg)]">
                <ShieldCheck size={12} weight="fill" className="text-[var(--youtube)]" />
                Chính hãng
              </span>
            )}
          </div>

          <div className="mt-6 flex items-baseline gap-2.5 border-b border-[var(--border)] pb-5">
            <motion.span
              key={product.price}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              className="font-mono-num whitespace-nowrap text-3xl sm:text-[36px] font-bold tracking-[-0.03em] text-[var(--fg)]"
            >
              {product.price === 0 ? "Miễn phí" : formatVND(product.price)}
            </motion.span>
            <span className="whitespace-nowrap text-xs text-[var(--fg-muted)]">
              / {product.duration.toLowerCase()}
            </span>
          </div>

          <div
            className={`mt-5 flex items-center justify-between gap-2.5 rounded-[14px] border px-3.5 py-2.5 text-xs font-medium ${
              isYoutube
                ? "border-[var(--youtube-border)] bg-[var(--youtube-soft)] text-[var(--fg)]"
                : "border-[var(--spotify-border)] bg-[var(--spotify-soft)] text-[var(--fg)]"
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {isYoutube ? (
                <ShieldCheck
                  size={15}
                  weight="duotone"
                  className="shrink-0 text-[var(--youtube)]"
                />
              ) : (
                <Gift
                  size={15}
                  weight="duotone"
                  className="shrink-0 text-[var(--spotify)]"
                />
              )}
              <span className="leading-snug">{product.bonusTag}</span>
            </div>
            {isYoutube ? (
              <YouTubeNoAdMark size={20} className="shrink-0" />
            ) : (
              <SpotifyLogoMark size={20} className="shrink-0" />
            )}
          </div>

          <ul
            className={`mt-5 text-sm text-[var(--fg-muted)] ${
              wide
                ? "grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                : "space-y-2.5"
            }`}
          >
            {product.features.map((feat) => (
              <li key={feat} className="flex items-start gap-2.5">
                <span
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                    isYoutube
                      ? "border-[var(--youtube-border)] text-[var(--youtube)]"
                      : "border-[var(--accent-border)] text-[var(--accent)]"
                  }`}
                >
                  <Check size={10} weight="bold" />
                </span>
                <span className="leading-snug">{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={handleBuyClick}
          className={`group relative z-10 mt-7 flex min-h-[50px] w-full items-center justify-between rounded-full pl-6 pr-2 text-sm font-bold transition-[background-color,color,border-color,transform,filter,box-shadow] duration-200 cursor-pointer ${
            isFeatured
              ? "cta-3d-press bg-[var(--accent)] text-[var(--accent-fg)] shadow-[0_14px_34px_-10px_rgba(245,196,61,0.65)] hover:bg-[var(--accent-hover)]"
              : isYoutube
                ? "bg-[var(--youtube)] text-white shadow-[0_12px_30px_-10px_rgba(255,68,68,0.48)] hover:brightness-110 active:scale-[0.98]"
                : "bg-[var(--accent)] text-[var(--accent-fg)] shadow-[0_12px_30px_-10px_rgba(245,196,61,0.48)] hover:bg-[var(--accent-hover)] active:scale-[0.98]"
          }`}
        >
          <span>{product.isFreeTrial ? "Nhận miễn phí" : "Mua ngay"}</span>
          <span
            aria-hidden="true"
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
              isYoutube
                ? "bg-black/20 text-white"
                : "bg-black/15 text-[var(--accent-fg)]"
            }`}
          >
            <ArrowUpRight size={16} weight="bold" />
          </span>
        </button>
      </div>
    </motion.article>
  );
}

interface StoryChaptersProps {
  season: SeasonId;
  onBuyNow: (product: Product) => void;
  onPerkInteract?: () => void;
  onOpenWidgetFrames?: () => void;
  onOpenInstallGuide?: () => void;
  onOpenReinstallDns?: () => void;
  onNotify?: (msg: string) => void;
}

export function StoryChapters({
  season,
  onBuyNow,
  onPerkInteract,
  onOpenWidgetFrames,
  onOpenInstallGuide,
  onOpenReinstallDns,
  onNotify,
}: StoryChaptersProps) {
  const { scrollTo } = useSmoothScroll();
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
  const [ctaOffset, setCtaOffset] = useState({ x: 0, y: 0 });
  const seasonMeta = getSeasonMeta(season);

  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const heroShowcaseParallaxRef = useRef<HTMLDivElement | null>(null);

  const filteredProducts = useMemo(() => {
    if (activeFilter === "all") return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === activeFilter);
  }, [activeFilter]);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      if (heroStageRef.current && heroShowcaseParallaxRef.current) {
        gsap.to(heroShowcaseParallaxRef.current, {
          y: -24,
          ease: "none",
          scrollTrigger: {
            trigger: heroStageRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.7,
          },
        });
      }
    });

    return () => ctx.revert();
  }, []);

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
      {/* HERO & DIMENSIONAL LOCKET SHOWCASE */}
      <section
        id="hero"
        ref={heroStageRef}
        className="pt-20 sm:pt-22 lg:pt-24"
      >
        <div className="double-bezel overflow-clip">
          <div className="gold-rim relative overflow-clip rounded-[23px] px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-11 shadow-[var(--shadow-stage)]">
            {/* Aural Aurora Ribbon + Golden Horizon Beams (pre-softened radial glow, 0 blur lag) */}
            <div
              aria-hidden="true"
              className="aurora-ribbon pointer-events-none absolute -right-28 -top-32 h-[420px] w-[620px] rounded-full opacity-75"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(245, 196, 61, 0.22) 0%, rgba(29, 185, 84, 0.1) 42%, transparent 72%)",
              }}
            />
            <div
              aria-hidden="true"
              className="horizon-beam pointer-events-none absolute -left-24 bottom-0 h-[260px] w-[540px] rounded-full"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(245, 196, 61, 0.16) 0%, rgba(255, 210, 87, 0.05) 48%, transparent 72%)",
              }}
            />

            <SeasonalHeroOrnaments season={season} />

            <div className="relative z-20 mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg)]/70 py-1.5 pl-2 pr-3.5">
                <div className="flex shrink-0 items-center -space-x-1.5">
                  <LocketLogoMark
                    size={24}
                    className="rounded-[7px] ring-2 ring-[var(--bg)]"
                  />
                  <SpotifyLogoMark
                    size={24}
                    className="rounded-full ring-2 ring-[var(--bg)]"
                  />
                  <YouTubeNoAdMark
                    size={24}
                    className="rounded-[7px] ring-2 ring-[var(--bg)]"
                  />
                </div>
                <span className="font-mono-num truncate text-[10px] sm:text-[11px] font-bold tracking-[0.06em] text-[var(--accent)]">
                  {seasonMeta.heroGreeting}
                </span>
              </div>
            </div>

            <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
              <div className="min-w-0 lg:col-span-7">

                <SplitHeadline
                  lines={[
                    { text: "Locket Gold chính chủ.", highlightWord: "Gold" },
                    { text: "Kèm FREE Spotify DNS." },
                  ]}
                />

                <p className="mt-5 max-w-md text-[15px] sm:text-base leading-relaxed text-[var(--fg-muted)]">
                  Kích hoạt Gold trực tiếp qua QR — tặng kèm Spotify &amp; YouTube No-Ad.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <motion.span
                    animate={{ x: ctaOffset.x, y: ctaOffset.y }}
                    transition={{ type: "spring", stiffness: 260, damping: 18 }}
                    onPointerMove={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const nx = (e.clientX - rect.left) / rect.width - 0.5;
                      const ny = (e.clientY - rect.top) / rect.height - 0.5;
                      setCtaOffset({ x: nx * 10, y: ny * 8 });
                    }}
                    onPointerLeave={() => setCtaOffset({ x: 0, y: 0 })}
                    className="conic-beam inline-block"
                  >
                    <button
                      type="button"
                      onClick={() => scrollTo("#bang-gia")}
                      className="cta-3d-press group inline-flex min-h-[52px] items-center gap-3 whitespace-nowrap rounded-full bg-[var(--accent)] pl-7 pr-2.5 text-sm font-semibold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] cursor-pointer"
                    >
                      <span>Bảng giá</span>
                      <span
                        aria-hidden="true"
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-black/15 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      >
                        <ArrowUpRight size={17} weight="bold" />
                      </span>
                    </button>
                  </motion.span>
                </div>

                <ul className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-[var(--border)] pt-6 text-xs sm:text-[13px] text-[var(--fg-muted)]">
                  <li className="inline-flex items-center gap-2">
                    <ShieldCheck
                      size={16}
                      weight="duotone"
                      className="text-[var(--accent)] shrink-0"
                    />
                    <span>Không app thứ 3</span>
                  </li>
                  <li className="inline-flex items-center gap-2">
                    <CloudSlash
                      size={16}
                      weight="duotone"
                      className="text-[var(--accent)] shrink-0"
                    />
                    <span>Không iCloud</span>
                  </li>
                  <li className="inline-flex items-center gap-2">
                    <LockSimpleOpen
                      size={16}
                      weight="duotone"
                      className="text-[var(--accent)] shrink-0"
                    />
                    <span>Không mật khẩu</span>
                  </li>
                </ul>
              </div>

              <div
                ref={heroShowcaseParallaxRef}
                className="min-w-0 lg:col-span-5"
              >
                <LocketHeroShowcase season={season} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-col">
        <div className="order-2 lg:order-1">
          <CeoInteractiveShowcase
            season={season}
            onOpenWidgetFrames={onOpenWidgetFrames}
            onScrollToPricing={() => scrollTo("#bang-gia")}
            onPerkInteract={onPerkInteract}
          />
        </div>

        <section
          id="bang-gia"
          className="order-1 lg:order-2 relative scroll-mt-20 pt-14 sm:pt-20 lg:pt-36"
        >
        <div
          aria-hidden="true"
          className="horizon-beam pointer-events-none absolute -top-6 left-1/2 h-[220px] w-[min(780px,92vw)] -translate-x-1/2 rounded-full"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(245, 196, 61, 0.14) 0%, rgba(29, 185, 84, 0.05) 48%, transparent 72%)",
          }}
        />
        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono-num text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
              Bảng giá
            </p>
            <h2 className="font-display mt-3 text-balance text-[clamp(1.85rem,3.6vw,3.1rem)] font-bold leading-[1.14] tracking-[-0.025em] text-[var(--fg)]">
              Chọn gói rõ giá, không phí ẩn.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Lọc gói sản phẩm"
            className="inline-flex w-fit max-w-full shrink-0 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] p-1"
          >
            {FILTER_TABS.map((tab) => {
              const isSelected = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`relative min-h-[44px] whitespace-nowrap rounded-full px-4 sm:px-5 text-sm font-medium transition-colors duration-200 cursor-pointer ${
                    isSelected
                      ? "text-[var(--accent-fg)]"
                      : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="activeFilterPill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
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

        <div className="relative z-10 mt-7 flex flex-col gap-3 rounded-[22px] border border-[var(--spotify-border)] bg-[var(--spotify-soft)] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <SpotifyLogoMark size={34} className="shrink-0" />
            <p className="font-display text-sm sm:text-base font-bold text-[var(--fg)]">
              FREE Spotify Premium &amp; YouTube No-Ad trong hồ sơ DNS
            </p>
          </div>

          {onOpenWidgetFrames && (
            <button
              type="button"
              onClick={onOpenWidgetFrames}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 text-xs sm:text-sm font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] cursor-pointer"
            >
              <Sparkle size={16} weight="duotone" />
              <span>Khung widget</span>
            </button>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-[24px] border border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center">
            <p className="text-base font-medium text-[var(--fg)]">
              Không có gói phù hợp bộ lọc này.
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter("all")}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-fg)] transition-colors duration-200 hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              Hiện tất cả
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  wide={false}
                  onBuyNow={onBuyNow}
                />
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Lưu ý phân biệt YouTube tặng kèm vs YouTube Premium chính hãng */}
        <div className="mt-6 rounded-[20px] border border-[var(--border-strong)] bg-[var(--surface)]/90 px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border border-[var(--youtube-border)] bg-[var(--youtube-soft)] text-[var(--youtube)]">
              <Info size={18} weight="duotone" />
            </span>
            <div className="min-w-0 space-y-1.5 text-sm leading-relaxed">
              <p className="font-display font-bold text-[var(--fg)]">
                Lưu ý quan trọng
              </p>
              <p className="text-[var(--fg-muted)]">
                <strong className="font-semibold text-[var(--fg)]">
                  Thiết bị hỗ trợ:
                </strong>{" "}
                Gói Locket Gold tự động xuất hồ sơ DNS cài qua Safari trên iPhone
                / iPad (tích hợp sẵn FREE Spotify Premium &amp; YouTube chặn quảng
                cáo). Không hỗ trợ Android.
              </p>
              <p className="text-[var(--fg-muted)]">
                <strong className="font-semibold text-[var(--fg)]">
                  YouTube trong hồ sơ DNS:
                </strong>{" "}
                chặn quảng cáo và phát nền khi tắt màn hình ngay trên máy cài DNS.
              </p>
              <p className="text-[var(--fg-muted)]">
                <strong className="font-semibold text-[var(--fg)]">
                  Gói YouTube Premium 45.000đ / 1 tháng:
                </strong>{" "}
                gói riêng nâng cấp trực tiếp lên tài khoản Google chính chủ (YouTube Premium chính hãng + YouTube Music).
              </p>
              {onOpenInstallGuide && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={onOpenInstallGuide}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 text-xs font-bold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] cursor-pointer"
                  >
                    <span>Hướng dẫn cài đặt</span>
                    <ArrowUpRight size={14} weight="bold" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {onOpenReinstallDns && (
          <UtilitiesSection
            onOpenReinstallDns={onOpenReinstallDns}
            onOpenWidgetFrames={onOpenWidgetFrames}
            onOpenInstallGuide={onOpenInstallGuide}
          />
        )}

        <DigitalAccountsShelf onNotify={onNotify} />
      </section>
      </div>
    </main>
  );
}
