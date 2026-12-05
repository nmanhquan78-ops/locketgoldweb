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
  ChatCircleDots,
  Check,
  CloudSlash,
  CrownSimple,
  Gift,
  Headphones,
  Info,
  LockSimpleOpen,
  PaperPlaneTilt,
  Plus,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Sparkle,
  UserCircle,
} from "@phosphor-icons/react";
import { formatVND } from "@/lib/config";
import {
  PRODUCTS,
  REVIEWS,
  STEPS,
  type Product,
  type ProductCategory,
  type ReviewItem,
} from "@/lib/products";
import {
  LocketLogoMark,
  SpotifyLogoMark,
  YouTubeNoAdMark,
} from "./BrandMarks";
import { EmberCanvas } from "./EmberCanvas";
import { FaqAccordion } from "./FaqAccordion";
import { GoldPassCard3D } from "./GoldPassCard3D";
import { emitGoldSparks } from "./GoldSparkBurst";
import { InteractivePerkChips } from "./InteractivePerkChips";
import { LocketCompareCard } from "./LocketCompareCard";
import { LocketHeroShowcase } from "./LocketHeroShowcase";
import { useSmoothScroll } from "./SmoothScrollProvider";
import { StepStageVisual } from "./StepStageVisual";

gsap.registerPlugin(ScrollTrigger);

type FilterTab = "all" | ProductCategory;

const FILTER_TABS: readonly { id: FilterTab; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "locket", label: "Locket Gold" },
  { id: "youtube", label: "YouTube" },
] as const;

const COMMITMENT_TICKER: readonly string[] = [
  "35.000đ / 1 Năm",
  "85.000đ / Vĩnh Viễn",
  "YouTube Premium 45.000đ / Tháng",
  "FREE Spotify trong hồ sơ DNS",
  "Kèm YouTube No-Ad",
  "56 khung widget miễn phí",
  "Tự động xác nhận SePay",
] as const;

const MANIFESTO_TOKENS: readonly { text: string; tone?: "gold" | "spotify" }[] = [
  { text: "Bạn" },
  { text: "mở" },
  { text: "Locket", tone: "gold" },
  { text: "mỗi" },
  { text: "sáng" },
  { text: "không" },
  { text: "vì" },
  { text: "ứng" },
  { text: "dụng," },
  { text: "mà" },
  { text: "vì" },
  { text: "người" },
  { text: "ở" },
  { text: "đầu" },
  { text: "bên" },
  { text: "kia." },
  { text: "Một" },
  { text: "lần" },
  { text: "nâng" },
  { text: "cấp" },
  { text: "Gold", tone: "gold" },
  { text: "—" },
  { text: "giữ" },
  { text: "trọn" },
  { text: "ảnh" },
  { text: "HD," },
  { text: "tặng" },
  { text: "kèm" },
  { text: "Spotify", tone: "spotify" },
  { text: "và" },
  { text: "YouTube" },
  { text: "sạch" },
  { text: "quảng" },
  { text: "cáo." },
] as const;

const STEP_ICONS = [
  ShoppingBag,
  UserCircle,
  QrCode,
  PaperPlaneTilt,
  CrownSimple,
] as const;

const COMPANION_BENEFITS = [
  {
    id: "no-icloud",
    icon: CloudSlash,
    accent: "gold" as const,
    title: "Không đụng iCloud",
    description:
      "Không đăng nhập iCloud lạ, giữ nguyên ảnh và dữ liệu máy.",
  },
  {
    id: "no-password",
    icon: LockSimpleOpen,
    accent: "gold" as const,
    title: "Không cần mật khẩu",
    description:
      "Chỉ cần username hoặc link Locket. Bạn giữ trọn quyền tài khoản.",
  },
  {
    id: "bonus-pack",
    icon: Headphones,
    accent: "spotify" as const,
    title: "FREE Spotify trong DNS",
    description:
      "Hồ sơ DNS tích hợp sẵn Spotify Premium & YouTube No-Ad hoàn toàn miễn phí.",
  },
  {
    id: "zalo-support",
    icon: ChatCircleDots,
    accent: "gold" as const,
    title: "Hỗ trợ nhanh qua Zalo",
    description:
      "Xuất hồ sơ DNS tự động sau thanh toán và bảo hành xuyên suốt gói.",
  },
] as const;

interface SplitHeadlineProps {
  lines: readonly { text: string; highlightWord?: string }[];
}

