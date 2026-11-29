"use client";

/*
 * Storytelling Chapters 01-05
 * Ported structure from MotionSites Velia (split-word hero, contained stages,
 * asymmetric Bento shell), Rocket Pricing (SpotlightBorder), and LucianLabs
 * #087 / #214 / #223 / #292 (MIT License).
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import {
  ChatCircleDots,
  Check,
  CloudSlash,
  CrownSimple,
  DeviceMobile,
  Gift,
  Headphones,
  LockSimpleOpen,
  SealCheck,
  ShieldCheck,
} from "@phosphor-icons/react";
import { formatVND } from "@/lib/config";
import {
  PRODUCTS,
  REVIEWS,
  STEPS,
  type Product,
  type ProductCategory,
} from "@/lib/products";
import { EmberCanvas } from "./EmberCanvas";
import { GoldPassCard3D } from "./GoldPassCard3D";
import { useSmoothScroll } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

type FilterTab = "all" | ProductCategory;

const FILTER_TABS: readonly { id: FilterTab; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "locket", label: "Locket Gold" },
  { id: "spotify", label: "Spotify" },
] as const;

const COMMITMENT_TICKER: readonly string[] = [
  "30.000đ / 1 Năm",
  "80.000đ / Vĩnh Viễn",
  "Tặng Spotify Premium",
  "Kèm YouTube No-Ad",
  "Không đụng iCloud",
  "VietQR Techcombank",
] as const;

const COMPANION_BENEFITS = [
  {
    id: "no-icloud",
    icon: CloudSlash,
    title: "Không đụng iCloud",
    description:
      "Không đăng xuất hay đăng nhập iCloud lạ, giữ nguyên ảnh, danh bạ và dữ liệu máy.",
  },
  {
    id: "no-password",
    icon: LockSimpleOpen,
    title: "Không cần mật khẩu",
    description:
      "Chỉ cần username hoặc đường dẫn trang cá nhân để kích hoạt. Bạn giữ toàn quyền tài khoản.",
  },
  {
    id: "bonus-pack",
    icon: Headphones,
    title: "Tặng Spotify + YouTube No-Ad",
    description:
      "Mọi gói đều kèm YouTube không quảng cáo. Gói Locket Gold tặng thêm Spotify Premium cùng thời hạn.",
  },
  {
    id: "zalo-support",
    icon: ChatCircleDots,
    title: "Hỗ trợ trực tiếp qua Zalo",
    description:
      "Xử lý nhanh trong 5–15 phút sau khi chuyển khoản và đồng hành bảo hành xuyên suốt gói.",
  },
] as const;

interface SplitHeadlineProps {
  lines: readonly { text: string; highlightWord?: string }[];
}

function SplitHeadline({ lines }: SplitHeadlineProps) {
  let wordIndex = 0;

  return (
    <h1 className="font-display max-w-5xl text-[clamp(1.95rem,3.6vw,3.6rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[var(--fg)]">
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

interface ProductCardProps {
  product: Product;
  justAdded: boolean;
  onAddToCart: (product: Product) => void;
}

function ProductCard({ product, justAdded, onAddToCart }: ProductCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const isSpotify = product.category === "spotify";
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

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      ref={cardRef}
      data-accent={isSpotify ? "spotify" : "gold"}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`spotlight-card relative flex h-full flex-col overflow-hidden rounded-[24px] border p-6 sm:p-7 ${
        isFeatured
          ? "border-[var(--accent-border)] bg-[var(--surface-raised)] shadow-[var(--shadow-gold)]"
          : "border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)]"
      }`}
    >
      {/* Top indicator bar for Spotify plans */}
      {isSpotify && (
        <span
          aria-hidden="true"
          className="absolute inset-x-7 top-0 h-[2px] rounded-b-full bg-[var(--spotify)] opacity-80"
        />
      )}

      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`h-2 w-2 shrink-0 rounded-full ${
                isSpotify ? "bg-[var(--spotify)]" : "bg-[var(--accent)]"
              }`}
            />
            <span className="font-mono-num text-[11px] uppercase tracking-[0.14em] text-[var(--fg-muted)]">
              {product.duration}
            </span>
          </div>
          <h3 className="font-display mt-2 text-xl sm:text-[22px] font-bold tracking-[-0.02em] text-[var(--fg)]">
            {product.name}
          </h3>
        </div>

        {isFeatured && (
          <span className="shrink-0 rounded-full bg-[var(--accent)] px-3 py-1 text-xs font-semibold text-[var(--accent-fg)]">
            Phổ biến
          </span>
        )}
      </div>

      {/* Price row */}
      <div className="mt-5 flex items-baseline gap-2 border-b border-[var(--border)] pb-5">
        <span className="font-mono-num text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[var(--fg)]">
          {formatVND(product.price)}
        </span>
        <span className="text-sm text-[var(--fg-muted)]">
          / {product.duration.toLowerCase()}
        </span>
      </div>

      {/* Bonus strip */}
      <div
        className={`mt-4 flex items-center gap-2 rounded-[12px] border px-3.5 py-2.5 text-xs sm:text-[13px] font-medium ${
          isSpotify
            ? "border-[var(--spotify-border)] bg-[var(--spotify-soft)] text-[var(--fg)]"
            : "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]"
        }`}
      >
        <Gift size={16} weight="duotone" className="shrink-0" />
        <span className="min-w-0">{product.bonusTag}</span>
      </div>

      {/* Feature list */}
      <ul className="mt-5 flex flex-1 flex-col gap-2.5">
        {product.features.map((feat) => (
          <li
            key={feat}
            className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--fg-muted)]"
          >
            <span
              aria-hidden="true"
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                isSpotify
                  ? "border-[var(--spotify-border)] text-[var(--spotify)]"
                  : "border-[var(--accent-border)] text-[var(--accent)]"
              }`}
            >
              <Check size={11} weight="bold" />
            </span>
            <span className="min-w-0 text-[var(--fg)]/90">{feat}</span>
          </li>
        ))}
      </ul>

      {/* Single direct CTA */}
      <div className="mt-6 pt-2">
        <button
          type="button"
          onClick={() => onAddToCart(product)}
          className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[12px] px-5 text-sm font-semibold transition-[background-color,color,border-color,transform] duration-200 active:scale-[0.98] cursor-pointer ${
            justAdded
              ? "border border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]"
              : isFeatured
                ? "bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
                : "border border-[var(--border-strong)] bg-[var(--surface-raised)] text-[var(--fg)] hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
          }`}
        >
          {justAdded ? (
            <>
              <Check size={17} weight="bold" />
              <span>Đã thêm</span>
            </>
          ) : (
            <span>Thêm vào giỏ</span>
          )}
        </button>
      </div>
    </motion.article>
  );
}

