"use client";

/*
 * 4-Chapter Sticky-Scroll Storytelling Section
 * Architecture ported from CodeFronts Sticky Scroll Storytelling (fs-12 MIT) &
 * Parallax Storytelling Chapter Markers (plx-10 MIT).
 */

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowDown,
  CalendarBlank,
  Check,
  CrownSimple,
  Heart,
  LockSimpleOpen,
  Palette,
  QrCode,
  Sparkle,
} from "@phosphor-icons/react";
import {
  LocketLogoMark,
  SpotifyLogoMark,
  YouTubeNoAdMark,
} from "./BrandMarks";

interface StoryChapter {
  id: string;
  marker: string;
  title: string;
  summary: string;
  bullets: readonly string[];
}

const STORY_CHAPTERS: readonly StoryChapter[] = [
  {
    id: "ch-1",
    marker: "Chương 01 · Kết nối",
    title: "Mở khóa màn hình là thấy người thương.",
    summary:
      "Locket đưa khoảnh khắc của những người bạn thân nhất ra thẳng màn hình chính — không cần lướt tin ồn ào, không bỏ lỡ điều quan trọng.",
    bullets: [
      "Hiển thị tức thì trên widget iOS",
      "Chỉ dành cho vòng tròn bạn bè thân thiết",
    ],
  },
  {
    id: "ch-2",
    marker: "Chương 02 · Giới hạn",
    title: "Bản thường khiến mọi khung hình bị gò bó.",
    summary:
      "Muốn đăng ảnh nét đã chụp từ thư viện, quay video dài hơn hay gắn dấu ấn riêng đều bị khóa lại nếu tài khoản chưa lên Gold.",
    bullets: [
      "Bị giới hạn ảnh thư viện & thời lượng video",
      "Không có huy hiệu Gold & biểu tượng ứng dụng vàng",
    ],
  },
  {
    id: "ch-3",
    marker: "Chương 03 · Cá nhân hóa",
    title: "Tự chọn năm thành viên, 56 khung & FREE Spotify.",
    summary:
      "Bấm kiểm tra tài khoản là thấy ngay ảnh đại diện thật, tự chọn ngày thành viên từ 2004 tới hôm nay và chọn 56 khung viền ngay trên web.",
    bullets: [
      "Đổi khung viền trực tiếp không cần cài app lạ",
      "Tích hợp sẵn FREE Spotify Premium trong hồ sơ DNS",
    ],
  },
  {
    id: "ch-4",
    marker: "Chương 04 · Tự động",
    title: "Quét VietQR 3 giây — nhận ngay QR cài Safari.",
    summary:
      "Không chờ thủ công, không đưa mật khẩu hay iCloud. Ngay khi SePay nhận giao dịch, mã QR cài hồ sơ DNS hiện ra ngay trước mắt.",
    bullets: [
      "Tự động xuất hồ sơ DNS Safari 24/7",
      "Bảo hành & hỗ trợ trực tiếp qua Zalo",
    ],
  },
] as const;

const MEMBER_YEAR_SAMPLES = ["Hôm nay", "2024", "2018", "2004"] as const;

interface CeoStorySectionProps {
  onOpenWidgetFrames?: () => void;
  onScrollToPricing: () => void;
}