function SplitHeadline({ lines }: SplitHeadlineProps) {
  let wordIndex = 0;

  return (
    <h1 className="font-display max-w-5xl text-[clamp(1.7rem,3.75vw,3.65rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[var(--fg)]">
      {lines.map((line, lineIdx) => {
        const words = line.text.split(" ");
        return (
          <span key={line.text} className="block">
            {words.map((word, idx) => {
              const currentIdx = wordIndex++;
              const isHighlighted =
                line.highlightWord &&
                word.toLowerCase().includes(line.highlightWord.toLowerCase());
              return (
                <span key={`${lineIdx}-${idx}`}>
                  <span className="split-word-mask">
                    <motion.span
                      initial={{ y: "108%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      transition={{
                        duration: 0.72,
                        delay: 0.08 + currentIdx * 0.065,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={`inline-block ${
                        isHighlighted ? "text-[var(--accent)]" : ""
                      }`}
                    >
                      {word}
                    </motion.span>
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

function ReviewMarqueeCard({ review }: { review: ReviewItem }) {
  const isSpotifyReview = review.packageName.toLowerCase().includes("spotify");

  return (
    <figure className="double-bezel w-[300px] sm:w-[340px] shrink-0">
      <div className="double-bezel-core flex h-full flex-col justify-between p-5 sm:p-6">
        <blockquote className="text-sm sm:text-[15px] leading-relaxed text-[var(--fg)]/90">
          &ldquo;{review.content}&rdquo;
        </blockquote>
        <figcaption className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-3.5">
          <span className="font-mono-num whitespace-nowrap text-xs font-semibold text-[var(--fg)]">
            {review.author}
          </span>
          <span className="inline-flex min-w-0 items-center gap-1.5 whitespace-nowrap font-mono-num text-[11px] text-[var(--fg-muted)]">
            {isSpotifyReview ? (
              <SpotifyLogoMark size={15} className="shrink-0" />
            ) : (
              <LocketLogoMark size={15} className="shrink-0" />
            )}
            <span className="truncate">{review.packageName}</span>
          </span>
        </figcaption>
      </div>
    </figure>
  );
}

interface ProductCardProps {
  product: Product;
  justAdded: boolean;
  wide?: boolean;
  onAddToCart: (product: Product) => void;
}

function ProductCard({
  product,
  justAdded,
  wide = false,
  onAddToCart,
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

  const handleAddClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    emitGoldSparks(e.clientX, e.clientY, "gold");
    onAddToCart(product);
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
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      isYoutube ? "bg-[var(--youtube)]" : "bg-[var(--accent)]"
                    }`}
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
              {formatVND(product.price)}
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
          onClick={handleAddClick}
          className={`group relative z-10 mt-7 flex min-h-[50px] w-full items-center justify-between rounded-full pl-6 pr-2 text-sm font-bold transition-[background-color,color,border-color,transform,filter,box-shadow] duration-200 cursor-pointer ${
            justAdded
              ? "bg-[var(--ok)] text-[var(--accent-fg)] shadow-[0_10px_28px_-10px_rgba(34,197,94,0.55)]"
              : isFeatured
                ? "cta-3d-press bg-[var(--accent)] text-[var(--accent-fg)] shadow-[0_14px_34px_-10px_rgba(245,196,61,0.65)] hover:bg-[var(--accent-hover)]"
                : isYoutube
                  ? "bg-[var(--youtube)] text-white shadow-[0_12px_30px_-10px_rgba(255,68,68,0.48)] hover:brightness-110 active:scale-[0.98]"
                  : "bg-[var(--accent)] text-[var(--accent-fg)] shadow-[0_12px_30px_-10px_rgba(245,196,61,0.48)] hover:bg-[var(--accent-hover)] active:scale-[0.98]"
          }`}
        >
          <span>{justAdded ? "Đã thêm" : "Thêm vào giỏ"}</span>
          <span
            aria-hidden="true"
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-105 ${
              justAdded
                ? "bg-black/15 text-[var(--accent-fg)]"
                : isYoutube
                  ? "bg-black/20 text-white"
                  : "bg-black/15 text-[var(--accent-fg)]"
            }`}
          >
            {justAdded ? (
              <Check size={16} weight="bold" />
            ) : (
              <Plus size={16} weight="bold" />
            )}
          </span>
        </button>
      </div>
    </motion.article>
  );
}

interface StoryChaptersProps {
  recentlyAddedId: number | null;
  onAddToCart: (product: Product) => void;
  onPerkInteract?: () => void;
  onOpenWidgetFrames?: () => void;
}

export function StoryChapters({
  recentlyAddedId,
  onAddToCart,
  onPerkInteract,
  onOpenWidgetFrames,
}: StoryChaptersProps) {
  const { scrollTo } = useSmoothScroll();
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
  const [activeStep, setActiveStep] = useState<number>(1);
  const [ctaOffset, setCtaOffset] = useState({ x: 0, y: 0 });

  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const heroShowcaseParallaxRef = useRef<HTMLDivElement | null>(null);
  const manifestoRef = useRef<HTMLElement | null>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  const filteredProducts = useMemo(() => {
    if (activeFilter === "all") return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === activeFilter);
  }, [activeFilter]);

  const reviewRowA = useMemo(() => REVIEWS.slice(0, 7), []);
  const reviewRowB = useMemo(() => REVIEWS.slice(7), []);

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

      const words = wordRefs.current.filter(
        (el): el is HTMLSpanElement => el !== null
      );
      if (manifestoRef.current && words.length > 0) {
        gsap.fromTo(
          words,
          { opacity: 0.36, y: 5 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.04,
            ease: "none",
            scrollTrigger: {
              trigger: manifestoRef.current,
              start: "top 85%",
              end: "bottom 50%",
              scrub: 0.6,
            },
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const elements = stepRefs.current.filter(
      (el): el is HTMLLIElement => el !== null
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const stepNum = Number(entry.target.getAttribute("data-step-num"));
            if (stepNum >= 1 && stepNum <= STEPS.length) {
              setActiveStep(stepNum);
            }
          }
        }
      },
      {
        rootMargin: "-36% 0px -44% 0px",
        threshold: 0.1,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
      {/* HERO & DIMENSIONAL LOCKET SHOWCASE */}
      <section
        id="hero"
        ref={heroStageRef}
        className="pt-20 sm:pt-24 lg:pt-28"
      >
        <div className="double-bezel overflow-clip">
          <div className="gold-rim relative overflow-clip rounded-[23px] px-6 py-10 sm:px-10 sm:py-14 lg:px-14 lg:py-16 shadow-[var(--shadow-stage)]">
            {/* Aural Aurora Ribbon + Golden Horizon Beams (ThreeUI / GetLayers) */}
            <div
              aria-hidden="true"
              className="aurora-ribbon pointer-events-none absolute -right-28 -top-32 h-[420px] w-[620px] rounded-full opacity-60 blur-[100px]"
              style={{
                background:
                  "linear-gradient(125deg, rgba(245, 196, 61, 0.28) 0%, rgba(29, 185, 84, 0.14) 55%, transparent 100%)",
              }}
            />
            <div
              aria-hidden="true"
              className="horizon-beam pointer-events-none absolute -left-24 bottom-0 h-[260px] w-[540px] rounded-full blur-[90px]"
              style={{
                background:
                  "linear-gradient(60deg, rgba(245, 196, 61, 0.16) 0%, rgba(255, 210, 87, 0.06) 55%, transparent 100%)",
              }}
            />

            <EmberCanvas />

            <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
              <div className="min-w-0 lg:col-span-7">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="mb-5 inline-flex items-center gap-3 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--bg)]/70 py-1.5 pl-2 pr-4"
                >
                  <div className="flex items-center -space-x-1.5">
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
                  <span className="font-mono-num text-[11px] tracking-[0.1em] text-[var(--accent)]">
                    COMBO 3 TRONG 1 · TỪ 35K
                  </span>
                </motion.div>

                <SplitHeadline
                  lines={[
                    { text: "Locket Gold chính chủ.", highlightWord: "Gold" },
                    { text: "Kèm FREE Spotify DNS." },
                  ]}
                />

                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.65,
                    delay: 0.42,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="mt-6 max-w-lg text-[15px] sm:text-base leading-relaxed text-[var(--fg-muted)]"
                >
                  Kiểm tra tài khoản Locket trực tiếp, quét SePay nhận ngay hồ
                  sơ DNS kèm FREE Spotify Premium và YouTube không quảng cáo.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.65,
                    delay: 0.54,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="mt-8 flex flex-wrap items-center gap-4"
                >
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
                      <span>Xem bảng giá</span>
                      <span
                        aria-hidden="true"
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-black/15 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      >
                        <ArrowUpRight size={17} weight="bold" />
                      </span>
                    </button>
                  </motion.span>
                </motion.div>

                <motion.ul
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.65,
                    delay: 0.66,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-[var(--border)] pt-6 text-xs sm:text-[13px] text-[var(--fg-muted)]"
                >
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
                </motion.ul>
              </div>

              <motion.div
                ref={heroShowcaseParallaxRef}
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 0.9,
                  delay: 0.22,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="min-w-0 lg:col-span-5"
              >
                <LocketHeroShowcase />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* STORYTELLING MANIFESTO + TACTILE PERK CHIPS + 3D PASS */}
      <section
        ref={manifestoRef}
        aria-label="Câu chuyện Locket Gold"
        className="pt-20 sm:pt-28 lg:pt-32"
      >
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-7">
            <p className="font-mono-num text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
              Câu chuyện khung hình
            </p>
            <p className="font-display mt-5 text-[clamp(1.6rem,3vw,2.55rem)] font-bold leading-[1.28] tracking-[-0.025em] text-[var(--fg)]">
              {MANIFESTO_TOKENS.map((tok, i) => (
                <span
                  key={`${tok.text}-${i}`}
                  ref={(el) => {
                    wordRefs.current[i] = el;
                  }}
                  className={`inline-block mr-[0.28em] will-change-transform ${
                    tok.tone === "gold"
                      ? "text-[var(--accent)]"
                      : tok.tone === "spotify"
                        ? "text-[var(--spotify)]"
                        : ""
                  }`}
                >
                  {tok.text}
                </span>
              ))}
            </p>

            {/* 3D Tactile Pressed Perk Chips (PinUI components-chips) */}
            <InteractivePerkChips onSelectPerk={onPerkInteract} />
          </div>

          <div className="min-w-0 lg:col-span-5">
            <GoldPassCard3D />
          </div>
        </div>
      </section>

      {/* QUYỀN LỢI AN TOÀN & SO SÁNH THƯỜNG VS GOLD */}
      <section id="quyen-loi" className="scroll-mt-20 pt-24 sm:pt-32 lg:pt-36">
        <div className="mb-8 flex flex-col gap-3 sm:mb-10">
          <p className="font-mono-num text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
            Quyền lợi an toàn
          </p>
          <h2 className="font-display max-w-2xl text-balance text-[clamp(1.85rem,3.6vw,3.1rem)] font-bold leading-[1.14] tracking-[-0.025em] text-[var(--fg)]">
            An toàn tài khoản là ưu tiên số một.
          </h2>
        </div>

        <div className="grid grid-flow-dense grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.18 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="min-w-0 md:col-span-2 lg:col-span-5 lg:row-span-2"
          >
            <LocketCompareCard />
          </motion.div>

          <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 md:col-span-2 lg:col-span-7 lg:row-span-2 lg:gap-5">
            {COMPANION_BENEFITS.map((item, idx) => {
              const Icon = item.icon;
              const isGreen = item.accent === "spotify";
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -3 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="double-bezel"
                >
                  <div className="double-bezel-core flex h-full flex-col justify-between p-6">
                    <div>
                      <div
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-[14px] border ${
                          isGreen
                            ? "border-[var(--spotify-border)] bg-[var(--spotify-soft)] text-[var(--spotify)]"
                            : "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        }`}
                      >
                        <Icon size={21} weight="duotone" />
                      </div>
                      <h3 className="font-display mt-5 text-lg font-bold tracking-[-0.015em] text-[var(--fg)]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--fg-muted)]">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* LỘ TRÌNH 5 BƯỚC CÓ SÂN KHẤU MINH HỌA ĐỒNG BỘ (KHÔNG THANH SỐ) */}
      <section id="cach-lam" className="scroll-mt-20 pt-24 sm:pt-32 lg:pt-36">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
            <p className="font-mono-num text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
              Cách làm
            </p>
            <h2 className="font-display mt-3 text-balance text-[clamp(1.85rem,3.6vw,3.1rem)] font-bold leading-[1.14] tracking-[-0.025em] text-[var(--fg)]">
              Năm bước, gọn trong vài phút.
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[var(--fg-muted)]">
              Chọn gói, điền tài khoản, quét VietQR MB Bank — SePay tự xác nhận
              giao dịch.
            </p>

            <StepStageVisual activeStep={activeStep} />
          </div>

          <ol className="flex min-w-0 flex-col gap-4 lg:col-span-7">
            {STEPS.map((item, idx) => {
              const isCurrent = activeStep === item.step;
              const StepIcon = STEP_ICONS[idx] ?? CrownSimple;
              return (
                <motion.li
                  key={item.step}
                  id={`buoc-${item.step}`}
                  data-step-num={item.step}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                  onMouseEnter={() => setActiveStep(item.step)}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className={isCurrent ? "double-bezel-gold" : "double-bezel"}
                >
                  <div
                    className={`double-bezel-core flex items-start gap-4 sm:gap-5 p-6 sm:p-7 transition-colors duration-300 ${
                      isCurrent ? "bg-[var(--surface-raised)]" : ""
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border transition-colors duration-300 ${
                        isCurrent
                          ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)]"
                      }`}
                    >
                      <StepIcon size={20} weight="duotone" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-lg sm:text-xl font-bold tracking-[-0.015em] text-[var(--fg)]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[var(--fg-muted)]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* BẢNG GIÁ 3 GÓI & CALLOUT FREE SPOTIFY DNS */}
      <section
        id="bang-gia"
        className="relative scroll-mt-20 pt-24 sm:pt-32 lg:pt-36"
      >
        <div
          aria-hidden="true"
          className="horizon-beam pointer-events-none absolute -top-6 left-1/2 h-[220px] w-[min(780px,92vw)] -translate-x-1/2 rounded-full blur-[110px]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(245, 196, 61, 0.14) 0%, rgba(29, 185, 84, 0.06) 54%, transparent 74%)",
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

        <div className="relative z-10 mt-7 flex flex-col gap-4 rounded-[22px] border border-[var(--spotify-border)] bg-[var(--spotify-soft)] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-start gap-3.5 sm:items-center">
            <SpotifyLogoMark size={38} className="shrink-0" />
            <div className="min-w-0">
              <p className="font-display text-sm sm:text-base font-bold text-[var(--fg)]">
                FREE Spotify Premium có sẵn trong hồ sơ DNS
              </p>
              <p className="mt-0.5 text-xs sm:text-sm text-[var(--fg-muted)]">
                Mua Locket Gold tự động kèm Spotify Premium + YouTube No-Ad trên iPhone, không cần mua riêng.
              </p>
            </div>
          </div>

          {onOpenWidgetFrames && (
            <button
              type="button"
              onClick={onOpenWidgetFrames}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 text-xs sm:text-sm font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] cursor-pointer"
            >
              <Sparkle size={16} weight="duotone" />
              <span>Đổi khung widget</span>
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
                  wide={activeFilter === "all" && product.category === "youtube"}
                  justAdded={recentlyAddedId === product.id}
                  onAddToCart={onAddToCart}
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
            </div>
          </div>
        </div>
      </section>

      {/* 15 PHẢN HỒI GEN Z — DUAL-ROW OPPOSING INFINITE MARQUEE */}
      <section id="danh-gia" className="scroll-mt-20 pt-24 sm:pt-32 lg:pt-36">
        <div className="mb-8 sm:mb-10 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono-num text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
              Phản hồi thực tế
            </p>
            <h2 className="font-display mt-3 text-[clamp(1.85rem,3.6vw,3.1rem)] font-bold leading-[1.14] tracking-[-0.025em] text-[var(--fg)]">
              Khách đã nâng cấp nói gì.
            </h2>
          </div>
          <p className="hidden md:block text-sm text-[var(--fg-muted)]">
            Di chuột vào thẻ để dừng đọc từng phản hồi.
          </p>
        </div>

        <div className="marquee-mask space-y-4 overflow-hidden py-1">
          {/* Row 1: Glides Left */}
          <div className="marquee-track-slow gap-4">
            {[0, 1].map((dup) => (
              <div
                key={`row-a-${dup}`}
                aria-hidden={dup === 1}
                className="flex shrink-0 items-stretch gap-4 pr-4"
              >
                {reviewRowA.map((review) => (
                  <ReviewMarqueeCard
                    key={`a-${dup}-${review.id}`}
                    review={review}
                  />
                ))}
              </div>
            ))}
          </div>

          {/* Row 2: Glides Right (Opposing Motion) */}
          <div className="marquee-track-reverse gap-4">
            {[0, 1].map((dup) => (
              <div
                key={`row-b-${dup}`}
                aria-hidden={dup === 1}
                className="flex shrink-0 items-stretch gap-4 pr-4"
              >
                {reviewRowB.map((review) => (
                  <ReviewMarqueeCard
                    key={`b-${dup}-${review.id}`}
                    review={review}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        <div
          aria-label="Cam kết dịch vụ"
          className="mt-8 overflow-hidden rounded-[18px] border border-[var(--border)] bg-[var(--surface)] py-3.5"
        >
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                aria-hidden={dup === 1}
                className="flex shrink-0 items-center gap-6 px-3"
              >
                {COMMITMENT_TICKER.map((item) => (
                  <span
                    key={`${dup}-${item}`}
                    className="inline-flex items-center gap-6 font-mono-num text-xs tracking-[0.06em] text-[var(--fg-muted)]"
                  >
                    <span>{item}</span>
                    <span
                      aria-hidden="true"
                      className="h-1 w-1 rounded-full bg-[var(--accent)]"
                    />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HỎI ĐÁP NHANH (FAQ ACCORDION) */}
      <FaqAccordion />
    </main>
  );
}