interface StoryChaptersProps {
  onAddToCart: (product: Product) => void;
  recentlyAddedId: number | null;
}

export function StoryChapters({
  onAddToCart,
  recentlyAddedId,
}: StoryChaptersProps) {
  const { scrollTo } = useSmoothScroll();
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
  const [activeStep, setActiveStep] = useState<number>(1);
  const heroCardParallaxRef = useRef<HTMLDivElement | null>(null);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  const filteredProducts = useMemo(() => {
    if (activeFilter === "all") return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === activeFilter);
  }, [activeFilter]);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion || !heroCardParallaxRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to(heroCardParallaxRef.current, {
        y: -24,
        ease: "none",
        scrollTrigger: {
          trigger: "#hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    });

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const nodes = stepRefs.current.filter(
      (node): node is HTMLLIElement => node !== null
    );
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-step-num"));
            if (Number.isFinite(idx)) {
              setActiveStep(idx);
            }
          }
        }
      },
      { rootMargin: "-32% 0px -46% 0px", threshold: 0.1 }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const progressRatio = (activeStep - 1) / Math.max(1, STEPS.length - 1);

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 xl:pl-20">
      {/* CHƯƠNG 01 — HERO STAGE */}
      <section id="hero" className="pt-20 sm:pt-24 lg:pt-28">
        <div
          className="relative overflow-hidden rounded-[24px] md:rounded-[32px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-stage)]"
          style={{ isolation: "isolate" }}
        >
          <EmberCanvas />
          {/* Subtle obsidian top vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(64% 68% at 78% 42%, var(--accent-soft), transparent 70%)",
            }}
          />

          <div className="relative z-10 grid grid-cols-1 items-center gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-14 xl:p-16">
            {/* Left narrative */}
            <div className="min-w-0 lg:col-span-7">
              <p className="font-mono-num mb-5 text-xs tracking-[0.18em] text-[var(--fg-muted)]">
                01 / LOCKETCHILL
              </p>

              <SplitHeadline
                lines={[
                  { text: "Locket Gold chính chủ.", highlightWord: "Gold" },
                  { text: "Tặng kèm Spotify." },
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
                className="mt-6 max-w-xl text-[15px] sm:text-base leading-relaxed text-[var(--fg-muted)]"
              >
                Nâng cấp trực tiếp trên tài khoản của bạn. Không tải app lạ,
                không đụng iCloud, không cần mật khẩu.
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
                <button
                  type="button"
                  onClick={() => scrollTo("#bang-gia")}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[var(--accent)] px-7 text-sm font-semibold text-[var(--accent-fg)] transition-[background-color,transform] duration-200 hover:bg-[var(--accent-hover)] active:scale-[0.98] cursor-pointer"
                >
                  Xem bảng giá
                </button>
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

            {/* Right 3D Volumetric Membership Pass */}
            <motion.div
              ref={heroCardParallaxRef}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.85,
                delay: 0.25,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="min-w-0 lg:col-span-5"
            >
              <GoldPassCard3D />
            </motion.div>
          </div>
        </div>
      </section>

      {/* CHƯƠNG 02 — QUYỀN LỢI AN TOÀN (ASYMMETRIC BENTO SHELL) */}
      <section id="quyen-loi" className="scroll-mt-20 pt-20 sm:pt-28 lg:pt-32">
        <div className="mb-8 flex flex-col gap-3 sm:mb-10">
          <p className="font-mono-num text-xs tracking-[0.18em] text-[var(--accent)]">
            02 / QUYỀN LỢI AN TOÀN
          </p>
          <h2 className="font-display max-w-3xl text-[clamp(1.85rem,3.6vw,3.1rem)] font-bold leading-[1.14] tracking-[-0.025em] text-[var(--fg)]">
            An toàn tài khoản là ưu tiên số một.
          </h2>
        </div>

        {/* Outer shell 32px, padding 12-16px -> inner cards 20-24px (concentric) */}
        <div className="overflow-hidden rounded-[24px] md:rounded-[32px] border border-[var(--border)] bg-[var(--surface)] p-3 sm:p-4 lg:p-5">
          <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-12">
            {/* Large focal card (col-span-5, full height matching 2x2 right column) */}
            <motion.article
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="gold-rim flex flex-col justify-between gap-8 rounded-[16px] md:rounded-[24px] border-[var(--accent-border)] bg-[var(--surface-raised)] p-6 sm:p-8 lg:col-span-5"
            >
              <div>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                  <ShieldCheck size={22} weight="duotone" />
                </span>
                <h3 className="font-display mt-5 text-2xl sm:text-[26px] font-bold leading-[1.2] tracking-[-0.02em] text-[var(--fg)]">
                  Không cài ứng dụng thứ ba
                </h3>
                <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[var(--fg-muted)]">
                  Hoạt động ngay trên ứng dụng Locket và Spotify gốc tải từ App
                  Store hoặc Google Play. Không cài file cấu hình lạ hay app mod.
                </p>
              </div>

              {/* Minimal visual status flow diagram */}
              <div
                aria-label="Sơ đồ kích hoạt trực tiếp trên ứng dụng gốc"
                className="rounded-[16px] border border-[var(--border)] bg-[var(--bg)] p-4"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
                    <DeviceMobile
                      size={18}
                      weight="duotone"
                      className="text-[var(--fg-muted)] shrink-0"
                    />
                    <span className="text-xs sm:text-[13px] font-medium text-[var(--fg)]">
                      App Store / Google Play
                    </span>
                    <span className="font-mono-num ml-auto text-[11px] text-[var(--fg-subtle)]">
                      01
                    </span>
                  </div>

                  <div
                    aria-hidden="true"
                    className="ml-6 h-3 w-px bg-[var(--accent-border)]"
                  />

                  <div className="flex items-center gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
                    <SealCheck
                      size={18}
                      weight="duotone"
                      className="text-[var(--spotify)] shrink-0"
                    />
                    <span className="text-xs sm:text-[13px] font-medium text-[var(--fg)]">
                      Locket &amp; Spotify gốc
                    </span>
                    <span className="font-mono-num ml-auto text-[11px] text-[var(--fg-subtle)]">
                      02
                    </span>
                  </div>

                  <div
                    aria-hidden="true"
                    className="ml-6 h-3 w-px bg-[var(--accent-border)]"
                  />

                  <div className="flex items-center gap-3 rounded-[10px] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3.5 py-2.5">
                    <CrownSimple
                      size={18}
                      weight="duotone"
                      className="text-[var(--accent)] shrink-0"
                    />
                    <span className="text-xs sm:text-[13px] font-semibold text-[var(--accent)]">
                      Huy hiệu Gold chính chủ
                    </span>
                    <Check
                      size={15}
                      weight="bold"
                      className="ml-auto text-[var(--accent)] shrink-0"
                    />
                  </div>
                </div>
              </div>
            </motion.article>

            {/* 4 companion cards (exact 2x2 grid in col-span-7, zero holes) */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:col-span-7">
              {COMPANION_BENEFITS.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.article
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.5,
                      delay: 0.08 * (index + 1),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="flex flex-col justify-between rounded-[16px] md:rounded-[24px] border border-[var(--border)] bg-[var(--bg)] p-6 transition-[border-color] duration-200 hover:border-[var(--border-strong)]"
                  >
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)]">
                      <Icon size={20} weight="duotone" />
                    </span>
                    <div className="mt-6">
                      <h3 className="font-display text-lg font-bold tracking-[-0.015em] text-[var(--fg)]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
                        {item.description}
                      </p>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* CHƯƠNG 03 — LỘ TRÌNH 5 BƯỚC (STICKY SCROLLYTELLING) */}
      <section id="cach-lam" className="pt-20 sm:pt-28 lg:pt-32">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Sticky Header + Vertical Progress Spine */}
          <div className="min-w-0 lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
            <p className="font-mono-num text-xs tracking-[0.18em] text-[var(--accent)]">
              03 / QUY TRÌNH NÂNG CẤP
            </p>
            <h2 className="font-display mt-3 text-[clamp(1.85rem,3.6vw,3.1rem)] font-bold leading-[1.14] tracking-[-0.025em] text-[var(--fg)]">
              Năm bước, gọn trong vài phút.
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[var(--fg-muted)]">
              Chọn gói, nhập tài khoản nhận, quét mã VietQR Techcombank và xác
              nhận ngay trên trang.
            </p>

            {/* Vertical Progress Indicator (01 - 05) */}
            <div className="mt-8 hidden lg:flex items-stretch gap-4">
              <div
                aria-hidden="true"
                className="relative my-2 w-[2px] overflow-hidden rounded-full bg-[var(--border)]"
              >
                <div
                  className="absolute inset-0 origin-top rounded-full bg-[var(--accent)] transition-transform duration-300"
                  style={{
                    transform: `scaleY(${Math.max(0.12, progressRatio).toFixed(3)})`,
                  }}
                />
              </div>
              <div className="flex flex-col gap-2">
                {STEPS.map((s) => {
                  const reached = s.step <= activeStep;
                  const current = s.step === activeStep;
                  return (
                    <a
                      key={s.step}
                      href={`#buoc-${s.step}`}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollTo(`#buoc-${s.step}`);
                      }}
                      className="flex min-h-[36px] items-center gap-3 text-left focus-visible:rounded-md"
                    >
                      <span
                        className={`font-mono-num text-xs font-semibold transition-colors duration-200 ${
                          current
                            ? "text-[var(--accent)]"
                            : reached
                              ? "text-[var(--fg)]"
                              : "text-[var(--fg-subtle)]"
                        }`}
                      >
                        {String(s.step).padStart(2, "0")}
                      </span>
                      <span
                        className={`text-sm transition-colors duration-200 ${
                          current
                            ? "font-medium text-[var(--fg)]"
                            : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                        }`}
                      >
                        {s.title}
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 5 Step Cards */}
          <ol className="flex min-w-0 flex-col gap-4 lg:col-span-7">
            {STEPS.map((item, idx) => {
              const isCurrent = activeStep === item.step;
              return (
                <motion.li
                  key={item.step}
                  id={`buoc-${item.step}`}
                  data-step-num={item.step}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                  className={`flex items-start gap-5 rounded-[24px] border p-6 sm:p-7 transition-[border-color,background-color] duration-300 ${
                    isCurrent
                      ? "border-[var(--accent-border)] bg-[var(--surface-raised)]"
                      : "border-[var(--border)] bg-[var(--surface)]"
                  }`}
                >
                  <span
                    className={`font-mono-num shrink-0 text-2xl sm:text-3xl font-bold leading-none transition-colors duration-300 ${
                      isCurrent
                        ? "text-[var(--accent)]"
                        : "text-[var(--fg-subtle)]"
                    }`}
                  >
                    {String(item.step).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-lg sm:text-xl font-bold tracking-[-0.015em] text-[var(--fg)]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[var(--fg-muted)]">
                      {item.description}
                    </p>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* CHƯƠNG 04 — BẢNG GIÁ 4 GÓI & LIQUID TABS */}
      <section id="bang-gia" className="scroll-mt-20 pt-20 sm:pt-28 lg:pt-32">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono-num text-xs tracking-[0.18em] text-[var(--accent)]">
              04 / BẢNG GIÁ
            </p>
            <h2 className="font-display mt-3 text-[clamp(1.85rem,3.6vw,3.1rem)] font-bold leading-[1.14] tracking-[-0.025em] text-[var(--fg)]">
              Bốn gói rõ giá, không phí ẩn.
            </h2>
          </div>

          {/* Liquid Tabs Filter */}
          <div
            role="tablist"
            aria-label="Lọc gói sản phẩm"
            className="inline-flex w-fit max-w-full items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] p-1"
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
                  className={`relative min-h-[44px] rounded-full px-4 sm:px-5 text-sm font-medium transition-colors duration-200 cursor-pointer ${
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

        {/* Product Grid or Defensive Empty State */}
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
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                justAdded={recentlyAddedId === product.id}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}
      </section>

      {/* CHƯƠNG 05 — ĐÁNH GIÁ & CAM KẾT */}
      <section id="danh-gia" className="scroll-mt-20 pt-20 sm:pt-28 lg:pt-32">
        <div className="mb-8 sm:mb-10">
          <p className="font-mono-num text-xs tracking-[0.18em] text-[var(--accent)]">
            05 / PHẢN HỒI
          </p>
          <h2 className="font-display mt-3 text-[clamp(1.85rem,3.6vw,3.1rem)] font-bold leading-[1.14] tracking-[-0.025em] text-[var(--fg)]">
            Khách đã nâng cấp nói gì.
          </h2>
        </div>

        {/* 3 Real Reviews in Editorial Columns */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {REVIEWS.map((review, idx) => (
            <motion.figure
              key={review.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.5,
                delay: idx * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex flex-col justify-between rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7"
            >
              <blockquote className="text-[15px] leading-relaxed text-[var(--fg)]/90">
                &ldquo;{review.content}&rdquo;
              </blockquote>
              <figcaption className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                <span className="font-display text-sm font-bold text-[var(--fg)]">
                  {review.author}
                </span>
                <span className="font-mono-num text-[11px] text-[var(--fg-muted)]">
                  {review.packageName}
                </span>
              </figcaption>
            </motion.figure>
          ))}
        </div>

        {/* Factual Commitment Marquee Strip */}
        <div
          aria-label="Cam kết dịch vụ"
          className="mt-8 overflow-hidden rounded-[16px] border border-[var(--border)] bg-[var(--surface)] py-3.5"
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
    </main>
  );
}