export function CeoStorySection({
  onOpenWidgetFrames,
  onScrollToPricing,
}: CeoStorySectionProps) {
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [sampleYear, setSampleYear] =
    useState<(typeof MEMBER_YEAR_SAMPLES)[number]>("2024");
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const els = chapterRefs.current.filter(
      (el): el is HTMLElement => el !== null
    );
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-story-idx"));
            if (!Number.isNaN(idx)) {
              setActiveChapterIdx(idx);
            }
          }
        }
      },
      { rootMargin: "-34% 0px -46% 0px", threshold: 0.15 }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="cau-chuyen"
      className="scroll-mt-20 pt-24 sm:pt-32 lg:pt-36"
      aria-labelledby="story-heading"
    >
      <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono-num text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
            Câu chuyện LocketChill
          </p>
          <h2
            id="story-heading"
            className="font-display mt-3 max-w-2xl text-balance text-[clamp(1.85rem,3.6vw,3.1rem)] font-extrabold leading-[1.12] tracking-[-0.03em] text-[var(--fg)]"
          >
            Vì sao hàng nghìn bạn trẻ nâng Gold tại đây.
          </h2>
        </div>

        {/* Interactive Chapter Rail Pills */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] p-1">
          {STORY_CHAPTERS.map((ch, idx) => {
            const isActive = activeChapterIdx === idx;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  setActiveChapterIdx(idx);
                  chapterRefs.current[idx]?.scrollIntoView({
                    behavior: "smooth",
                    block: "center",
                  });
                }}
                className={`min-h-[40px] rounded-full px-3.5 text-xs font-bold transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                    : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                }`}
              >
                0{idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left Scrolling Narrative Chapters */}
        <div className="space-y-5 lg:col-span-6">
          {STORY_CHAPTERS.map((chapter, idx) => {
            const active = activeChapterIdx === idx;
            return (
              <article
                key={chapter.id}
                data-story-idx={idx}
                ref={(el) => {
                  chapterRefs.current[idx] = el;
                }}
                onMouseEnter={() => setActiveChapterIdx(idx)}
                className={`transition-all duration-300 ${
                  active ? "double-bezel-gold" : "double-bezel opacity-80"
                }`}
              >
                <div
                  className={`double-bezel-core p-6 sm:p-7 ${
                    active ? "bg-[var(--surface-raised)]" : ""
                  }`}
                >
                  <p className="font-mono-num text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                    {chapter.marker}
                  </p>
                  <h3 className="font-display mt-2.5 text-xl sm:text-2xl font-extrabold tracking-[-0.02em] text-[var(--fg)]">
                    {chapter.title}
                  </h3>
                  <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[var(--fg-muted)]">
                    {chapter.summary}
                  </p>
                  <ul className="mt-4 space-y-2 border-t border-[var(--border)] pt-4 text-xs sm:text-sm text-[var(--fg)]/90">
                    {chapter.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-2.5">
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                          <Check size={10} weight="bold" />
                        </span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>

        {/* Right Sticky Live Story Stage */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 lg:self-start">
          <div className="double-bezel-gold">
            <div className="double-bezel-core relative flex min-h-[430px] flex-col justify-between overflow-hidden p-6 sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full blur-[80px]"
                style={{ background: "rgba(245, 196, 61, 0.16)" }}
              />

              <div className="relative z-10 flex items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
                <span className="font-mono-num text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                  {STORY_CHAPTERS[activeChapterIdx]?.marker}
                </span>
                <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 font-mono-num text-[11px] text-[var(--fg-muted)]">
                  0{activeChapterIdx + 1} / 04
                </span>
              </div>

              <div className="relative z-10 my-auto py-6">
                <motion.div
                  key={activeChapterIdx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                >
                  {activeChapterIdx === 0 && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3.5 rounded-[20px] border border-[var(--accent-border)] bg-[var(--bg)] p-4">
                        <LocketLogoMark size={46} className="shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-sm font-bold text-[var(--fg)]">
                            Widget khoảnh khắc thật
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
                            Ảnh bạn thân tự động hiện ngay trên màn hình chính
                          </p>
                        </div>
                        <Heart
                          size={20}
                          weight="fill"
                          className="shrink-0 text-[var(--accent)]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-center">
                        <div className="rounded-[16px] border border-[var(--border)] bg-[var(--bg)] p-4">
                          <p className="font-mono-num text-2xl font-extrabold text-[var(--accent)]">
                            1080p
                          </p>
                          <p className="mt-1 text-xs text-[var(--fg-muted)]">
                            Ảnh thư viện HD
                          </p>
                        </div>
                        <div className="rounded-[16px] border border-[var(--border)] bg-[var(--bg)] p-4">
                          <p className="font-mono-num text-2xl font-extrabold text-[var(--fg)]">
                            30 giây
                          </p>
                          <p className="mt-1 text-xs text-[var(--fg-muted)]">
                            Quay &amp; tải video dài
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeChapterIdx === 1 && (
                    <div className="space-y-3">
                      <div className="rounded-[18px] border border-[var(--border)] bg-[var(--bg)] p-4">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[var(--fg-muted)]">
                            Bản thường bị khóa
                          </span>
                          <span className="font-mono-num font-bold text-[var(--danger)]">
                            Giới hạn
                          </span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                          <div className="h-full w-[32%] rounded-full bg-[var(--danger)]" />
                        </div>
                      </div>

                      <div className="rounded-[18px] border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[var(--fg)]">
                            Khi mở Locket Gold
                          </span>
                          <span className="font-mono-num font-extrabold text-[var(--accent)]">
                            Toàn bộ tính năng
                          </span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/30">
                          <div className="h-full w-full rounded-full bg-[var(--accent)]" />
                        </div>
                      </div>
                    </div>
                  )}

                  {activeChapterIdx === 2 && (
                    <div className="space-y-4">
                      <div className="rounded-[18px] border border-[var(--border)] bg-[var(--bg)] p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--fg)]">
                            <CalendarBlank
                              size={15}
                              className="text-[var(--accent)]"
                            />
                            Thành viên từ: {sampleYear}
                          </span>
                          <CrownSimple
                            size={15}
                            weight="fill"
                            className="text-[var(--accent)]"
                          />
                        </div>
                        <div className="mt-3 grid grid-cols-4 gap-1.5">
                          {MEMBER_YEAR_SAMPLES.map((yr) => (
                            <button
                              key={yr}
                              type="button"
                              onClick={() => setSampleYear(yr)}
                              className={`min-h-[36px] rounded-[10px] font-mono-num text-xs font-bold transition-colors cursor-pointer ${
                                sampleYear === yr
                                  ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
                              }`}
                            >
                              {yr}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 rounded-[18px] border border-[var(--spotify-border)] bg-[var(--spotify-soft)] p-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <SpotifyLogoMark size={30} className="shrink-0" />
                          <div className="min-w-0">
                            <p className="font-display text-xs font-bold text-[var(--fg)]">
                              FREE Spotify + YouTube No-Ad
                            </p>
                            <p className="text-[11px] text-[var(--fg-muted)]">
                              Tích hợp sẵn khi cài hồ sơ DNS
                            </p>
                          </div>
                        </div>
                        <YouTubeNoAdMark size={24} className="shrink-0" />
                      </div>

                      {onOpenWidgetFrames && (
                        <button
                          type="button"
                          onClick={onOpenWidgetFrames}
                          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 text-xs font-bold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] cursor-pointer"
                        >
                          <Palette size={16} weight="duotone" />
                          <span>56 khung viền</span>
                        </button>
                      )}
                    </div>
                  )}

                  {activeChapterIdx === 3 && (
                    <div className="space-y-4 text-center">
                      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[22px] border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                        <QrCode size={44} weight="duotone" />
                      </div>
                      <div>
                        <p className="font-display text-lg font-extrabold text-[var(--fg)]">
                          Không mật khẩu · Không iCloud
                        </p>
                        <p className="mt-1.5 text-xs sm:text-sm text-[var(--fg-muted)]">
                          Chuyển khoản đúng mã đơn qua MB Bank, màn hình tự động
                          cấp QR cài đặt Safari trong vài giây.
                        </p>
                      </div>
                      <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-1.5 text-xs font-medium text-[var(--ok)]">
                        <LockSimpleOpen size={14} weight="duotone" />
                        <span>An toàn tuyệt đối cho tài khoản</span>
                      </div>
                    </div>
                  )}
                </motion.div>
              </div>

              <div className="relative z-10 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                <div className="inline-flex items-center gap-2 text-xs text-[var(--fg-muted)]">
                  <Sparkle size={14} weight="fill" className="text-[var(--accent)]" />
                  <span>Hệ thống xử lý tự động 24/7</span>
                </div>
                <button
                  type="button"
                  onClick={onScrollToPricing}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 text-xs font-bold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)] cursor-pointer"
                >
                  <span>Chọn gói ngay</span>
                  <ArrowDown size={14} weight="bold" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
